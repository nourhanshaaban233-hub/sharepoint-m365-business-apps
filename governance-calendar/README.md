# 📅 Governance Compliance Calendar

**A colour-coded calendar of every governance deadline, built from a plain SharePoint list.** It's a lightweight script with no build step and no framework, and it is ready to embed on any modern page.

![SharePoint](https://img.shields.io/badge/SharePoint-REST%20API-038387)
![JavaScript](https://img.shields.io/badge/JavaScript-no%20framework-F7DF1E?logo=javascript&logoColor=black)

---

## How it works

```mermaid
flowchart LR
    L[(Governance calendar<br/>SharePoint list)] -->|fetchListData| P[parseDateFromText<br/>handles free-text dates]
    P --> S[getStatus]
    S --> R[renderItems]
    S -.-> ST{{Today · Tomorrow · This week ·<br/>Upcoming · Yesterday · Past}}
    R --> V[Calendar with<br/>status badges + filters<br/>today / this week / all]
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
