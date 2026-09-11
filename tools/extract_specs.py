#!/usr/bin/env python3
"""Extract exact component specifications from the Figma source file.

Replication is only as good as its measurements. Eyeballing padding from a PNG
produces something that looks close and is wrong; this reads the numbers the
designer actually set.

Writes `app/src/design/specs.json`, which the primitives are built against.

    FIGMA_TOKEN=... FIGMA_FILE_KEY=... python3 tools/extract_specs.py
"""

from __future__ import annotations

import json
import os
import re
import subprocess
import sys
from pathlib import Path

API = "https://api.figma.com/v1"
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "app" / "src" / "design" / "specs.json"

#: Nodes on the Component page worth measuring.
NODES = {
    "button": "4189:92759",       # COMPONENT_SET, Type x Size x State
    "form_input": "18:13306",
    "surfaces": "6041:51814",     # Sidebar, Navbar, Cards
}


def fetch(token: str, key: str, ids: list[str]) -> dict:
    """Fetch through curl.

    Python's urllib cannot verify the certificate chain on this toolchain, and
    silencing verification to work around that is not a trade worth making.
    """
    url = f"{API}/files/{key}/nodes?ids={','.join(ids)}"
    out = subprocess.run(
        ["curl", "-sS", "--fail", "-H", f"X-Figma-Token: {token}", url],
        capture_output=True, text=True,
    )
    if out.returncode != 0:
        raise RuntimeError(f"figma request failed: {out.stderr.strip()}")
    return json.loads(out.stdout)


def hexof(c: dict, opacity: float = 1.0) -> str:
    r, g, b = (round(c[k] * 255) for k in ("r", "g", "b"))
    a = c.get("a", 1) * opacity
    base = f"#{r:02X}{g:02X}{b:02X}"
    return base if a >= 0.999 else f"{base}/{a:.2f}"


def paint(p: dict) -> str | None:
    """One Figma paint as a CSS value.

    The kit uses gradient fills and gradient borders on its buttons, so solid
    colours alone would reproduce the geometry and miss the finish.
    """
    if not p.get("visible", True):
        return None
    kind = p.get("type")
    if kind == "SOLID":
        return hexof(p["color"], p.get("opacity", 1))
    if kind == "GRADIENT_LINEAR":
        stops = ", ".join(
            f"{hexof(s['color'])} {round(s['position'] * 100)}%"
            for s in p.get("gradientStops", [])
        )
        handles = p.get("gradientHandlePositions") or []
        angle = 180
        if len(handles) >= 2:
            dx = handles[1]["x"] - handles[0]["x"]
            dy = handles[1]["y"] - handles[0]["y"]
            # CSS 0deg points up and Figma's y grows downward, so the
            # vertical component is negated. A Figma handle running straight
            # down must come out as CSS 180deg, not 0.
            import math
            angle = round((math.degrees(math.atan2(dx, -dy)) + 360) % 360)
        return f"linear-gradient({angle}deg, {stops})"
    return None


def first_paint(node: dict, key: str) -> str | None:
    for p in node.get(key) or []:
        if (v := paint(p)) is not None:
            return v
    return None


def solid_fill(node: dict) -> str | None:
    return first_paint(node, "fills")


def solid_stroke(node: dict) -> str | None:
    return first_paint(node, "strokes")


