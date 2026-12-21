#!/usr/bin/env python3
"""Check the canon schemas and their examples.

1. Every schema is a valid JSON Schema 2020-12 document.
2. Every example in examples/valid passes the schema named by its "type".
3. Every case in examples/invalid-cases.json (a valid example with one change) fails.

Usage: python3 -I tools/check.py v1      (needs jsonschema >= 4.18)
Exit code 0 when everything holds.
"""
import copy
import json
import pathlib
import sys

from jsonschema import Draft202012Validator, FormatChecker
from referencing import Registry, Resource


def pointer_parts(pointer):
    return [p.replace("~1", "/").replace("~0", "~") for p in pointer.lstrip("/").split("/")]


def walk(doc, parts):
    for p in parts:
        doc = doc[int(p)] if isinstance(doc, list) else doc[p]
    return doc


def main():
    root = pathlib.Path(__file__).resolve().parent.parent / sys.argv[1]
    schemas = {}
    for f in sorted(root.glob("*.schema.json")):
        s = json.loads(f.read_text())
        Draft202012Validator.check_schema(s)
        schemas[s["$id"]] = s
    registry = Registry().with_resources((i, Resource.from_contents(s)) for i, s in schemas.items())
    version = sys.argv[1].lstrip("v")

    def validator_for(doc):
        return Draft202012Validator(schemas[f"urn:doge:canon:v{version}:{doc['type']}"],
                                    registry=registry, format_checker=FormatChecker())

    failures = 0
    valid = {}
    for f in sorted((root / "examples" / "valid").glob("*.json")):
        doc = json.loads(f.read_text())
        valid[f.name] = doc
        errors = sorted(validator_for(doc).iter_errors(doc), key=lambda e: list(e.path))
        if errors:
            failures += 1
            print(f"FAIL valid/{f.name}")
            for e in errors[:5]:
                print(f"     /{'/'.join(map(str, e.path))}: {e.message[:200]}")
        else:
            print(f"ok   valid/{f.name}")

    for case in json.loads((root / "examples" / "invalid-cases.json").read_text()):
        doc = copy.deepcopy(valid[case["base"]])
        for ptr, value in case.get("set", {}).items():
            parts = pointer_parts(ptr)
            parent = walk(doc, parts[:-1])
            key = int(parts[-1]) if isinstance(parent, list) else parts[-1]
            parent[key] = value
        for ptr in case.get("delete", []):
            parts = pointer_parts(ptr)
            parent = walk(doc, parts[:-1])
            del parent[int(parts[-1]) if isinstance(parent, list) else parts[-1]]
        try:
            ok = validator_for(doc).is_valid(doc)
        except KeyError:
            ok = False  # unknown type or version: rejected as well
        if ok:
            failures += 1
            print(f"FAIL invalid: {case['case']} (accepted)")
        else:
            print(f"ok   invalid: {case['case']}")

    print(f"schemas={len(schemas)} valid={len(valid)} failures={failures}")
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
