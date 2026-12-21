#!/usr/bin/env python3
"""Check intrinsic SVG page units; optionally verify expected page width/height."""
import argparse
import math
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

MM = re.compile(r"^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)mm$")

def check(source, expected=None, tolerance=0.01):
    root = ET.fromstring(source)
    if root.tag != "{http://www.w3.org/2000/svg}svg":
        raise ValueError("root must be SVG with SVG namespace")
    dims = []
    for attr in ("width", "height"):
        match = MM.fullmatch(root.get(attr, "").strip())
        if not match:
            raise ValueError(f"{attr} must use explicit mm")
        value = float(match.group(1))
        if not math.isfinite(value) or value <= 0:
            raise ValueError(f"{attr} must be finite and positive")
        dims.append(value)
    box = [float(t) for t in re.split(r"[\s,]+", root.get("viewBox", "").strip())]
    if len(box) != 4 or not all(math.isfinite(v) for v in box) or min(box[2:]) <= 0:
        raise ValueError("viewBox must contain 4 finite values and positive size")
    if any(abs(a-b)>tolerance for a,b in zip(dims, box[2:])):
        raise ValueError(f"viewBox dimensions {box[2:]} differ from mm {dims}; expected 1 unit/mm")
    if expected and any(abs(a-b)>tolerance for a,b in zip(dims, expected)):
        raise ValueError(f"page dimensions {dims} differ from expected {expected}")
    seen = set()
    for element in root.iter():
        key = element.get("id")
        if key is not None:
            if key in seen:
                raise ValueError(f"duplicate SVG ID: {key}")
            seen.add(key)
    return dims, box

def self_test():
    base = '<svg xmlns="http://www.w3.org/2000/svg" width="100mm" height="80mm" viewBox="-50 -40 100 80"/>'
    assert check(base, (100,80))[0] == [100,80]
    for wrong in (
        base.replace("100mm", "100px"),
        base.replace("100 80", "200 80"),
        base.replace('width="100mm"', 'width="-100mm"'),
        base.replace("/>", '><g id="one"/><g id="one"/></svg>'),
    ):
        try:
            check(wrong)
        except ValueError:
            pass
        else:
            raise AssertionError("invalid SVG accepted")
    try:
        check(base, (99,80))
    except ValueError:
        pass
    else:
        raise AssertionError("unexpected dimensions accepted")
    print("PASS: valid mm SVG and 5 rejection cases")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("files", nargs="*", type=Path)
    parser.add_argument("--expected", nargs=2, type=float, metavar=("WIDTH_MM", "HEIGHT_MM"))
    parser.add_argument("--tolerance-mm", type=float, default=0.01)
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if not math.isfinite(args.tolerance_mm) or args.tolerance_mm < 0:
        parser.error("tolerance must be finite and >= 0")
    if args.expected and any(not math.isfinite(v) or v<=0 for v in args.expected):
        parser.error("expected dimensions must be finite and > 0")
    if args.self_test:
        self_test()
    if not args.files and not args.self_test:
        parser.error("provide SVG files or --self-test")
    failed = False
    for path in args.files:
        try:
            dims, box = check(path.read_bytes(), args.expected, args.tolerance_mm)
            print(f"PASS {path}: {dims[0]} × {dims[1]} mm, viewBox {box}")
        except (OSError, ET.ParseError, ValueError) as e:
            print(f"FAIL {path}: {e}", file=sys.stderr)
            failed = True
    print("Page-unit/XML check only. Geometry, text layout, print, and Corel import NOT verified.")
    return int(failed)

if __name__ == "__main__":
    sys.exit(main())
