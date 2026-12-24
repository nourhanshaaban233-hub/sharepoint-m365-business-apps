# 📤 Smart Document Uploader

**Drop a file and the page works out which report it is, what it should be called and where it belongs.** It then uploads the file with the right metadata. Users no longer need to remember naming rules or library paths.

*SharePoint REST, JavaScript, fuzzy matching*

---

## Flow

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    D([User drops a file]) --> A[analyzeFile<br/>split the file name]
    A --> FZ[fuzzyMatch<br/>report type · month · year]
    REF[(Report Calendar<br/>Reference list)] --> FZ
    FZ --> CONF[Confidence badges<br/>high · medium · low]
    CONF --> PREV[Preview<br/>standard file name +<br/>metadata]
    PREV --> CHK{checkFileExists}
    CHK -->|duplicate| WARN[Warn the user]
    CHK -->|new| UP[uploadFileWithMetadata<br/>to the right library & folder]
    UP --> OK[✅ Status + link]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class D,WARN c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class A,UP c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class FZ,OK c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class REF c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class CONF c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class PREV c5
    classDef c6 fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
    class CHK c6
```

## What makes it "smart"

| Step | Detail |
|---|---|
| **Detect** | Each part of the file name is fuzzy-matched against report types from the *Report Calendar Reference* list and against month names, so `budget_mar25 v2.xlsx` still resolves |
| **Show confidence** | A colour badge next to each guessed field tells the user how sure the match is. Anything can be corrected in the dropdowns |
| **Standardise** | Builds the official file name and metadata from the chosen values |
| **Validate** | Confirms the target library exists (`verifyLibraryExists`) and that the file isn't already there |
| **Upload** | `_api/contextinfo` digest → upload → `updateFileMetadata` in one go |

## The newer version: Smart Content Hub

The uploader is now part of the [Department Workspace Homepage](../../department-workspace-homepage/README.md). The code in this folder is the first version, which works as a page of its own.

| | First version (this folder) | Smart Content Hub |
|---|---|---|
| **Where** | A page of its own, or a dialog from the library button | On the homepage of every department |
| **Report list** | Report Calendar Reference list in SharePoint | Report reference in Dataverse, for the user's department |
| **After the upload** | Shows the status and a link | Also records the submission as on time or late |
| **From the calendar** | Not connected | A **Submit** button opens the uploader with the report already chosen |
| **Other actions** | Upload only | Request a folder, set up or change a report, approvals, manage reports |

**[▶ Try it in the homepage demo](https://nourhanshaaban233-hub.github.io/sharepoint-m365-business-apps/department-workspace-homepage/prototype.html)**

## How it connects

- **[SPFx Upload button](../../spfx/custom-upload-command-set/README.md)** opens this page in a dialog from any document library.
- The **[Report Compliance Evaluator](../../report-compliance-evaluator/README.md)** later scores the files it uploaded. Consistent names and metadata mean higher scores.

## Deploy

Upload `index.html` to *Site Assets* and embed it in a modern page. The page detects the current subsite automatically (`getCurrentSubsite`).

---

[← Back to SharePoint & M365 Solutions](../../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
