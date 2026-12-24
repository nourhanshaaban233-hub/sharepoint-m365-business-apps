# How the governance report works inside

This guide explains the logic with diagrams and tables. You can follow each part in the **[live demo](https://nourhanshaaban233-hub.github.io/sharepoint-m365-business-apps/sharepoint-governance-report/prototype.html)**.

[1. Parts](#1-parts) · [2. Scan](#2-scan-one-site) · [3. Compliance](#3-compliance) · [4. Risk score](#4-risk-score) · [5. Folder tags](#5-folder-tags) · [6. File tags](#6-file-tags) · [7. Usage](#7-usage-lists) · [8. Workbook](#8-workbook) · [9. Dashboard](#9-dashboard) · [10. Safety](#10-safety-rules-in-one-place) · [11. Practice company](#11-practice-company) · [12. Limits](#12-limits)

## 1. Parts

```mermaid
flowchart TB
    M["<b>governance.py</b><br/>Reads the command"] --> C["<b>collect.py</b><br/>Reads sites and lists"]
    G["<b>graph.py</b><br/>Pages, waiting,<br/>read only"] --> C
    SP[(SharePoint)] --> G
    C --> S["<b>score.py</b><br/>Risk of each site"]
    C --> T["<b>tagging.py</b><br/>Three tags<br/>for each file"]
    K["<b>keywords.json</b><br/>Words of each phase"] --> T
    S --> W["<b>workbook.py</b><br/>14 sheets"]
    T --> W
    S --> D["<b>dashboard.py</b><br/>One HTML page"]
    T --> D
    class M view
    class SP data
    class G,C,S,T step
    class K choice
    class W,D good
    classDef data fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    classDef step fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    classDef view fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    classDef choice fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    classDef stop fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    classDef good fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
```

| File | Input | Output | Rule |
|---|---|---|---|
| `governance.py` | The command, and a list of sites | One step, started | Without a list of sites it uses the practice company |
| `settings.py` `keywords.json` | | Points, limits, names of lists, words | A new rule changes these files, not the code |
| `graph.py` | An address | Rows | Has no function that writes |
| `collect.py` | The list of sites | Files, folders, last change, usage | One bad site never stops the others |
| `score.py` `tagging.py` | What was collected | Scores and tags | Know nothing about SharePoint, so they are easy to check |
| `workbook.py` `dashboard.py` | Scores and tags | Excel and HTML | Only show, never calculate a score |

## 2. Scan one site

```mermaid
flowchart TB
    A[Name of the site] --> B{"Can it<br/>be opened?"}
    B -->|No| X["Keep the reason,<br/>go to the next site"]
    B -->|Yes| C["Find its libraries"]
    C --> D["Read all files<br/>and folders"]
    C --> E["Read the columns<br/>and their values"]
    D --> F["Build the path of<br/>each item"]
    F --> G["Files, folders<br/>and last change"]
    E --> G
    class A data
    class B choice
    class X stop
    class C,D,E,F step
    class G good
    classDef data fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    classDef step fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    classDef view fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    classDef choice fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    classDef stop fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    classDef good fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
```

| Functions | Input | Output | Rule |
|---|---|---|---|
| `read_all` | The list of sites | All results | Eight sites at the same time |
| `read_site` | One site | Files, folders, last change, or the reason it failed | |
| `read_drive` | One library | Every item with its path | Graph gives only the parent of an item, so the path is built step by step |
| `rows` | An address | All rows | Follows the "next page" link to the end |
| `get` | An address | One answer | If the service is busy, waits as long as it says. Six tries |

**What if a site has no permission?** It gets the level "Not read" and its name is on top of the report. A silent zero would look like a healthy site.

## 3. Compliance

```mermaid
flowchart LR
    A[Columns of<br/>the library] --> B{"Can a person<br/>fill it in?"}
    B -->|"Hidden, locked<br/>or system"| X[Not counted]
    B -->|Yes| C["Is it filled<br/>for this file?"]
    C --> D["<b>Fill rate</b><br/>filled / all"]
    D -->|100%| E[Compliant]
    D -->|Less| F["Needs work:<br/>lists the columns"]
    class A data
    class B choice
    class X,F stop
    class C,D step
    class E good
    classDef data fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    classDef step fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    classDef view fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    classDef choice fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    classDef stop fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    classDef good fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
```

| Functions | Input | Output | Rule |
|---|---|---|---|
| `custom_columns` | All columns | Columns people should fill in | Leaves out title, dates, author, picture tags and descriptions |
| `filled` | One value | Yes or no | Spaces only is empty. The number 0 is filled |

There are two numbers, and they answer different questions:

| Number | Meaning | Used for |
|---|---|---|
| Average fill rate | How much is filled in, on average | The dashboard, by department |
| Compliance % | How many files have **every** column filled | The risk score |

Files are also split by date: before and after the **smart uploader**, which fills in the columns for the user. This shows if the uploader really helps.

## 4. Risk score

```mermaid
flowchart LR
    A["Compliance<br/>85%"] --> A2["40 x 15%<br/><b>6 points</b>"]
    B["2 of 10 folders<br/>are empty"] --> B2["30 x 20%<br/><b>6 points</b>"]
    C["Last change<br/>45 days ago"] --> C2["30 x half<br/><b>15 points</b>"]
    A2 --> S["<b>27 of 100</b><br/>Medium"]
    B2 --> S
    C2 --> S
    class A,B,C data
    class A2,B2,C2 step
    class S choice
    classDef data fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    classDef step fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    classDef view fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    classDef choice fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    classDef stop fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    classDef good fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
```

| Days since the last change | Points |
|---|---:|
| 0 to 7 | 0 |
| 8 to 30 | 7.5 |
| 31 to 90 | 15 |
| 91 to 180 | 22.5 |
| More than 180 | 30 |

| Functions | Input | Output | Rule |
|---|---|---|---|
| `risk` | Compliance, folders, days | Points for each part | The parts are kept, so the page can explain the score |
| `level` | The total | Critical 70, High 40, Medium 20, Low | |
| `overview` | Everything collected | One row for each site on the list | A site is never missing, also if it failed |

**A site without files has no score.** There is nothing to judge, so it gets its own level, "No files". A low score would say that it is healthy.

## 5. Folder tags

A script cannot know what a department uses a folder for. So the department says it, once.

```mermaid
flowchart LR
    A["Script lists the<br/>folders, two levels"] --> B["Excel: one sheet for<br/>each department"]
    B --> C["Department picks<br/>a process"]
    C --> D["Script reads<br/>the answers"]
    D --> E["Progress:<br/>done, started,<br/>not started"]
    E -.->|"New folders<br/>next month"| A
    class A,D step
    class B data
    class C view
    class E good
    classDef data fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    classDef step fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    classDef view fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    classDef choice fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    classDef stop fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    classDef good fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
```

| Functions | Input | Output | Rule |
|---|---|---|---|
| `write_folder_list` | Folders of all sites | One workbook, a sheet for each department | The process is chosen from a list, so there are no spelling differences |
| `read_folder_list` | The filled workbook | Process of each folder | |
| `folder_list` | Folders now, and old answers | The new list | Old answers stay. A site that could not be read today keeps its rows |
| `progress` | The list | Score and status of each department | Tagged folders / all folders |

A file takes the process of its own folder. If that has none, it takes the one of the nearest folder above it.

## 6. File tags

First, some files are left out and counted: pictures, videos, mails, web pages, templates, and files of another year. Then the name is cleaned.

| Step | `03_Weekly-Report for the Ward (final) v2.xlsx` |
|---|---|
| Take away the extension | `03_Weekly-Report for the Ward (final) v2` |
| Small letters, no numbers or signs | `weekly report for the ward final v` |
| No small words | `weekly report ward` |

```mermaid
flowchart TB
    A[Cleaned name] --> B{"<b>1</b> Exact phrase?<br/>'monthly report'"}
    B -->|Yes| P["<b>Phase</b><br/>of the longest one"]
    B -->|No| C{"<b>2</b> General word?<br/>'dashboard'"}
    C -->|Yes| P
    C -->|No| D{"<b>3</b> Close spelling?<br/>'preformance'"}
    D -->|"80% the same<br/>or more"| P
    D -->|No| N["<b>Not tagged</b><br/>a person looks"]
    class A data
    class B,C,D choice
    class P good
    class N stop
    classDef data fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    classDef step fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    classDef view fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    classDef choice fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    classDef stop fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    classDef good fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
```

| Phase | Exact phrases, for example | General words, for example |
|---|---|---|
| **Plan** | project plan, target setting, risk assessment | budget, policy, objective |
| **Do** | meeting minutes, training materials, task list | training, form, log |
| **Check** | monthly report, audit report, check list | dashboard, KPI, performance |
| **Act** | corrective action, improvement plan, lessons learned | improvement, decision, reconciliation |

| Functions | Input | Output | Rule |
|---|---|---|---|
| `clean` | File name | Words that matter | |
| `phase` | File name | Phase, the rule and the word that gave it | The longest phrase wins. If two are equal: Plan, Do, Check, Act |
| `similar` | Two words | 0 to 1 | Counts how many letters must change. Only for words of 5 letters or more |
| `process` | Folder, answers of the department | Process | The nearest tagged folder |
| `tag_files` | All files | Tagged files, and what was left out | |

**Three details that make it right**

| Name | Simple search says | This says | Why |
|---|---|---|---|
| `Corrective Action Plan.docx` | Plan | **Act** | "Corrective action" is longer than "plan" |
| `Explanation.docx` | Plan | **Not tagged** | "Plan" is inside "explanation", but it is not a word there |
| `Sales Preformance.xlsx` | Nothing | **Check** | 82% the same as "performance" |

Every tag keeps its rule and its word. To correct a wrong tag, change one word in `keywords.json` and run again.

## 7. Usage lists

Six lists on the main site say how the sites are used.

```mermaid
flowchart LR
    A[(Report calendar)] --> S["Submissions<br/>by month"]
    B[(Submissions)] --> S
    C[(Page visits)] --> U["Users and visits:<br/>active or not"]
    D[(Members)] --> M["Owners, members,<br/>visitors"]
    E[(Quick links and<br/>dashboards)] --> L["Links on<br/>each site"]
    S --> O["<b>Overview row</b><br/>of the site"]
    U --> O
    M --> O
    L --> O
    class A,B,C,D,E data
    class S,U,M,L step
    class O good
    classDef data fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    classDef step fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    classDef view fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    classDef choice fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    classDef stop fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    classDef good fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
```

| Functions | Input | Output | Rule |
|---|---|---|---|
| `key` | A site name or address | One spelling | `Finance_Tax`, `finance-tax` and the full address are the same site |
| `read_usage` | The six lists | Rows of known sites | A name that is not on the list is shown on the screen, but never makes a new site |

## 8. Workbook

| Group | Sheets |
|---|---|
| Governance | Dynamic Overview, Executive Summary, Site Breakdown, Detailed Audit Log, Empty Folders, Uploader Utilization, Page Analytics, Viewers, Last Activity, Quick Links, Dashboards |
| Tagging | Tagging by Department, Tagged Files, Tagging Progress |

| Functions | Input | Output | Rule |
|---|---|---|---|
| `sheet` | Rows | Title, filter, stripes, colours, link back to the overview | All sheets look the same |
| `put` | One value | One cell | Text stays text. A file named `=SUM(1)` never becomes a formula |

## 9. Dashboard

`dashboard.py` counts everything first and puts the numbers into one HTML file. It opens in any browser, without a server or a sign-in.

| Part of the page | Functions | Rule |
|---|---|---|
| Filters | `getFilters` `applyAll` | Department works on every tab. Status, risk and date work on sites, period on files |
| 20 charts | `Draw.react` | Names are measured before drawing, so a long name is never cut |
| Score window | `openSite` | Shows the three parts, and the biggest one as "Do first" |
| Try a file name | `Tagging.phase` | The same rules and the same word list as Python |

## 10. Safety rules in one place

| Risk | Rule |
|---|---|
| The script changes something | It can only read. There is no code that writes to SharePoint |
| The sign-in key goes to another place | It is sent to Microsoft Graph only, and it is never printed or saved |
| A site fails and nobody sees it | It stays in the report as "Not read", with the reason |
| Answers of a department get lost | The old folder list is copied before a new one is written |
| A wrong site name adds a false site | Only sites on the list are counted |

## 11. Practice company

Without a list of sites the script reads an invented company through a pretend Graph. It answers with the same addresses and pages, is sometimes busy, and refuses one site, so all rules above can be seen at work.

| | |
|---|---:|
| Departments | 30 |
| Sites | 161 |
| Files | 6,150 |
| Folders | 2,636 |
| Files tagged in the year | 4,193 |

**For real sites:** set `GRAPH_TOKEN`, `SHAREPOINT_HOST` and `HUB_SITE`, and give a file with the columns *Department* and *Site*: `--sites sites.csv`. The app needs the read permission `Sites.Read.All`, or `Sites.Selected` for chosen sites.

## 12. Limits

- The words are English. A name in another language stays "Not tagged".
- A tag comes from the name, not from the content. A file with a wrong name gets a wrong tag.
- The three weights, 40, 30 and 30, are a choice. Another company may care more about activity.
- The first scan of a large company takes time, because every file is read.
- This clean version was tested with the practice company only. Try it on one or two real sites first.

---

[← Back to the project](README.md)
