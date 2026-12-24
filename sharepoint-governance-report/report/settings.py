"""Every number and word the report depends on, in one place."""

# Risk score: three parts, 100 points together. A high score is a bad score.
POINTS = {"compliance": 40, "empty": 30, "activity": 30}
# Days since the last change -> how fresh the site is (1 = fresh, 0 = left alone).
FRESHNESS = [(7, 1.0), (30, 0.75), (90, 0.5), (180, 0.25)]
LEVELS = [(70, "Critical"), (40, "High"), (20, "Medium"), (0, "Low")]

# Files that arrived through the smart uploader have their details filled in automatically.
UPLOADER_START = "2026-02-01"
BEFORE, AFTER = "Before Uploader", "After Uploader (Automated)"

DOCUMENTS = "Documents"            # the library the score is about
START_FOLDER = "General"           # the scan starts here if the folder exists
SITES_AT_ONCE = 8
SKIP_FOLDERS = {"Forms", "_t", "_w", "_cts", "_catalogs", "Style Library", "Theme Gallery"}
SKIP_LIBRARIES = {"Archive", "Site Assets", "Style Library"}
SYSTEM_COLUMNS = {"ID", "ContentType", "Modified", "Created", "Author", "Editor", "FileLeafRef", "FileRef", "GUID", "Title",
                  "Description", "ImageTags", "MediaServiceImageTags", "Attachments", "DocIcon", "LinkFilename", "FileSizeDisplay"}
SKIP_COLUMN_WORDS = ("description", "imagetag", "image tag", "image_tag")

# Lists on the hub site.
LISTS = {"calendar": "Report Dates", "submissions": "Sent Reports", "visits": "Page Visits",
         "members": "Members by Site", "links": "Site Links", "dashboards": "Dashboard List"}

MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
PHASES = ["Plan", "Do", "Check", "Act"]
NOT_TAGGED = "Not tagged"
FOLDER_LEVELS = 2                  # how deep the folder list for the departments goes
