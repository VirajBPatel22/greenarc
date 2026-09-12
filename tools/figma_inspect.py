#!/usr/bin/env python3
"""Print every property of a Figma node, so a component can be written from it.

This is the tool that replaces guessing. Point it at a node and it prints the
tree with position, size, fills, radii (per corner), strokes (per side),
autolayout direction, gap, padding, alignment, shadows and full type settings —
the same values Figma's Dev Mode shows, read through the REST API.

Write the component from this output. Do not estimate from a render, and do not
generate markup from it automatically: a screen dumped node-for-node becomes a
few hundred absolutely positioned divs, which reproduces the picture and throws
away the component.

    set -a; . ./.env; set +a
    python3 tools/figma_inspect.py 20165:42879          # a component
    python3 tools/figma_inspect.py 20165:34889 --find sidebar

Ids for the eight screens GreenArc reproduces are in docs/DESIGN-SYSTEM.md §3.
"""

from __future__ import annotations

import json
import math
import os
import subprocess
import sys

API = "https://api.figma.com/v1"


def fetch(node_id: str, token: str, key: str) -> dict:
    out = subprocess.run(
        ["curl", "-sS", "--fail", "-H", f"X-Figma-Token: {token}",
         f"{API}/files/{key}/nodes?ids={node_id}&depth=60"],
        capture_output=True, text=True,
    )
    if out.returncode != 0:
        raise SystemExit(f"figma request failed: {out.stderr.strip()}")
    return json.loads(out.stdout)["nodes"][node_id]["document"]


def hex_of(c: dict, opacity: float = 1.0) -> str:
    r, g, b = (round(c[k] * 255) for k in ("r", "g", "b"))
    a = round(c.get("a", 1) * opacity, 2)
    return f"#{r:02X}{g:02X}{b:02X}" + ("" if a >= 1 else f"/{a}")


def paint(p: dict) -> str | None:
    """A paint as the CSS it stands for."""
    if not p.get("visible", True):
        return None
    if p["type"] == "SOLID":
        return hex_of(p["color"], p.get("opacity", 1))
    if p["type"].startswith("GRADIENT"):
        stops = ", ".join(
            f"{hex_of(s['color'])} {round(s['position'] * 100)}%"
            for s in p.get("gradientStops", [])
        )
        h = p.get("gradientHandlePositions") or []
        if p["type"] == "GRADIENT_RADIAL" or len(h) < 2:
            return f"radial-gradient({stops})"
        dx, dy = h[1]["x"] - h[0]["x"], h[1]["y"] - h[0]["y"]
        # Figma's y grows downward; CSS 0deg points up.
        deg = round((math.degrees(math.atan2(dx, -dy)) + 360) % 360)
        return f"linear-gradient({deg}deg, {stops})"
    return p["type"]


def describe(n: dict, ox: float, oy: float) -> str | None:
    b = n.get("absoluteBoundingBox")
    if not b:
        return None
    bits = [f"{round(b['x'] - ox)},{round(b['y'] - oy)} "
            f"{round(b['width'])}x{round(b['height'])}"]

    if (f := [p for p in map(paint, n.get("fills") or []) if p]):
        bits.append("fill=" + " ".join(f))

    if n.get("rectangleCornerRadii"):
        bits.append("r=" + "/".join(str(round(v)) for v in n["rectangleCornerRadii"]))
    elif n.get("cornerRadius"):
        bits.append(f"r={round(n['cornerRadius'])}")

    for s in n.get("strokes") or []:
        if (c := paint(s)) is None:
            continue
        iw = n.get("individualStrokeWeights")
        w = ("/".join(str(round(iw[k], 2)) for k in ("top", "right", "bottom", "left"))
             if iw else round(n.get("strokeWeight", 1), 2))
        bits.append(f"stroke={c}@{w} {n.get('strokeAlign', '')}".strip())

    if n.get("layoutMode"):
        pad = "/".join(str(round(n.get(k, 0))) for k in
                       ("paddingTop", "paddingRight", "paddingBottom", "paddingLeft"))
        bits.append(f"{n['layoutMode'][0]} gap={round(n.get('itemSpacing', 0))} "
                    f"pad={pad} "
                    f"{n.get('primaryAxisAlignItems', 'MIN')}/"
                    f"{n.get('counterAxisAlignItems', 'MIN')}")

    if n["type"] == "TEXT":
        s = n.get("style", {})
        ls = s.get("letterSpacing", 0)
        bits.append(f'{s.get("fontFamily")} {s.get("fontWeight")} '
                    f'{round(s.get("fontSize", 0))}/{round(s.get("lineHeightPx", 0))}'
                    + (f" ls={round(ls, 2)}" if ls else ""))
        bits.append(repr(n.get("characters", ""))[:60])

    for e in n.get("effects") or []:
        if e.get("visible", True) and "SHADOW" in e["type"]:
            o = e.get("offset", {})
            bits.append(f"shadow {round(o.get('x', 0))},{round(o.get('y', 0))} "
                        f"b{round(e.get('radius', 0))} s{round(e.get('spread', 0))} "
                        f"{hex_of(e['color'])}")

    if not n.get("visible", True):
        bits.append("HIDDEN")
    return " | ".join(bits)


def walk(n: dict, ox: float, oy: float, depth: int = 0, vectors: bool = False) -> None:
    if n["type"] == "VECTOR" and not vectors:
        return          # artwork; the shape is not a layout value
    if (line := describe(n, ox, oy)):
        print("  " * depth + f"{n['type'][:5]:5} {n.get('name', '')[:28]:28} {line}")
    for c in n.get("children") or []:
        walk(c, ox, oy, depth + 1, vectors)


def main() -> int:
    token, key = os.environ.get("FIGMA_TOKEN"), os.environ.get("FIGMA_FILE_KEY")
    if not token or not key:
        print("FIGMA_TOKEN and FIGMA_FILE_KEY must be set", file=sys.stderr)
        return 1
    if len(sys.argv) < 2:
        print(__doc__, file=sys.stderr)
        return 1

    node = fetch(sys.argv[1], token, key)

    if "--find" in sys.argv:
        want = sys.argv[sys.argv.index("--find") + 1].lower()

        def search(n):
            if want in n.get("name", "").lower():
                return n
            for c in n.get("children") or []:
                if (r := search(c)):
                    return r
        if not (node := search(node)):
            print(f"no node named like {want!r}", file=sys.stderr)
            return 1

    b = node["absoluteBoundingBox"]
    print(f"# {node.get('name')}  {node['id']}  "
          f"{round(b['width'])}x{round(b['height'])}\n"
          f"# positions are relative to this frame\n")
    walk(node, b["x"], b["y"], vectors="--vectors" in sys.argv)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
