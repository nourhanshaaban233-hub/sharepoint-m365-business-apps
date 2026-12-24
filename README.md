# 🧩 SharePoint and Microsoft 365 Solutions

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/overview-dark.svg">
  <img src="assets/overview-light.svg" width="480" alt="SharePoint pages and tools that replace manual follow-up. Department homepage with buttons to upload, request and approve reports, above the main folders. 9 solutions, 2 live demos. 100 points to score every report.">
</picture>
</p>

Nine SharePoint tools I built for a healthcare group. They help teams upload the right report, find documents, see what is due and keep every site in order.

- **Problem:** Reports arrived late, in the wrong place or with the wrong name, and checking them by hand took days every month.
- **What I did:** Built one homepage for every department, a smart uploader, a task manager, an app that scores each report, and a report that checks every site.
- **Result:** Every report gets a score out of 100 automatically, and the check now takes minutes instead of days.

**[▶ Try the live homepage](https://nourhanshaaban233-hub.github.io/sharepoint-m365-business-apps/department-workspace-homepage/prototype.html)** · **[Guided tour](https://nourhanshaaban233-hub.github.io/sharepoint-m365-business-apps/department-workspace-homepage/prototype.html?tour)** · **[▶ Try the governance report](https://nourhanshaaban233-hub.github.io/sharepoint-m365-business-apps/sharepoint-governance-report/prototype.html)** · [See all nine solutions](#whats-inside) · **[Technical guide](TECHNICAL.md)**

*SharePoint REST, SPFx, JavaScript, Python, Flask, SQL Server, Microsoft Graph, PowerShell*

> **Work project.** The logic and structure are real. Company names, addresses, people and data were removed.

---

## What's inside

| Folder | Solution | Stack |
|---|---|---|
| [`department-workspace-homepage/`](department-workspace-homepage) | **Department Workspace Homepage · Smart Content Hub**: one data-driven homepage template for every department, with report upload and naming, folders, recent documents, a due-report calendar, quick links and analytics. [▶ Live prototype](https://nourhanshaaban233-hub.github.io/sharepoint-m365-business-apps/department-workspace-homepage/prototype.html) | SharePoint · JavaScript · Dataverse |
| [`report-compliance-evaluator/`](report-compliance-evaluator) | **Report Compliance Evaluator**: scores every department's monthly report submissions automatically (on time, right place, right name, metadata, no empty sheets, no copy-paste from last month) | Python · Flask · SharePoint REST (Office365-REST-Python-Client) · SQL Server · pandas |
| [`sharepoint-governance-report/`](sharepoint-governance-report) | **SharePoint Governance Report**: reads every site of about 30 departments, gives each one a risk score out of 100 with its reasons, and tags every file by phase (Plan, Do, Check, Act), process and type. Writes a dashboard and an Excel workbook. [▶ Live demo](https://nourhanshaaban233-hub.github.io/sharepoint-m365-business-apps/sharepoint-governance-report/prototype.html) | Python · Microsoft Graph · openpyxl · JavaScript |
| [`pages/strategic-task-manager/`](pages/strategic-task-manager) | **Strategic Task Manager**: objectives → tasks hierarchy with live status, monthly performance trend, updates, comments, bulk upload and role-based views | SharePoint REST · JavaScript · Chart.js · html2canvas |
| [`pages/smart-document-uploader/`](pages/smart-document-uploader) | **Smart Document Uploader**: detects which report a file is from its name (fuzzy match), proposes the standard file name and metadata, and uploads it to the right library and folder | SharePoint REST · JavaScript |
| [`pages/site-analytics/`](pages/site-analytics) | **Strategy Analytics**: leaders' submission compliance per month, department summaries, objective → project → KPI hierarchy, export table as image | SharePoint REST · Chart.js |
| [`governance-calendar/`](governance-calendar) | **Governance Compliance Calendar**: renders a SharePoint list as a status-coloured calendar, with a diagnostic script for list discovery | JavaScript (SiteAssets embed) |
| [`spfx/custom-upload-command-set/`](spfx/custom-upload-command-set) | **SPFx list command set**: adds an *Upload* button to document libraries that opens the Smart Uploader in a dialog | SharePoint Framework · TypeScript |
| [`powershell/`](powershell) | `Export-TermStore.ps1`: exports the managed-metadata Term Store with its full hierarchy to CSV, used to audit taxonomy against master data | PnP PowerShell |

📖 **Every solution has its own README** with an architecture diagram, features and deploy steps:
[Department Workspace Homepage](department-workspace-homepage/README.md) · [Compliance Evaluator](report-compliance-evaluator/README.md) · [SharePoint Governance Report](sharepoint-governance-report/README.md) · [Strategic Task Manager](pages/strategic-task-manager/README.md) · [Smart Uploader](pages/smart-document-uploader/README.md) · [Strategy Analytics](pages/site-analytics/README.md) · [Governance Calendar](governance-calendar/README.md) · [SPFx Upload Button](spfx/custom-upload-command-set/README.md) · [Term Store Export](powershell/README.md)

### How the solutions fit together

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    BTN[SPFx Upload button] --> UPL[Smart Document Uploader]
    UPL -->|standard name + metadata| LIB[(Department libraries)]
    LIB --> EVAL[Report Compliance Evaluator<br/>score / 100]
    LIB --> GR[SharePoint Governance Report<br/>site risk + file tags]
    TS[Term Store export] -.audits.-> LIB
    LISTS[(Strategy lists)] --> STM[Strategic Task Manager]
    LISTS --> AN[Strategy Analytics]
    GOV[(Governance list)] --> CAL[Governance Calendar]
    EVAL & AN --> PBI[Power BI dashboards]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class BTN,AN c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class UPL,GOV c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class LIB,CAL c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class EVAL,PBI,GR c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class TS c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class LISTS c5
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class STM c6
```

## 1 · Report Compliance Evaluator

Every department must upload its periodic reports to an agreed SharePoint library and folder, on time, with the agreed name and metadata. Checking this by hand across dozens of reports took days each month. This app does it in minutes and gives every report a **compliance score out of 100**.

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    U[Reviewer signs in] --> A[Flask app]
    A --> DB[(SQL Server<br/>report reference:<br/>name · frequency · due day ·<br/>site · library · folder)]
    A --> SP[SharePoint Online<br/>REST API]
    SP --> F[Files + metadata<br/>for the target month]
    DB --> M{Match each expected report<br/>to an uploaded file}
    F --> M
    M -->|fuzzy name match<br/>+ week / month bonus| S[Score components]
    S --> R[Results page<br/>per group · per region<br/>score out of 100]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class U,R c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class A c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class DB c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class SP c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class F c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class M c5
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class S c6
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
| Metadata complete | **5** | Required library columns filled in. *Planned: gives 0 in the published version* |
| Not compressed | **5** | A real file, not a zip. *Planned: gives 0 in the published version* |

**Run it:**
```bash
cd report-compliance-evaluator
pip install flask pyodbc pandas openpyxl Office365-REST-Python-Client
set DB_SERVER=... & set DB_NAME=Reports & set DB_USER=... & set DB_PASSWORD=... & set FLASK_SECRET_KEY=...
python app.py
```

> **Next version:** replace user-password sign-in with an Entra ID app registration (app-only, certificate) and Microsoft Graph, so no user credentials are ever held in the session.

## 2 · Strategic Task Manager (SharePoint page)

A single-page app embedded in SharePoint that turns three lists (**Objectives**, **Tasks**, **Task Updates**) into a management cockpit.

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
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
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class O,T,UP,C6 c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class P,R c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class C1 c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class C2 c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class C3 c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class C4 c5
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class C5 c6
    style Lists fill:#F4F7FB,stroke:#B8C4D6,stroke-width:1px,color:#33415C
```

- **Role-based views:** admins edit everything. Strategy-office members see only their assigned departments. Executive assistants see the leaders they support.
- **Data-quality cards** flag tasks with missing owners, dates or updates.
- **Guided tour** for first-time users.

## 3 · Smart Document Uploader

Users drop a file. The page **guesses which report it is** by fuzzy-matching the file name against the *Report Calendar Reference* list, shows a confidence indicator, builds the standard file name and metadata, checks for duplicates, then uploads to the right library through the SharePoint REST API. The SPFx command set puts this uploader behind an **Upload** button in every library.

## 4 · Governance Compliance Calendar

A lightweight script embedded in a page from *SiteAssets*. It reads the governance schedule from a SharePoint list, works out each item's status (upcoming / due / overdue / done) and renders a colour-coded calendar. `gov-calendar-diagnostic.js` lists a site's lists and columns to make setup quick.

## 5 · SharePoint Governance Report

A Python report that reads every site of about 30 departments. It answers two questions: **which sites need help first**, and **what kind of work is inside them**.

<p align="center"><a href="https://nourhanshaaban233-hub.github.io/sharepoint-m365-business-apps/sharepoint-governance-report/prototype.html"><img src="sharepoint-governance-report/prototype-overview.png" width="620" alt="The governance report: 161 sites, compliance and empty folders for each department"></a></p>

Each site gets a risk score from missing details, empty folders and last activity. Each file gets three tags: phase, process and type. **[Start the guided tour](https://nourhanshaaban233-hub.github.io/sharepoint-m365-business-apps/sharepoint-governance-report/prototype.html?tour)** · [How it works](sharepoint-governance-report/TECHNICAL.md)

## Governance architecture (context)

These solutions sit on a SharePoint & Teams governance model that I designed and that is live in production:
- One **site per department**, with a standard library and folder structure driven by a central **report reference**.
- **Managed metadata** (Term Store) aligned to master data in Dataverse.
- **Provisioning and compliance scanning** with PnP PowerShell.
- **Power BI** dashboards tracking governance and submission compliance.

---

**Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221) · [More projects](https://github.com/nourhanshaaban233-hub)
