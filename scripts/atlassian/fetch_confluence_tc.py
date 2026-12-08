"""Collect test-case metrics per epic from Confluence QA documents.

QA documents are titled with the epic key, one page per phase:
    260611 - NQLA-40455 - 01. System Integration Test - <feature>
    260611 - NQLA-40455 - 02. User Acceptance Test - <feature>
    260611 - NQLA-40455 - 03. Piloting - <feature>
    260611 - NQLA-40455 - 04. Deployment - <feature>
Each phase page has a "Metrics to be collected" section with lines like
    Critical defects 17 (18%).      Test cases executed 76 (100%).
(spacing/brackets vary: "0%", "0 0%", "40 100%" are all accepted).

Epics come from the sprint exports (output/sprint_*.json) unless --epic is given.
Output: output/confluence.json  { epicKey: { pages, phases[] } }  (git-ignored).

Usage (from the repo root):
    .venv\\Scripts\\python.exe scripts\\atlassian\\fetch_confluence_tc.py
    .venv\\Scripts\\python.exe scripts\\atlassian\\fetch_confluence_tc.py --epic NQLA-40455 --verbose
    .venv\\Scripts\\python.exe scripts\\atlassian\\fetch_confluence_tc.py --space QLOLA
"""

import argparse
import html
import json
import re
import sys
from collections import Counter
from datetime import datetime, timezone

from client import get_confluence
from fetch_jira_user import OUTPUT_DIR

SEARCH_LIMIT = 50

# Phase from the "<NN>. <name>" part of the title. Order = list order.
PHASES = [
    ("SIT", re.compile(r"system\s+integration\s+test|\bSIT\b", re.I)),
    ("UAT", re.compile(r"user\s+acceptance\s+test|\bUAT\b", re.I)),
    ("Pilot", re.compile(r"\bpilot(ing)?\b", re.I)),
    ("Rollout", re.compile(r"\bdeploy(ment)?\b|\broll\s*-?\s*out\b", re.I)),
]

_NUM = r"(\d+(?:[.,]\d+)?)"
# "<label> [count] [(]pct%[)]" -- count is optional ("Critical defects 0%.").
_METRIC = r"{label}\s*[:\-|]?\s*(?:(\d+)(?=[\s(]))?\s*\(?\s*" + _NUM + r"\s*%"
METRICS = {
    "testCases": re.compile(_METRIC.format(label=r"test\s*cases?\s*executed"), re.I),
    "criticalDefects": re.compile(_METRIC.format(label=r"critical\s*defects?"), re.I),
}
# Count without any percentage ("Test cases executed 76.").
METRIC_COUNT_ONLY = {
    "testCases": re.compile(r"test\s*cases?\s*executed\s*[:\-|]?\s*(\d+)(?!\s*\(?\s*\d*\s*%)", re.I),
    "criticalDefects": re.compile(r"critical\s*defects?\s*[:\-|]?\s*(\d+)(?!\s*\(?\s*\d*\s*%)", re.I),
}
SECTION = re.compile(r"metrics\s+to\s+be\s+collected", re.I)


def to_text(storage_html: str) -> str:
    """Confluence storage XHTML -> plain text with tags turned into spaces."""
    text = re.sub(r"<[^>]+>", " ", storage_html or "")
    return re.sub(r"\s+", " ", html.unescape(text)).strip()


def parse_metrics(text: str) -> dict:
    """Pull 'Test cases executed' and 'Critical defects' from a page's text."""
    match = SECTION.search(text)
    scope = text[match.end():] if match else text  # prefer the metrics section
    out = {"metricsSection": bool(match)}
    for key, pattern in METRICS.items():
        m = pattern.search(scope)
        if m:
            out[key] = int(m.group(1)) if m.group(1) is not None else None
            out[f"{key}Pct"] = float(m.group(2).replace(",", "."))
            continue
        m = METRIC_COUNT_ONLY[key].search(scope)
        out[key] = int(m.group(1)) if m else None
        out[f"{key}Pct"] = None
    return out


def phase_of(title: str) -> tuple[str | None, int]:
    """('SIT', 1) from '... - 01. System Integration Test - ...'; (None, 99) for the root page."""
    # Only the numbered "NN. <phase>" segment counts, so a root page whose feature
    # name happens to contain "Deployment"/"Pilot" isn't mistaken for a phase.
    numbered = re.search(r"(?:^|\s-\s)(\d{1,2})\.\s*([^-]+)", title)
    if numbered:
        for name, pattern in PHASES:
            if pattern.search(numbered.group(2)):
                return name, int(numbered.group(1))
    return None, 99


def search_pages(confluence, epic: str, space: str | None) -> list:
    """Pages whose TITLE contains the epic key as a whole token."""
    cql = f'type = page AND title ~ "{epic}"'
    if space:
        cql += f' AND space = "{space}"'
    key_in_title = re.compile(rf"(?<![\w-]){re.escape(epic)}(?![\w-]|\d)", re.I)
    pages, start = [], 0
    while True:
        res = confluence.cql(cql, start=start, limit=SEARCH_LIMIT) or {}
        batch = res.get("results") or []
        for r in batch:
            content = r.get("content") or r
            if content.get("type", "page") == "page" and key_in_title.search(content.get("title", "")):
                pages.append(content)
        if len(batch) < SEARCH_LIMIT:
            return pages
        start += len(batch)


