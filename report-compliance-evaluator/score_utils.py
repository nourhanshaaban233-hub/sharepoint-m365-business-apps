from datetime import datetime, timedelta
import pandas as pd
from datetime import datetime, timedelta
import calendar
import pandas as pd

def get_fridays(year, month):
    year = int(year)
    month = int(month)
    first_day = datetime(year, month, 1)
    
    # Find the first Friday
    first_friday = first_day + timedelta(days=(4 - first_day.weekday() + 7) % 7)
    
    # Generate Fridays for the month
    fridays = []
    current_friday = first_friday
    while current_friday.month == month:
        fridays.append(current_friday)
        current_friday += timedelta(weeks=1)
    
    return fridays

def count_non_friday_days(start_date, end_date, fridays):
    current_date = start_date
    non_friday_days = 0
    
    while current_date <= end_date:
        if current_date not in fridays and current_date.weekday() != 4:  # Exclude Fridays
            non_friday_days += 1
        current_date += timedelta(days=1)
    
    return non_friday_days


def calculate_report_score(report_row, result, year, month, empty_sheets_file1=[], high_similarity_sheet_names=[], missed_data='m'):
    # Initialize scoring components
    uploaded = "NM"
    name = "NM"
    day_score = 100
    place = "NM"
    meta = "NM"
    compressed = "NM"
    year = int(year)
    month = int(month)
    fridays = get_fridays(year, month)
    
    if report_row is not None and not report_row.empty and result["File Name"] != 'Not Found':
        uploaded = "M"
        name = "M"
        
        # Extract the due date and day created
        day_created = int(result["day Created"])  # Created day from the API
        due_week = report_row["Due Date Week"]
        due_date_day = int(report_row["Day"]) if not pd.isna(report_row["Day"]) else 1  # Handle NaN cases

        # Convert day_created to a date object for comparison
        created_date = datetime(year, month, day_created)
        
        # Monthly report handling
        if report_row["Frequency"] == "Monthly":
            if "Monthly Reports" in result["Folder Name"]:
                place = "M"
            if month == 12:
                due_date = datetime(year + 1, 1, due_date_day)  # Handle December to January transition
            else:
                due_date = datetime(year, month + 1, due_date_day)  # Due date for monthly reports in the next month
            
            if created_date > due_date:
                late_days = count_non_friday_days(due_date, created_date, fridays)
                day_score -= 5 * late_days
        
        # Weekly report handling
        if report_row["Frequency"] == "Weekly":
            if "Weekly Reports" in result["Folder Name"]:
                place = "M"
            if due_week == "Week 1":
                deadline = datetime(year, month, min(7, calendar.monthrange(year, month)[1]))
            elif due_week == "Week 2":
                deadline = datetime(year, month, min(14, calendar.monthrange(year, month)[1]))
            elif due_week == "Week 3":
                deadline = datetime(year, month, min(21, calendar.monthrange(year, month)[1]))
            else:
                deadline = None
                        
            if deadline and created_date > deadline:
                late_days = count_non_friday_days(deadline + timedelta(days=1), created_date, fridays)
                day_score -= 5 * late_days
        
        # Similar content evaluation
        similar_content = "NM" if high_similarity_sheet_names else "M"
        
        # Calculate final score
        final_score = calculate_final_score(
            uploaded=uploaded,
            day_score=day_score,
            name=name,
            compressed=compressed,
            metadata=meta,
            place=place,
            missed_data=missed_data,
            similar_content=similar_content
        )
        
        return {
            'Report Name': report_row['Report Name'],
            'Uploaded': uploaded,
            'Day Score': day_score,
            'Place': place,
            'Metadata': meta,
            'Similar Content': similar_content,
            'Missed Data': missed_data,
            'Name': name,
            'Compressed': compressed,
            'Final Score': final_score
        }
    
    return {
        'Report Name': report_row['Report Name'],
        'Uploaded': "NM",
        'Day Score': 0,
        'Place': "NM",
        'Metadata': "NM",
        'Similar Content': "NM",
        'Missed Data': "NM",
        'Name': "NM",
        'Compressed': "NM",
        'Final Score': 0
    }



# def calculate_report_score(report_row, result, year, month, empty_sheets_file1=[], high_similarity_sheet_names=[], missed_data='m'):
#     # Initialize scoring components
#     uploaded = "NM"
#     name = "NM"
#     day_score = 100
#     place = "NM"
#     meta = "NM"
#     compressed = "NM"
#     year = int(year)
#     month = int(month)
#     fridays = get_fridays(year, month)
    
#     if report_row is not None and not report_row.empty and result["File Name"] != 'Not Found':
#         uploaded = "M"
#         name = "M"
        
#         #due_date_day = report_row["Day"]  # Due date from the database
#         day_created = int(result["day Created"] ) # Created day from the API
#         due_week = report_row["Due Date Week"]
#         due_date_day = int(report_row["Day"]) if not pd.isna(report_row["Day"]) else 1  # Handle NaN cases

#         # Convert day_created to a date object for comparison
#         created_date = datetime(year, month, day_created)
        
