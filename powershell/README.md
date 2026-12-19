# 🏷️ Term Store Export (PnP PowerShell)

**Export the whole SharePoint managed-metadata Term Store, with every term's full path, to one CSV.** I used it to audit the taxonomy against master data in Dataverse, so every department, entity and report category in SharePoint matches the source of truth.

![PowerShell](https://img.shields.io/badge/PowerShell-PnP-5391FE?logo=powershell&logoColor=white)
![SharePoint](https://img.shields.io/badge/SharePoint-Term%20Store-038387)

---

## What it walks

```mermaid
flowchart LR
    TS[(Term Store)] --> G[Term groups]
    G --> S[Term sets]
    S --> T[Terms<br/>recursive, incl. children]
    T --> CSV[[TermStoreExport.csv]]
    CSV --> A[Compare with<br/>Dataverse master data]
```

## Output columns

| Column | Meaning |
|---|---|
| `TermGroup`, `TermSet` | Where the term lives |
| `TermName`, `TermGuid` | The term and its ID |
| `TermPath` | Full path, e.g. `Region;Business unit;Department` |
| `ParentTerm` | Direct parent (`Root` for top level) |
| `IsRoot` | Top-level flag |

## Run

```powershell
Install-Module PnP.PowerShell -Scope CurrentUser
. .\Export-TermStore.ps1        # loads the function
Export-TermStoreToCSV -SiteUrl "https://contoso.sharepoint.com/sites/yoursite" -OutputPath "terms.csv"
```

It signs in interactively (`Connect-PnPOnline -Interactive`), so no credentials are stored.

---

[← Back to SharePoint & M365 Solutions](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
