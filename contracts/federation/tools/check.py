#!/usr/bin/env python3
"""Check the federation schemas: valid examples pass, one-change copies fail, signatures verify.

Usage: python3 -I contracts/federation/tools/check.py
Needs: jsonschema >= 4.18, cryptography (repository tooling, not part of the hub).
"""
import base64
import copy
import hashlib
import json
import pathlib
import sys

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
from jsonschema import Draft202012Validator
from referencing import Registry, Resource

ROOT = pathlib.Path(__file__).resolve().parents[3]
FED = ROOT / "contracts/federation/v1"
B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"

schemas = [json.loads(f.read_text()) for d in (FED, ROOT / "contracts/canon/v1") for f in sorted(d.glob("*.schema.json"))]
registry = Registry().with_resources([(s["$id"], Resource.from_contents(s)) for s in schemas])


def errors(name, doc):
    return list(Draft202012Validator({"$ref": f"urn:doge:federation:v1:{name}"}, registry=registry).iter_errors(doc))


def canonical(doc):
    return json.dumps(doc, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode()


def raw_key(multibase):
    n = 0
    for c in multibase[1:]:
        n = n * 58 + B58.index(c)
    raw = n.to_bytes(34, "big")
    assert raw[:2] == b"\xed\x01", "not an Ed25519 multikey"
    return raw[2:]


def signed_by(envelope, public_key):
    for s in envelope["signatures"]:
        if s["public_key"] == public_key:
            try:
                Ed25519PublicKey.from_public_bytes(raw_key(public_key)).verify(
                    base64.urlsafe_b64decode(s["signature"] + "=="), canonical(envelope["manifest"]))
                return True
            except InvalidSignature:
                return False
    return False


def current(manifest):
    return next(k["public_key"] for k in manifest["keys"] if k["status"] == "current")


def accept(envelope, before=None):
    """The rules of 07-FEDERATION.md §4.3 that a schema cannot express. Returns the reason of a refusal or None."""
    m = envelope["manifest"]
    if not signed_by(envelope, current(m)):
        return "not signed by the current key"
    if before is None:
        if m["sequence"] != 1 or m["previous"] is not None:
            return "first manifest must have sequence 1 and no previous"
        return None if m["node_id"] == "did:key:" + current(m) else "node_id is not the first key"
    b = before["manifest"]
    if m["node_id"] != b["node_id"] or m["sequence"] != b["sequence"] + 1:
        return "other node or wrong sequence"
    if not m["previous"] or m["previous"]["manifest_sha256"] != hashlib.sha256(canonical(b)).hexdigest():
        return "previous does not match"
    if current(m) != current(b) and not signed_by(envelope, current(b)):
        return "key changed without the old key's signature"
    if not {k["public_key"] for k in b["keys"]} <= {k["public_key"] for k in m["keys"]}:
        return "an old key is missing"
    return None


def main():
    failures = 0

    def report(ok, label, detail=""):
        nonlocal failures
        failures += not ok
        print(("ok   " if ok else "FAIL ") + label + (f": {detail}" if detail and not ok else ""))

    for s in schemas:
        Draft202012Validator.check_schema(s)
    ex = {f.stem: json.loads(f.read_text()) for f in sorted((FED / "examples/valid").glob("*.json"))}
    for name, doc in ex.items():
        found = errors(name.split("-")[0], doc)
        report(not found, f"valid {name}", found[0].message[:160] if found else "")
    for case in json.loads((FED / "examples/invalid-cases.json").read_text()):
        doc = copy.deepcopy(ex[case["base"]])
        *path, last = case["path"]
        node = doc
        for p in path:
            node = node[p]
        if case["op"] == "remove":
            del node[last]
        else:
            node[last] = case["value"]
        report(bool(errors(case["base"].split("-")[0], doc)), f"invalid {case['name']}")

    first, rotated = ex["node_manifest_envelope-1"], ex["node_manifest_envelope-2-rotated"]
    report(accept(first) is None, "first manifest accepted", str(accept(first)))
    report(accept(rotated, first) is None, "key rotation accepted", str(accept(rotated, first)))
    bad = copy.deepcopy(first)
    bad["manifest"]["base_url"] = "https://evil.example.test"
    report(accept(bad) is not None, "changed manifest refused")
    bad = copy.deepcopy(rotated)
    bad["signatures"] = [s for s in bad["signatures"] if s["public_key"] == current(bad["manifest"])]
    report(accept(bad, first) is not None, "rotation without the old key refused")
    report(accept(rotated) is not None, "second manifest refused as a first one")
    print(f"failures={failures}")
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
