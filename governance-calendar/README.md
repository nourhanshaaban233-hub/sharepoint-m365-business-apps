# 📅 Governance Compliance Calendar

**A colour-coded calendar of every governance deadline, built from a plain SharePoint list.** It's a lightweight script with no build step and no framework, and it is ready to embed on any modern page.

![SharePoint](https://img.shields.io/badge/SharePoint-REST%20API-038387)
![JavaScript](https://img.shields.io/badge/JavaScript-no%20framework-F7DF1E?logo=javascript&logoColor=black)

---

## How it works

```mermaid
%%{init: {'theme':'base','flowchart':{'curve':'basis','htmlLabels':true},'themeVariables':{'fontFamily':'Segoe UI, Inter, Helvetica, Arial, sans-serif','fontSize':'14px','primaryColor':'#D7F2EE','primaryBorderColor':'#0A7D70','primaryTextColor':'#053B35','secondaryColor':'#E4E1FA','secondaryBorderColor':'#5A48C2','secondaryTextColor':'#2A1F72','tertiaryColor':'#FDF1D2','tertiaryBorderColor':'#C98A0B','tertiaryTextColor':'#5C3E00','lineColor':'#7A8BA0','clusterBkg':'#F4F7FB','clusterBorder':'#B8C4D6','edgeLabelBackground':'#FFFFFF','actorBkg':'#D7F2EE','actorBorder':'#0A7D70','actorTextColor':'#053B35','signalColor':'#5A6B80','noteBkgColor':'#FDF1D2','noteBorderColor':'#C98A0B','labelBoxBkgColor':'#E4E1FA','cScale0':'#0A7D70','cScale1':'#5A48C2','cScale2':'#E07A5F','cScale3':'#2C62A0','cScale4':'#C98A0B','cScale5':'#C2477D','cScale6':'#4C8A2B','cScale7':'#0E9AA7','cScaleLabel0':'#ffffff','cScaleLabel1':'#ffffff','cScaleLabel2':'#ffffff','cScaleLabel3':'#ffffff','cScaleLabel4':'#ffffff','cScaleLabel5':'#ffffff','cScaleLabel6':'#ffffff','cScaleLabel7':'#ffffff'}}}%%
flowchart LR
    L[(Governance calendar<br/>SharePoint list)] -->|fetchListData| P[parseDateFromText<br/>handles free-text dates]
    P --> S[getStatus]
    S --> R[renderItems]
    S -.-> ST{{Today · Tomorrow · This week ·<br/>Upcoming · Yesterday · Past}}
    R --> V[Calendar with<br/>status badges + filters<br/>today / this week / all]
    classDef c0 fill:#D7F2EE,stroke:#0A7D70,stroke-width:1.5px,color:#053B35
    class L c0
    classDef c1 fill:#E4E1FA,stroke:#5A48C2,stroke-width:1.5px,color:#2A1F72
    class P c1
    classDef c2 fill:#FCE3DA,stroke:#E07A5F,stroke-width:1.5px,color:#6B2A17
    class S c2
    classDef c3 fill:#DCEBFB,stroke:#2C62A0,stroke-width:1.5px,color:#12345C
    class R c3
    classDef c4 fill:#FDF1D2,stroke:#C98A0B,stroke-width:1.5px,color:#5C3E00
    class ST c4
    classDef c5 fill:#FBE0EC,stroke:#C2477D,stroke-width:1.5px,color:#5E1638
    class V c5
```

| Status | Rule (days from today) | Badge |
|---|---|---|
| 📌 Today | 0 | blue |
| ⏰ Tomorrow | 1 | orange |
| 📅 This week | 2–7 | orange |
| 📆 Upcoming | more than 7, or no date yet | green |
| ✅ Yesterday | −1 | grey |
| ✓ Past | earlier | grey |

Items are sorted by priority, so today's and tomorrow's deadlines always come first.

## Files

| File | Purpose |
|---|---|
| `governance-calendar-view.js` | The calendar. Set `CONFIG.listName` and the column names at the top |
| `gov-calendar-diagnostic.js` | Setup helper. Lists every list on the site and its columns, so you can map the right fields in minutes |

## Deploy

1. Run `gov-calendar-diagnostic.js` in the browser console on the site to find the list and column names.
2. Update `CONFIG` in `governance-calendar-view.js`.
3. Upload it to *Site Assets* and embed it with a Script Editor or Embed web part.

---

[← Back to SharePoint & M365 Solutions](../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
