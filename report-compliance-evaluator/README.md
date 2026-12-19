# ✅ Report Compliance Evaluator

**Did every department upload the right report, to the right place, on time, with real new data?** This Flask app checks hundreds of SharePoint uploads against a reference database and gives each report a **compliance score out of 100**. Before it, the check was done by hand and took days every month.

![Python](https://img.shields.io/badge/Python-Flask-000000?logo=flask&logoColor=white)
![SharePoint](https://img.shields.io/badge/SharePoint-REST%20API-038387)
![SQL Server](https://img.shields.io/badge/SQL%20Server-T--SQL-CC2927?logo=microsoftsqlserver&logoColor=white)
![pandas](https://img.shields.io/badge/pandas-openpyxl-150458?logo=pandas)

---

## The problem

Each department submits periodic reports (weekly, monthly, quarterly) to an agreed SharePoint site, library and folder. The governance office had to confirm, for every expected report:

- Was it uploaded at all, and how late?
- Is it named correctly and stored in the right place, with its metadata filled in?
- Does it contain data, or is it an empty template, or last month's file re-uploaded?

## Architecture

```mermaid
flowchart LR
    subgraph Reference["SQL Server · Reports DB"]
        D[Departments] --- BU[BusinessUnits] --- RG[Regions]
        GR[GroupReports] --- L[Links]
        RR[RegionReports] --- DL[DocumentLibraries]
        BR[BusinessUnitReports]
    end
    U([Reviewer]) -->|pick year & month| APP[Flask app<br/>app.py]
    APP -->|expected reports<br/>+ due day + location| Reference
    APP -->|Office365-REST-Python-Client| SP[(SharePoint Online<br/>libraries & folders)]
    SP -->|files + metadata| MATCH[utils.py<br/>fuzzy file matching]
    MATCH --> SCORE[score_utils.py<br/>8-part score]
    SP -->|download current &<br/>previous month| CMP[sharepoint_utils.py<br/>empty-sheet & copy check]
    CMP --> SCORE
    SCORE --> RES[Results page<br/>per group · per region]
```

## How a report is scored

```mermaid
flowchart TB
    E[Expected report<br/>name · frequency · due day] --> F{Matching file<br/>this month?}
    F -->|no| Z[Score 0 · Missing]
    F -->|yes| C1[Uploaded +30]
    C1 --> C2[On time +30<br/>working days late,<br/>Fridays excluded]
    C2 --> C3[Has data +10<br/>no empty sheets vs template]
    C3 --> C4[New data +10<br/>sheets not copied<br/>from last month]
    C4 --> C5[Name +5 · Place +5 ·<br/>Metadata +5 · Not zipped +5]
    C5 --> T[Total / 100]
```

| Component | Points | How the code checks it |
|---|---|---|
| Uploaded | 30 | `find_most_similar_file`: fuzzy name similarity ≥ 0.45–0.50, plus a 0.20 bonus when the file name contains the right week or month |
| On time | 30 | `count_non_friday_days`: working days between due day and upload |
| Missing data | 10 | `check_empty_sheets_based_on_template` |
| Not copied | 10 | `compare_excel_files`: sheet-by-sheet similarity with the previous month's file |
| Correct name / place / metadata / not compressed | 5 each | Naming rule, library + folder match, required columns filled, not a zip |

## Files

| File | Role |
|---|---|
| `app.py` | Flask routes: `/` (sign-in and period), `/reports`, `/evaluate_reports` |
| `utils.py` | Frequency filtering, fuzzy matching, SharePoint metadata reading, group and region processing |
| `score_utils.py` | Working-day maths and the scoring model |
| `sharepoint_utils.py` | SharePoint context, file download, Excel sheet comparison |
| `reports_query.sql` | Schema of the reference database (8 tables) |
| `templates/`, `static/` | Results pages and styling |

## Run it

```bash
pip install flask pyodbc pandas openpyxl Office365-REST-Python-Client
set DB_SERVER=...  & set DB_NAME=Reports & set DB_USER=... & set DB_PASSWORD=... & set FLASK_SECRET_KEY=...
python app.py
```

All connection settings come from environment variables. No server names or credentials are stored in the code.

## Next version

- Replace user-password sign-in with an **Entra ID app registration** (certificate, app-only) and **Microsoft Graph**.
- Save scores to a table so Power BI can show compliance trends.

---

[← Back to SharePoint & M365 Solutions](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
