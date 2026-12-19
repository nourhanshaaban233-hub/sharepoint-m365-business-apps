import os
import tempfile
DOWNLOAD_DIR = os.environ.get('DOWNLOAD_DIR', tempfile.gettempdir())
import pandas as pd
from office365.runtime.auth.authentication_context import AuthenticationContext
from office365.sharepoint.client_context import ClientContext
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from flask import session
import warnings
warnings.filterwarnings("ignore")
import os 
import pandas as pd
from sharepoint_utils import (
    download_file_from_sharepoint,
    compare_excel_files,
    check_empty_sheets_based_on_template
)
from score_utils import (
  calculate_report_score
)

def filter_files_by_frequency(file_names, frequency, target_month):
    filtered_files = []
    print(f"Filtering files with frequency: {frequency}, target_month: {target_month}")
    
    for file_info in file_names:
        file_month = file_info['Month Created']
        
        if frequency.lower() == 'weekly':
            if file_month == target_month:
                filtered_files.append(file_info)
                
        elif frequency.lower() == 'monthly':
            if target_month == 12:
                if file_month == 1 :
                    filtered_files.append(file_info)
            else:
                if  file_month == target_month + 1:
                    filtered_files.append(file_info)
    
    print(f"Filtered files: {filtered_files}")
    return filtered_files



def find_most_similar_file(row, report_name, file_names, month ,threshold=0.50, week_bonus=0.20 , month_bonus=0.20):
    file_names=filter_files_by_frequency(file_names, row['Frequency'] ,month )
    print("file_names after ", file_names)
    due_week_str = ""
    if row['Frequency'].lower() == 'weekly':
        due_week_str = row['Due Date Week'].lower()
    print()
    file_scores = []
    for file_info in file_names:
        file_name_with_ext = file_info['File Name']
        file_name_no_ext = os.path.splitext(file_name_with_ext)[0]  # Remove the file extension

        if row['Frequency'].lower() == 'weekly' and due_week_str not in file_name_no_ext.lower():
            continue  # Skip this file if the week string is not found

        vectorizer = CountVectorizer().fit_transform([report_name, file_name_no_ext])
        vectors = vectorizer.toarray()
        cosine_sim = cosine_similarity(vectors[0:1], vectors[1:]).flatten()[0]
        
        
        if row['Frequency'].lower() == 'weekly' :
            if due_week_str in file_name_no_ext.lower():
                cosine_sim += week_bonus
        else :
             if 'monthly' in file_name_no_ext.lower():
                cosine_sim += month_bonus

        print("name", file_name_no_ext.lower(), "sim", cosine_sim)
        file_scores.append((file_info, cosine_sim))
    
    if not file_scores:
        return None  # Return None if file_scores is empty
    
    most_similar_file, similarity_score = max(file_scores, key=lambda x: x[1])
    
    if similarity_score >= threshold:
        return most_similar_file
    else:
        return None


def get_metadata_from_sharepoint(ctx, doc_library_name):
    try:
        doc_library = ctx.web.lists.get_by_title(doc_library_name)
        ctx.load(doc_library)
        ctx.execute_query()

        fields = doc_library.fields
        ctx.load(fields)
        ctx.execute_query()

        field_name_to_internal = {}
        for field in fields:
            display_name = field.properties['Title']
            internal_name = field.properties['InternalName']
            field_name_to_internal[display_name] = internal_name

        return field_name_to_internal

    except Exception as e:
        print(f"Error retrieving metadata from document library '{doc_library_name}': {e}")
        return {}

def process_file(ctx, file, field_name_to_internal, desired_fields, folder_name):
    file_data = {
        'File Name': file.properties['Name'],
        'Date Created': file.properties.get('TimeCreated', 'Not Available'),
        'Year Created': file.properties.get('TimeCreated', 'Not Available').year,
        'Month Created': file.properties.get('TimeCreated', 'Not Available').month,
        'day Created': file.properties.get('TimeCreated', 'Not Available').day,
        'File Link': file.properties.get('ServerRelativeUrl', 'Not Available'),
        'Access Link': file.properties.get('LinkingUri', 'Not Available'),
        'Folder Name': folder_name
    }

    list_item = file.listItemAllFields
    ctx.load(list_item)
    ctx.execute_query()

    for field_name in desired_fields:
        internal_name = field_name_to_internal.get(field_name)
        if internal_name:
            file_data[field_name] = list_item.properties.get(internal_name, "Not Available")
        else:
            file_data[field_name] = "Field not found"

    return file_data


def process_all_files_in_folder(ctx, folder, field_name_to_internal, desired_fields, folder_name, target_year, target_month, data):
    # Process files in the current folder
    files = folder.files
    ctx.load(files)
    ctx.execute_query()

    for file in files:
        file_data = process_file(ctx, file, field_name_to_internal, desired_fields, folder_name)
        if file_data['Year Created'] == target_year and file_data['Month Created'] in  [target_month,target_month+1]:
            print(file_data,"is added for month ", file_data['Month Created'])
            data.append(file_data)

    # Recursively process subfolders
    subfolders = folder.folders
    ctx.load(subfolders)
    ctx.execute_query()

    for subfolder in subfolders:
        subfolder_name = f"{folder_name}/{subfolder.properties['Name']}"
        process_all_files_in_folder(ctx, subfolder, field_name_to_internal, desired_fields, subfolder_name, target_year, target_month, data)


