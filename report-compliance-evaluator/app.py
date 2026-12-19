from flask import Flask, render_template, request, redirect, url_for, session
import pyodbc
import pickle
import pandas as pd
from sharepoint_utils import (
    download_file_from_sharepoint,
    compare_excel_files,
    check_empty_sheets_based_on_template

)
import warnings
warnings.filterwarnings("ignore")


from utils import process_region_report , process_group_report, process_report  # Import from your utility module

import os

app = Flask(__name__)
app.secret_key = os.environ.get("FLASK_SECRET_KEY", "change-me")
from score_utils import (
  calculate_report_score
)

# Database connection details (set these as environment variables; never commit real values)
username = os.environ.get("DB_USER", "")
password = os.environ.get("DB_PASSWORD", "")
server = os.environ.get("DB_SERVER", "localhost")
dbname = os.environ.get("DB_NAME", "Reports")



def get_db_connection():
    return pyodbc.connect(
        f'DRIVER={{ODBC Driver 17 for SQL Server}};'
        f'SERVER={server};'
        f'DATABASE={dbname};'
        f'UID={username};'
        f'PWD={password}'
    )

from flask import session
import pickle

@app.route('/', methods=['GET', 'POST'])
def index():
    group_reports = []
    region_reports = []
    business_unit_reports = []
    business_units = []
    departments = []
    regions = []
 
    conn = get_db_connection()
    cursor = conn.cursor()

    # Fetch dropdown data for both GET and POST
    cursor.execute("SELECT DISTINCT business_unit_name FROM BusinessUnits")
    business_units = cursor.fetchall()
    cursor.execute("SELECT DISTINCT department_name FROM Departments")
    departments = cursor.fetchall()
    cursor.execute("SELECT DISTINCT region_name FROM Regions")
    regions = cursor.fetchall()

    if request.method == 'POST':
        level = request.form.get('level')
        bu_name = request.form.get('bu_name', None)
        ret_department_name= request.form.get('department_id', None)
        ret_region_name = request.form.get('region_id', None)
        username=request.form.get('username', None)
        password=request.form.get('password', None)
        session['password']=password
        session['username']=username

        conn = get_db_connection()
        cursor = conn.cursor()
        

        if level == 'All' or level == 'Group':
            query_group = """
                SELECT
                    gr.report_name,
                    gr.file_type,
                    gr.due_date_day,
                    gr.due_date_week,
                    gr.frequency,
                    dl.library_name AS library_name,
                    l.link_url AS link_url,
                    d.department_name AS department_name
                FROM GroupReports gr
                LEFT JOIN DocumentLibraries dl ON gr.library_id = dl.library_id
                LEFT JOIN Links l ON dl.link_id = l.link_id
                LEFT JOIN Departments d ON gr.department_id = d.department_id
                WHERE d.department_name = ?
            """
            cursor.execute(query_group, (ret_department_name,))

            group_reports = cursor.fetchall()
            

        if level == 'All' or level == 'Region':
            query_region =  """
                SELECT
                    rr.report_name,
                    rr.file_type,
                    rr.due_date_day,
                    rr.due_date_week,
                    rr.frequency,
                    dl.library_name AS library_name,
                    l.link_url AS link_url,
                    d.department_name AS department_name,
                    r.region_name AS region_name
                FROM RegionReports rr
                LEFT JOIN DocumentLibraries dl ON rr.library_id = dl.library_id
                LEFT JOIN Links l ON dl.link_id = l.link_id
                LEFT JOIN Departments d ON rr.department_id = d.department_id
                LEFT JOIN Regions r ON rr.region_id = r.region_id
                WHERE d.department_name = ? AND r.region_name = ?
            """
            cursor.execute(query_region, (ret_department_name, ret_region_name))

            region_reports = cursor.fetchall()

        if level == 'All' or level == 'BU':
            if bu_name and bu_name != "All":
                query_bu = """
                    SELECT
                        bur.report_name,
                        bur.file_type,
                        bur.due_date_day,
                        bur.due_date_week,
                        bur.frequency,
                        dl.library_name AS library_name,
                        l.link_url AS link_url,
                        d.department_name AS department_name,
                        r.region_name AS region_name,
                        bu.business_unit_name AS business_unit_name
                    FROM BusinessUnitReports bur
                    LEFT JOIN DocumentLibraries dl ON bur.library_id = dl.library_id
                    LEFT JOIN Links l ON dl.link_id = l.link_id
                    LEFT JOIN Departments d ON bur.department_id = d.department_id
                    LEFT JOIN Regions r ON bur.region_id = r.region_id
                    LEFT JOIN BusinessUnits bu ON bur.business_unit_id = bu.business_unit_id
                    WHERE bu.business_unit_name = ? AND d.department_name = ? AND r.region_name = ?
                """
                cursor.execute(query_bu, (bu_name, ret_department_name, ret_region_name))
            else:
                query_bu_all = """
                    SELECT
                        bur.report_name,
                        bur.file_type,
                        bur.due_date_day,
                        bur.due_date_week,
                        bur.frequency,
                        dl.library_name AS library_name,
                        l.link_url AS link_url,
                        d.department_name AS department_name,
                        r.region_name AS region_name,
                        bu.business_unit_name AS business_unit_name
                    FROM BusinessUnitReports bur
                    LEFT JOIN DocumentLibraries dl ON bur.library_id = dl.library_id
                    LEFT JOIN Links l ON dl.link_id = l.link_id
                    LEFT JOIN Departments d ON bur.department_id = d.department_id
                    LEFT JOIN Regions r ON bur.region_id = r.region_id
                    LEFT JOIN BusinessUnits bu ON bur.business_unit_id = bu.business_unit_id
                    WHERE d.department_name = ? AND r.region_name = ?
                """
                cursor.execute(query_bu_all, (ret_department_name, ret_region_name))

            business_unit_reports = cursor.fetchall()

        # Store in session
        session['group_reports'] = pickle.dumps(group_reports)
        session['region_reports'] = pickle.dumps(region_reports)
        session['business_unit_reports'] = pickle.dumps(business_unit_reports)

        conn.close()

        return redirect('/reports')

    return render_template(
        'index.html',
        group_reports=group_reports,
        region_reports=region_reports,
        business_unit_reports=business_unit_reports,
        business_units=business_units,
        departments=departments,
        regions=regions
    )

