# 🏠 Department Workspace Homepage

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="overview-dark.svg">
  <img src="overview-light.svg" width="480" alt="Upload reports, see what is due, find documents. Recent documents on the left and upcoming reports with Submit buttons on the right. 2,000+ employees in the group. 1 template for all departments.">
</picture>
</p>

One SharePoint homepage that works for every department, in a group of more than 2,000 employees.

- **Problem:** Every department had a different page. People did not know where to upload a report, what to call it or when it was due.
- **What I did:** Built one template. Each department's banner, folders, due dates and links come from data, so nobody edits the page.
- **Result:** Uploading the right report, with the right name, in the right place takes one click. A new department needs new rows, not a new page.

**[▶ Try the live demo](https://nourhanshaaban233-hub.github.io/sharepoint-m365-business-apps/department-workspace-homepage/prototype.html)** · **[Guided tour](https://nourhanshaaban233-hub.github.io/sharepoint-m365-business-apps/department-workspace-homepage/prototype.html?tour)** · [How uploading works](#upload-flow-smart-content-hub)

*SharePoint, Dataverse, JavaScript*

> **Work project.** The layout and behaviour are real. The demo uses made-up departments, reports and documents.

---

## The full page

<p align="center"><a href="https://nourhanshaaban233-hub.github.io/sharepoint-m365-business-apps/department-workspace-homepage/prototype.html"><img src="prototype-homepage.png" width="92%" alt="The whole department homepage, with made-up data"></a></p>

## The business problem

- Every department had a different SharePoint home: some empty, some outdated, all different.
- Employees didn't know **where to upload** a report, **what to call it**, or **when it was due**, so reports landed in the wrong folders with the wrong names and compliance reporting broke.
- Leaders had no simple way to see whether the department's site was actually used.

## What the page gives each department

| Area | What users get |
|---|---|
| **Department banner** | The department's own hero image, managed as data ([site hero images](../../ai-agent-skills-enterprise-reporting/skills/small-skills/site-hero-images/README.md)) |
| **Smart Content Hub** | *Upload report* (recognises the report from the file name and proposes the standard name, period, metadata and folder) · *Request a folder* · *Set up a report* · *Change a report* · *Approvals* · *Manage reports* |
| **Main folders** | The department's standard folder structure, with item counts and last update |
| **Recent documents** | Latest files, filterable by Excel, Word, PDF and PowerPoint |
| **Upcoming reports** | The user's report calendar with due dates, countdown and a **Submit** button that opens the uploader pre-filled |
| **Quick links** | Collaboration and employee services |
| **Tabs** | News · Page Analytics · Dashboards & Reports · Documents · Approvals · Executive Compliance · Power Apps |

## Architecture

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    subgraph DV["🗄️ Dataverse"]
        SI[(Site information<br/>banner · profile)]
        RR[(Report reference<br/>name · frequency ·<br/>due rule · folder)]
        RS[(Report submissions<br/>on time · late)]
        FP[(Channel & folder plan)]
        QL[(Application links)]
        UV[(Page visits)]
    end
    subgraph SP["📁 SharePoint site"]
        LIB[(Document library)]
        PAGE[Department homepage<br/>custom web part]
    end
    API[Department page API<br/>/sites/slug/profile · /image]
    SI --> API --> PAGE
    RR -->|due this month| PAGE
    FP -->|main folders| PAGE
    QL -->|quick links| PAGE
    LIB -->|recent documents| PAGE
    PAGE -->|upload with<br/>standard name + metadata| LIB
    PAGE -->|register| RS
    PAGE -->|log visit| UV
    UV --> AN[Page analytics]
    RS --> EC[Executive compliance]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class SI,RR,RS,FP,QL,UV c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class LIB,PAGE c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class API c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class AN c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class EC c4
    style DV fill:#F4F7FB,stroke:#B8C4D6,stroke-width:1px,color:#33415C
    style SP fill:#F4F7FB,stroke:#B8C4D6,stroke-width:1px,color:#33415C
```

## Upload flow (Smart Content Hub)

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
sequenceDiagram
    autonumber
    actor U as Employee
    participant H as Smart Content Hub
    participant RR as Report reference
    participant L as Library
    participant S as Submissions
    U->>H: Drops "finance kpi pack nov 2026 v2.xlsx"
    H->>RR: Fuzzy-match the file name to the department's reports
    RR-->>H: KPI Performance Pack · Monthly · folder Reports/Performance
    H-->>U: Proposed name, period (Nov 2026), metadata · confidence badges
    U->>H: Confirm
    H->>L: Upload to the right folder with metadata
    H->>S: Register the submission (on time or late vs the due rule)
```

## Why it works

- **One template, every department:** content comes from data, so adding a department means adding rows, not building a page.
- **The right report in the right place:** standard names and metadata at upload are what make automatic compliance scoring possible ([Report Compliance Evaluator](../report-compliance-evaluator/README.md)).
- **Due dates where people work:** the calendar and the Submit button turn a policy document into a daily habit.
- **Measurable adoption:** page visits and hub uploads show which departments actually use their site.

## Related

[Smart Document Uploader](../pages/smart-document-uploader/README.md) · [SPFx Upload Button](../spfx/custom-upload-command-set/README.md) · [Report Compliance Evaluator](../report-compliance-evaluator/README.md) · [Teams & SharePoint Checklist dashboard](https://github.com/nourhanshaaban233-hub/power-bi-dashboards-portfolio/tree/main/enterprise-case-studies/teams-sharepoint-checklist)

---

[← Back to SharePoint & M365 Solutions](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