file_cache = {}  # Dictionary to store the cached data
metadata_cache = {}  # Dictionary to store metadata cache
def process_report(row, tyear, tmonth, threshold=0.45):
    report_name = row["Report Name"]
    doc_library_name = row["Document Library"]
    url = row["URL"]
    
    target_year = int(tyear)
    target_month = int(tmonth)
    
    # Create a cache key based on document library name and month/year
    cache_key = f"{doc_library_name}_{target_year}_{target_month}"

    if cache_key in file_cache:
        data = file_cache[cache_key]
        print("yes it exsisted")
        field_name_to_internal = metadata_cache[doc_library_name]
    else:
        username = session.get('username')
        password = session.get('password')

        auth_context = AuthenticationContext(url)
        auth_context.acquire_token_for_user(username, password)
        ctx = ClientContext(url, auth_context)

        field_name_to_internal = get_metadata_from_sharepoint(ctx, doc_library_name)
        metadata_cache[doc_library_name] = field_name_to_internal  # Cache the metadata

        data = []
        try:
            doc_library = ctx.web.lists.get_by_title(doc_library_name)
            ctx.load(doc_library)
            ctx.execute_query()

            root_folder = doc_library.root_folder
            ctx.load(root_folder)
            ctx.execute_query()

            desired_fields = ['File Type', 'Week', 'Month', 'Year']

            # Process root folder and all subfolders recursively
            process_all_files_in_folder(ctx, root_folder, field_name_to_internal, desired_fields, 'Root',  int(tyear),  int(tmonth), data)

            # Cache the results
            file_cache[cache_key] = data

        except Exception as e:
            print(f"Error accessing document library '{doc_library_name}': {e}")

    most_similar_file = find_most_similar_file(row,report_name, data, target_month , threshold)
    if not most_similar_file :
        most_similar_file = {
            'Report Name': report_name,
            'File Name': 'Not Found',
            'Date Created': 'Not Found',
            'Year Created': 'Not Found',
            'Month Created': 'Not Found',
            'day Created': 'Not Found',
            'File Link': 'Not Found',
            'Access Link': 'Not Found',
            'Folder Name': 'Not Found',
            'File Type': 'Not Found',
            'Week': 'Not Found',
            'Month': 'Not Found',
            'Year': 'Not Found'
            
        }
    else:
        most_similar_file['Report Name'] = report_name

    return most_similar_file  


def clear_cache():
    global file_cache, metadata_cache
    file_cache.clear()
    metadata_cache.clear()

def process_group_report(group_reports_df, year, month_num,USERNAME,PASSWORD,month_str):
    all_group_results = []
    all_scores = []
    empty_sheets_file1=[]
    high_similarity_sheet_names=[]
    missed_data=[]
    if not group_reports_df.empty:
        for index, report_row in group_reports_df.iterrows():
            # Process each report
            result = process_report(report_row, year, month_num)
            print("Done Report",index)
            all_group_results.append(result)
            print(result)
            if result["File Name"]!='Not Found':
                # Extract file URLs and prepare local file paths
                file_url1 = result['File Link']
                local_file1 = f"{DOWNLOAD_DIR}/{report_row['Report Name']}_file1.xlsx"
                file_url2 = file_url1
                local_file2 = f"{DOWNLOAD_DIR}/{report_row['Report Name']}_file2.xlsx"

                # Download files
                SITE_URL = report_row['URL']
                download_file_from_sharepoint(SITE_URL, USERNAME, PASSWORD, file_url1, local_file1)
                download_file_from_sharepoint(SITE_URL, USERNAME, PASSWORD, file_url2, local_file2)

                # Evaluate empty or missed sheets
                templates = {
                    'KPIs Trend': 1,
                    'Conclusion': 3,
                    'Decision List Jan 24': 1,
                }
                empty_sheets_file1, not_found_sheets = check_empty_sheets_based_on_template(local_file1, templates)
                missed_data = "NM" if empty_sheets_file1 or not_found_sheets else "M"

                # Compare sheets for high similarity
                similarity_value, results = compare_excel_files(
                    SITE_URL, USERNAME, PASSWORD, local_file1, local_file2,
                    ["KPIs Trend", "Conclusion", "Decision List Jan 24"],
                    ["KPIs Trend", "Conclusion.", "Decision List Dec 23"]
                )
                high_similarity_sheets = [(sheet1, sheet2) for (sheet1, sheet2), sim in results.items() if sim >= 0.90]
                high_similarity_sheet_names = [f"{sheet1} and {sheet2}" for sheet1, sheet2 in high_similarity_sheets]

            #Calculate the score for the current report
            score = calculate_report_score(
                report_row,
                result,
                year,
                month_num,
                empty_sheets_file1,
                high_similarity_sheet_names,
                missed_data
           
            )
            all_scores.append(score)

        # Convert results and scores into DataFrames
        group_files_df = pd.DataFrame(all_group_results)
        group_scores_df = pd.DataFrame(all_scores)
    else:
        # Prepare empty DataFrames if no data available
        group_files_df = pd.DataFrame()
        group_scores_df = pd.DataFrame(columns=[
            'Report Name', 'Uploaded', 'Day Score', 'Place', 'Metadata', 'Similar Content', 
            'Missed Data', 'Name', 'Compressed', 'Final Score'
        ])
    high_similarity_sheet_names=[]
    # Prepare context for rendering in the template
    context = {
        'month_num': month_num,
        'year': year,
        'month_str': month_str,
        'group_files_df': group_files_df,
        'group_scores_df': group_scores_df,
        'high_similarity_sheet_names': high_similarity_sheet_names,
        'empty_sheets': empty_sheets_file1,
        'not_found_sheets': missed_data,
    }

    return context



