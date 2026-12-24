"""The Excel report: 11 governance sheets and 3 tagging sheets, all linked from the overview."""
import re
from collections import Counter
from datetime import datetime

from openpyxl import Workbook, load_workbook
from openpyxl.formatting.rule import ColorScaleRule
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

from . import settings as S

BLUE, DARK, ALT, WHITE = "47726F", "3F6663", "F3F7F6", "FFFFFF"
GREEN, YELLOW, RED, GREY = "E3F0EA", "FAF0DC", "F8E6E1", "ECEFEF"
RISK = {"Critical": "F3D3CB", "High": "FAE8C8", "Medium": "E4EDF6", "Low": "E3F0EA", "No files": GREY, "Not read": GREY}
PHASE = {"Plan": "E4EDF6", "Do": YELLOW, "Check": GREEN, "Act": RED, S.NOT_TAGGED: GREY}
FILLS = {c: PatternFill("solid", fgColor=c) for c in {BLUE, DARK, ALT, WHITE, GREEN, YELLOW, RED, GREY, *RISK.values(), *PHASE.values()}}
HEAD, BODY, BOLD, LINK = Font(name="Calibri", size=11, bold=True, color="FFFFFF"), Font(name="Calibri", size=10), Font(name="Calibri", size=10, bold=True), Font(name="Calibri", size=10, color="3B608A", underline="single")
LEFT, MID = Alignment(horizontal="left", vertical="center"), Alignment(horizontal="center", vertical="center")
OVERVIEW = "📊 Dynamic Overview"
BAD_SIGNS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f]")


def put(ws, row, col, value):
    """Text stays text: a file called '=SUM(1)' must not become a formula."""
    cell = ws.cell(row, col)
    if isinstance(value, str):
        cell.value = BAD_SIGNS.sub("", value)
        cell.data_type = "s"
    else:
        cell.value = value
        if isinstance(value, datetime):
            cell.number_format = "yyyy-mm-dd hh:mm"
    return cell


def sheet(wb, name, title, rows, note="", colour=None, columns=None):
    """One table with a title, a header, stripes, a filter and a link back. colour(row) -> {column: colour}"""
    ws = wb.create_sheet(name)
    columns = columns or (list(rows[0]) if rows else ["Nothing to show"])
    for col in range(1, len(columns) + 1):
        ws.cell(1, col).fill = FILLS[DARK]
    put(ws, 1, 1, title).font = Font(name="Calibri", size=14, bold=True, color="FFFFFF")
    ws.row_dimensions[1].height = 28
    if name != OVERVIEW:
        back = put(ws, 2, 1, "← Back")
        back.hyperlink, back.font = f"#'{OVERVIEW}'!A1", LINK
    put(ws, 2, 1 if name == OVERVIEW else 2, note).font = Font(name="Calibri", size=10, italic=True, color="555555")
    for col, text in enumerate(columns, 1):
        cell = put(ws, 3, col, text)
        cell.font, cell.fill, cell.alignment = HEAD, FILLS[BLUE], Alignment(horizontal="center", vertical="center", wrap_text=True)
    ws.row_dimensions[3].height = 30
    width = [len(c) + 4 for c in columns]
    for n, row in enumerate(rows, 4):
        special, stripe = colour(row) if colour else {}, FILLS[ALT if n % 2 else WHITE]
        for col, name_ in enumerate(columns, 1):
            value = row.get(name_)
            cell = put(ws, n, col, value)
            cell.font, cell.fill, cell.alignment = BOLD if name_ in special else BODY, FILLS[special[name_]] if special.get(name_) else stripe, LEFT if isinstance(value, str) and col < 6 else MID
            width[col - 1] = max(width[col - 1], 18 if isinstance(value, datetime) else len(str(value or "")) + 3)
    for col, w in enumerate(width, 1):
        ws.column_dimensions[get_column_letter(col)].width = min(w, 60)
    ws.freeze_panes = "C4"
    if rows:
        ws.auto_filter.ref = f"A3:{get_column_letter(len(columns))}{len(rows) + 3}"
    return ws


def group(files, *columns):
    boxes = {}
    for f in files:
        boxes.setdefault(tuple(f[c] for c in columns), []).append(f)
    return [dict(zip(columns, k), **{"Total Files": len(v), "Fully Compliant (100%)": sum(f["Fill Rate %"] == 100 for f in v), "Needs Work (<100%)": sum(f["Fill Rate %"] < 100 for f in v),
                                     "Avg Compliance %": round(sum(f["Fill Rate %"] for f in v) / len(v), 2)}) for k, v in sorted(boxes.items())]


def overview_colours(r):
    c = r["Compliance %"]
    return {"Site": None, "Status": GREEN if r["Status"] == "Active" else RED, "Compliance %": (GREEN if c >= 80 else YELLOW if c >= 50 else RED) if r["Files"] else GREY,
            "Empty Folders": RED if r["Empty Folders"] else None, "Needs Work": RED if r["Needs Work"] else None, "Risk Score": RISK[r["Risk Level"]], "Risk Level": RISK[r["Risk Level"]]}


def tagging_by_department(tagged):
    rows = []
    for d in sorted({t["Department"] for t in tagged}):
        mine = [t for t in tagged if t["Department"] == d]
        n = Counter(t["Phase"] for t in mine)
        rows.append(dict({"Department": d, "Sites": len({t["Site"] for t in mine}), "Files": len(mine)}, **{p: n[p] for p in S.PHASES + [S.NOT_TAGGED]},
                         **{"Tagged %": round(100 * (len(mine) - n[S.NOT_TAGGED]) / len(mine), 1), "With a Process %": round(100 * sum(t["Process"] != S.NOT_TAGGED for t in mine) / len(mine), 1)}))
    return rows


