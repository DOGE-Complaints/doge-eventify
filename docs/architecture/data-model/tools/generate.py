#!/usr/bin/env python3
"""Generate data-model artefacts from schema.json (output of introspect.sql).

No PHP involved: the input is PostgreSQL catalog data only. Relations that the
database does not enforce are listed by hand in IMPLICIT below and drawn dotted.

Usage:
  psql -h localhost -p 55433 -U eventify eventify -At -f tools/introspect.sql > /tmp/schema.json
  python3 -I tools/generate.py /tmp/schema.json .
Writes: schema.dbml, TABLES.md, er/*.md (Mermaid) into the target directory.
"""
import json
import os
import sys

# Domain of every table. The generator fails if a table is missing here.
DOMAINS = [
    ("01-geo-places", "Geo and places", [
        "countries", "regions", "cities", "addresses", "places", "places_lls",
        "place_memberships", "place_memberships_lls", "locations", "locations_lls"]),
    ("02-identity", "Identity and access", [
        "users", "roles", "role_user", "oauth_identities", "email_confirmations",
        "password_resets", "gates"]),
    ("03-organisers", "Organisers", [
        "organisers", "organisers_lls", "organiser_user", "organiser_follower", "organiser_tag",
        "organiser_media", "contacts", "urls", "video_urls", "payment_options", "payment_options_lls",
        "location_payment_option", "holiday_breaks", "holiday_breaks_lls",
        "organiser_calendars", "external_organiser_calendars"]),
    ("04-events", "Events and schedule", [
        "events", "events_lls", "event_instances", "event_tag", "event_media", "event_url",
        "contact_event", "event_holiday_break", "calendar", "formats", "formats_lls", "tags", "tags_lls"]),
    ("05-pricing", "Pricing", [
        "price_groups", "prices", "price_categories", "price_categories_lls", "currencies"]),
    ("06-registration", "Registration: tickets and forms", [
        "ticket_configs", "tickets", "clients", "forms", "form_ticket_config"]),
    ("07-billing", "Billing: organiser plans", [
        "plans", "plans_lls", "orders", "products", "products_llc"]),
    ("08-engagement", "Media, votes, subscriptions, affiches", [
        "media", "votes", "filter_subscriptions", "affiches", "affiche_organiser", "affiche_place", "affiche_user"]),
    ("09-system", "System", ["migrations"]),
]

# Relations the database does not enforce (no FK). kind: implicit | polymorphic | logical
IMPLICIT = [
    ("events", "format_id", "formats", "id", "implicit", "no FK; views join on it"),
    ("events", "updated_by", "users", "id", "implicit", "audit column without FK"),
    ("organisers", "updated_by", "users", "id", "implicit", "audit column without FK"),
    ("organisers", "cover_media_id", "media", "id", "implicit", "no FK; organiser_views joins on it"),
    ("places", "updated_by", "users", "id", "implicit", "audit column without FK"),
    ("addresses", "created_by", "users", "id", "implicit", "audit column without FK"),
    ("addresses", "updated_by", "users", "id", "implicit", "audit column without FK"),
    ("forms", "created_by", "users", "id", "implicit", "audit column without FK"),
    ("forms", "updated_by", "users", "id", "implicit", "audit column without FK"),
    ("forms", "deleted_by", "users", "id", "implicit", "soft delete, no FK"),
    ("formats", "parent_id", "formats", "id", "implicit", "nested set tree (_lft/_rgt)"),
    ("tags", "parent_id", "tags", "id", "implicit", "nested set tree (_lft/_rgt)"),
    ("tickets", "price_currency", "currencies", "iso", "implicit", "copy of the price currency, no FK"),
    ("media", "model_id", "organisers", "id", "polymorphic", "media.model_type = 'organisers' (only value in data)"),
    ("votes", "voteable_id", "events", "id", "polymorphic", "votes.voteable_type = 'events'"),
    ("votes", "voteable_id", "organisers", "id", "polymorphic", "votes.voteable_type = 'organisers'"),
    ("event_instances", "date", "calendar", "curr_date", "logical", "trigger copies week_day/week_number; get_repeats_for joins on week_day/week_number"),
    ("orders", "product_id", "organiser_calendars", "id", "logical", "varchar holding the paid calendar UUID (see backend payment flow)"),
    ("ticket_configs", "event_id", "event_instances", "event_id", "logical", "a session is (event, location, date, starts_at); no event_instance_id"),
]

ON_DELETE = {"a": "no action", "r": "restrict", "c": "cascade", "n": "set null", "d": "set default"}


