# How the SharePoint tools work inside

This guide shows how each tool gets its data, which rules it follows and what it gives back. There is no code here, only diagrams and tables.

[Back to the project](README.md)

---

## 1. Architecture

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    U["<b>Employee</b><br/>with a report file"]
    H["<b>Homepage and uploader</b><br/>Right name, right place"]
    L["<b>Libraries</b><br/>SharePoint"]
    E["<b>Evaluator</b><br/>Score for each<br/>report"]
    M["<b>Task manager</b><br/>and analytics"]
    O["<b>Managers</b><br/>Scores, charts<br/>and due dates"]
    U --> H --> L --> E --> O
    L --> M --> O
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class U k0
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class H,M k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class E k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class L,O k4
```

## 2. Smart uploader: from file name to the right folder

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["<b>File name</b><br/>finance kpi pack<br/>nov 2026 v2.xlsx"]
    S1["<b>Clean</b><br/>Small letters"]
    S2["<b>Compare</b><br/>with reports, months<br/>and years"]
    S3["<b>Suggest</b><br/>Name, period, folder<br/>and how sure it is"]
    S4["<b>Upload</b><br/>File and its<br/>details"]
    S0 --> S1 --> S2 --> S3 --> S4
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class S0 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class S1 k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class S3 k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class S2 k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class S4 k4
```

| What is found in the file name | How sure (0 to 100) |
|---|---|
| Exactly the same text | 100 |
| The full name is part of the file name | 90 |
| A short month name, such as *nov* | 80 |
| Only some letters | Lower: the person must check |

Before the upload, the page checks that the library exists and that no file has the same name.

## 3. Evaluator: the score of a report

| Step | Input | What happens | Rule | Output |
|---|---|---|---|---|
| **1. Expect** | Reference tables in SQL Server | Which reports are due this month? | Monthly, quarterly and so on | List of expected reports |
| **2. Scan** | SharePoint folders | Reads folders inside folders and keeps the list | Saved list, so the next run is faster | All files with dates |
| **3. Match** | Expected names and files | Compares the words in the names | At least 0.45 alike. Extra 0.20 for the right week or month | One file for each report |
| **4. Compare** | This month and last month | Compares every sheet | 0.90 or more alike = copied | New or copied |
| **5. Look inside** | File and its template | Finds empty sheets | - | Complete or not |
| **6. Score** | All answers | Adds the points | See the table | Points for each report |

| Part of the score | Points | Rule |
|---|---|---|
| Uploaded | 30 | A file was found |
| On time | 30 | 5 points less for each working day late. Fridays do not count |
| No missing data | 10 | No empty sheets |
| Not copied | 10 | Different from last month |
| Right name | 5 | Follows the naming rule |
| Right place | 5 | In the agreed folder |
| Details filled in | 5 | Planned. Not checked in this version |
| Not a zip file | 5 | Planned. Not checked in this version |

The last two parts always give 0 in the published code, so a perfect report gets **90** today. The full 100 needs these two checks.

## 4. Task manager

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    S0["<b>SharePoint lists</b><br/>Objectives, tasks<br/>updates"]
    S1["<b>Build the tree</b><br/>Objective, task<br/>smaller task"]
    S2["<b>Status</b><br/>Compare the dates"]
    S3["<b>Role</b><br/>Show only what<br/>the person may see"]
    S4["<b>Page</b><br/>List, progress<br/>monthly chart"]
    S0 --> S1 --> S2 --> S3 --> S4
    classDef k0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class S0 k0
    classDef k1 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class S3 k1
    classDef k2 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class S1 k2
    classDef k3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class S2 k3
    classDef k4 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class S4 k4
```

**Status rule:** a finished task is *Done on time* if the real end date is not after the planned one. Otherwise it is *Done late*.

## 5. Governance calendar

| Days until the date | Label |
|---|---|
| 0 | Today |
| 1 | Tomorrow |
| 2 to 7 | This week |
| More than 7 | Upcoming |
| −1 | Yesterday |
| Before that | Past due |
| No date found | Date pending |

## 6. Other tools

| Tool | Input | What it does | Output |
|---|---|---|---|
| Strategy analytics | Lists of updates | Counts who sent updates each month | Charts and a picture to share |
| Upload button (SPFx) | Click in a library | Opens the uploader in a window | The page in a dialog |
| Term export | Term Store | Walks through groups, sets and terms | CSV file with the full path |
| [SharePoint governance report](sharepoint-governance-report/TECHNICAL.md) | All sites of about 30 departments | Scores each site, tags each file | Dashboard and Excel workbook. It has its own guide |

## 7. Libraries and functions

| Library | Functions | Used here for |
|---|---|---|
| Flask | `route` `render_template` `session` | Web pages and sign-in of the evaluator |
| pyodbc | `connect` `execute` | Read the reference tables |
| Office365-REST-Python-Client | `ClientContext` | Read SharePoint |
| scikit-learn | `CountVectorizer` `cosine_similarity` | Compare names |
| Python | `SequenceMatcher` | Compare sheets with last month |
| pandas | `ExcelFile` `read_excel` | Open the sheets |
| Browser | `fetch` | SharePoint REST |
| Chart.js, html2canvas | `Chart` `html2canvas` | Charts, and pictures of a table |
| PnP PowerShell | `Get-PnPTermGroup` `Get-PnPTermSet` `Get-PnPTerm` | Read the Term Store |

## 8. Limits

- The match uses names. Two reports with almost the same name can be mixed up, so a person can correct it.
- The limit 0.45 was chosen by testing.
- Copied data is found only when the sheets have the same order.

---

[Back to the project](README.md)
