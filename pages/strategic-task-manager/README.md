# 🎯 Strategic Task Manager

**One page where leaders, the strategy office and executive assistants follow every strategic objective down to its tasks, updates and comments.** It's a single-page app embedded in SharePoint Online, with no servers to run: everything is read and written through the SharePoint REST API.

![SharePoint](https://img.shields.io/badge/SharePoint-REST%20API-038387)
![JavaScript](https://img.shields.io/badge/JavaScript-jQuery-F7DF1E?logo=javascript&logoColor=black)
![Chart.js](https://img.shields.io/badge/Chart.js-datalabels-FF6384?logo=chartdotjs&logoColor=white)
![Size](https://img.shields.io/badge/Single%20file-~7k%20lines-5A48C2)

---

## Data architecture

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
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
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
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
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class L,DATA c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class ME,H c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class ROLE,UI c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class ALL,W c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class DEP c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class LEAD c5
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class OWN c6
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
| `index.html` | The app: HTML, CSS and JavaScript in one file, to embed in a SharePoint page |

## Deploy

1. Create the lists above (or change the list names at the top of the script).
2. Upload `index.html` to *Site Assets*.
3. Add an **Embed** web part to a modern page and point it to the file.

---

[← Back to SharePoint & M365 Solutions](../../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
