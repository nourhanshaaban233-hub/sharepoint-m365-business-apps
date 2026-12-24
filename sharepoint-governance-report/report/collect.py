"""Reads every site: files, columns, folders, last change. Then the usage lists of the hub site."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime

from . import settings as S
from .graph import NotReadable

FIELDS = "id,name,file,folder,root,deleted,createdDateTime,lastModifiedDateTime,createdBy,lastModifiedBy,parentReference,webUrl"


def key(name):
    """One spelling for a site name, also when it comes as a full address."""
    return str(name or "").rstrip("/").split("/sites/")[-1].replace("_", "-").strip().lower()


def day(text):
    return datetime.fromisoformat(text.replace("Z", "+00:00")).replace(tzinfo=None) if text else None


def person(item, who):
    return ((item.get(who) or {}).get("user") or {}).get("displayName") or "Unknown"


def read_drive(graph, drive):
    """All files and folders of one library, each with its path."""
    items = {i["id"]: i for i in graph.rows(f"/drives/{drive['id']}/root/delta?$select={FIELDS}&$top=1000") if "deleted" not in i}

    def path(item):
        parts, seen = [], set()
        while item and "root" not in item and item["id"] not in seen:
            seen.add(item["id"])
            parts.append(item["name"])
            item = items.get((item.get("parentReference") or {}).get("id"))
        return parts[::-1]
    return [dict(i, path=path(i), library=drive["name"]) for i in items.values() if "root" not in i]


def custom_columns(graph, site_id):
    """The columns people should fill in: no hidden, locked or system columns."""
    keep = []
    for c in graph.rows(f"/sites/{site_id}/lists/{S.DOCUMENTS}/columns"):
        words = (c["name"] + " " + c.get("displayName", "")).lower()
        if not (c.get("hidden") or c.get("readOnly") or c["name"] in S.SYSTEM_COLUMNS or any(w in words for w in S.SKIP_COLUMN_WORDS)):
            keep.append((c["name"], c.get("displayName") or c["name"]))
    return keep


def filled(value):
    return bool(value.strip()) if isinstance(value, str) else bool(value) if isinstance(value, (list, dict)) else value is not None


def folder_rows(site, items):
    """Is each folder empty? Only the documents library, and from the start folder if there is one."""
    items = [i for i in items if i["library"] == S.DOCUMENTS and not S.SKIP_FOLDERS & set(i["path"])]
    if any(i["path"] == [S.START_FOLDER] and "folder" in i for i in items):
        items = [i for i in items if i["path"][0] == S.START_FOLDER and len(i["path"]) > 1]
    inside = {}
    for i in items:
        box = inside.setdefault(i["parentReference"]["id"], [[], 0])
        if "folder" in i:
            box[1] += 1
        else:
            box[0].append(i["name"])
    rows = []
    for i in (i for i in items if "folder" in i):
        files, subs = inside.get(i["id"], [[], 0])
        n = len(files)
        status = ("Empty" if not n and not subs else f"Has {n} File(s) - No Subfolders" if not subs else
                  f"No Files - Has {subs} Subfolder(s)" if not n else f"Has {n} File(s) & {subs} Subfolder(s)")
        rows.append({"Department": site["department"], "Site": site["name"], "Folder": i["name"], "Full Path": " / ".join(i["path"]),
                     "Depth": len(i["path"]), "Files": n, "Subfolders": subs, "First Files": ", ".join(files[:5]), "Status": status, "Link": i.get("webUrl", "")})
    return rows


def read_site(graph, site, host):
    """Everything about one site. A site that cannot be read is returned with the reason."""
    out = {"site": site, "files": [], "folders": [], "tree": [], "activity": None, "problem": None}
    try:
        site_id = graph.get(f"/sites/{host}:/sites/{site['name']}")["id"]
        drives = [d for d in graph.rows(f"/sites/{site_id}/drives") if d["name"] not in S.SKIP_LIBRARIES]
        items = [i for d in drives for i in read_drive(graph, d)]
        columns = custom_columns(graph, site_id)
        details = {r["driveItem"]["id"]: r["fields"] for r in graph.rows(f"/sites/{site_id}/lists/{S.DOCUMENTS}/items?$expand=fields,driveItem&$top=1000")
                   if r.get("driveItem")}
    except NotReadable as reason:
        return dict(out, problem=str(reason))
    for i in items:
        if "folder" in i:
            if len(i["path"]) <= S.FOLDER_LEVELS and i["path"] != [S.START_FOLDER] and not S.SKIP_FOLDERS & set(i["path"]):
                out["tree"].append({"Library": i["library"], "Folder": "/".join(i["path"])})
            continue
        row = {"Department": site["department"], "Site": site["name"], "Library": i["library"], "Folder": "/".join(i["path"][:-1]), "File Name": i["name"],
               "Created By": person(i, "createdBy"), "Created": day(i.get("createdDateTime")), "Modified": day(i.get("lastModifiedDateTime")), "Checked": i["library"] == S.DOCUMENTS}
        if row["Checked"]:
            values = details.get(i["id"], {})
            missing = [title for name, title in columns if not filled(values.get(name))]
            row.update({"Fields": len(columns), "Filled": len(columns) - len(missing), "Missing": ", ".join(missing),
                        "Fill Rate %": round(100 * (len(columns) - len(missing)) / len(columns), 2) if columns else 100.0,
                        "Period": S.AFTER if row["Created"] and row["Created"] >= day(S.UPLOADER_START) else S.BEFORE})
        out["files"].append(row)
    out["folders"] = folder_rows(site, items)
    if items:
        last = max(items, key=lambda i: i.get("lastModifiedDateTime") or "")
        made, changed = day(last.get("createdDateTime")), day(last.get("lastModifiedDateTime"))
        out["activity"] = {"Department": site["department"], "Site": site["name"], "Last Activity": changed, "File or Folder": last["name"], "Path": " / ".join(last["path"]),
                           "By": person(last, "lastModifiedBy"), "Activity Type": "Creation" if made and changed and abs((changed - made).total_seconds()) < 5 else "Modification"}
    return out


def read_usage(graph, sites, host, hub):
    """The six lists of the hub site. Names that are not on the site list are counted, never added."""
    known = {key(s["name"]): s for s in sites}
    usage, unknown, problems = {}, set(), []
    try:
        hub_id = graph.get(f"/sites/{host}:/sites/{hub}")["id"]
    except NotReadable as reason:
        return {name: [] for name in S.LISTS}, unknown, [f"hub site {hub}: {reason}"]
    raw = {}
    for name, title in S.LISTS.items():
        try:
            raw[name] = [dict(r["fields"], _id=r["id"], _by=person(r, "createdBy"), _at=day(r.get("createdDateTime"))) for r in
                         graph.rows(f"/sites/{hub_id}/lists/{title}/items?$expand=fields&$top=1000")]
        except NotReadable as reason:
            raw[name] = []
            problems.append(f"list {title}: {reason}")

    def keep(rows, column):
        for r in rows:
            site = known.get(key(r.get(column)))
            if site:
                yield r, {"Department": site["department"], "Site": site["name"]}
            elif r.get(column):
                unknown.add(str(r[column]))
    reports = {str(r["_id"]): r for r in raw["calendar"]}
    joined = [dict(reports.get(str(r.get("ReportNameLookupId")), {}), **{"Month": r.get("Month"), "_by": r["_by"], "_at": r["_at"]}) for r in raw["submissions"]]
    usage["submissions"] = [dict(at, **{"Report": r.get("ReportName"), "Folder": r.get("NewFolder"), "Month": r["Month"], "Submitted By": r["_by"], "Submitted": r["_at"]}) for r, at in keep(joined, "NewSite")]
    usage["visits"] = [dict(at, **{"User": r.get("UserDisplayName"), "Job Title": r.get("UserJobTitle"), "Page": r.get("pageName"), "Visited": day(r.get("VisitDate"))}) for r, at in keep(raw["visits"], "siteName")]
    usage["members"] = [dict(at, **{"Owners": int(r.get("OwnerCount") or 0), "Members": int(r.get("MemberCount") or 0), "Visitors": int(r.get("VisitorCount") or 0)}) for r, at in keep(raw["members"], "SiteURL")]
    usage["links"] = [dict(at, **{"Title": r.get("Title"), "Level": r.get("level"), "Link": r.get("Link")}) for r, at in keep(raw["links"], "site")]
    usage["dashboards"] = [dict(at, **{"Title": r.get("Title"), "Type": r.get("linktype"), "Link": r.get("Link")}) for r, at in keep(raw["dashboards"], "SiteName")]
    return usage, unknown, problems


def read_all(graph, sites, host, hub):
    with ThreadPoolExecutor(S.SITES_AT_ONCE) as pool:
        results = list(pool.map(lambda s: read_site(graph, s, host), sites))
    usage, unknown, problems = read_usage(graph, sites, host, hub)
    return {"sites": results, "usage": usage, "unknown": sorted(unknown), "problems": problems + [f"{r['site']['name']}: {r['problem']}" for r in results if r["problem"]]}
