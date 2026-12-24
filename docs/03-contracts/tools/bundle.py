#!/usr/bin/env python3
"""Bundle openapi.yaml with the canon schemas and validate the result.

openapi.yaml refers to canon files (../../contracts/canon/v1/*.schema.json), and the canon
files refer to each other by URN ($id urn:doge:canon:v1:<name>). Tools that resolve
references by file path cannot follow URNs, so this script copies every canon schema into
components/schemas as canon_<name>, rewrites both kinds of reference to local ones, writes
the bundle and validates it as OpenAPI 3.1.

Usage: python3 -I tools/bundle.py openapi.yaml /path/to/openapi.bundled.yaml
Needs: pyyaml, openapi-spec-validator (repository tooling, not part of the hub).
"""
import copy
import json
import pathlib
import re
import sys

import yaml
from jsonschema import Draft202012Validator
from openapi_spec_validator import validate

FILE_REF = re.compile(r"^(?:\.\./)+contracts/(canon|federation)/v1/([a-z_]+)\.schema\.json(#.*)?$")
URN_REF = re.compile(r"^urn:doge:(canon|federation):v1:([a-z_]+)(#.*)?$")


def local(family, name, frag):
    return f"#/components/schemas/{family}_{name}" + ((frag or "#")[1:] if frag and frag != "#" else "")


def rewrite(node):
    if isinstance(node, dict):
        out = {}
        for k, v in node.items():
            if k == "$ref" and isinstance(v, str):
                m = FILE_REF.match(v) or URN_REF.match(v)
                if m:
                    v = local(m.group(1), m.group(2), m.group(3))
                elif v.startswith("#/$defs/"):
                    raise ValueError("internal #/$defs refs are rewritten per schema, not here")
            out[k] = rewrite(v)
        return out
    if isinstance(node, list):
        return [rewrite(x) for x in node]
    return node


def rewrite_internal(node, name):
    """Inside schema <name> (canon_offering, federation_node_manifest), '#/$defs/x' must point into its new location."""
    if isinstance(node, dict):
        return {k: (f"#/components/schemas/{name}" + v[1:] if k == "$ref" and isinstance(v, str) and v.startswith("#/")
                    else rewrite_internal(v, name)) for k, v in node.items()}
    if isinstance(node, list):
        return [rewrite_internal(x, name) for x in node]
    return node


def main():
    spec_path = pathlib.Path(sys.argv[1]).resolve()
    spec = yaml.safe_load(spec_path.read_text())
    canon_dir = (spec_path.parent / "../../contracts/canon/v1").resolve()
    schemas = spec["components"]["schemas"]
    files = [f for family in ("canon", "federation") for f in sorted((canon_dir / f"../../{family}/v1").glob("*.schema.json"))]
    for f in files:
        s = json.loads(f.read_text())
        name = "_".join((s["$id"].split(":")[2], s["$id"].split(":")[-1]))
        s = rewrite_internal(copy.deepcopy(s), name)
        for key in ("$schema", "$id"):
            s.pop(key, None)
        schemas[name] = s
    bundled = rewrite(spec)
    pathlib.Path(sys.argv[2]).write_text(yaml.safe_dump(bundled, sort_keys=False, allow_unicode=True))
    validate(bundled)
    ops = sum(1 for p in bundled["paths"].values() for m in p if m in ("get", "post", "put", "delete", "patch"))
    print(f"valid OpenAPI 3.1: paths={len(bundled['paths'])} operations={ops} schemas={len(schemas)}")
    check_examples(bundled, canon_dir / "examples" / "valid")


def check_examples(bundled, examples):
    """The canon examples must pass through the request and response schemas of the spec."""
    def validator(pointer):
        root = copy.deepcopy(bundled)
        root["$ref"] = pointer
        return Draft202012Validator(root)

    docs = {f.name: json.loads(f.read_text()) for f in sorted(examples.glob("*.json"))}
    ingest = [d for d in docs.values() if d["type"] not in ("receipt", "search_filters")]
    cases = [
        ("POST /ingest body", "#/components/schemas/IngestRequest", {"documents": ingest}),
        ("POST /ingest 200", "#/paths/~1ingest/post/responses/200/content/application~1json/schema",
         next(d for d in docs.values() if d["type"] == "receipt")),
        ("POST /search body", "#/paths/~1search/post/requestBody/content/application~1json/schema",
         next(d for d in docs.values() if d["type"] == "search_filters")),
    ]
    failures = 0
    for label, pointer, doc in cases:
        errors = list(validator(pointer).iter_errors(doc))
        print(("ok   " if not errors else "FAIL ") + f"{label} ({len(doc.get('documents', [doc]))} document(s))")
        for e in errors[:3]:
            print("     ", e.message[:200])
        failures += bool(errors)
    too_many = {"documents": (ingest * 9)[:89]}
    over = not list(validator("#/components/schemas/IngestRequest").iter_errors(too_many))
    print(("FAIL " if over else "ok   ") + f"POST /ingest rejects {len(too_many['documents'])} documents (limit 88)")
    failures += over
    if failures:
        sys.exit(1)


if __name__ == "__main__":
    main()