def write_report(path, data, overview, tagged, progress, year):
    wb = Workbook()
    wb.remove(wb.active)
    checked = [f for r in data["sites"] for f in r["files"] if f["Checked"]]
    folders = [f for r in data["sites"] for f in r["folders"]]
    use = data["usage"]
    rows = [dict({"#": n}, **{k: v for k, v in r.items() if k != "Parts"}) for n, r in enumerate(sorted(overview, key=lambda r: r["Site"]), 1)]
    sheet(wb, OVERVIEW, "SharePoint Site Health & Utilization Report", rows, "Active = somebody opened the site in the period." + (" Not read: " + "; ".join(data["problems"]) if data["problems"] else ""), overview_colours).freeze_panes = "D4"
    sheet(wb, "🗂️ Executive Summary", "Executive Summary by Department", group(checked, "Department", "Period"), "Before and after the smart uploader")
    sheet(wb, "🗂️ Site Breakdown", "Site Breakdown", group(checked, "Site", "Period"))
    log = [{"Department": f["Department"], "Site": f["Site"], "File Name": f["File Name"], "Created By": f["Created By"], "Created": f["Created"], "Period": f["Period"], "Columns": f["Fields"], "Filled": f["Filled"],
            "Fill Rate %": f["Fill Rate %"], "Missing Columns": f["Missing"], "Folder": f["Folder"]} for f in checked]
    ws = sheet(wb, "🗂️ Detailed Audit Log", "Detailed Audit Log", log, "One row for each file, with the columns that are still empty")
    ws.conditional_formatting.add(f"I4:I{len(log) + 3}", ColorScaleRule(start_type="min", start_color="F6DFD8", end_type="max", end_color="9CCBB9"))
    sheet(wb, "📁 Empty Folders", "Folder Structure Report", [{k: v for k, v in f.items() if k != "Link"} for f in folders], "Empty = no files and no subfolders", lambda r: {"Status": RED} if r["Status"] == "Empty" else {})
    sheet(wb, "📤 Uploader Utilization", "Uploader Utilization Report", sorted(use["submissions"], key=lambda r: S.MONTHS.index(r["Month"]) if r["Month"] in S.MONTHS else 99))
    sheet(wb, "📈 Page Analytics", "Page Analytics Report", use["visits"])
    sheet(wb, "👥 Viewers", "Site Members Report", use["members"])
    sheet(wb, "⏰ Last Activity", "Site Last Activity Report", [r["activity"] for r in data["sites"] if r["activity"]])
    sheet(wb, "🔗 Quick Links", "Quick Links Report", use["links"])
    sheet(wb, "📊 Dashboards", "Dashboards by Department", [{"Department": d, "Dashboards": n} for d, n in sorted(Counter(r["Department"] for r in use["dashboards"]).items())])
    sheet(wb, "🏷️ Tagging by Department", "Plan, Do, Check, Act by Department", tagging_by_department(tagged), f"Files changed in {year}")
    sheet(wb, "🏷️ Tagged Files", "Tagged Files", tagged, "The phase comes from the name, the process from the folder", lambda r: {"Phase": PHASE[r["Phase"]]})
    sheet(wb, "🏷️ Tagging Progress", "Tagging Progress", progress, "How many folders have a process tag", progress_colours)
    wb.save(path)
    return wb.sheetnames


def progress_colours(r):
    return {"Status": {"Done": GREEN, "Started": YELLOW}.get(r["Status"], RED)}


# ---- The folder list the departments fill in: one sheet for each department ----

def write_folder_list(path, folder_list, processes):
    from openpyxl.worksheet.datavalidation import DataValidation
    wb, used = Workbook(), set()
    wb.remove(wb.active)
    for department in dict.fromkeys(r["Department"] for r in folder_list):
        name = re.sub(r"[\\/*?:\[\]]", " ", department)[:31]
        while name.lower() in used:
            name = name[:28] + f" {len(used)}"
        used.add(name.lower())
        ws = wb.create_sheet(name)
        mine = [r for r in folder_list if r["Department"] == department]
        for col, (title, width) in enumerate((("Site", 34), ("Library", 16), ("Folder", 44), ("Process", 20)), 1):
            cell = put(ws, 1, col, title)
            cell.font, cell.fill = HEAD, FILLS[BLUE]
            ws.column_dimensions[get_column_letter(col)].width = width
        for n, r in enumerate(mine, 2):
            for col, title in enumerate(("Site", "Library", "Folder"), 1):
                put(ws, n, col, r[title]).font = BODY
            cell = put(ws, n, 4, r["Process"] or None)
            cell.font, cell.fill = BOLD, FILLS[GREEN if r["Process"] else YELLOW]
        choice = DataValidation(type="list", formula1='"' + ",".join(processes) + '"', allow_blank=True)
        ws.add_data_validation(choice)
        choice.add(f"D2:D{len(mine) + 1}")
        ws.freeze_panes = "A2"
        ws.auto_filter.ref = f"A1:D{len(mine) + 1}"
    wb.save(path)


def read_folder_list(path):
    """(site, library, folder) -> the process the department chose."""
    tags = {}
    for ws in load_workbook(path, read_only=True, data_only=True):
        for site, library, folder, process in ws.iter_rows(min_row=2, max_col=4, values_only=True):
            if site and folder:
                tags[(str(site), str(library), str(folder))] = str(process or "").strip()
    return tags
