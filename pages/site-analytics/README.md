# 📈 Strategy Analytics

**Which leaders submitted their monthly updates, how far each department is with its objectives, and how objectives break down into projects, processes and KPIs.** This analytics page sits on the same SharePoint lists as the [Strategic Task Manager](../strategic-task-manager/README.md).

![SharePoint](https://img.shields.io/badge/SharePoint-REST%20API-038387)
![Chart.js](https://img.shields.io/badge/Chart.js-charts-FF6384?logo=chartdotjs&logoColor=white)
![html2canvas](https://img.shields.io/badge/Export-table%20as%20image-2C62A0)

---

## Architecture

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    subgraph SP["SharePoint lists"]
        T[Tasks]
        LD[Leaders]
        O[Objectives]
        U[Task updates]
    end
    T & LD & O & U -->|loadData<br/>REST, paged| JS[Analytics.js]
    JS --> F[Year / month /<br/>department filters]
    F --> V1[Submission compliance chart<br/>leaders who updated vs not]
    F --> V2[Submission table<br/>+ history per leader]
    F --> V3[Department summary cards]
    F --> V4[Objective → project /<br/>process → KPI hierarchy]
    V2 --> IMG[Download table as image]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class T,LD,O,U,IMG c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class JS c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class F c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class V1 c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class V2 c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class V3 c5
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class V4 c6
    style SP fill:#F4F7FB,stroke:#B8C4D6,stroke-width:1px,color:#33415C
```

## Views

| View | What it answers |
|---|---|
| **Summary cards** | Total and active objectives, projects, processes and KPIs |
| **Submission comparison chart** | How many leaders submitted their task updates this month vs last |
| **Submission table** | Each leader's tasks for the month and whether every task has an update (`getLeaderUpdatesCompliance`), with a pop-up of their full history |
| **Department summary** | Completion % and milestone status per department |
| **Owner-level card** | Workload by owner level |
| **Hierarchy table** | Objective → project/process → KPI, filterable, exportable as an image for slide decks |

## Deploy

Reference `Analytics.js` from a page in *Site Assets* (with Chart.js and html2canvas). List names are set at the top of the script.

---

[← Back to SharePoint & M365 Solutions](../../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