def box(node: dict) -> dict:
    """Layout properties a developer has to reproduce exactly."""
    bb = node.get("absoluteBoundingBox") or {}
    out = {
        "width": round(bb.get("width", 0)),
        "height": round(bb.get("height", 0)),
        "paddingTop": node.get("paddingTop", 0),
        "paddingRight": node.get("paddingRight", 0),
        "paddingBottom": node.get("paddingBottom", 0),
        "paddingLeft": node.get("paddingLeft", 0),
        "gap": node.get("itemSpacing", 0),
        "radius": node.get("cornerRadius"),
        "strokeWidth": node.get("strokeWeight"),
        "fill": solid_fill(node),
        "stroke": solid_stroke(node),
    }
    if node.get("rectangleCornerRadii"):
        out["radius"] = node["rectangleCornerRadii"]
    effects = [
        {
            "type": e["type"],
            "x": e.get("offset", {}).get("x"),
            "y": e.get("offset", {}).get("y"),
            "blur": e.get("radius"),
            "spread": e.get("spread", 0),
            "color": hexof(e["color"], e["color"].get("a", 1)),
        }
        for e in node.get("effects") or []
        if e.get("visible", True) and e["type"] in ("DROP_SHADOW", "INNER_SHADOW")
    ]
    if effects:
        out["shadows"] = effects
    return {k: v for k, v in out.items() if v not in (None, 0, [])}


def first_text(node: dict) -> dict | None:
    """Typography of the first text run inside a component."""
    if node.get("type") == "TEXT":
        s = node.get("style") or {}
        return {
            "family": s.get("fontFamily"),
            "weight": s.get("fontWeight"),
            "size": s.get("fontSize"),
            "lineHeight": round(s["lineHeightPx"], 1) if s.get("lineHeightPx") else None,
            "tracking": round(s.get("letterSpacing", 0), 2),
            "color": solid_fill(node),
        }
    for c in node.get("children") or []:
        if (t := first_text(c)) is not None:
            return t
    return None


def parse_variant(name: str) -> dict[str, str]:
    """'Type=Primary, Size=Small, State=Default' -> a dict, emoji stripped."""
    out: dict[str, str] = {}
    for part in name.split(","):
        if "=" not in part:
            continue
        k, v = part.split("=", 1)
        k = re.sub(r"[^\w]", "", k).strip().lower()
        out[k] = v.strip()
    return out


def extract_button(node: dict) -> dict:
    variants: dict[str, dict] = {}
    for child in node.get("children") or []:
        v = parse_variant(child.get("name", ""))
        if not v:
            continue
        key = f"{v.get('type','?')}/{v.get('size','?')}/{v.get('state','default')}".lower()
        variants[key] = {"variant": v, **box(child), "text": first_text(child)}
    return variants


def named_boxes(node: dict, depth: int = 0, limit: int = 2) -> dict:
    """Frames worth measuring, keyed by name."""
    out: dict = {}
    for c in node.get("children") or []:
        if c.get("type") in ("FRAME", "COMPONENT", "INSTANCE", "RECTANGLE"):
            name = c.get("name", "")
            if name and not name.startswith(("fi-rs", "Annotation", "Label")):
                b = box(c)
                if b.get("fill") or b.get("stroke") or b.get("radius"):
                    entry = {**b}
                    if (t := first_text(c)) is not None:
                        entry["text"] = t
                    out.setdefault(name, entry)
            if depth < limit:
                for k, v in named_boxes(c, depth + 1, limit).items():
                    out.setdefault(k, v)
    return out


def main() -> int:
    token = os.environ.get("FIGMA_TOKEN")
    key = os.environ.get("FIGMA_FILE_KEY")
    if not token or not key:
        print("FIGMA_TOKEN and FIGMA_FILE_KEY must be set", file=sys.stderr)
        return 1

    data = fetch(token, key, list(NODES.values()))
    specs: dict = {
        "_source": "Figma component page, extracted by tools/extract_specs.py",
        "_note": "Measured values. Do not hand-edit; re-run the tool instead.",
    }

    for label, nid in NODES.items():
        doc = data["nodes"].get(nid, {}).get("document")
        if doc is None:
            print(f"  ! {label} ({nid}) not returned", file=sys.stderr)
            continue
        if label == "button":
            specs["button"] = extract_button(doc)
        else:
            specs[label] = named_boxes(doc)
        print(f"  {label:12} {len(specs.get(label, {}))} entries")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(specs, indent=2) + "\n")
    print(f"\nwrote {OUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
