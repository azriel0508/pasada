#!/usr/bin/env python3
"""Checks Pasada category batches (catdata/*.json). Usage: python3 tools/catcheck.py file.json [...]  (c) 2026 PasikLabs"""
import json, re, sys, unicodedata
BASE_STRIP = ["city","province","festival","church","region","of","the"]
G = set("tv film music showbiz sports food brands places history culture language nature internet games kids school faith diaspora".split())
BANNED = re.compile(r"\b(president|senator|congressman|mayor|governor|politic|election|party-list|martial law|marcos|duterte|aquino|robredo|vivamax|sexy)\b", re.I)
def norm(s, strip):
    t = unicodedata.normalize("NFD", s)
    t = "".join(c for c in t if not ("̀" <= c <= "ͯ")).lower().replace("&", " and ")
    t = re.sub(r"[^a-z0-9]+", " ", t).strip()
    sw = BASE_STRIP + (strip or [])
    w = [x for x in t.split(" ") if x not in sw] or t.split(" ")
    return "".join(w)
def check(c):
    e, w = [], []
    for k in ("id","diff","g","cat","q","tiers"):
        if k not in c: e.append(f"missing {k}")
    if e: return e, w
    if not re.fullmatch(r"[a-z0-9_]{3,40}", c["id"]): e.append("bad id")
    if c["diff"] not in (1,2,3): e.append("diff must be 1,2,3")
    if c["g"] not in G: e.append(f"g must be one of {sorted(G)}")
    if not re.match(r"Name (a|an|one|any) ", c["q"]): e.append("q must start 'Name a/an ...'")
    if len(c["q"]) > 80: w.append("q long")
    if len(c["cat"]) > 30: w.append("cat long (>30)")
    if BANNED.search(c["q"] + " " + c.get("hint","")): e.append("politics/adult word in q/hint")
    t = c["tiers"]; n = {k: len(t.get(k, [])) for k in "PSRDK"}
    tot = sum(n.values())
    if tot < 40: e.append(f"only {tot} answers (need >=40)")
    if n["P"] < 3: e.append("P needs >=3")
    if n["S"] < 8: e.append("S needs >=8")
    if n["R"] < 8: e.append("R needs >=8")
    if n["D"] < 4: e.append("D needs >=4")
    if n["K"] < 2: e.append("K needs >=2")
    if not c.get("src"): w.append("no src urls")
    seen = {}
    for tier in "PSRDK":
        for a in t.get(tier, []):
            if not isinstance(a, str) or not a.strip() or "," in a: e.append(f"bad answer {a!r} (no commas allowed)"); continue
            for name in a.split("|"):
                k = norm(name, c.get("strip"))
                if not k: e.append(f"empty key {name!r}"); continue
                if k in seen and seen[k] != a: e.append(f"key clash {name!r}: {seen[k]!r} vs {a!r}")
                seen.setdefault(k, a)
    for k in (c.get("close") or {}):
        for name in k.split("|"):
            if norm(name, c.get("strip")) in seen: e.append(f"close key {name!r} is also an answer")
    return e, w
def main():
    if len(sys.argv) < 2: return
    bad = 0; ids = {}
    for f in sys.argv[1:]:
        data = json.load(open(f))
        for c in data:
            e, w = check(c)
            cid = c.get("id")
            if cid in ids: e.append(f"duplicate id (also in {ids[cid]})")
            ids[cid] = f
            if e: bad += 1; print(f"ERR {f}:{cid}: " + "; ".join(e[:6]))
            elif w: print(f"warn {f}:{cid}: " + "; ".join(w))
        print(f"{f}: {len(data)} categories")
    print("OK" if not bad else f"{bad} categories with errors"); sys.exit(1 if bad else 0)
if __name__ == "__main__":
    main()
