#!/usr/bin/env python3
"""Generate the table reference of HUB-SCHEMA.md from PostgreSQL catalogs.

The input is the JSON written by introspect.sql against a database where schema.sql
was applied. The output replaces the part of HUB-SCHEMA.md between the GENERATED markers:
per domain schema, a Mermaid ER diagram (key columns only) and a table of every column.
Relations the database does not enforce are listed by hand in IMPLICIT and drawn dotted.

Usage:
  psql ... -At -f tools/introspect.sql > /path/to/schema.json
  python3 -I tools/generate.py /path/to/schema.json HUB-SCHEMA.md
"""
import json
import re
import sys

BEGIN = "<!-- BEGIN GENERATED: tools/generate.py -->"
END = "<!-- END GENERATED -->"

# Order and titles of the domain schemas. The generator fails on a schema missing here.
DOMAINS = [
    ("party", "Parties, people, agents"),
    ("sync", "Sync: sites and hub connections"),
    ("place", "Places"),
    ("media", "Media"),
    ("offering", "Offerings and time"),
    ("pricing", "Prices"),
    ("taxonomy", "Taxonomy"),
    ("governance", "Governance"),
    ("participant", "Participant"),
    ("federation", "Federation"),
    ("search", "Search layer (derived)"),
]

# Relations without a foreign key: (table, column, target, kind, note)
IMPLICIT = [
    ("media.media", "owner_id", "offering.event / place.venue / party.party / party.host", "polymorphic", "by owner_type"),
    ("offering.slot_type", "default_host_ids", "party.host", "array", "checked by the application"),
    ("governance.content_version", "entity_id", "versioned entity", "polymorphic", "by entity_type"),
    ("governance.decision", "subject_id", "decided entity", "polymorphic", "by subject_type"),
    ("governance.report", "subject_id", "reported entity", "polymorphic", "by subject_type"),
    ("governance.quota", "subject_id", "party.party / party.agent_client / sync.site", "polymorphic", "by subject_type"),
    ("participant.follow", "target_id", "party.party / party.host / place.venue / taxonomy.term", "polymorphic", "by target_type"),
    ("participant.profile_snapshot", "interest_term_ids", "taxonomy.term", "array", "terms may be unknown to this hub"),
    ("participant.profile_snapshot", "skill_term_ids", "taxonomy.term", "array", "terms may be unknown to this hub"),
    ("search.embedding", "subject_id", "embedded entity", "polymorphic", "by subject_type"),
    ("search.offering_doc", "term_ids", "taxonomy.term", "array", "terms with ancestors"),
]

ON_DELETE = {"a": "no action", "r": "restrict", "c": "cascade", "n": "set null", "d": "set default"}


def short_type(t):
    t = t.replace("extensions.", "")
    t = t.replace("timestamp with time zone", "timestamptz").replace("character(", "char(")
    return t


def mermaid_type(t):
    t = short_type(t)
    arr = t.endswith("[]")
    base = re.sub(r"[^A-Za-z0-9_]", "", t.split("(")[0].rstrip("[]"))
    return base + ("_list" if arr else "")


def simplify_check(d):
    d = re.sub(r"^CHECK \((.*)\)$", r"\1", d)
    d = re.sub(r"::(text|jsonb|bpchar|interval|text\[\])", "", d)
    d = re.sub(r"= ANY \(ARRAY\[(.*?)\]\)", lambda m: "in (" + m.group(1) + ")", d)
    d = d.replace("ARRAY[", "[")
    while d.startswith("(") and d.endswith(")") and d.count("(") == d.count(")") and _balanced_outer(d):
        d = d[1:-1]
    return d.replace("|", "\\|")


def _balanced_outer(d):
    depth = 0
    for i, ch in enumerate(d):
        depth += ch == "("
        depth -= ch == ")"
        if depth == 0 and i < len(d) - 1:
            return False
    return True


def load(path):
    d = json.load(open(path))
    tables = {}
    for t in d["tables"]:
        t["qname"] = f"{t['schema']}.{t['name']}"
        t["pk"] = next((c["columns"] for c in t["constraints"] if c["type"] == "p"), [])
        t["fks"] = [c for c in t["constraints"] if c["type"] == "f"]
        t["uqs"] = [c["columns"] for c in t["constraints"] if c["type"] == "u"]
        t["checks"] = [c for c in t["constraints"] if c["type"] == "c"]
        tables[t["qname"]] = t
    return d, tables


def er_diagram(schema, tables):
    members = [t for t in tables.values() if t["schema"] == schema]
    names = {t["qname"] for t in members}
    stubs, rels = set(), set()
    for t in tables.values():
        for fk in t["fks"]:
            src, ref = t["qname"], fk["ref_table"]
            if src not in names and ref not in names:
                continue
            col = fk["columns"][0]
            nullable = not next(c for c in t["columns"] if c["name"] == col)["not_null"]
            card = "|o--o{" if nullable else "||--o{"
            rels.add(f'  {ref.split(".")[1]} {card} {t["name"]} : "{col}"')
            for x in (src, ref):
                if x not in names:
                    stubs.add(x)
    for src, col, target, kind, _ in IMPLICIT:
        if src in names and target in tables:
            rels.add(f'  {target.split(".")[1]} |o..o{{ {src.split(".")[1]} : "{col} ({kind})"')
            if target not in names:
                stubs.add(target)
    L = ["```mermaid", "erDiagram"]
    for t in members:
        fkcols = {c for fk in t["fks"] for c in fk["columns"]}
        L.append(f"  {t['name']} {{")
        for c in t["columns"]:
            k = []
            if c["name"] in t["pk"]:
                k.append("PK")
            if c["name"] in fkcols:
                k.append("FK")
            if k:
                L.append(f"    {mermaid_type(c['type'])} {c['name']} {','.join(k)}")
        if not any(c["name"] in t["pk"] or c["name"] in fkcols for c in t["columns"]):
            L.append(f"    {mermaid_type(t['columns'][0]['type'])} {t['columns'][0]['name']}")
        L.append("  }")
    for s in sorted(stubs):
        L.append(f'  {s.split(".")[1]} {{')
        L.append(f'    ref schema "{s.split(".")[0]}"')
        L.append("  }")
    L += sorted(rels)
    L.append("```")
    return L


