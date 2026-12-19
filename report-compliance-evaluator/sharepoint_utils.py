import pandas as pd
from difflib import SequenceMatcher
from office365.sharepoint.client_context import ClientContext
from office365.runtime.auth.authentication_context import AuthenticationContext
import pandas as pd
import warnings
warnings.filterwarnings("ignore")


# Function to get SharePoint context
def get_sharepoint_context(site_url, username, password):
    auth_context = AuthenticationContext(site_url)
    auth_context.acquire_token_for_user(username, password)
    print("succeseffuly connected")
    return ClientContext(site_url, auth_context)

# Function to download a file from SharePoint
def download_file_from_sharepoint(site_url, username, password, file_url, local_path):
    ctx = get_sharepoint_context(site_url, username, password)
    with open(local_path, 'wb') as local_file:
        ctx.web.get_file_by_server_relative_url(file_url).download(local_file).execute_query()
        print("downloded")

# Function to load sheet data
def load_sheet_data(file_path, sheet_name):
    try:
        return pd.read_excel(file_path, sheet_name=sheet_name)
    except ValueError:
        print(f"Sheet '{sheet_name}' does not exist in file '{file_path}'.")
        return None

# Function to compare sheets
def compare_sheets(sheet1, sheet2):
    if sheet1 is None or sheet2 is None:
        return 0.0
    
    sheet1_str = sheet1.to_string(index=False)
    sheet2_str = sheet2.to_string(index=False)
    return SequenceMatcher(None, sheet1_str, sheet2_str).ratio()

# Function to compare Excel files
def compare_excel_files(site_url, username, password, file1, file2, month1_sheets, month2_sheets):
    if len(month1_sheets) != len(month2_sheets):
        raise ValueError("The two lists of sheet names must be of the same length.")
    
    comparison_results = {}
    all_similar = True
    
    for i in range(len(month1_sheets)):
        sheet1_name = month1_sheets[i]
        sheet2_name = month2_sheets[i]
        
        sheet1_data = load_sheet_data(file1, sheet1_name)
        sheet2_data = load_sheet_data(file2, sheet2_name)
        
        similarity = compare_sheets(sheet1_data, sheet2_data)
        comparison_results[(sheet1_name, sheet2_name)] = similarity
        
        if similarity < 0.90:
            all_similar = False
            #print(f"Similarity between {sheet1_name} and {sheet2_name}: {similarity * 100:.2f}%")
    
    return (0 if all_similar else None), comparison_results



def is_table_empty(df):
    # Strip white spaces and replace empty strings with NaN
    df = df.applymap(lambda x: x.strip() if isinstance(x, str) else x)
    df.replace('', pd.NA, inplace=True)
    # Check if the remaining data is all NaN
    return df.isna().all().all()

def check_empty_sheets_based_on_template(file_path, templates):
    empty_tables = {}
    not_found_sheets = {}

    # Load the Excel file
    xls = pd.ExcelFile(file_path)

    # Check each template (sheet)
    for sheet, header_row_index in templates.items():
        if sheet in xls.sheet_names:
            # Load the sheet, skipping rows above the header
            df = pd.read_excel(file_path, sheet_name=sheet, skiprows=header_row_index)
            # Check if the table (data below headers) is empty
            if is_table_empty(df):
                empty_tables[sheet] = True
            else:
                empty_tables[sheet] = False
        else:
            not_found_sheets[sheet] = 'Sheet not found'

    # Filter to include only sheets that are empty
    empty_tables = {sheet: status for sheet, status in empty_tables.items() if status is True}
    
    return empty_tables, not_found_sheets

