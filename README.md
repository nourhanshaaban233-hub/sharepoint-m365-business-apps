# 🧩 SharePoint & Microsoft 365 Solutions

Custom SharePoint Online applications, automation and integrations I built for a multi-entity healthcare group. They replace manual follow-up with live pages, automatic scoring and governed document flows.

![SharePoint](https://img.shields.io/badge/SharePoint-REST%20API-038387)
![SPFx](https://img.shields.io/badge/SPFx-TypeScript-3178C6?logo=typescript&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-jQuery%20%7C%20Chart.js-F7DF1E?logo=javascript&logoColor=black)
![Flask](https://img.shields.io/badge/Python-Flask-000000?logo=flask&logoColor=white)
![SQL Server](https://img.shields.io/badge/SQL%20Server-T--SQL-CC2927?logo=microsoftsqlserver&logoColor=white)
![PowerShell](https://img.shields.io/badge/PowerShell-PnP-5391FE?logo=powershell&logoColor=white)

> **Sanitised for publication.** Tenant and site addresses, environment/app IDs, people, e-mail addresses and every data file were removed or replaced (`contoso.sharepoint.com`, `user01@contoso.com`, `Department 01`). Credentials are read from environment variables. No production data is included.

---

## What's inside

| Folder | Solution | Stack |
|---|---|---|
| [`report-compliance-evaluator/`](report-compliance-evaluator) | **Report Compliance Evaluator**: scores every department's monthly report submissions automatically (on time, right place, right name, metadata, no empty sheets, no copy-paste from last month) | Python · Flask · SharePoint REST (Office365-REST-Python-Client) · SQL Server · pandas |
| [`pages/strategic-task-manager/`](pages/strategic-task-manager) | **Strategic Task Manager**: objectives → tasks hierarchy with live status, monthly performance trend, updates, comments, bulk upload and role-based views | SharePoint REST · JavaScript · Chart.js · html2canvas |
| [`pages/smart-document-uploader/`](pages/smart-document-uploader) | **Smart Document Uploader**: detects which report a file is from its name (fuzzy match), proposes the standard file name and metadata, and uploads it to the right library and folder | SharePoint REST · JavaScript |
| [`pages/site-analytics/`](pages/site-analytics) | **Strategy Analytics**: leaders' submission compliance per month, department summaries, objective → project → KPI hierarchy, export table as image | SharePoint REST · Chart.js |
| [`governance-calendar/`](governance-calendar) | **Governance Compliance Calendar**: renders a SharePoint list as a status-coloured calendar, with a diagnostic script for list discovery | JavaScript (SiteAssets embed) |
| [`spfx/custom-upload-command-set/`](spfx/custom-upload-command-set) | **SPFx list command set**: adds an *Upload* button to document libraries that opens the Smart Uploader in a dialog | SharePoint Framework · TypeScript |
| [`pages/powerbi-semantic-model-test/`](pages/powerbi-semantic-model-test) | Connection tester for a Power BI semantic model: REST `executeQueries` and embed | Power BI REST API |
| [`powershell/`](powershell) | `Export-TermStore.ps1`: exports the managed-metadata Term Store with its full hierarchy to CSV, used to audit taxonomy against master data | PnP PowerShell |

📖 **Every solution has its own README** with an architecture diagram, features and deploy steps:
[Compliance Evaluator](report-compliance-evaluator/README.md) · [Strategic Task Manager](pages/strategic-task-manager/README.md) · [Smart Uploader](pages/smart-document-uploader/README.md) · [Strategy Analytics](pages/site-analytics/README.md) · [Governance Calendar](governance-calendar/README.md) · [SPFx Upload Button](spfx/custom-upload-command-set/README.md) · [Power BI Connection Tester](pages/powerbi-semantic-model-test/README.md) · [Term Store Export](powershell/README.md)

### How the solutions fit together

```mermaid
flowchart LR
    BTN[SPFx Upload button] --> UPL[Smart Document Uploader]
    UPL -->|standard name + metadata| LIB[(Department libraries)]
    LIB --> EVAL[Report Compliance Evaluator<br/>score / 100]
    TS[Term Store export] -.audits.-> LIB
    LISTS[(Strategy lists)] --> STM[Strategic Task Manager]
    LISTS --> AN[Strategy Analytics]
    GOV[(Governance list)] --> CAL[Governance Calendar]
    EVAL & AN --> PBI[Power BI dashboards]
    PBT[Power BI connection tester] -.validates.-> PBI
```

---

## 1 · Report Compliance Evaluator

Every department must upload its periodic reports to an agreed SharePoint library and folder, on time, with the agreed name and metadata. Checking this by hand across dozens of reports took days each month. This app does it in minutes and gives every report a **compliance score out of 100**.

```mermaid
flowchart LR
    U[Reviewer signs in] --> A[Flask app]
    A --> DB[(SQL Server<br/>report reference:<br/>name · frequency · due day ·<br/>site · library · folder)]
    A --> SP[SharePoint Online<br/>REST API]
    SP --> F[Files + metadata<br/>for the target month]
    DB --> M{Match each expected report<br/>to an uploaded file}
    F --> M
    M -->|fuzzy name match<br/>+ week / month bonus| S[Score components]
    S --> R[Results page<br/>per group · per region<br/>score out of 100]
```

### Scoring model

| Component | Weight | How it is checked |
|---|---|---|
| Uploaded | **30** | An expected report has a matching file in the month (fuzzy match ≥ 0.45–0.50, with bonuses when the file name contains the right week or month) |
| On time | **30** | Days late against the due day, **counting working days only** (Fridays excluded) |
| Missing data | **10** | Sheets that are empty compared with the report template |
| Not copied from last month | **10** | Sheet-by-sheet similarity with the previous month's file. A near-identical sheet means stale data |
| Correct name | **5** | The file follows the naming convention |
| Correct place | **5** | Saved in the agreed library and folder |
| Metadata complete | **5** | Required library columns filled in |
| Not compressed | **5** | A real file, not a zip |

**Run it:**
```bash
cd report-compliance-evaluator
pip install flask pyodbc pandas openpyxl Office365-REST-Python-Client
set DB_SERVER=... & set DB_NAME=Reports & set DB_USER=... & set DB_PASSWORD=... & set FLASK_SECRET_KEY=...
python app.py
```

> **Next version:** replace user-password sign-in with an Entra ID app registration (app-only, certificate) and Microsoft Graph, so no user credentials are ever held in the session.

---

## 2 · Strategic Task Manager (SharePoint page)

A single-page app embedded in SharePoint that turns three lists (**Objectives**, **Tasks**, **Task Updates**) into a management cockpit.

```mermaid
flowchart TB
    subgraph Lists["SharePoint lists"]
        O[Objectives] --> T[Tasks] --> UP[Task updates & comments]
    end
    Lists --> P[Strategic Task Manager page]
    P --> C1[Status cards<br/>done on time · done late ·<br/>late · in progress · at risk]
    P --> C2[Monthly performance trend]
    P --> C3[Objective → task hierarchy<br/>with KPI & metrics]
    P --> C4[Updates, comments,<br/>edit with permissions]
    P --> C5[Bulk upload from Excel]
    P --> C6[Data-quality flags]
    R[Role rules<br/>admins · strategy office ·<br/>assistants per leader] --> P
```

- **Role-based views:** admins edit everything. Strategy-office members see only their assigned departments. Executive assistants see the leaders they support.
- **Data-quality cards** flag tasks with missing owners, dates or updates.
- **Guided tour** for first-time users.

## 3 · Smart Document Uploader

Users drop a file. The page **guesses which report it is** by fuzzy-matching the file name against the *Report Calendar Reference* list, shows a confidence indicator, builds the standard file name and metadata, checks for duplicates, then uploads to the right library through the SharePoint REST API. The SPFx command set puts this uploader behind an **Upload** button in every library.

## 4 · Governance Compliance Calendar

A lightweight script embedded in a page from *SiteAssets*. It reads the governance schedule from a SharePoint list, works out each item's status (upcoming / due / overdue / done) and renders a colour-coded calendar. `gov-calendar-diagnostic.js` lists a site's lists and columns to make setup quick.

---

## Governance architecture (context)

These solutions sit on a SharePoint & Teams governance model that I designed and that is live in production:
- One **site per department**, with a standard library and folder structure driven by a central **report reference**.
- **Managed metadata** (Term Store) aligned to master data in Dataverse.
- **Provisioning and compliance scanning** with PnP PowerShell.
- **Power BI** dashboards tracking governance and submission compliance.

---

**Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