def process_region_report(region_reports_df, year, month_num, USERNAME, PASSWORD, month_str,group_files_df):
    all_region_results = []
    all_scores = []
    
    if not region_reports_df.empty:
        for index, report_row in region_reports_df.iterrows():
            # Process each report
            result = process_report(report_row, year, month_num)
            all_region_results.append(result)
            # Calculate the score for the current report
            score = calculate_report_score(
                report_row,
                result,
                year,
                month_num
            )
            all_scores.append(score)

        # Convert results and scores into DataFrames
        region_files_df = pd.DataFrame(all_region_results)
        region_scores_df = pd.DataFrame(all_scores)
    else:
        # Prepare empty DataFrames if no data available
        region_files_df = pd.DataFrame()
        region_scores_df = pd.DataFrame(columns=[
            'Report Name', 'Uploaded', 'Day Score', 'Place', 'Metadata', 'Similar Content',
            'Missed Data', 'Name', 'Compressed', 'Final Score'
        ])
    print(region_scores_df)
    # Prepare context for rendering in the template
    context = {
        'month_num': month_num,
        'year': year,
        'month_str': month_str,
        'region_files_df': region_files_df,
        'region_scores_df': region_scores_df
    
    }
    
    return context



# drafts : 
# def process_report(row ,tyear ,tmonth , threshold=0.50):
#     report_name = row["Report Name"]
#     doc_library_name = row["Document Library"]
#     url = row["URL"]

#     target_year = int(tyear)
#     target_month = int(tmonth)
    
#     username = session.get('username')
#     password = session.get('password')

#     auth_context = AuthenticationContext(url)
#     auth_context.acquire_token_for_user(username, password)

#     ctx = ClientContext(url, auth_context)

#     field_name_to_internal = get_metadata_from_sharepoint(ctx, doc_library_name)
#     data = []

#     try:
#         doc_library = ctx.web.lists.get_by_title(doc_library_name)
#         ctx.load(doc_library)
#         ctx.execute_query()

#         root_folder = doc_library.root_folder
#         ctx.load(root_folder)
#         ctx.execute_query()

#         desired_fields = ['File Type', 'Week', 'Month', 'Year']

#         # Process root folder and all subfolders recursively
#         process_all_files_in_folder(ctx, root_folder, field_name_to_internal, desired_fields, 'Root', target_year, target_month, data)

#     except Exception as e:
#         print(f"Error accessing document library '{doc_library_name}': {e}")
    
#     most_similar_file = find_most_similar_file(report_name, data, threshold)

#     if not most_similar_file:
#         most_similar_file = {
#             'File Name': 'Not Found',
#             'Date Created': 'Not Found',
#             'Year Created': 'Not Found',
#             'Month Created': 'Not Found',
#             'File Link': 'Not Found',
#             'Folder Name': 'Not Found',
#             'File Type': 'Not Found',
#             'Week': 'Not Found',
#             'Month': 'Not Found',
#             'Year': 'Not Found',
#             'Report Name': report_name
#         }
#     else:
#         most_similar_file['Report Name'] = report_name

#     return most_similar_file  


# def preprocess_text(text):
#     return ' '.join(sorted(text.lower().split()))


# def find_most_similar_file(report_name, file_names, threshold=0.50):
#     report_name_processed = preprocess_text(report_name)
#     file_names_processed = [preprocess_text(file_name['File Name']) for file_name in file_names]
#     all_texts = [report_name_processed] + file_names_processed

#     vectorizer = CountVectorizer().fit_transform(all_texts)
#     vectors = vectorizer.toarray()

#     cosine_sim = cosine_similarity(vectors[0:1], vectors[1:])
#     max_similarity = cosine_sim.max()

#     if max_similarity >= threshold:
#         most_similar_idx = cosine_sim.argmax()
#         return file_names[most_similar_idx]
#     else:
#         return None
