# 🔗 Power BI Semantic Model Connection Tester

**Before building a custom page on top of a Power BI dataset, prove you can reach it.** This one-page tool tries each connection method side by side and shows the result: the first rows of data, or the exact error.

![Power BI](https://img.shields.io/badge/Power%20BI-REST%20API-F2C811?logo=powerbi&logoColor=black)
![JavaScript](https://img.shields.io/badge/JavaScript-fetch-F7DF1E?logo=javascript&logoColor=black)

---

## The three tests

```mermaid
flowchart TB
    START[Enter workspace ID,<br/>dataset ID, token] --> T1 & T2 & T3
    T1[Test 1 · User credentials<br/>testUserCredentials]
    T2[Test 2 · Embed token<br/>testEmbedMethod<br/>⭐ recommended]
    T3[Test 3 · REST executeQueries<br/>testRestAPI → DAX query]
    T1 & T2 & T3 --> OUT{Result}
    OUT -->|success| ROWS[Sample data table<br/>first N rows]
    OUT -->|failure| ERR[Readable error +<br/>what to fix]
```

| Method | When to use it |
|---|---|
| **User credentials** | Quick check that the signed-in user can see the dataset |
| **Embed token** | Embedding a report in SharePoint or an app (also gives you the iframe code) |
| **REST `executeQueries`** | Running a DAX query and drawing your own visuals from the result |

The page also lists the **prerequisites**: workspace access, the "dataset execute queries" tenant setting, and an Entra ID app with Power BI permissions.

## Use

Open `index.html`, fill in `CONFIG` (workspace and dataset IDs; no IDs are stored in this repo), then click each test.

---

[← Back to SharePoint & M365 Solutions](../../README.md) · **Nourhan Aly El-Deweek** · [LinkedIn](https://www.linkedin.com/in/nourhan-aly-el-deweek-09853a221)