#         # Monthly report handling
#         if report_row["Frequency"] == "Monthly":
#             if "Monthly Reports" in result["Folder Name"]:
#                 place = "M"
#             if month == 12:
#                 due_date = datetime(year + 1, 1, due_date_day)  # Handle December to January transition
#             else:
#                 due_date = datetime(year, month + 1, due_date_day)  # Due date for monthly reports in the next month
            
#             if created_date > due_date:
#                 late_days = count_non_friday_days(due_date, created_date, fridays)
#                 day_score -= 5 * late_days
        
#         # Weekly report handling
#         if report_row["Frequency"] == "Weekly":
#             if "Weekly Reports" in result["Folder Name"]:
#                 place = "M"
#             if due_week == "Week 1":
#                 deadline = datetime(year, month, min(7, datetime(year, month + 1, 1).day - 1))
#             elif due_week == "Week 2":
#                 deadline = datetime(year, month, min(14, datetime(year, month + 1, 1).day - 1))
#             elif due_week == "Week 3":
#                 deadline = datetime(year, month, min(21, datetime(year, month + 1, 1).day - 1))
#             else:
#                 deadline = None
            
#             if deadline and created_date > deadline:
#                 late_days = count_non_friday_days(deadline + timedelta(days=1), created_date, fridays)
#                 day_score -= 5 * late_days
        
#         # Similar content evaluation
#         similar_content = "NM" if high_similarity_sheet_names else "M"
        
#         # Calculate final score
#         final_score = calculate_final_score(
#             uploaded=uploaded,
#             day_score=day_score,
#             name=name,
#             compressed=compressed,
#             metadata=meta,
#             place=place,
#             missed_data=missed_data,
#             similar_content=similar_content
#         )
        
#         return {
#             'Report Name': report_row['Report Name'],
#             'Uploaded': uploaded,
#             'Day Score': day_score,
#             'Place': place,
#             'Metadata': meta,
#             'Similar Content': similar_content,
#             'Missed Data': missed_data,
#             'Name': name,
#             'Compressed': compressed,
#             'Final Score': final_score
#         }
    
#     return {
#         'Report Name': report_row['Report Name'],
#         'Uploaded': "NM",
#         'Day Score': 0,
#         'Place': "NM",
#         'Metadata': "NM",
#         'Similar Content': "NM",
#         'Missed Data': "NM",
#         'Name': "NM",
#         'Compressed': "NM",
#         'Final Score': 0
#     }

def calculate_final_score(uploaded, day_score, name, compressed, metadata, place, missed_data, similar_content):
    # Define the weights
    uploaded_weight = 30
    day_score_weight = 30
    name_weight = 5
    compressed_weight = 5
    metadata_weight = 5
    place_weight = 5
    missed_data_weight = 10
    similar_content_weight = 10

    # Score calculations based on status
    uploaded_score = uploaded_weight if uploaded == "M" else 0
    day_score_contribution = (day_score / 100) * day_score_weight
    name_score = name_weight if name == "M" else 0
    compressed_score = compressed_weight if compressed == "M" else 0
    metadata_score = metadata_weight if metadata == "M" else 0
    place_score = place_weight if place == "M" else 0
    missed_data_score = missed_data_weight if missed_data == "M" else 0
    similar_content_score = similar_content_weight if similar_content == "M" else 0

    # Total score calculation
    total_score = (uploaded_score + day_score_contribution + name_score + compressed_score +
                   metadata_score + place_score + missed_data_score + similar_content_score)
    
    # Cap the score at 100
    final_score = min(total_score, 100)
    
    return final_score

# def calculate_report_score(report_row, result, empty_sheets_file1, high_similarity_sheet_names, missed_data):
#     # Initialize scoring components
#     uploaded = "NM"
#     name = "NM"
#     day_score = 100
#     place = "NM"
#     meta = "NM"
#     compressed = "NM"
    
#     if report_row is not None and not report_row.empty:
#         uploaded = "M"
#         name = "M"
        
#         # Extract the due date and day created
#         due_date_day = report_row["Day"]  # This is the due date from the database
#         day_created = result["day Created"]  # This is the day created from the API
        
#         # Calculate day score based on the difference
#         if due_date_day < day_created:
#             day_score -= 5 * (day_created - due_date_day)
        
#         # Check folder name for place evaluation
#         if "Monthly Reports" in result["Folder Name"]:
#             place = "M"
        
#         # Metadata evaluation
#         meta = "M"
        
#         # Similar content evaluation
#         similar_content = "NM" if high_similarity_sheet_names else "M"
        
#         # Modify the final score based on missed data
        
#         # Calculate final score
#         final_score = calculate_final_score(
#             uploaded=uploaded,
#             day_score=day_score,
#             name=name,
#             compressed=compressed,
#             metadata=meta,
#             place=place,
#             missed_data=missed_data,
#             similar_content=similar_content
#         )
        
#         # Adjust the final score based on missed data
        
#         return {
#             'Report Name': report_row['Report Name'],
#             'Uploaded': uploaded,
#             'Day Score': day_score,
#             'Place': place,
#             'Metadata': meta,
#             'Similar Content': similar_content,
#             'Missed Data': missed_data,
#             'Name': name,
#             'Compressed': compressed,
#             'Final Score': final_score
#         }

