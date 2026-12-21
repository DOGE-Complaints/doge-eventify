#!/usr/bin/env python3
"""Write the field reference of CANON.md from the canon schemas.

Replaces the part of the target document between the GENERATED markers with one
table per schema (and per named sub-object), built from the schemas' own
"description", "required", "enum" and "$ref" keywords. Standard library only.

Usage: python3 -I tools/docgen.py v1 ../../docs/03-contracts/CANON.md
"""
import json
import pathlib
import sys

BEGIN = "<!-- BEGIN GENERATED: contracts/canon/tools/docgen.py -->"
END = "<!-- END GENERATED -->"
ORDER = ["offering", "instance_batch", "host", "slot_type", "place", "availability", "tombstone",
         "manifest", "receipt", "search_filters", "common"]


def esc(text):
    return text.replace("|", "\\|")


def ref_name(ref):
    tail = ref.split(":")[-1]
    return tail.split("#/$defs/")[-1] if "#/$defs/" in tail else tail


def type_of(s):
    if "$ref" in s:
        return f"`{ref_name(s['$ref'])}`"
    if "const" in s:
        return f"`\"{s['const']}\"`"
    if "enum" in s:
        return "enum: " + ", ".join(f"`{v}`" for v in s["enum"])
    if "oneOf" in s:
        kinds = []
        for alt in s["oneOf"]:
            props = alt.get("properties", {})
            tag = props.get("type", props.get("mode", {}))
            if "const" in tag:
                kinds.append(f"`{tag['const']}`")
            elif "enum" in tag:
                kinds += [f"`{v}`" for v in tag["enum"]]
            else:
                kinds.append(type_of(alt))
        return "one of: " + ", ".join(kinds)
    t = s.get("type")
    if t == "array":
        inner = s.get("items", {})
        inner_t = type_of(inner) if inner else "any"
        return f"list of {inner_t}"
    if t == "object" and "properties" in s:
        return "object"
    if t == "object" and "additionalProperties" in s and isinstance(s["additionalProperties"], dict):
        return "map"
    return f"{t}" if t else "any"


def limits(s):
    out = []
    for k, label in (("minimum", "≥"), ("maximum", "≤"), ("minItems", "items ≥"), ("maxItems", "items ≤"),
                     ("minLength", "length ≥"), ("maxLength", "length ≤")):
        if k in s:
            out.append(f"{label} {s[k]}")
    if "pattern" in s and "$ref" not in s:
        out.append("pattern `" + esc(s["pattern"]) + "`")
    return out


def rows(schema, prefix=""):
    req = set(schema.get("required", []))
    for name, p in schema.get("properties", {}).items():
        path = f"{prefix}{name}"
        desc = p.get("description", "").replace("|", "\\|").replace("\n", " ")
        extra = limits(p)
        if p.get("type") == "array" and isinstance(p.get("items"), dict):
            extra += [f"items {x}" for x in limits(p["items"])]
        limits_text = "; ".join(extra)
        meaning = (desc + " " + limits_text[:1].upper() + limits_text[1:] if desc.endswith(".") else "; ".join(x for x in [desc, limits_text] if x)) if limits_text else desc
        yield path, type_of(p), "yes" if name in req else "", meaning.strip()
        if p.get("type") == "object" and "properties" in p:
            yield from rows(p, path + ".")
        if p.get("type") == "array" and isinstance(p.get("items"), dict) and "properties" in p["items"]:
            yield from rows(p["items"], path + "[].")
        if "oneOf" in p:
            for alt in p["oneOf"]:
                tag = alt.get("properties", {}).get("type", alt.get("properties", {}).get("mode", {}))
                label = tag.get("const") or "/".join(tag.get("enum", [])) or "?"
                for r in rows(alt, f"{path}({label})."):
                    if not r[0].endswith(".type") and not r[0].endswith(".mode"):
                        yield r


def table(title, schema, anchor_desc=None):
    L = [f"#### {title}", ""]
    if anchor_desc or schema.get("description"):
        L += [(anchor_desc or schema["description"]), ""]
    L += ["| Field | Type | Req | Meaning and limits |", "|---|---|---|---|"]
    for path, typ, req, desc in rows(schema):
        L.append(f"| `{path}` | {typ} | {req} | {desc} |")
    L.append("")
    return L


def common_section(schema):
    L = ["#### common — value types", "", "| Type | Definition | Meaning |", "|---|---|---|"]
    for name, d in schema["$defs"].items():
        if "oneOf" in d:
            defn = type_of(d)
        elif d.get("type") == "object" and "properties" in d:
            defn = "object: " + ", ".join(f"`{k}`" + ("" if k in d.get("required", []) else "?") for k in d["properties"])
        else:
            defn = "; ".join([d.get("type", "")] + limits(d)) if d.get("type") else type_of(d)
        L.append(f"| `{name}` | {esc(defn)} | {esc(d.get('description', ''))} |")
    L.append("")
    return L


def main():
    root = pathlib.Path(__file__).resolve().parent.parent / sys.argv[1]
    target = pathlib.Path(sys.argv[2])
    schemas = {}
    for f in root.glob("*.schema.json"):
        s = json.loads(f.read_text())
        schemas[s["$id"].split(":")[-1]] = s
    missing = set(schemas) - set(ORDER)
    if missing:
        sys.exit(f"schemas missing in ORDER: {sorted(missing)}")
    L = [BEGIN, "",
         f"Generated by `contracts/canon/tools/docgen.py` from `contracts/canon/{sys.argv[1]}/*.schema.json`. "
         "Do not edit by hand: change the schema, run the checker, re-run the generator.", "",
         "Req = required. `name?` in a value type = optional field. Paths: `a.b` nested object, `a[].b` list item, "
         "`a(x).b` the variant `x` of a one-of field.", ""]
    for name in ORDER:
        s = schemas.get(name)
        if not s:
            continue
        if name == "common":
            L += common_section(s)
            continue
        L += table(f"{name} — {s['title']}", s)
        for dname, d in s.get("$defs", {}).items():
            L += table(f"{name} › {dname}", d, d.get("description", f"Item of `{name}`."))
    L.append(END)
    text = target.read_text()
    if BEGIN not in text or END not in text:
        sys.exit(f"markers not found in {target}")
    head, rest = text.split(BEGIN, 1)
    _, tail = rest.split(END, 1)
    target.write_text(head + "\n".join(L) + tail)
    print(f"schemas={len(schemas)} written to {target}")


if __name__ == "__main__":
    main()