def collect_epic(confluence, epic: str, space: str | None, verbose: bool) -> dict:
    base = confluence.url.rstrip("/")
    pages = []
    for content in search_pages(confluence, epic, space):
        page_id = content["id"]
        title = content.get("title", "")
        phase, order = phase_of(title)
        entry = {
            "id": page_id,
            "title": title,
            "url": base + ((content.get("_links") or {}).get("webui") or f"/pages/viewpage.action?pageId={page_id}"),
            "phase": phase,
            "order": order,
        }
        if phase:
            body = confluence.get_page_by_id(page_id, expand="body.storage,ancestors")
            text = to_text(((body.get("body") or {}).get("storage") or {}).get("value", ""))
            entry.update(parse_metrics(text))
            # Direct parent in the page tree = the epic's root document.
            parent = (body.get("ancestors") or [None])[-1]
            if parent:
                entry["parent"] = {
                    "id": str(parent.get("id")),
                    "title": parent.get("title", ""),
                    "url": base
                    + ((parent.get("_links") or {}).get("webui") or f"/pages/viewpage.action?pageId={parent.get('id')}"),
                }
            if verbose:
                at = SECTION.search(text)
                snippet = text[at.start(): at.start() + 220] if at else text[:220]
                print(f"    [{phase}] {title}\n      text: {snippet}…")
        pages.append(entry)

    pages.sort(key=lambda p: (p["order"], p["title"]))
    phases = [p for p in pages if p["phase"]]

    # Root = the page most phase documents hang under. Child pages like
    # "<key> - Regresi Simulasi ..." also carry the key, so title alone can't tell.
    parents = [p["parent"] for p in phases if p.get("parent")]
    root = None
    if parents:
        top = Counter(p["id"] for p in parents).most_common(1)[0][0]
        root = next(p for p in parents if p["id"] == top)
        # Keep only phase pages directly under the root (drops stray copies elsewhere).
        phases = [p for p in phases if (p.get("parent") or {}).get("id") == root["id"]]
    else:
        # No phase pages: the root is the key-carrying page that isn't nested under
        # another key-carrying page (child docs like "Regresi ..." sit below it).
        unnumbered = [p for p in pages if p["phase"] is None]
        ids = {p["id"] for p in unnumbered}
        for p in unnumbered:
            ancestors = confluence.get_page_by_id(p["id"], expand="ancestors").get("ancestors") or []
            if not ids & {str(a.get("id")) for a in ancestors}:
                root = {k: p[k] for k in ("id", "title", "url")}
                break

    return {"epic": epic, "rootPage": root, "phases": [{k: v for k, v in p.items() if k != "parent"} for p in phases]}


def epics_from_sprints() -> list:
    keys = set()
    for f in OUTPUT_DIR.glob("sprint_*.json"):
        data = json.loads(f.read_text(encoding="utf-8"))
        keys.update(e["key"] for e in data.get("epics", []))
        keys.update(s["epicLink"] for s in data.get("stories", []) if s.get("epicLink"))
    return sorted(keys)


def main() -> int:
    parser = argparse.ArgumentParser(description="Collect Confluence test-case metrics per epic.")
    parser.add_argument("--epic", action="append", help="Epic key (e.g. NQLA-40455). Default: epics in sprint exports.")
    parser.add_argument("--space", help="Only search this Confluence space key.")
    parser.add_argument("--verbose", action="store_true", help="Print the metrics text found on each page.")
    args = parser.parse_args()

    epics = args.epic or epics_from_sprints()
    if not epics:
        raise SystemExit("No epics. Run sync_qla.py / fetch_jira_sprint.py first, or pass --epic.")

    confluence = get_confluence()
    out_file = OUTPUT_DIR / "confluence.json"
    existing = json.loads(out_file.read_text(encoding="utf-8")).get("epics", {}) if out_file.exists() else {}

    failures = 0
    for epic in epics:
        try:
            result = collect_epic(confluence, epic, args.space, args.verbose)
        except Exception as exc:  # one bad epic shouldn't stop the rest
            print(f"[FAIL] {epic}: {type(exc).__name__}: {exc}")
            failures += 1
            continue
        existing[epic] = result
        phases = result["phases"]
        if not phases:
            print(f"[MISS] {epic}: tidak ada dokumen fase (SIT/UAT/Pilot/Rollout) dengan key ini di judul")
            continue
        summary = ", ".join(
            f"{p['phase']} {p.get('testCases') if p.get('testCases') is not None else '?'} TC"
            + (f" / {p['criticalDefects']} crit" if p.get("criticalDefects") is not None else "")
            for p in phases
        )
        no_metrics = [p["phase"] for p in phases if p.get("testCases") is None]
        print(f"[OK]   {epic}: {summary}" + (f"  (metrics tidak terbaca: {', '.join(no_metrics)})" if no_metrics else ""))

    OUTPUT_DIR.mkdir(exist_ok=True)
    out_file.write_text(
        json.dumps({"generatedAt": datetime.now(timezone.utc).isoformat(), "epics": existing}, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )
    print(f"-> {out_file}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