#     return {
#         'Report Name': report_row['Report Name'],
#         'Uploaded': "NM",
#         'Day Score': 0,
#         'Place': "NM",
#         'Metadata': "NM",
#         'Similar Content': "NM",
#         'Missed Data': "NM",
#         'Name': "NM",
#         'Compressed': "NM",
#         'Final Score': 0
#     }





# def calculate_final_score(uploaded, day_score, name, compressed, metadata, place, missed_data, similar_content):
#     # Define the weights
#     uploaded_weight = 30
#     day_score_weight = 30
#     name_weight = 5
#     compressed_weight = 5
#     metadata_weight = 5
#     place_weight = 5
#     missed_data_weight = 10
#     similar_content_weight = 10

#     # Score calculations based on status
#     uploaded_score = uploaded_weight if uploaded == "M" else 0
#     day_score_contribution = (day_score / 100) * day_score_weight
#     name_score = name_weight if name == "M" else 0
#     compressed_score = compressed_weight if compressed == "M" else 0
#     metadata_score = metadata_weight if metadata == "M" else 0
#     place_score = place_weight if place == "M" else 0
#     missed_data_score = missed_data_weight if missed_data == "M" else 0
#     similar_content_score = similar_content_weight if similar_content == "M" else 0

#     # Total score calculation
#     total_score = (uploaded_score + day_score_contribution + name_score + compressed_score +
#                    metadata_score + place_score + missed_data_score + similar_content_score)
    
#     # Cap the score at 100
#     final_score = min(total_score, 100)
    
#     return final_score




# from datetime import datetime, timedelta

# def get_fridays(year, month):
#     # Get the first day of the month
#     # Ensure year and month are integers
#     year = int(year)
#     month = int(month)
#     first_day = datetime(year, month, 1)
    
#     # Find the first Friday
#     first_friday = first_day + timedelta(days=(4 - first_day.weekday() + 7) % 7)
    
#     # Generate Fridays for the month
#     fridays = []
#     current_friday = first_friday
#     while current_friday.month == month:
#         fridays.append(current_friday.day)
#         current_friday += timedelta(weeks=1)
    
#     return fridays


# def calculate_report_score(report_row, result,  year ,month,empty_sheets_file1= [], high_similarity_sheet_names=[], missed_data='m'):
#     # Initialize scoring components
#     uploaded = "NM"
#     name = "NM"
#     day_score = 100
#     place = "NM"
#     meta = "NM"
#     compressed = "NM"
#     print(result)
#     if report_row is not None and not report_row.empty and result["File Name"]!='Not Found':
#         uploaded = "M"
#         name = "M"
#         print(result)
#         # Extract the due date and day created
#         due_date_day = report_row["Day"]  # This is the due date from the database
#         day_created = result["day Created"]  # This is the day created from the API
#         due_week =report_row["Due Date Week"]
#         # Calculate day score based on the difference
   
#         # Check folder name for place evaluation
#         if report_row["Frequency"]=="Monthly":
#             if "Monthly Reports" in result["Folder Name"]:
#                   place = "M"
#             if due_date_day < day_created:
#                  day_score -= 5 * (day_created - due_date_day)
        
        

#         if report_row["Frequency"]=="Weekly":
#             if "Weekly Reports" in result["Folder Name"]:
#                 # Metadata evaluation
#                 place = "M"
#             fridays = get_fridays(year, month)  # Get the dynamic Fridays
#             if due_week == "Week 1" and day_created > fridays[0]:
#                 print('week1')
#                 day_score -= 5 * (day_created - fridays[0])
#             elif due_week == "Week 2" and day_created > fridays[1]:
#                 day_score -= 5 * (day_created - fridays[1])
#                 print('week2')
#             elif due_week ==  "Week 3" and day_created > fridays[2]:
#                 day_score -= 5 * (day_created - fridays[2])
#                 print('week3')


#         # Similar content evaluation
#         similar_content = "NM" if high_similarity_sheet_names else "M"
            
#         # Calculate final score
#         final_score = calculate_final_score(
#             uploaded=uploaded,
#             day_score=day_score,
#             name=name,
#             compressed=compressed,
#             metadata=meta,
#             place=place,
#             missed_data=missed_data,
#             similar_content=similar_content
#         )
        
#         # Adjust the final score based on missed data
        
#         return {
#             'Report Name': report_row['Report Name'],
#             'Uploaded': uploaded,
#             'Day Score': day_score,
#             'Place': place,
#             'Metadata': meta,
#             'Similar Content': similar_content,
#             'Missed Data': missed_data,
#             'Name': name,
#             'Compressed': compressed,
#             'Final Score': final_score
#         }

#     return {
#         'Report Name': report_row['Report Name'],
#         'Uploaded': "NM",
#         'Day Score': 0,
#         'Place': "NM",
#         'Metadata': "NM",
#         'Similar Content': "NM",
#         'Missed Data': "NM",
#         'Name': "NM",
#         'Compressed': "NM",
#         'Final Score': 0
#     }