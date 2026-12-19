# 📈 Strategy Analytics

**Which leaders submitted their monthly updates, how far each department is with its objectives, and how objectives break down into projects, processes and KPIs.** This analytics page sits on the same SharePoint lists as the [Strategic Task Manager](../strategic-task-manager/README.md).

![SharePoint](https://img.shields.io/badge/SharePoint-REST%20API-038387)
![Chart.js](https://img.shields.io/badge/Chart.js-charts-FF6384?logo=chartdotjs&logoColor=white)
![html2canvas](https://img.shields.io/badge/Export-table%20as%20image-2C62A0)

---

## Architecture

```mermaid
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