def table_section(t):
    fkmap = {}
    for fk in t["fks"]:
        for i, c in enumerate(fk["columns"]):
            fkmap[c] = f"FK → `{fk['ref_table']}.{fk['ref_columns'][i]}` ({ON_DELETE[fk['on_delete']]})"
    single_checks, rules = {}, []
    for ch in t["checks"]:
        cols = ch["columns"] or []
        text = simplify_check(ch["definition"])
        if len(cols) == 1:
            single_checks.setdefault(cols[0], []).append(text)
        else:
            rules.append(text)
    implicit = {(col): f"*{kind} → {target}*" for src, col, target, kind, _ in IMPLICIT if src == t["qname"]}
    L = [f"#### `{t['qname']}`", ""]
    if t.get("comment"):
        L += [t["comment"], ""]
    L += ["| Column | Type | Null | Default | Key / check |", "|---|---|---|---|---|"]
    for c in t["columns"]:
        key = []
        if c["name"] in t["pk"]:
            key.append("PK")
        if c["name"] in fkmap:
            key.append(fkmap[c["name"]])
        for u in t["uqs"]:
            if c["name"] in u and c["name"] not in t["pk"]:
                key.append("unique" + ("" if len(u) == 1 else f" ({', '.join(u)})"))
        if c["name"] in implicit:
            key.append(implicit[c["name"]])
        for text in single_checks.get(c["name"], []):
            key.append(f"`{text}`")
        default = c["default"] or ""
        if c["generated"]:
            default = "generated: " + default
        default = default.replace("|", "\\|")
        L.append(f"| `{c['name']}` | {short_type(c['type'])} | {'' if c['not_null'] else 'yes'} | "
                 f"{('`' + default + '`') if default else ''} | {'; '.join(key)} |")
    L.append("")
    if rules:
        L.append("Rules: " + "; ".join(f"`{r}`" for r in rules))
        L.append("")
    if t["indexes"]:
        L.append("Indexes: " + "; ".join(
            f"`{i['name']}`" + (" unique" if i["unique"] else "") + " — `" + i["definition"].split(" USING ")[1].replace("extensions.", "") + "`"
            for i in t["indexes"]))
        L.append("")
    if t["triggers"]:
        L.append("Triggers: " + "; ".join(f"`{x['name']}` → `{x['function']}()`" for x in t["triggers"]))
        L.append("")
    if not t["rls"]:
        L += ["**Row level security is off.**", ""]
    return L


def generate(d, tables):
    schemas = {t["schema"] for t in tables.values()}
    known = [s for s, _ in DOMAINS]
    if schemas - set(known):
        sys.exit(f"schemas missing in DOMAINS: {sorted(schemas - set(known))}")
    short = [t["name"] for t in tables.values()]
    if len(short) != len(set(short)):
        sys.exit("table names must be unique across schemas (Mermaid uses the short name)")
    L = [BEGIN, "",
         "Generated by `tools/generate.py` from the catalogs of a database where `schema.sql` was applied. "
         "Do not edit by hand: change `schema.sql`, apply it, re-run the generator.", "",
         f"Totals: {len(tables)} tables in {len(schemas)} schemas, "
         f"{sum(len(t['fks']) for t in tables.values())} foreign keys, "
         f"{sum(len(t['indexes']) for t in tables.values())} secondary indexes, "
         f"{sum(len(t['checks']) for t in tables.values())} check constraints; "
         f"row level security on in {sum(t['rls'] for t in tables.values())} of {len(tables)} tables.", "",
         "Legend: **PK** primary key; **FK** foreign key with its ON DELETE rule; *polymorphic / array* — "
         "relation not enforced by the database (dotted in diagrams); grey boxes in a diagram are tables of other schemas.", ""]
    for schema, title in DOMAINS:
        members = [t for t in tables.values() if t["schema"] == schema]
        if not members:
            continue
        L += [f"### Schema `{schema}` — {title}", ""]
        L += er_diagram(schema, tables)
        L.append("")
        for t in members:
            L += table_section(t)
    L += ["### Functions", "", "| Function | Returns | Volatility |", "|---|---|---|"]
    vol = {"i": "immutable", "s": "stable", "v": "volatile"}
    for f in d["functions"] or []:
        L.append(f"| `{f['schema']}.{f['name']}({f['args']})` | {f['returns']} | {vol[f['volatility']]} |")
    L += ["", END]
    return "\n".join(L)


def main():
    src, doc = sys.argv[1], sys.argv[2]
    d, tables = load(src)
    text = open(doc).read()
    if BEGIN not in text or END not in text:
        sys.exit(f"markers not found in {doc}")
    head, rest = text.split(BEGIN, 1)
    _, tail = rest.split(END, 1)
    open(doc, "w").write(head + generate(d, tables) + tail)
    print(f"tables={len(tables)} fks={sum(len(t['fks']) for t in tables.values())} implicit={len(IMPLICIT)}")


if __name__ == "__main__":
    main()
