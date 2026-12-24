"""A pretend Microsoft Graph that answers from the invented company. Same addresses, pages and busy answers as the real one."""
import re
import threading
import zlib
from urllib.parse import parse_qs, unquote, urlsplit

from . import sample

PAGE = 100


class Tenant:
    def __init__(self):
        self.sites, self.hub, self.owner_tags = sample.build()
        self.seen, self.lock = set(), threading.Lock()

    def send(self, url):
        """(status, headers, body), like a web answer."""
        if zlib.crc32(url.encode()) % 20 == 0:                 # sometimes the service is busy and says when to come back
            with self.lock:
                first = url not in self.seen
                self.seen.add(url)
            if first:
                return 429, {"Retry-After": "0"}, {}
        parts = urlsplit(unquote(url))
        path, query = parts.path.replace("/v1.0", "", 1), parse_qs(parts.query)
        found = re.fullmatch(rf"/sites/{re.escape(sample.HOST)}:/sites/([^/]+)", path)
        if found:
            name = found[1]
            if name == sample.LOCKED:
                return 403, {}, {}
            return (200, {}, {"id": "site," + name}) if name in self.sites or name == sample.HUB else (404, {}, {})
        found = re.fullmatch(r"/sites/site,([^/]+)/(drives|lists/([^/]+)/(items|columns))", path)
        if found:
            name, what, title, kind = found[1], found[2], found[3], found[4]
            if name == sample.HUB:
                return self.page(url, query, self.hub[title]) if title in self.hub else (404, {}, {})
            site = self.sites[name]
            if what == "drives":
                return self.page(url, query, [{"id": f"drive,{name},{d}", "name": d} for d in site["drives"]])
            if kind == "columns":
                return self.page(url, query, site["columns"])
            return self.page(url, query, [{"id": i["id"], "fields": site["fields"].get(i["id"], {}), "driveItem": {"id": i["id"]}} for i in site["drives"]["Documents"] if "root" not in i and "deleted" not in i])
        found = re.fullmatch(r"/drives/drive,([^,]+),([^/]+)/root/delta", path)
        if found:
            return self.page(url, query, self.sites[found[1]]["drives"][found[2]])
        return 404, {}, {}

    def page(self, url, query, rows):
        start = int(query.get("$skiptoken", ["0"])[0])
        body = {"value": rows[start:start + PAGE]}
        if start + PAGE < len(rows):
            base = re.sub(r"[&?]\$skiptoken=\d+", "", url)
            body["@odata.nextLink"] = f"{base}{'&' if '?' in base else '?'}$skiptoken={start + PAGE}"
        return 200, {}, body
