#!/usr/bin/env python3
"""Build contracts/mcp/v1/tools.json from tools.src.yaml, the canon schemas and openapi.yaml.

Every tool gets a self-contained inputSchema and outputSchema (JSON Schema 2020-12, local $defs only),
because MCP clients do not resolve external references. Then the result is checked:
schemas are valid, the canon examples pass the write tools with the envelope fields removed,
receipts pass the outputs, and some calls that must fail do fail.

Usage:  python3 -I contracts/mcp/tools/build.py           write tools.json and check it
        python3 -I contracts/mcp/tools/build.py --check   fail if tools.json is not up to date
Needs: pyyaml, jsonschema >= 4.18 (repository tooling, not part of the hub).
"""
import copy
import json
import pathlib
import re
import sys

import yaml
from jsonschema import Draft202012Validator

ROOT = pathlib.Path(__file__).resolve().parents[3]
SRC = ROOT / "contracts/mcp/v1/tools.src.yaml"
OUT = ROOT / "contracts/mcp/v1/tools.json"
CANON = ROOT / "contracts/canon/v1"
OPENAPI = ROOT / "docs/03-contracts/openapi.yaml"
EXAMPLES = CANON / "examples/valid"
BUDGET = 128_000  # bytes of compact tools/list; agents pay for it in context (MCP.md §4.3)

canon = {json.loads(f.read_text())["$id"].split(":")[-1]: json.loads(f.read_text()) for f in sorted(CANON.glob("*.schema.json"))}
api = yaml.safe_load(OPENAPI.read_text())["components"]["schemas"]

URN = re.compile(r"^urn:doge:canon:v1:([a-z_]+)(?:#/\$defs/([A-Za-z0-9_]+))?$")
FILE = re.compile(r"^(?:\.\./)+contracts/canon/v1/([a-z_]+)\.schema\.json(?:#/\$defs/([A-Za-z0-9_]+))?$")
LOCAL_CANON = re.compile(r"^#/\$defs/([A-Za-z0-9_]+)$")
LOCAL_API = re.compile(r"^#/components/schemas/([A-Za-z]+)$")
SRC_CANON = re.compile(r"^canon:([a-z_]+)(?:#/\$defs/([A-Za-z0-9_]+))?$")
SRC_API = re.compile(r"^api:([A-Za-z]+)$")


