# 🏷️ Term Store Export (PnP PowerShell)

**Export the whole SharePoint managed-metadata Term Store, with every term's full path, to one CSV.** I used it to audit the taxonomy against master data in Dataverse, so every department, entity and report category in SharePoint matches the source of truth.

![PowerShell](https://img.shields.io/badge/PowerShell-PnP-5391FE?logo=powershell&logoColor=white)
![SharePoint](https://img.shields.io/badge/SharePoint-Term%20Store-038387)

---

## What it walks

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    TS[(Term Store)] --> G[Term groups]
    G --> S[Term sets]
    S --> T[Terms<br/>recursive, incl. children]
    T --> CSV[[TermStoreExport.csv]]
    CSV --> A[Compare with<br/>Dataverse master data]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class TS c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class G c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class S c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class T c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class CSV c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class A c5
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
