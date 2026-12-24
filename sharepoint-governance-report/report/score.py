"""The risk score of a site, and one overview row for every site on the list."""
from collections import Counter, defaultdict

from . import settings as S


def risk(compliance, empty, folders, days):
    """Points for each part. More points = more risk."""
    fresh = next((f for limit, f in S.FRESHNESS if days <= limit), 0.0) if days is not None else 0.0
    return {"compliance": S.POINTS["compliance"] * (1 - compliance / 100), "empty": S.POINTS["empty"] * (empty / folders if folders else 0), "activity": S.POINTS["activity"] * (1 - fresh)}


def level(score):
    return next(name for limit, name in S.LEVELS if score >= limit)


def overview(data, today):
    use = data["usage"]
    visits, people, uploads, links, boards = Counter(), defaultdict(set), Counter(), Counter(), Counter()
    for v in use["visits"]:
        visits[v["Site"]] += 1
        people[v["Site"]].add(v["User"])
    for counter, name in ((uploads, "submissions"), (links, "links"), (boards, "dashboards")):
        counter.update(r["Site"] for r in use[name])
    members = {m["Site"]: m for m in use["members"]}
    rows = []
    for r in data["sites"]:
        name, files = r["site"]["name"], [f for f in r["files"] if f["Checked"]]
        good, empty = sum(f["Fill Rate %"] == 100 for f in files), sum(f["Status"] == "Empty" for f in r["folders"])
        compliance, act = 100 * good / len(files) if files else 0.0, r["activity"]
        days = (today - act["Last Activity"]).days if act else None
        parts = risk(compliance, empty, len(r["folders"]), days) if files else None
        total = min(100, int(sum(parts.values()) + 0.5)) if parts else None
        m = members.get(name, {})
        rows.append({"Department": r["site"]["department"], "Site": name, "Status": "Active" if people[name] else "Inactive", "Users": len(people[name]), "Visits": visits[name],
                     "Empty Folders": empty, "Folders": len(r["folders"]), "Uploads": uploads[name], "Files": len(files), "Compliance %": round(compliance, 1), "Needs Work": len(files) - good,
                     "Last Activity": act["Last Activity"] if act else None, "Days": days, "Activity Type": act["Activity Type"] if act else "", "Quick Links": links[name], "Dashboards": boards[name],
                     "Members": m.get("Members", 0), "Owners": m.get("Owners", 0), "Visitors": m.get("Visitors", 0), "Risk Score": total,
                     # No files means nothing to score. It is not the same as "Low".
                     "Risk Level": level(total) if parts else "Not read" if r["problem"] else "No files", "Parts": {k: round(v, 1) for k, v in parts.items()} if parts else None})
    return rows
