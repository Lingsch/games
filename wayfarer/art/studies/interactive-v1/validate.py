"""Check Wayfarer v1 placements across a batch. Requires jsonschema 4.18+."""
import argparse
import json
import math
from pathlib import Path

from jsonschema import Draft202012Validator


def check(doc, schema, seen, release=False):
    errors = [f"{e.json_path} {e.message}" for e in schema.iter_errors(doc)]
    if errors:
        return errors
    stage = doc["stage"]
    if stage == "example" or (release and stage != "ready"):
        errors.append(f"invalid batch stage {stage}")
    nodes, links = set(), {}
    for obj in doc["objects"]:
        key = obj["id"]
        slot = (doc["cell"], doc["anchor"], key)
        if slot in seen:
            errors.append(f"duplicate placement {slot}")
        seen.add(slot)
        if obj["node"] in nodes:
            errors.append(f"{key} reuses node {obj['node']}")
        nodes.add(obj["node"])
        links[key] = [obj[k] for k in ("parent", "support") if k in obj]
        if not math.isclose(math.hypot(*obj["rotation_xyzw"]), 1, abs_tol=1e-5):
            errors.append(f"{key} rotation is not normalized")
        if stage == "ready" and (obj["binding"]["mode"] == "pending" or obj["owner"] == "pending"):
            errors.append(f"{key} unresolved binding or owner")
        if obj["pivot"] in ("hinge", "slide") and not obj.get("notes", "").strip():
            errors.append(f"{key} missing motion notes")
        if {"take", "carry"} & set(obj["actions"]) and "grip_m" not in obj:
            errors.append(f"{key} missing grip")

    done, active = set(), set()

    def visit(key):
        if key in active:
            errors.append(f"dependency cycle at {key}")
        elif key not in done:
            active.add(key)
            for target in links[key]:
                if target in links:
                    visit(target)
                else:
                    errors.append(f"{key} missing reference {target}")
            active.remove(key)
            done.add(key)

    for key in links:
        visit(key)
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--schema", type=Path, required=True)
    parser.add_argument("--ready", action="store_true", help="reject drafts too")
    parser.add_argument("files", type=Path, nargs="+")
    args = parser.parse_args()
    definition = json.loads(args.schema.read_text(encoding="utf8"))
    Draft202012Validator.check_schema(definition)
    schema = Draft202012Validator(definition)
    seen = set()
    failed = False
    for path in args.files:
        doc = json.loads(path.read_text(encoding="utf8"))
        errors = check(doc, schema, seen, args.ready)
        if errors:
            failed = True
            for error in errors:
                print(path, error)
        else:
            print(path, doc["stage"], len(doc["objects"]), "placements checked")
    return int(failed)


if __name__ == "__main__":
    raise SystemExit(main())
