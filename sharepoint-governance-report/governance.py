"""SharePoint governance report: a risk score for every site, and three tags for every file.

  python governance.py folders     one sheet for each department: which process does each folder belong to?
  python governance.py progress    how far the departments are
  python governance.py report      scan every site, tag every file, write the workbook and the dashboard
  python governance.py name "Weekly Report W12.xlsx"      why one file gets its tag

Without a sign-in it runs on an invented company. For real sites set GRAPH_TOKEN, SHAREPOINT_HOST and HUB_SITE,
and give the list of sites: --sites sites.csv (columns: Department, Site). It only reads."""
import argparse
import csv
import os
import shutil
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path

from report import collect, dashboard, score, tagging, workbook
from report.graph import Graph, NotReadable

RUN = Path("run")
FOLDER_LIST = RUN / "folder_list.xlsx"


def connect(args):
    """(graph, sites, host, hub, today, tags the owners already gave)"""
    if args.sites:
        lost = [n for n in ("GRAPH_TOKEN", "SHAREPOINT_HOST", "HUB_SITE") if not os.environ.get(n)]
        if lost:
            sys.exit("Set first: " + ", ".join(lost))
        with open(args.sites, encoding="utf-8-sig", newline="") as f:
            sites = [{"department": r["Department"].strip(), "name": r["Site"].rstrip("/").split("/sites/")[-1].strip()} for r in csv.DictReader(f) if r["Site"].strip()]
        twice = [n for n, c in Counter(collect.key(s["name"]) for s in sites).items() if c > 1]
        if twice or not sites:
            sys.exit("The site list is empty." if not sites else "On the list twice: " + ", ".join(twice))
        return Graph(os.environ["GRAPH_TOKEN"]), sites, os.environ["SHAREPOINT_HOST"], os.environ["HUB_SITE"], datetime.now(), {}
    from practice import sample, tenant
    company = tenant.Tenant()
    return Graph("practice", company.send), sample.sites(), sample.HOST, sample.HUB, sample.TODAY, company.owner_tags


def folder_list(data, known):
    """The folders that exist now, with the process each department gave them. A site that could not be read keeps its old rows."""
    for r in data["sites"]:
        if r["problem"]:
            r["tree"] = [{"Library": library, "Folder": folder} for site, library, folder in known if site == r["site"]["name"]]
    return [{"Department": r["site"]["department"], "Site": r["site"]["name"], "Library": f["Library"], "Folder": f["Folder"], "Process": known.get((r["site"]["name"], f["Library"], f["Folder"]), "")}
            for r in data["sites"] for f in sorted(r["tree"], key=lambda f: (f["Library"], f["Folder"]))]


def scan(args):
    graph, sites, host, hub, today, known = connect(args)
    if FOLDER_LIST.exists():
        known = {**known, **workbook.read_folder_list(FOLDER_LIST)}
    print(f"Reading {len(sites)} sites in {len({s['department'] for s in sites})} departments ...")
    data = collect.read_all(graph, sites, host, hub)
    files = [f for r in data["sites"] for f in r["files"]]
    print(f"  {len(files):,} files, {sum(len(r['folders']) for r in data['sites']):,} folders, {graph.calls:,} requests, {graph.waited} busy answers waited for")
    for p in data["problems"]:
        print(f"  Not read: {p}")
    if data["unknown"]:
        print(f"  Not on the site list, so not counted: {', '.join(data['unknown'])}")
    return data, files, folder_list(data, known), today, host


def show_progress(rows):
    print(f"\n{'Department':<26}{'Folders':>8}{'Tagged':>8}{'Score':>9}  Status")
    for r in rows:
        print(f"{r['Department']:<26}{r['Folders']:>8}{r['Tagged']:>8}{r['Score %']:>8}%  {r['Status']}")
    n = Counter(r["Status"] for r in rows)
    print(f"\n{n['Done']} done, {n['Started']} started, {n['Not started']} not started")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("step", choices=["folders", "progress", "report", "name"])
    p.add_argument("text", nargs="?", help="a file name, for the step 'name'")
    p.add_argument("--sites", help="CSV with the columns Department and Site. Without it: the practice company")
    p.add_argument("--year", type=int, help="tag files changed in this year (default: this year)")
    p.add_argument("--no-close-match", action="store_true", help="do not accept words with a spelling mistake")
    args = p.parse_args()
    close = not args.no_close_match

    if args.step == "name":
        if not args.text:
            p.error("give a file name")
        phase, how, word = tagging.phase(args.text, close)
        kind = tagging.extension(args.text)
        print(f"Cleaned name   {tagging.clean(args.text) or '(nothing left)'}\nPhase          {phase}\nFound by       {how}{': ' + word if word else ''}\nFile type      {tagging.TYPES.get(kind, 'Other')}")
        if kind in tagging.WORDS["skip_types"] or any(w in args.text.lower() for w in tagging.WORDS["skip_names"]):
            print("In a report this file is left out (picture, mail, web page or template).")
        return

    data, files, folders, today, host = scan(args)
    RUN.mkdir(exist_ok=True)
    progress = tagging.progress(folders)
    if args.step == "folders":
        if FOLDER_LIST.exists():
            shutil.copy(FOLDER_LIST, RUN / "folder_list_before.xlsx")
        workbook.write_folder_list(FOLDER_LIST, folders, tagging.WORDS["processes"])
        print(f"\n{FOLDER_LIST.as_posix()}: {len(progress)} sheets, {len(folders):,} folders, {sum(not f['Process'] for f in folders):,} still need a process")
        return
    if args.step == "progress":
        return show_progress(progress)

    year = args.year or today.year
    tags = {}
    for f in folders:
        tags.setdefault((f["Site"], f["Library"]), {})[f["Folder"]] = f["Process"]
    tagged, left = tagging.tag_files(files, tags, year, close)
    overview = score.overview(data, today)
    stamp = today.strftime("%Y-%m-%d")
    names = workbook.write_report(RUN / f"governance_report_{stamp}.xlsx", data, overview, tagged, progress, year)
    base = f"https://{host}/sites/" if args.sites else ""
    dashboard.write_page(RUN / f"governance_dashboard_{stamp}.html", dashboard.numbers(data, overview, tagged, left, progress, folders, year, today, base))
    levels, phases = Counter(o["Risk Level"] for o in overview), Counter(t["Phase"] for t in tagged)
    print("\nRisk     " + ", ".join(f"{levels[k]} {k}" for k in ("Critical", "High", "Medium", "Low", "No files", "Not read") if levels[k]))
    print(f"Tagging  {len(tagged):,} files of {year}: " + ", ".join(f"{phases[k]:,} {k}" for k in tagging.PHASES + [tagging.NOT_TAGGED]))
    print("Left out " + ", ".join(f"{n:,} {why.lower()}" for why, n in left.items()))
    print(f"\nrun/governance_report_{stamp}.xlsx      {len(names)} sheets\nrun/governance_dashboard_{stamp}.html   open it in a browser")


if __name__ == "__main__":
    try:
        main()
    except NotReadable as reason:
        sys.exit(f"Stopped: {reason}")
    except PermissionError as error:
        sys.exit(f"Close this file in Excel first: {error.filename}")
