"""A small Microsoft Graph client. It can only read: there is no function here that writes."""
import json
import time
import urllib.error
import urllib.request

ROOT = "https://graph.microsoft.com/v1.0"


class NotReadable(Exception):
    """The site, library or list cannot be read. The report shows it instead of hiding it."""


class Graph:
    def __init__(self, token, send=None, wait=time.sleep):
        self.token, self.send, self.wait = token, send or self._send, wait
        self.calls = self.waited = 0

    def _send(self, url):
        request = urllib.request.Request(url, headers={"Authorization": f"Bearer {self.token}", "Accept": "application/json"})
        try:
            with urllib.request.urlopen(request, timeout=60) as answer:
                return answer.status, dict(answer.headers), json.load(answer)
        except urllib.error.HTTPError as error:
            return error.code, dict(error.headers), {}
        except (urllib.error.URLError, TimeoutError):
            return 503, {}, {}

    def get(self, address):
        url = address if address.startswith("https://") else ROOT + address
        if not url.startswith(ROOT + "/"):      # the token goes to Graph and nowhere else
            raise NotReadable(f"Not a Microsoft Graph address: {url}")
        for attempt in range(6):
            status, headers, body = self.send(url.replace(" ", "%20"))
            self.calls += 1
            if status == 200:
                return body
            if status not in (429, 502, 503, 504):
                raise NotReadable({401: "sign-in expired", 403: "no permission", 404: "not found"}.get(status, f"error {status}"))
            self.waited += 1
            self.wait(float({k.lower(): v for k, v in headers.items()}.get("retry-after", 2 ** attempt)))
        raise NotReadable("the service stayed busy")

    def rows(self, address):
        """All rows of a long answer. Graph sends it in pages."""
        while address:
            body = self.get(address)
            yield from body.get("value", [])
            address = body.get("@odata.nextLink")
