# 🛡️ SharePoint Governance Report: Which Sites Need Help First?

<p align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="overview-dark.svg">
  <img src="overview-light.svg" width="480" alt="Know which SharePoint sites need help first. The report shows the state of 161 sites in 30 departments. 30 departments in one run. 3 tags for every file.">
</picture>
</p>

A Python report that reads every SharePoint site of a company. It gives each site a risk score, sorts each file into Plan, Do, Check or Act, and writes a dashboard and an Excel workbook.

- **Problem:** About 30 departments, each with its own set of sites. Nobody could say which sites were left alone, which files had no details, or what kind of work was inside.
- **What I did:** Wrote Python scripts that scan all sites, score them out of 100, and tag every file by phase, process and type.
- **Result:** One run covers all departments. Each score shows its reasons, and each department gets its own list to fix.

**[▶ Try the live demo](https://nourhanshaaban233-hub.github.io/sharepoint-m365-business-apps/sharepoint-governance-report/prototype.html)** · **[Start the guided tour](https://nourhanshaaban233-hub.github.io/sharepoint-m365-business-apps/sharepoint-governance-report/prototype.html?tour)** · **[Technical guide](TECHNICAL.md)**

*Python, Microsoft Graph, openpyxl, JavaScript*

> **Work project.** The scoring, the tagging and the dashboard design are real. This is a clean version: the company, sites, files and numbers are invented, and it runs on your computer without a sign-in.

---

## 🧭 From sites to a list of actions

```mermaid
flowchart LR
    A["<b>1 · Folders</b><br/>Each department<br/>names the process"] --> B["<b>2 · Scan</b><br/>Files, columns,<br/>last change"]
    B --> C["<b>3 · Score</b><br/>Risk of each site,<br/>0 to 100"]
    B --> D["<b>4 · Tag</b><br/>Phase, process<br/>and type"]
    C --> E["<b>5 · Report</b><br/>Dashboard and<br/>Excel workbook"]
    D --> E
    class A view
    class B,C,D step
    class E good
    classDef data fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    classDef step fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    classDef view fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    classDef choice fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    classDef stop fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    classDef good fill:#E2F4D8,stroke:#4C8A2B,stroke-width:1.5px,color:#24451A
```

<p align="center"><a href="https://nourhanshaaban233-hub.github.io/sharepoint-m365-business-apps/sharepoint-governance-report/prototype.html"><img src="prototype-overview.png" width="620" alt="The overview: 161 sites, 83 percent compliance, 658 empty folders, 5 sites at critical risk, and compliance for each department"></a></p>

## 🎯 The risk score

| Part | Points | What gives points |
|---|---:|---|
| **Compliance** | 40 | Files with an empty column: report type, month, owner and so on |
| **Empty folders** | 30 | Folders with no file and no subfolder |
| **Last activity** | 30 | A long time without any change |

70 points or more is **Critical**, 40 is **High**, 20 is **Medium**. Select a score in the demo to see its three parts and what to do first.

## 🏷️ Three tags for every file

| Tag | Where it comes from | Example |
|---|---|---|
| **Phase**: Plan, Do, Check, Act | Words in the file name | `Weekly_Stock-Control Report W12.xlsx` is **Check** |
| **Process** | The folder. Its department chose the process in an Excel sheet | A file in `Reports` is **Monitoring** |
| **File type** | The extension | `.xlsx` is a **Spreadsheet** |

The file name goes through three tries: an exact phrase, a single word, then a word with a spelling mistake. If nothing fits, the file stays "Not tagged" for a person to look at.

<p align="center">
  <a href="https://nourhanshaaban233-hub.github.io/sharepoint-m365-business-apps/sharepoint-governance-report/prototype.html"><img src="prototype-score.png" width="49%" alt="How one score is made: 38.5 points for compliance, 16.5 for empty folders and 30 for last activity"></a>
  <a href="https://nourhanshaaban233-hub.github.io/sharepoint-m365-business-apps/sharepoint-governance-report/prototype.html"><img src="prototype-tagging.png" width="49%" alt="File tagging: a name with a spelling mistake is matched step by step, and files by phase for 30 departments"></a>
</p>

## ▶️ Run it yourself

You need Python 3.10 or newer. Download the folder and install the one library in `requirements.txt`. Nothing leaves your computer.

| Order | Command | What you get |
|---:|---|---|
| 1 | `python governance.py folders` | An Excel file with one sheet for each department, to fill in |
| 2 | `python governance.py progress` | Which departments are done, started or not started |
| 3 | `python governance.py report` | The dashboard, and a workbook with 14 sheets |
| 4 | `python governance.py name "Sales Preformance 7.xlsx"` | Why one file gets its tag |

No Python? Open the results: [the workbook](sample-output/governance_report.xlsx) and [the folder list](sample-output/folder_list.xlsx).

The **[technical guide](TECHNICAL.md)** explains each rule with diagrams.

---

[← All SharePoint solutions](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