def short_type(t):
    t = t.replace("character varying", "varchar").replace("timestamp(0) without time zone", "timestamp")
    t = t.replace("timestamp without time zone", "timestamp").replace("time(0) without time zone", "time")
    t = t.replace("double precision", "double").replace("character(", "char(")
    return t


def mermaid_type(t):
    t = short_type(t)
    return t.split("(")[0].replace(" ", "_")


def load(path):
    d = json.load(open(path))
    tables = {t["name"]: t for t in d["tables"]}
    for t in tables.values():
        t["pk"] = next((c["columns"] for c in t["constraints"] if c["type"] == "p"), [])
        t["fks"] = [c for c in t["constraints"] if c["type"] == "f"]
        t["uqs"] = [c["columns"] for c in t["constraints"] if c["type"] == "u"]
        t["checks"] = [c["definition"] for c in t["constraints"] if c["type"] == "c"]
    return d, tables


def fk_edges(tables):
    edges = []
    for t in tables.values():
        for fk in t["fks"]:
            col = fk["columns"][0]
            nullable = not next(c for c in t["columns"] if c["name"] == col)["not_null"]
            edges.append((t["name"], fk["columns"], fk["ref_table"], fk["ref_columns"], nullable, ON_DELETE[fk["on_delete"]]))
    return edges


def write_dbml(d, tables, out):
    lines = ["// Eventify data model (2018 snapshot), generated from PostgreSQL catalogs by tools/generate.py",
             "// Open in https://dbdiagram.io . Dotted notes mark relations without FK.", ""]
    for e in d["enums"]:
        lines.append(f"Enum {e['name']} {{")
        for label in e["labels"]:
            lines.append(f'  "{label}"')
        lines.append("}\n")
    for key, title, names in DOMAINS:
        lines.append(f"TableGroup {key.replace('-', '_')} {{")
        lines += [f"  {n}" for n in names]
        lines.append("}\n")
    for name in sorted(tables):
        t = tables[name]
        lines.append(f"Table {name} {{")
        for c in t["columns"]:
            attrs = []
            if c["name"] in t["pk"] and len(t["pk"]) == 1:
                attrs.append("pk")
            if c["not_null"]:
                attrs.append("not null")
            if [c["name"]] in t["uqs"]:
                attrs.append("unique")
            if c["default"] and "nextval" not in c["default"]:
                attrs.append("default: `" + c["default"].replace("`", "'") + "`")
            typ = short_type(c["type"]).replace(" ", "_")
            lines.append(f"  {c['name']} {typ}" + (f" [{', '.join(attrs)}]" if attrs else ""))
        idx = []
        if len(t["pk"]) > 1:
            idx.append(f"    ({', '.join(t['pk'])}) [pk]")
        for u in t["uqs"]:
            if len(u) > 1:
                idx.append(f"    ({', '.join(u)}) [unique]")
        if idx:
            lines += ["  indexes {"] + idx + ["  }"]
        lines.append("}\n")
    for src, cols, ref, rcols, nullable, ondel in fk_edges(tables):
        lines.append(f"Ref: {src}.{cols[0]} > {ref}.{rcols[0]} [delete: {ondel}]")
    lines.append("")
    for src, col, ref, rcol, kind, note in IMPLICIT:
        lines.append(f"// {kind}: {src}.{col} -> {ref}.{rcol} ({note})")
    open(os.path.join(out, "schema.dbml"), "w").write("\n".join(lines) + "\n")


