#!/usr/bin/env python3
"""Build inventory.csv for the video factory (VF-01, #77).

Reads the LMS path JSON and lesson front matter at a pinned commit.
Usage: build_inventory.py <lms-repo-dir> <out.csv>
Read-only on the LMS; never changes course mapping or lesson status.
"""
import csv, json, re, subprocess, sys
from collections import OrderedDict
from pathlib import Path

lms, out = Path(sys.argv[1]), sys.argv[2]
commit = subprocess.check_output(["git", "-C", str(lms), "rev-parse", "--short", "HEAD"], text=True).strip()
path = json.load(open(lms / "content/cohort-1-path.json"))

def front(lesson_id):
    f = lms / "content" / f"{lesson_id}.mdx"
    if not f.exists():
        return None
    m = re.match(r"---\n(.*?)\n---", f.read_text(), re.S)
    fm = m.group(1) if m else ""
    g = lambda k: (re.search(rf'^{k}:\s*"?([^"\n]*)"?\s*$', fm, re.M) or [None, ""])[1].strip()
    return {"status": g("status"), "videoId": g("videoId"), "duration": g("duration"), "title": g("title")}

rows = OrderedDict()
def add(lid, ctx):
    r = rows.setdefault(lid, {"days": [], "routes": set(), "roles": set()})
    r["days"].append(ctx[0]) if ctx[0] and ctx[0] not in r["days"] else None
    r["routes"].add(ctx[1]); r["roles"].add(ctx[2])

for d in path["days"]:
    for route in ("any", "claude", "codex"):
        for lid in d["lessons"].get(route, []):
            add(lid, (d["day"], route, "required"))
    for lid in d.get("optional", []):
        add(lid, (d["day"], "any", "optional"))
for e in path["electives"]:
    for lid in e["lessons"]:
        add(lid, (None, "any", "elective:" + e["id"]))

empty_days = [d["day"] for d in path["days"] if not any(d["lessons"].values())]
hdr = ["lessonId","pathDay","course","route","sourceCommit","sourceStatus","currentVideoId","format","priority","owner","reviewStatus","blocker"]
with open(out, "w", newline="") as fh:
    w = csv.writer(fh); w.writerow(hdr)
    for lid, r in rows.items():
        fm = front(lid)
        course = lid.split("/")[0]
        roles = r["roles"]
        required = "required" in roles
        status = fm["status"] if fm else "missing"
        vid = fm["videoId"] if fm else ""
        blocker = ""
        if fm is None: blocker = "lesson file missing"
        elif status != "ready": blocker = "draft: not publishable; do not produce"
        fmt = "practical-walkthrough-5-15min" if course in ("claude-code","codex") else "conceptual-5-8min"
        route = "/".join(sorted(r["routes"] - {"any"})) or "shared"
        prio = "P1-required" if required and not blocker else ("blocked" if blocker else "P3-optional" if any(x=="optional" for x in roles) else "P4-elective")
        w.writerow([lid, ";".join(map(str, sorted(r["days"]))), course, route, commit, status,
                    vid or "(placeholder)", fmt, prio, "TBD", "proposed", blocker])
print(f"{len(rows)} unique lessons @ {commit}; path days with no lesson: {empty_days}")