@app.route('/reports')
def reports():
    group_reports = session.get('group_reports')
    region_reports = session.get('region_reports')
    business_unit_reports = session.get('business_unit_reports')

    if group_reports:
        group_reports = pickle.loads(group_reports)
        print(group_reports)
    if region_reports:
        region_reports = pickle.loads(region_reports)
    if business_unit_reports:
        business_unit_reports = pickle.loads(business_unit_reports)

  
    return render_template(
        'reports.html',
        group_reports=group_reports,
        region_reports=region_reports,
        business_unit_reports=business_unit_reports
    )

@app.route('/evaluate_reports', methods=['POST'])
def evaluate_reports():
    # Get username and password
    USERNAME = session.get('username')
    PASSWORD = session.get('password')
    
    # Initialize empty DataFrames
    group_files_df = pd.DataFrame()
    group_scores_df = pd.DataFrame()
    region_files_df = pd.DataFrame()
    region_scores_df = pd.DataFrame()
    high_similarity_sheet_names=[]
    empty_sheets_file1=[]
    not_found_sheets=[]
    # Evaluation Month and Year 
    month_num = request.form.get('month_num')
    year = request.form.get('year')
    month_str = request.form.get('month_str')

    # Load group level data from the session
    group_reports_bytes = session.get('group_reports')
    if group_reports_bytes:
        group_reports = pickle.loads(group_reports_bytes)
        rows_as_tuples_group = [tuple(row) for row in group_reports]
        columns_gp = ['Report Name', 'File Type', 'Day', 'Due Date Week', 'Frequency', 'Document Library', 'URL', 'Department']
        group_reports_df = pd.DataFrame(rows_as_tuples_group, columns=columns_gp)
        if not group_reports_df.empty:
            context_group = process_group_report(group_reports_df, year, month_num, USERNAME, PASSWORD, month_str)
            group_files_df=context_group.get('group_files_df')
            group_scores_df=context_group.get('group_scores_df')
            high_similarity_sheet_names = context_group.get('high_similarity_sheet_names', [])
            empty_sheets_file1 = context_group.get('empty_sheets', {})
            not_found_sheets = context_group.get('not_found_sheets', {})
        else:
            high_similarity_sheet_names = []
            empty_sheets_file1 = {}
            not_found_sheets = {}

    # Load Region level data from the session
    region_reports_bytes = session.get('region_reports')
    if region_reports_bytes:
        region_reports = pickle.loads(region_reports_bytes)
        rows_as_tuples_rg = [tuple(row) for row in region_reports]
        columns_rg = ['Report Name', 'File Type', 'Day', 'Due Date Week', 'Frequency', 'Document Library', 'URL', 'Department', 'Region Name']
        region_reports_df = pd.DataFrame(rows_as_tuples_rg, columns=columns_rg)
        if not region_reports_df.empty:
            context_region = process_region_report(region_reports_df, year, month_num, USERNAME, PASSWORD, month_str, group_files_df)
            region_files_df = context_region.get('region_files_df')
            region_scores_df = context_region.get('region_scores_df')
            region_high_similarity_sheet_names = context_region.get('high_similarity_sheet_names', [])
            region_empty_sheets = context_region.get('empty_sheets', {})
            region_not_found_sheets = context_region.get('not_found_sheets', {})
        else:
            region_high_similarity_sheet_names = []
            region_empty_sheets = {}
            region_not_found_sheets = {}
    print("Group Files DataFrame:")
    print(group_files_df)
    print("Group Scores DataFrame:")
    print(group_scores_df)
    print("Region Files DataFrame:")
    print(region_files_df)
    print("Region Scores DataFrame:")
    print(region_scores_df)

    # Prepare context for rendering in the template
    context = {
        'month_num': month_num,
        'year': year,
        'month_str': month_str,
        'group_files_df': group_files_df,
        'group_scores_df': group_scores_df,
        'high_similarity_sheet_names': high_similarity_sheet_names,
        'empty_sheets': empty_sheets_file1,
        'not_found_sheets': not_found_sheets,
        'region_files_df': region_files_df,
        'region_scores_df': region_scores_df,
        'region_high_similarity_sheet_names': region_high_similarity_sheet_names,
        'region_empty_sheets': region_empty_sheets,
        'region_not_found_sheets': region_not_found_sheets,
    }

    return render_template('evaluation_results.html', **context)

if __name__ == '__main__':
    app.run(debug=True)
