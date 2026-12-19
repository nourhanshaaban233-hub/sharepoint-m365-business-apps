# 📤 Smart Document Uploader

**Drop a file and the page works out which report it is, what it should be called and where it belongs.** It then uploads the file with the right metadata. Users no longer need to remember naming rules or library paths.

![SharePoint](https://img.shields.io/badge/SharePoint-REST%20API-038387)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black)
![Matching](https://img.shields.io/badge/Fuzzy-matching-0A7D70)

---

## Flow

```mermaid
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
```

## What makes it "smart"

| Step | Detail |
|---|---|
| **Detect** | Each part of the file name is fuzzy-matched against report types from the *Report Calendar Reference* list and against month names, so `budget_mar25 v2.xlsx` still resolves |
| **Show confidence** | A colour badge next to each guessed field tells the user how sure the match is. Anything can be corrected in the dropdowns |
| **Standardise** | Builds the official file name and metadata from the chosen values |
| **Validate** | Confirms the target library exists (`verifyLibraryExists`) and that the file isn't already there |
| **Upload** | `_api/contextinfo` digest → upload → `updateFileMetadata` in one go |

## How it connects

- **[SPFx Upload button](../../spfx/custom-upload-command-set/README.md)** opens this page in a dialog from any document library.
- The **[Report Compliance Evaluator](../../report-compliance-evaluator/README.md)** later scores the files it uploaded. Consistent names and metadata mean higher scores.

## Deploy

Upload `index.html` to *Site Assets* and embed it in a modern page. The page detects the current subsite automatically (`getCurrentSubsite`).

---

[← Back to SharePoint & M365 Solutions](../../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