class Bundle:
    """Collects the definitions one tool schema needs into its own $defs."""

    def __init__(self):
        self.defs = {}

    def canon_def(self, name, sub=None):
        key = f"canon_{name}" + (f"__{sub}" if sub else "")
        if key not in self.defs:
            self.defs[key] = None
            src = canon[name]["$defs"][sub] if sub else {k: v for k, v in canon[name].items() if k not in ("$schema", "$id", "$defs")}
            self.defs[key] = self.rewrite(copy.deepcopy(src), ("canon", name))
        return f"#/$defs/{key}"

    def api_def(self, name):
        key = f"api_{name}"
        if key not in self.defs:
            self.defs[key] = None
            self.defs[key] = self.rewrite(copy.deepcopy(api[name]), ("api", None))
        return f"#/$defs/{key}"

    def resolve(self, ref, ctx):
        for rx, kind in ((URN, "canon"), (FILE, "canon"), (SRC_CANON, "canon")):
            m = rx.match(ref)
            if m:
                return self.canon_def(m.group(1), m.group(2))
        m = SRC_API.match(ref) or (LOCAL_API.match(ref) if ctx[0] == "api" else None)
        if m:
            return self.api_def(m.group(1))
        m = LOCAL_CANON.match(ref)
        if m and ctx[0] == "canon":
            return self.canon_def(ctx[1], m.group(1))
        raise ValueError(f"cannot resolve $ref {ref!r} in {ctx}")

    def rewrite(self, node, ctx):
        if isinstance(node, dict):
            if "x-canon-body" in node:
                return self.canon_body(**node["x-canon-body"])
            return {k: (self.resolve(v, ctx) if k == "$ref" and isinstance(v, str) else self.rewrite(v, ctx)) for k, v in node.items()}
        if isinstance(node, list):
            return [self.rewrite(x, ctx) for x in node]
        return node

    def canon_body(self, schema, omit=(), optional=()):
        """The canon schema without the fields the hub fills (MCP.md §5)."""
        body = {k: v for k, v in copy.deepcopy(canon[schema]).items() if k not in ("$schema", "$id", "$defs")}
        for path in omit:
            node, parts = body, path.split("/")
            for part in parts[:-1]:
                parent, key = (node, "items") if part == "[]" else (node["properties"], part)
                parent[key] = inline(parent[key], schema)
                node = parent[key]
            node["properties"].pop(parts[-1])
            node["required"] = [r for r in node.get("required", []) if r != parts[-1]]
        body["required"] = [r for r in body.get("required", []) if r not in optional]
        return self.rewrite(body, ("canon", schema))

    def schema(self, node):
        top = self.rewrite(copy.deepcopy(node), ("src", None))
        if set(top) == {"$ref"}:  # MCP wants the object itself at the top
            key = top["$ref"].split("/")[-1]
            top = copy.deepcopy(self.defs[key])
        top.setdefault("type", "object")
        out = {"$schema": "https://json-schema.org/draft/2020-12/schema", **top}
        used = reachable(out, self.defs)
        if used:
            out["$defs"] = {k: self.defs[k] for k in sorted(used)}
        return out


def inline(node, schema):
    """Replace a local '#/$defs/x' reference by a copy of the definition, keeping sibling keywords."""
    if "$ref" in node and LOCAL_CANON.match(node["$ref"]):
        d = copy.deepcopy(canon[schema]["$defs"][LOCAL_CANON.match(node["$ref"]).group(1)])
        return {**{k: v for k, v in node.items() if k != "$ref"}, **d}
    return node


def reachable(node, defs, seen=None):
    seen = set() if seen is None else seen
    if isinstance(node, dict):
        for k, v in node.items():
            if k == "$ref" and isinstance(v, str) and v.startswith("#/$defs/"):
                key = v.split("/")[-1]
                if key not in seen:
                    seen.add(key)
                    reachable(defs[key], defs, seen)
            elif k != "$defs":
                reachable(v, defs, seen)
    elif isinstance(node, list):
        for x in node:
            reachable(x, defs, seen)
    return seen


def build():
    src = yaml.safe_load(SRC.read_text())
    note = src["common"]["untrusted_note"]
    tools = []
    for t in src["tools"]:
        desc = t["description"].strip() + (" " + note if t.get("untrusted_output") else "")
        meta = {"doge/scope": t["scope"]}
        if t.get("publish_scope"):
            meta["doge/publish_scope"] = t["publish_scope"]
        tools.append({
            "name": t["name"],
            "title": t["title"],
            "description": desc,
            "inputSchema": Bundle().schema(t["input"]),
            "outputSchema": Bundle().schema(t["output"]),
            "annotations": {"title": t["title"], **t["annotations"]},
            "_meta": meta,
        })
    return {"version": src["version"], "generated_from": ["contracts/mcp/v1/tools.src.yaml", "contracts/canon/v1", "docs/03-contracts/openapi.yaml"], "tools": tools}


def strip(doc, *keys):
    return {k: v for k, v in doc.items() if k not in keys}


