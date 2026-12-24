"""Three tags for every file: the phase (Plan, Do, Check, Act), the process, and the file type.

The phase comes from words in the file name, the process from the folder, the type from the extension."""
import json
import re
from functools import lru_cache
from pathlib import Path

from .settings import NOT_TAGGED, PHASES

WORDS = json.loads((Path(__file__).parent / "keywords.json").read_text(encoding="utf-8"))
TYPES = {ext: name for name, exts in WORDS["file_types"].items() for ext in exts}
PASSES = [("Exact phrase", "exact"), ("General word", "general")]


def extension(name):
    return name.rsplit(".", 1)[-1].lower() if "." in name else ""


def clean(name):
    """'03_Weekly-Report v2.xlsx' -> 'weekly report'"""
    text = re.sub(r"\.[A-Za-z0-9]{1,5}$", "", name).lower()
    text = re.sub(r"[^a-z\s]", " ", text)
    return " ".join(w for w in text.split() if len(w) > 1 and w not in WORDS["stop_words"])


def _tokens(text):
    return [w for w in text.split() if w not in WORDS["stop_words"]]


@lru_cache(None)
def _pattern(keyword):
    return re.compile(r"(?<![a-z])" + re.escape(" ".join(_tokens(keyword))) + r"(?:s|es)?(?![a-z])")


def _has(name, keyword):
    """Whole words only, so 'plan' is not found inside 'explanation'. A plural counts."""
    return _pattern(keyword).search(name)


def similar(a, b):
    """1 = the same word, 0 = nothing in common. Counts the letters that must change."""
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        last, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            last, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, last + (x != y))
    return 1 - row[-1] / max(len(a), len(b), 1)


def phase(name, close=True):
    """(phase, how it was found, which word). The longest phrase wins, then the order Plan, Do, Check, Act."""
    return _phase(clean(name), close)


@lru_cache(None)
def _phase(text, close):
    for how, group in PASSES:
        found = [(len(w), -n, p, w) for n, p in enumerate(PHASES) for w in WORDS[group][p] if _has(text, w)]
        if found:
            best = max(found, key=lambda f: f[:2])
            return best[2], how, best[3]
    if close:
        rule, best = WORDS["close_match"], None
        for word in (w for w in text.split() if len(w) >= rule["shortest_word"]):
            for n, p in enumerate(PHASES):
                for k in WORDS["general"][p]:
                    if len(k) >= rule["shortest_keyword"]:
                        s = (round(similar(word, k), 6), -n, p, k, word)
                        if s[0] >= rule["similar"] and (best is None or s[:2] > best[:2]):
                            best = s
        if best:
            return best[2], "Close spelling", f"{best[4]} ~ {best[3]}"
    return NOT_TAGGED, "No match", ""


def process(folder, tags):
    """The tag of the folder, or of the nearest folder above it that has one."""
    parts = folder.split("/")
    for n in range(len(parts), 0, -1):
        if tags.get("/".join(parts[:n])):
            return tags["/".join(parts[:n])]
    return NOT_TAGGED


def skipped(row, year):
    """Why a file is not tagged at all, or None."""
    if extension(row["File Name"]) in WORDS["skip_types"]:
        return "Picture, video, mail or web page"
    if any(w in row["File Name"].lower() for w in WORDS["skip_names"]):
        return "Template"
    if row["Modified"] is None or row["Modified"].year != year:
        return "Another year"
    return None


def tag_files(files, folder_tags, year, close=True):
    """The tagged files, and a count of what was left out and why."""
    tagged, left = [], {}
    for f in files:
        why = skipped(f, year)
        if why:
            left[why] = left.get(why, 0) + 1
            continue
        p, how, word = phase(f["File Name"], close)
        tagged.append({"Department": f["Department"], "Site": f["Site"], "Library": f["Library"], "Folder": f["Folder"], "File Name": f["File Name"], "Cleaned Name": clean(f["File Name"]),
                       "Phase": p, "Found By": how, "Matched Word": word, "Process": process(f["Folder"], folder_tags.get((f["Site"], f["Library"]), {})),
                       "File Type": TYPES.get(extension(f["File Name"]), "Other"), "Modified": f["Modified"]})
    return tagged, left


def progress(folder_list):
    """How far each department is with tagging its folders."""
    rows = []
    for department in dict.fromkeys(r["Department"] for r in folder_list):
        mine = [r for r in folder_list if r["Department"] == department]
        done = sum(1 for r in mine if r["Process"])
        rows.append({"Department": department, "Sites": len({r["Site"] for r in mine}), "Folders": len(mine), "Tagged": done, "Left": len(mine) - done,
                     "Score %": round(100 * done / len(mine), 1), "Status": "Done" if done == len(mine) else "Started" if done else "Not started"})
    return rows
