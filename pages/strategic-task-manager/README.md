# 🎯 Strategic Task Manager

**One page where leaders, the strategy office and executive assistants follow every strategic objective down to its tasks, updates and comments.** It's a single-page app embedded in SharePoint Online, with no servers to run: everything is read and written through the SharePoint REST API.

![SharePoint](https://img.shields.io/badge/SharePoint-REST%20API-038387)
![JavaScript](https://img.shields.io/badge/JavaScript-jQuery-F7DF1E?logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-datalabels-FF6384?logo=chartdotjs&logoColor=white)
![Size](https://img.shields.io/badge/Single%20file-~7k%20lines-5A48C2)

---

## Data architecture

```mermaid
erDiagram
    "Strategy Objective Main List" ||--o{ "Strategy Objective" : groups
    "Strategy Objective" ||--o{ "Strategy Objective Tasks" : "broken into"
    "Strategy Objective Tasks" ||--o{ "Strategy Objective Task Updates" : "monthly update"
    "Strategy Objective Tasks" ||--o{ "Strategy Objective Comments" : discussion
    "Strategy Leaders Objectives Positions" ||--o{ "Strategy Objective" : owns
    "Strategy Objective" ||--o{ "Strategy Objective Leaders Notes" : "leader notes"
    KPIs ||--o{ "Strategy Objective Tasks" : measures
```

Bulk uploads are stored in the **Strategy Objective Bulk Data** library.

## How the page works

```mermaid
flowchart TB
    L[Page loads] --> ME[_api/web/currentuser<br/>+ user profile]
    ME --> ROLE{Who is this?}
    ROLE -->|Admin| ALL[See and edit everything]
    ROLE -->|Strategy office| DEP[Only assigned departments]
    ROLE -->|Executive assistant| LEAD[Only the leaders they support]
    ROLE -->|Leader| OWN[Own objectives]
    ALL & DEP & LEAD & OWN --> DATA[Load objectives, tasks,<br/>updates, comments]
    DATA --> H[buildHierarchy<br/>objective → task]
    H --> UI[Cards · trend · hierarchy ·<br/>focus view · data-quality flags]
    UI -->|post update / comment /<br/>edit task| W[REST write with<br/>request digest]
```

## Features

| Area | What the user gets |
|---|---|
| **Status cards** | Done on time · done late · late · in progress · at risk, calculated by `determineTaskStatus` from due dates and updates |
| **Monthly performance trend** | Chart.js line of completion over the year |
| **Objective → task hierarchy** | Expandable sections with KPI and metrics per task |
| **Task pop-up** | Basic info, KPI & metrics, updates and comments tabs. Edit mode only for permitted users (`canAdminEditTask`) |
| **Focus view** | The tasks that need attention now |
| **Data-quality cards** | Tasks missing an owner, a date or an update |
| **Bulk upload** | Load many tasks from Excel into the bulk-data library |
| **Strategic Assistant** | Guided help panel for first-time users |

## Files

| File | |
|---|---|
| `index.html` | The current app (HTML, CSS and JavaScript in one file, to embed in a SharePoint page) |
| `admin-portal-earlier-version.html` | The first admin-portal version, kept to show how the design evolved |

## Deploy

1. Create the lists above (or change the list names at the top of the script).
2. Upload `index.html` to *Site Assets*.
3. Add an **Embed** web part to a modern page and point it to the file.

---

[← Back to SharePoint & M365 Solutions](../../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