def check(result):
    tools = {t["name"]: t for t in result["tools"]}
    for t in tools.values():
        for s in ("inputSchema", "outputSchema"):
            Draft202012Validator.check_schema(t[s])
            assert t[s]["type"] == "object", (t["name"], s)
            assert "urn:" not in json.dumps(t[s]) and "../" not in json.dumps(t[s]), (t["name"], s, "external ref left")
    ex = {f.stem: json.loads(f.read_text()) for f in sorted(EXAMPLES.glob("*.json"))}
    env = ("contract_version", "type", "record_version")
    inst = lambda b: {**strip(b, "contract_version", "type"), "instances": [strip(i, "record_version") for i in b["instances"]]}
    avail = lambda a: {**strip(a, "contract_version", "type"), "items": [strip(i, "record_version", "as_of") for i in a["items"]]}
    must_pass = [("search_offerings", strip(ex["search_filters"], "contract_version", "type"), "input")]
    must_pass += [(n, {"offering": strip(ex[k], *env)}, "input") for n in ("upsert_offering", "validate_offering") for k in ex if k.startswith("offering-")]
    must_pass += [("upsert_offering", {"offering": strip(ex["offering-event-yoga"], *env, "external_id"), "idempotency_key": "a" * 20}, "input")]
    must_pass += [("upsert_instances", {"batch": inst(ex[k])}, "input") for k in ex if k.startswith("instance_batch-")]
    must_pass += [("upsert_host", {"host": strip(ex["host"], *env), "if_version": 3}, "input"),
                  ("upsert_slot_type", {"slot_type": strip(ex["slot_type"], *env)}, "input"),
                  ("set_availability", {"availability": avail(ex["availability"])}, "input"),
                  ("remove", {"resource_type": "offering", "external_id": "ev-1", "confirm": True}, "input")]
    must_pass += [(n, ex["receipt"], "output") for n in ("upsert_offering", "upsert_instances", "remove")]
    must_fail = [("upsert_offering", {"offering": strip(ex["offering-event-yoga"], "contract_version", "type")}, "input", "record_version sent by the agent"),
                 ("upsert_offering", {"offering": ex["offering-event-yoga"]}, "input", "full canon envelope"),
                 ("upsert_instances", {"batch": strip(ex["instance_batch-yoga"], "contract_version", "type")}, "input", "instance record_version"),
                 ("remove", {"resource_type": "offering", "external_id": "ev-1"}, "input", "remove without confirm"),
                 ("remove", {"resource_type": "offering", "external_id": "ev-1", "confirm": False}, "input", "remove with confirm false"),
                 ("find_venues", {"area": "Tallinn"}, "input", "find_venues without query or near"),
                 ("upsert_host", {"host": strip(ex["host"], *env), "idempotency_key": "short"}, "input", "short idempotency key")]
    failures = 0
    for name, doc, side, *why in must_pass + must_fail:
        errors = list(Draft202012Validator(tools[name][side + "Schema"]).iter_errors(doc))
        expect_ok = not why
        ok = (not errors) == expect_ok
        failures += not ok
        print(("ok   " if ok else "FAIL ") + f"{name} {side} " + (f"rejects {why[0]}" if why else "accepts example"))
        if not ok and errors:
            for e in errors[:3]:
                print("      ", "/".join(map(str, e.absolute_path)), e.message[:160])
    size = len(json.dumps(result["tools"], ensure_ascii=False, separators=(",", ":")))
    public = len(json.dumps([t for t in result["tools"] if t["_meta"]["doge/scope"] is None], ensure_ascii=False, separators=(",", ":")))
    over = size > BUDGET
    failures += over
    print(("FAIL " if over else "ok   ") + f"tools/list compact size {size} bytes (budget {BUDGET}); without a token {public} bytes")
    print(f"tools={len(tools)} checks={len(must_pass) + len(must_fail) + 1} failures={failures}")
    return failures


def main():
    result = build()
    text = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
    if "--check" in sys.argv:
        if OUT.read_text() != text:
            sys.exit("tools.json is not up to date: run contracts/mcp/tools/build.py")
    else:
        OUT.write_text(text)
    print(f"tools.json {len(text)} bytes")
    sys.exit(1 if check(result) else 0)


if __name__ == "__main__":
    main()
