"""An invented company: 30 departments, each with its own set of sites. No real name, address or number."""
import random
from datetime import datetime, timedelta

TODAY = datetime(2026, 12, 20, 9, 0)
HOST, HUB = "practice.sharepoint.example", "Company-Hub"
LOCKED = "Legal-Contracts"        # the script has no permission here, so the report must say so
LEFT_ALONE = {"Marketing-Events", "Engineering-Construction", "LearningAcademy-Events", "HomeCare-HR-Section", "Insurance-Rejections"}

DEPARTMENTS = {
    "Finance": "Payables Receivables Budgeting Treasury Tax Development-Committee HR-Section", "Human Resources": "Recruitment Payroll Benefits Learning Policies North South",
    "Information Technology": "Service-Desk Networks Applications Security Data-Team Steering", "Quality": "Accreditation Audit Documents Safety-Rounds Development-Committee",
    "Nursing": "Wards Education Staffing Night-Shift North South", "Pharmacy": "Stock Clinical Purchasing Safety North", "Laboratory": "Chemistry Microbiology Blood-Bank Equipment",
    "Radiology": "Scheduling Equipment Reporting Safety", "Outpatient Clinics": "Scheduling Reception Dental Eye Childrens North South", "Operating Theatres": "Scheduling Supplies Sterilization",
    "Emergency": "Triage Ambulance Training", "Intensive Care": "Adults Newborn Equipment", "Home Care": "North South Operations Quality Finance HR-Section", "Physiotherapy": "Clinics Sports Home-Visits",
    "Nutrition": "Kitchen Menus Suppliers", "Patient Services": "Complaints Call-Centre Feedback Reception", "Medical Records": "Coding Archive-Team Requests", "Insurance": "Claims Approvals Contracts Rejections",
    "Procurement": "Tenders Suppliers Contracts Warehouse", "Supply Chain": "Warehouse Transport Forecast", "Engineering": "Maintenance Projects Technical-Office Construction Steering Commercial HR-Section",
    "Biomedical": "Calibration Repairs Assets", "Housekeeping": "Laundry Waste Teams", "Security": "Patrols Access Incidents", "Legal": "Contracts Cases Licences", "Marketing": "Campaigns Events Media Branding North South",
    "Business Development": "Partnerships Proposals Steering Alignment", "Strategy": "Objectives Reviews Projects Steering", "Learning Academy": "Courses Content Events Recruitment", "Production": "Studio Signage Print Development-Committee"}
MANY = {"Finance", "Human Resources", "Nursing", "Outpatient Clinics", "Home Care", "Engineering", "Marketing"}

NAMES = {
    "plan": ["{d} Budget Plan {y}", "Target Setting {y}", "Risk Assessment {n}", "Policies and Procedures {d}", "Project Charter {n}", "Manpower {y}", "SWOT Analysis {d}", "Job Description {n}", "Strategic Objectives {y}", "Pricing Matrix", "{d} Business Plan"],
    "do": ["Meeting Minutes {dd}-{mm}", "Training Materials {n}", "Attendance Record {dd}-{mm}", "Task List W{w}", "Request Form {n}", "Operational Log {n}", "Work Instruction {n}", "Gantt Chart {d}", "Offers {y}"],
    "check": ["Monthly Report {m}", "Weekly Report W{w}", "KPI Dashboard {m}", "Stock Control Report {m}", "Satisfaction Survey Q{q}", "Audit Report {n}", "{d} Performance {m}", "Utilization Trend {m}", "{m} achievement", "Progress Report {n}"],
    "act": ["Corrective Action {n}", "Improvement Plan {d}", "Decision List {dd}-{mm}", "Lessons Learned {n}", "Reconciliation {n}", "Action Plan Q{q}", "Issue Log {n}"],
    "typo": ["{d} Preformance {n}", "Dashbord {n}", "Correctve steps {n}", "Budgett {y}", "Utlization {n}", "Trainning {n}", "Complience {n}"],
    "none": ["Book{n}", "Untitled {n}", "{d} {n}", "Scan {n}", "Names {n}", "v{n} final", "Sheet to send {n}"],
    "skip": ["Photo {n}.jpg", "Event {n}.mp4", "RE request {n}.msg", "Report template {n}.docx", "Home {n}.aspx"]}
