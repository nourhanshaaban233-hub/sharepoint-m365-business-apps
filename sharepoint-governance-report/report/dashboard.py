"""The dashboard: one HTML file that opens anywhere, with the numbers inside it."""
import json
import re
from collections import Counter
from pathlib import Path

from . import settings as S
from .tagging import WORDS
from .workbook import group

PAGE = Path(__file__).parent / "page"


def text(d):
    return d.strftime("%Y-%m-%d %H:%M") if d else ""


def numbers(data, overview, tagged, left, progress, folder_list, year, now, base=""):
    """Everything the page shows, already counted."""
    checked = [f for r in data["sites"] for f in r["files"] if f["Checked"]]
    folders = Counter((f["Department"], f["Site"], f["Status"]) for r in data["sites"] for f in r["folders"])
    uploads = Counter((u["Department"], u["Month"]) for u in data["usage"]["submissions"])
    cube = lambda *c: [[*k, n] for k, n in sorted(Counter(tuple(t[x] for x in c) for t in tagged).items())]
    seen, files = Counter(), []
    for t in tagged:                                # the page shows some files of every site, the workbook holds all of them
        k = (t["Site"], t["Found By"])
        seen[k] += 1
        if seen[k] <= 2:
            files.append([t[c] for c in ("Department", "Site", "Folder", "File Name", "Cleaned Name", "Phase", "Found By", "Matched Word", "Process", "File Type")])
    return {
        "generated": text(now), "year": year, "months": S.MONTHS, "points": S.POINTS, "problems": data["problems"], "base": base,
        "sites": [{"dept": o["Department"], "name": o["Site"], "status": o["Status"], "users": o["Users"], "visits": o["Visits"], "files": o["Files"], "comp": o["Compliance %"], "empty": o["Empty Folders"], "folders": o["Folders"],
                   "uploads": o["Uploads"], "needsWork": o["Needs Work"], "lastActivity": text(o["Last Activity"]), "days": o["Days"], "actType": o["Activity Type"], "qlk": o["Quick Links"], "dash": o["Dashboards"], "members": o["Members"],
                   "owners": o["Owners"], "visitors": o["Visitors"], "risk": o["Risk Score"], "level": o["Risk Level"], "parts": o["Parts"]} for o in overview],
        "comp": [{"dept": g["Department"], "period": g["Period"], "files": g["Total Files"], "avg_fill": round(g["Avg Compliance %"], 1), "compliant": g["Fully Compliant (100%)"], "needs": g["Needs Work (<100%)"]} for g in group(checked, "Department", "Period")],
        "folders": [{"dept": d, "site": s, "status": st, "count": n} for (d, s, st), n in sorted(folders.items())],
        "uploads": [{"dept": d, "month": m, "count": n} for (d, m), n in uploads.items()],
        "tagging": {"phases": S.PHASES + [S.NOT_TAGGED], "phase": cube("Department", "Phase"), "process": cube("Department", "Process", "Phase"), "found": cube("Department", "Found By"), "type": cube("Department", "File Type"),
                    "left": left, "progress": progress, "files": files, "folders": sorted({(r["Folder"], r["Process"]) for r in folder_list if r["Process"]}), "total": len(tagged), "words": WORDS}}


def write_page(path, content):
    script = "window.REPORT = " + json.dumps(content, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + ";"
    read = lambda name: script if name == "data.js" else (PAGE / name).read_text(encoding="utf-8")
    html = (PAGE / "dashboard.html").read_text(encoding="utf-8")
    html = re.sub(r'<link rel="stylesheet" href="([\w.]+)">', lambda m: f"<style>\n{read(m[1])}</style>", html)
    html = re.sub(r'<script src="([\w.]+)"></script>', lambda m: f"<script>\n{read(m[1])}</script>", html)
    Path(path).write_text(html, encoding="utf-8", newline="\n")