def write_tables_md(d, tables, out):
    dom = {n: title for _, title, names in DOMAINS for n in names}
    implicit = {}
    for src, col, ref, rcol, kind, note in IMPLICIT:
        implicit.setdefault((src, col), []).append(f"{kind} → `{ref}.{rcol}` ({note})")
    L = ["# Tables reference", "",
         "Generated by `tools/generate.py` from PostgreSQL catalogs. Do not edit by hand; edit the generator and re-run.",
         "Legend: **PK** primary key, **FK** foreign key enforced by the database (with ON DELETE), "
         "*implicit/polymorphic/logical* — relation not enforced by the database.", ""]
    for key, title, names in DOMAINS:
        L += [f"## {title}", f"Diagram: [er/{key}.md](er/{key}.md)", ""]
        for n in names:
            t = tables[n]
            fkmap = {}
            for fk in t["fks"]:
                for i, c in enumerate(fk["columns"]):
                    fkmap[c] = f"FK → `{fk['ref_table']}.{fk['ref_columns'][i]}` ({ON_DELETE[fk['on_delete']]})"
            L += [f"### `{n}`", ""]
            L += ["| Column | Type | Null | Default | Key / relation |", "|---|---|---|---|---|"]
            for c in t["columns"]:
                key_ = []
                if c["name"] in t["pk"]:
                    key_.append("PK")
                if c["name"] in fkmap:
                    key_.append(fkmap[c["name"]])
                for u in t["uqs"]:
                    if c["name"] in u:
                        key_.append("unique" + ("" if len(u) == 1 else f" ({', '.join(u)})"))
                key_ += [f"*{x}*" for x in implicit.get((n, c["name"]), [])]
                default = c["default"] or ""
                if "nextval" in default:
                    default = "serial"
                typ = short_type(c["type"]) + (" (enum)" if c["is_enum"] else "")
                L.append(f"| `{c['name']}` | {typ} | {'' if c['not_null'] else 'yes'} | {default.replace('|', '/')} | {'; '.join(key_)} |")
            if t["indexes"]:
                L += ["", "Indexes: " + "; ".join("`" + i.split(" USING ")[1] + "`" for i in t["indexes"] if " USING " in i)]
            if not t["pk"]:
                L += ["", "**No primary key.**"]
            L.append("")
    open(os.path.join(out, "TABLES.md"), "w").write("\n".join(L) + "\n")


def mermaid_card(nullable):
    # parent ||--o{ child  (parent exactly one) ; parent |o--o{ child (parent optional)
    return "|o--o{" if nullable else "||--o{"


def write_er(d, tables, out):
    os.makedirs(os.path.join(out, "er"), exist_ok=True)
    dom_of = {n: key for key, _, names in DOMAINS for n in names}
    edges = fk_edges(tables)
    for key, title, names in DOMAINS:
        members = set(names)
        foreign = set()
        rels = []
        for src, cols, ref, rcols, nullable, ondel in edges:
            if src in members or ref in members:
                if src in ("migrations",):
                    continue
                other = ref if src in members else src
                if other not in members:
                    foreign.add(other)
                rels.append(f'  {ref} {mermaid_card(nullable)} {src} : "{cols[0]}"')
        for src, col, ref, rcol, kind, note in IMPLICIT:
            if src in members or ref in members:
                for x in (src, ref):
                    if x not in members:
                        foreign.add(x)
                rels.append(f'  {ref} |o..o{{ {src} : "{col} ({kind})"')
        L = [f"# ER: {title}", "",
             "Solid line: FK enforced by PostgreSQL. Dotted line: relation without FK (implicit, polymorphic or logical).",
             "Grey boxes without columns belong to other domains (see their diagrams).", "",
             "```mermaid", "erDiagram"]
        for n in names:
            t = tables[n]
            fkcols = {c for fk in t["fks"] for c in fk["columns"]}
            uqcols = {c for u in t["uqs"] for c in u}
            L.append(f"  {n} {{")
            for c in t["columns"]:
                k = []
                if c["name"] in t["pk"]:
                    k.append("PK")
                if c["name"] in fkcols:
                    k.append("FK")
                if c["name"] in uqcols and "PK" not in k:
                    k.append("UK")
                L.append(f"    {mermaid_type(c['type'])} {c['name']}" + (f" {','.join(k)}" if k else "")
                         + (' "not null"' if c["not_null"] and "PK" not in k else ""))
            L.append("  }")
        for f in sorted(foreign):
            L.append(f"  {f} {{")
            pk = tables[f]["pk"] or [tables[f]["columns"][0]["name"]]
            L.append(f"    ref {pk[0]} \"{dict((k, t) for k, t, _ in DOMAINS)[dom_of[f]]}\"")
            L.append("  }")
        L += sorted(set(rels))
        L += ["```", ""]
        open(os.path.join(out, "er", f"{key}.md"), "w").write("\n".join(L))


def main():
    src, out = sys.argv[1], sys.argv[2]
    d, tables = load(src)
    assigned = [n for _, _, names in DOMAINS for n in names]
    missing = set(tables) - set(assigned)
    extra = set(assigned) - set(tables)
    if missing or extra or len(assigned) != len(set(assigned)):
        sys.exit(f"domain map mismatch: missing={sorted(missing)} extra={sorted(extra)}")
    write_dbml(d, tables, out)
    write_tables_md(d, tables, out)
    write_er(d, tables, out)
    print(f"tables={len(tables)} fks={len(fk_edges(tables))} implicit={len(IMPLICIT)} enums={len(d['enums'])} views={len(d['views'])}")


if __name__ == "__main__":
    main()