MIX = ["plan"] * 16 + ["do"] * 17 + ["check"] * 33 + ["act"] * 9 + ["typo"] * 4 + ["none"] * 10 + ["skip"] * 8
FOLDERS = {"Plans": "Planning", "Budget": "Budgeting", "Reports": "Monitoring", "Meetings": "Operations", "Training": "People", "Quality": "Quality", "Orders": "Purchasing", "Projects": "Planning", "Follow up": "Monitoring", "Forms and logs": "Operations"}
HOME = {"plan": ["Plans", "Budget", "Projects"], "do": ["Meetings", "Training", "Forms and logs", "Orders"], "check": ["Reports", "Quality", "Follow up"], "act": ["Quality", "Follow up", "Projects"]}
COLUMNS = [("ReportType", "Report Type"), ("ReportMonth", "Month"), ("ReportOwner", "Owner"), ("Branch", "Branch"), ("ReviewStatus", "Review Status"), ("Process", "Process")]
SYSTEM = [{"name": n, "displayName": n} for n in ("Title", "ImageTags", "ContentType")] + [{"name": "Modified", "displayName": "Modified", "readOnly": True}, {"name": "OldCode", "displayName": "Old Code", "hidden": True}, {"name": "_ExtendedDescription", "displayName": "Description"}]
FIRST, LAST = "Alex Sam Robin Jamie Taylor Morgan Casey Jordan Riley Avery Quinn Rowan".split(), "Stone Rivers Fields Woods Hill Brooks Lane Banks Marsh Dale".split()
MONTHS = "January February March April May June July August September October November December".split()


def sites():
    out = []
    for department, teams in DEPARTMENTS.items():
        base = department.replace(" ", "")
        out += [{"department": department, "name": n} for n in [base] + [f"{base}-{t}" for t in teams.split()]]
    return out


def stamp(d):
    return d.strftime("%Y-%m-%dT%H:%M:%SZ")


def build():
    """The whole tenant, always the same: sites with libraries, files and columns, and the hub lists."""
    r, tenant, ids = random.Random(30), {}, iter(range(1, 10 ** 7))
    people = [f"{a} {b}" for a in FIRST for b in LAST]
    new = lambda kind: f"{kind}{next(ids):06d}"
    order = sites()
    habit = {d: r.uniform(.35, .97) for d in DEPARTMENTS}
    owners = {d: ("done" if n % 30 < 17 else "started" if n % 30 < 25 else "none") for n, d in enumerate(r.sample(list(DEPARTMENTS), 30))}
    tags = {}
    for site in order:
        name, dep = site["name"], site["department"]
        care = min(.98, max(.1, r.gauss(habit[dep], .16)))
        age = r.choices([r.uniform(0, 6), r.uniform(8, 29), r.uniform(31, 88), r.uniform(92, 175), r.uniform(190, 420)], [46, 22, 15, 9, 8])[0]
        left_alone = name in LEFT_ALONE
        if left_alone:
            care, age = .05, 200 + len(name) * 7
        last = TODAY - timedelta(days=age)
        team = r.sample(people, r.randint(3, 8))
        libraries = {"Documents": [], "Site Assets": []}
        if r.random() < .25:
            libraries["Team Files"] = []

        def add(library, parent, title, kind, made, changed=None, who=None):
            item = {"id": new("item"), "name": title, "createdDateTime": stamp(made), "lastModifiedDateTime": stamp(changed or made), "createdBy": {"user": {"displayName": who or r.choice(team)}},
                    "lastModifiedBy": {"user": {"displayName": r.choice(team)}}, "webUrl": "", kind: {}, "parentReference": {"id": parent}}
            libraries[library].append(item)
            return item["id"]
        fields = {}
        columns = COLUMNS[:r.choice([4, 4, 5, 6])]
        for library in libraries:
            root = new("root")
            libraries[library].append({"id": root, "name": "root", "root": {}, "folder": {}})
            old = last - timedelta(days=700)
            if library == "Site Assets":
                add(library, root, "logo.png", "file", old)
                continue
            general = add(library, root, "General", "folder", old) if library == "Documents" and r.random() < .9 else root
            if library == "Documents":
                add(library, root, "Forms", "folder", old)
            homes, empty_share = {}, .7 if left_alone else r.betavariate(1.2, 4)
            for folder in r.sample(list(FOLDERS), r.randint(4, 7) if library == "Documents" else 2):
                top = add(library, general, folder, "folder", old)
                homes[folder] = [top]
                path = f"General/{folder}" if general != root else folder
                state = owners[dep]
                tags[(name, library, path)] = FOLDERS[folder] if state == "done" or (state == "started" and r.random() < .55) else ""
                for sub in (r.choice([["2025", "2026"], ["North", "South"], ["Q1", "Q2", "Q3", "Q4"], []])):
                    sub_id = add(library, top, sub, "folder", old)
                    if path.count("/") == 0:                  # still one of the two levels a department tags
                        tags[(name, library, f"{path}/{sub}")] = tags[(name, library, path)]
                    if r.random() > empty_share:
                        homes[folder].append(sub_id)
            if site["name"] in ("Security-Access", "Production-Print", "Strategy-Reviews"):
                continue                                 # a site that was opened and never used
            count = int(r.triangular(12, 74, 30)) if library == "Documents" else r.randint(3, 9)
            for k in range(count):
                kind = r.choice(MIX)
                made = last - timedelta(days=0 if k == 0 else r.triangular(0, 560, 60), minutes=r.randint(0, 400))
                changed = made if r.random() < .45 else min(last, made + timedelta(days=r.uniform(0, 20)))
                text = r.choice(NAMES[kind]).format(d=dep, y=made.year, n=r.randint(1, 60), dd=f"{made.day:02d}", mm=f"{made.month:02d}", m=MONTHS[made.month - 1], w=made.isocalendar()[1], q=(made.month + 2) // 3)
                if r.random() < .2:
                    text = text.replace(" ", "_")
                if kind != "skip":
                    text += r.choices([".xlsx", ".docx", ".pdf", ".pptx", ".vsdx", ".zip", ".mpp"], [42, 24, 20, 9, 2, 2, 1])[0]
                spot = r.choice([h for f in HOME.get(kind, FOLDERS) if f in homes for h in homes[f]] or [h for f in homes.values() for h in f])
                item = add(library, spot, text, "file", made, changed)
                if library == "Documents":
                    chance = max(care, .9) if not left_alone and made >= datetime(2026, 2, 1) and r.random() < .72 else care * .82
                    whole = r.random() < chance
                    fields[item] = {c: ("" if not whole and (r.random() < .5 or n == 0) else r.choice(["A", "B", "C"])) for n, (c, _) in enumerate(columns)}
            libraries[library].append({"id": new("item"), "name": "gone.docx", "deleted": {}})
        tenant[name] = {"department": dep, "drives": libraries, "columns": [{"name": a, "displayName": b} for a, b in columns] + SYSTEM, "fields": fields}
    return tenant, hub(r, order, people), tags


def hub(r, order, people):
    """The lists of the hub site. Some names are written in another way, and a few are wrong."""
    lists = {n: [] for n in ("Report Dates", "Sent Reports", "Page Visits", "Members by Site", "Site Links", "Dashboard List")}

    def add(name, by="Report Service", at=TODAY, **fields):
        lists[name].append({"id": str(len(lists[name]) + 1), "createdDateTime": stamp(at), "createdBy": {"user": {"displayName": by}}, "fields": fields})
    jobs = ["Manager", "Specialist", "Coordinator", "Analyst", "Assistant"]
    quiet = {s["name"] for s in order if r.random() < .16}
    for n, s in enumerate(order):
        name, spelled = s["name"], s["name"].replace("-", "_") if r.random() < .2 else s["name"]
        team = r.sample(people, r.randint(2, 14))
        for report in r.sample(["Monthly Report", "KPI Dashboard", "Budget Plan", "Audit Report", "Stock Control Report"], r.choice([0, 1, 1, 2])):
            add("Report Dates", ReportName=f"{s['department']} {report}", NewSite=spelled, NewFolder="General/Reports")
            number = lists["Report Dates"][-1]["id"]
            for month in range(2, 13):
                if r.random() < .45 + month * .035:
                    add("Sent Reports", r.choice(team), datetime(2026, month, r.randint(1, 18), 10), ReportNameLookupId=number, Month=MONTHS[month - 1])
        if name not in quiet:
            for _ in range(int(r.triangular(1, 60, 9))):
                user = r.choice(team)
                add("Page Visits", siteName=spelled, UserDisplayName=user, UserJobTitle=jobs[len(user) % 5], pageName=r.choice(["Home", "Reports", "Calendar"]), VisitDate=stamp(TODAY - timedelta(days=r.uniform(0, 90))))
        add("Members by Site", SiteURL=f"https://{HOST}/sites/{name}", OwnerCount=r.randint(1, 4), MemberCount=r.randint(3, 40), VisitorCount=r.randint(0, 60))
        for k in range(r.randint(0, 6)):
            add("Site Links", Title=f"Link {k + 1}", site=spelled, level="Site", Link="")
        for k in range(r.choice([0, 0, 1, 2])):
            add("Dashboard List", Title=f"{s['department']} Dashboard {k + 1}", SiteName=name, linktype="Dashboard", Link="")
    for wrong in ("Finanse-Payables", "Old-Marketing", "Test-Site"):
        for _ in range(4):
            add("Page Visits", siteName=wrong, UserDisplayName=people[0], pageName="Home", VisitDate=stamp(TODAY))
    return lists
