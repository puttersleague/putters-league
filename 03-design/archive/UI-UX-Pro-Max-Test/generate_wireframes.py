#!/usr/bin/env python3
"""
Generates Excalidraw wireframe files for Putters League app screens.
Run: python3 generate_wireframes.py
Output: .excalidraw files in ./wireframes/
"""

import json
import os
import random
import string
import math

# ── Design Tokens ──────────────────────────────────────────────

COLORS = {
    "primary": "#16A34A",
    "primary_dark": "#15803D",
    "secondary": "#2563EB",
    "accent": "#F97316",
    "bg": "#F8FAFC",
    "surface": "#FFFFFF",
    "text": "#1E293B",
    "text_secondary": "#64748B",
    "border": "#E2E8F0",
    "destructive": "#DC2626",
    "success": "#16A34A",
    "warning": "#EAB308",
    "muted": "#F1F5F9",
    "muted_fg": "#94A3B8",
    "gold": "#EAB308",
    "silver": "#94A3B8",
    "bronze": "#B45309",
    "score_under": "#16A34A",
    "score_par": "#64748B",
    "score_over": "#F97316",
    "score_double": "#DC2626",
}

PHONE_W = 375
PHONE_H = 812
STATUS_BAR_H = 44
NAV_BAR_H = 56
SAFE_BOTTOM = 34
CONTENT_PAD = 16
CARD_RADIUS = 16
BTN_RADIUS = 12
INPUT_RADIUS = 10

# ── Element Helpers ────────────────────────────────────────────

_counter = 0

def _id():
    global _counter
    _counter += 1
    return f"el_{_counter:04d}"

def _seed():
    return random.randint(1, 2_000_000_000)

def _base(type_, x, y, w, h, **kw):
    return {
        "id": _id(),
        "type": type_,
        "x": x, "y": y,
        "width": w, "height": h,
        "angle": 0,
        "strokeColor": kw.get("stroke", COLORS["text"]),
        "backgroundColor": kw.get("fill", "transparent"),
        "fillStyle": kw.get("fillStyle", "solid"),
        "strokeWidth": kw.get("strokeWidth", 1),
        "strokeStyle": kw.get("strokeStyle", "solid"),
        "roughness": kw.get("roughness", 0),
        "opacity": kw.get("opacity", 100),
        "groupIds": kw.get("groupIds", []),
        "frameId": None,
        "roundness": kw.get("roundness", None),
        "seed": _seed(),
        "version": 1,
        "versionNonce": _seed(),
        "isDeleted": False,
        "boundElements": kw.get("boundElements", None),
        "updated": 1700000000000,
        "link": None,
        "locked": False,
    }

def rect(x, y, w, h, **kw):
    r = kw.pop("radius", 0)
    roundness = {"type": 3} if r > 0 else None
    el = _base("rectangle", x, y, w, h, roundness=roundness, **kw)
    return el

def text(x, y, txt, **kw):
    size = kw.pop("size", 16)
    family = kw.pop("family", 2)  # 1=Virgil, 2=Helvetica, 3=Cascadia
    align = kw.pop("align", "left")
    bold = kw.pop("bold", False)
    # Estimate dimensions
    line_count = txt.count("\n") + 1
    longest_line = max(len(l) for l in txt.split("\n"))
    est_w = longest_line * size * 0.6
    est_h = line_count * size * 1.4
    el = _base("text", x, y, est_w, est_h,
               stroke=kw.get("stroke", kw.get("color", COLORS["text"])),
               **{k: v for k, v in kw.items() if k not in ("color",)})
    el["text"] = txt
    el["originalText"] = txt
    el["fontSize"] = size
    el["fontFamily"] = family
    el["textAlign"] = align
    el["verticalAlign"] = "top"
    el["containerId"] = None
    el["autoResize"] = True
    el["lineHeight"] = 1.25
    return el

def line(points, **kw):
    """points = [(x,y), (x,y), ...]"""
    x0, y0 = points[0]
    rel = [[px - x0, py - y0] for px, py in points]
    xs = [p[0] for p in rel]
    ys = [p[1] for p in rel]
    w = max(xs) - min(xs)
    h = max(ys) - min(ys)
    el = _base("line", x0, y0, w, h, **kw)
    el["points"] = rel
    el["lastCommittedPoint"] = None
    el["startBinding"] = None
    el["endBinding"] = None
    el["startArrowhead"] = None
    el["endArrowhead"] = kw.get("arrowhead", None)
    return el

def arrow(x1, y1, x2, y2, **kw):
    return line([(x1, y1), (x2, y2)], arrowhead="arrow", **kw)

def ellipse(x, y, w, h, **kw):
    el = _base("ellipse", x, y, w, h, **kw)
    return el

def diamond(x, y, w, h, **kw):
    el = _base("diamond", x, y, w, h, **kw)
    return el

# ── Composite Helpers ──────────────────────────────────────────

def phone_frame(ox=0, oy=0):
    """Returns elements for a phone frame at offset (ox, oy)."""
    els = []
    # Outer frame
    els.append(rect(ox, oy, PHONE_W, PHONE_H, radius=40,
                    stroke=COLORS["text"], strokeWidth=2, fill=COLORS["bg"]))
    # Status bar
    els.append(rect(ox, oy, PHONE_W, STATUS_BAR_H,
                    stroke="transparent", fill=COLORS["surface"], strokeWidth=0))
    els.append(text(ox + 16, oy + 14, "9:41", size=14, bold=True,
                    color=COLORS["text"]))
    els.append(text(ox + PHONE_W - 70, oy + 14, "100%", size=12,
                    color=COLORS["text_secondary"]))
    return els

def bottom_nav(ox, oy, active_idx=0):
    """Bottom tab bar. active_idx: 0=Home,1=Events,2=Card,3=Lead,4=Profile"""
    els = []
    nav_y = oy + PHONE_H - NAV_BAR_H - SAFE_BOTTOM
    # Background
    els.append(rect(ox, nav_y, PHONE_W, NAV_BAR_H + SAFE_BOTTOM,
                    stroke=COLORS["border"], fill=COLORS["surface"],
                    strokeWidth=1))
    # Top border
    els.append(line([(ox, nav_y), (ox + PHONE_W, nav_y)],
                    stroke=COLORS["border"]))

    labels = ["Home", "Events", "Score", "Board", "Profile"]
    icons = ["⌂", "📅", "📋", "🏆", "👤"]  # placeholder visual
    tab_w = PHONE_W / 5
    for i, (label, icon) in enumerate(zip(labels, icons)):
        cx = ox + tab_w * i + tab_w / 2
        color = COLORS["primary"] if i == active_idx else COLORS["muted_fg"]
        # Icon placeholder (small circle)
        els.append(ellipse(cx - 10, nav_y + 8, 20, 20,
                           stroke=color, fill="transparent", strokeWidth=1.5))
        # Label
        els.append(text(cx - len(label) * 3.5, nav_y + 32, label,
                        size=10, color=color, align="center"))
    # Active dot
    dot_cx = ox + tab_w * active_idx + tab_w / 2
    els.append(ellipse(dot_cx - 3, nav_y + 52, 6, 6,
                       stroke=COLORS["primary"], fill=COLORS["primary"]))
    return els

def card(x, y, w, h, **kw):
    """A card with surface bg, border, and rounded corners."""
    return rect(x, y, w, h, radius=CARD_RADIUS,
                stroke=COLORS["border"], fill=COLORS["surface"],
                strokeWidth=1, **kw)

def button(x, y, w, h, label, variant="primary"):
    """Returns [rect, text] for a button."""
    els = []
    colors_map = {
        "primary": (COLORS["primary"], COLORS["surface"]),
        "secondary": (COLORS["surface"], COLORS["primary"]),
        "accent": (COLORS["accent"], COLORS["surface"]),
        "destructive": (COLORS["destructive"], COLORS["surface"]),
        "ghost": ("transparent", COLORS["text"]),
    }
    bg, fg = colors_map.get(variant, colors_map["primary"])
    stroke = COLORS["primary"] if variant == "secondary" else bg
    if variant == "ghost":
        stroke = "transparent"
    els.append(rect(x, y, w, h, radius=BTN_RADIUS,
                    stroke=stroke, fill=bg, strokeWidth=1.5))
    # Center text
    txt_w = len(label) * 9
    tx = x + (w - txt_w) / 2
    ty = y + (h - 16) / 2
    els.append(text(tx, ty, label, size=14, color=fg, bold=True, align="center"))
    return els

def section_header(x, y, title):
    """Section header text."""
    return text(x, y, title, size=12, color=COLORS["text_secondary"], bold=True)

def input_field(x, y, w, label, placeholder="", helper=""):
    """Form input field with label."""
    els = []
    els.append(text(x, y, label, size=12, color=COLORS["text"], bold=True))
    input_y = y + 20
    els.append(rect(x, input_y, w, 44, radius=INPUT_RADIUS,
                    stroke=COLORS["border"], fill=COLORS["surface"]))
    if placeholder:
        els.append(text(x + 12, input_y + 13, placeholder,
                        size=14, color=COLORS["muted_fg"]))
    total_h = 68
    if helper:
        els.append(text(x, input_y + 48, helper,
                        size=11, color=COLORS["text_secondary"]))
        total_h = 84
    return els, total_h

def avatar_circle(x, y, initials, size=40):
    """Small avatar circle with initials."""
    els = []
    els.append(ellipse(x, y, size, size,
                       stroke=COLORS["primary"], fill=COLORS["muted"],
                       strokeWidth=1.5))
    els.append(text(x + size/2 - len(initials)*4, y + size/2 - 7,
                    initials, size=12, color=COLORS["primary"],
                    align="center", bold=True))
    return els

def divider(x, y, w):
    return line([(x, y), (x + w, y)], stroke=COLORS["border"])

def badge(x, y, label, color=None):
    """Small badge/tag."""
    c = color or COLORS["primary"]
    w = len(label) * 8 + 16
    els = []
    els.append(rect(x, y, w, 24, radius=12, stroke=c, fill=c, strokeWidth=0))
    els.append(text(x + 8, y + 5, label, size=11, color=COLORS["surface"]))
    return els

def stat_card(x, y, value, label):
    """Small stat card (used in stats screen)."""
    els = []
    cw, ch = 100, 72
    els.append(card(x, y, cw, ch))
    els.append(text(x + cw/2 - len(str(value))*7, y + 12, str(value),
                    size=22, color=COLORS["text"], align="center", bold=True))
    els.append(text(x + cw/2 - len(label)*3.5, y + 46, label,
                    size=11, color=COLORS["text_secondary"], align="center"))
    return els


# ── Screen Builders ────────────────────────────────────────────

def screen_home():
    ox, oy = 0, 0
    els = []
    els += phone_frame(ox, oy)

    cy = oy + STATUS_BAR_H + 16

    # Header
    els.append(text(ox + 16, cy, "Putters League", size=22, bold=True,
                    color=COLORS["text"]))
    els.append(ellipse(ox + PHONE_W - 52, cy, 36, 36,
                       stroke=COLORS["primary"], fill=COLORS["muted"]))
    els.append(text(ox + PHONE_W - 44, cy + 10, "JS", size=12,
                    color=COLORS["primary"], bold=True))
    cy += 36
    els.append(text(ox + 16, cy, "Good morning, Josh", size=14,
                    color=COLORS["text_secondary"]))
    cy += 32

    # My Upcoming Events
    els.append(section_header(ox + 16, cy, "MY UPCOMING EVENTS"))
    cy += 24

    # Event card 1 (today - has Start Scoring)
    els.append(card(ox + 16, cy, PHONE_W - 32, 120))
    els.append(text(ox + 28, cy + 12, "Pirate's Cove Classic", size=16,
                    bold=True, color=COLORS["text"]))
    els.append(text(ox + 28, cy + 34, "Sat, Apr 12 · 2:00 PM", size=13,
                    color=COLORS["text_secondary"]))
    els.append(text(ox + 28, cy + 52, "8/16 spots filled", size=13,
                    color=COLORS["text_secondary"]))
    els += button(ox + 28, cy + 76, PHONE_W - 72, 34, "Start Scoring", "primary")
    cy += 132

    # Event card 2 (registered)
    els.append(card(ox + 16, cy, PHONE_W - 32, 88))
    els.append(text(ox + 28, cy + 12, "Volcano Valley Open", size=16,
                    bold=True, color=COLORS["text"]))
    els.append(text(ox + 28, cy + 34, "Sat, Apr 26 · 1:00 PM", size=13,
                    color=COLORS["text_secondary"]))
    els += badge(ox + 28, cy + 56, "Registered", COLORS["success"])
    cy += 100

    # Season Snapshot
    els.append(section_header(ox + 16, cy, "SEASON SNAPSHOT"))
    cy += 24
    els.append(card(ox + 16, cy, PHONE_W - 32, 100))
    els.append(text(ox + 28, cy + 12, "Rank", size=11,
                    color=COLORS["text_secondary"]))
    els.append(text(ox + 28, cy + 26, "#4", size=28, bold=True,
                    color=COLORS["text"]))
    els.append(text(ox + 140, cy + 12, "Avg Score", size=11,
                    color=COLORS["text_secondary"]))
    els.append(text(ox + 140, cy + 26, "51.3", size=28, bold=True,
                    color=COLORS["text"]))
    # Mini sparkline
    spark_pts = [(ox+28, cy+75), (ox+68, cy+70), (ox+108, cy+72),
                 (ox+148, cy+65), (ox+188, cy+68), (ox+228, cy+60),
                 (ox+268, cy+63), (ox+308, cy+58)]
    els.append(line(spark_pts, stroke=COLORS["primary"], strokeWidth=2))
    els.append(text(ox + 28, cy + 82, "8 of 12 events played", size=11,
                    color=COLORS["text_secondary"]))
    cy += 112

    # Recent Results
    els.append(section_header(ox + 16, cy, "RECENT RESULTS"))
    cy += 24
    els.append(card(ox + 16, cy, PHONE_W - 32, 56))
    els.append(text(ox + 28, cy + 10, "Pirate's Cove · Mar 29", size=13,
                    color=COLORS["text"]))
    els.append(text(ox + 28, cy + 30, "Score: 49 (-2) · Rank: 2nd", size=13,
                    color=COLORS["score_under"]))
    cy += 68

    # Bottom nav
    els += bottom_nav(ox, oy, active_idx=0)
    return els

def screen_events_list():
    ox, oy = PHONE_W + 80, 0
    els = []
    els += phone_frame(ox, oy)
    cy = oy + STATUS_BAR_H + 16

    els.append(text(ox + 16, cy, "Events", size=28, bold=True,
                    color=COLORS["text"]))
    cy += 44

    # Tab pills
    els.append(rect(ox + 16, cy, 90, 32, radius=16,
                    stroke=COLORS["primary"], fill=COLORS["primary"]))
    els.append(text(ox + 32, cy + 8, "Upcoming", size=13,
                    color=COLORS["surface"], bold=True))
    els.append(rect(ox + 116, cy, 60, 32, radius=16,
                    stroke=COLORS["border"], fill="transparent"))
    els.append(text(ox + 132, cy + 8, "Past", size=13,
                    color=COLORS["text_secondary"]))
    cy += 48

    # Event cards
    events = [
        ("APR 12", "Pirate's Cove Classic", "Stroke Play · $10 entry",
         "8/16 spots · 2:00 PM", "Register", "primary"),
        ("APR 26", "Volcano Valley Open", "Stroke Play · $10 entry",
         "12/16 spots · 1:00 PM", "Registered ✓", "success_badge"),
        ("MAY 3", "Tiki Island Invitational", "Match Play · $15 entry",
         "3/16 spots · 10:00 AM", "Register", "primary"),
        ("MAY 17", "Shipwreck Showdown", "Stroke Play · $10 entry",
         "16/16 spots · 2:00 PM", "Join Waitlist", "secondary"),
    ]
    for date, name, format_, spots, action, variant in events:
        els.append(card(ox + 16, cy, PHONE_W - 32, 108))
        # Date badge
        els += badge(ox + 28, cy + 12, date, COLORS["accent"])
        els.append(text(ox + 28, cy + 42, name, size=16, bold=True,
                        color=COLORS["text"]))
        els.append(text(ox + 28, cy + 62, format_, size=12,
                        color=COLORS["text_secondary"]))
        els.append(text(ox + 28, cy + 78, spots, size=12,
                        color=COLORS["text_secondary"]))
        # Action button/badge
        if variant == "success_badge":
            els += badge(ox + PHONE_W - 140, cy + 72, action, COLORS["success"])
        else:
            btn_v = "secondary" if variant == "secondary" else "primary"
            els += button(ox + PHONE_W - 140, cy + 68, 100, 30, action, btn_v)
        cy += 120

    els += bottom_nav(ox, oy, active_idx=1)
    return els

def screen_event_detail():
    ox, oy = (PHONE_W + 80) * 2, 0
    els = []
    els += phone_frame(ox, oy)
    cy = oy + STATUS_BAR_H + 8

    # Back
    els.append(text(ox + 16, cy, "← Events", size=14, color=COLORS["secondary"]))
    cy += 32

    els.append(text(ox + 16, cy, "Pirate's Cove Classic", size=24, bold=True,
                    color=COLORS["text"]))
    cy += 36
    els.append(text(ox + 16, cy, "Saturday, April 12 · 2:00 PM", size=14,
                    color=COLORS["text"]))
    cy += 28

    # Info grid
    els.append(card(ox + 16, cy, PHONE_W - 32, 80))
    els.append(text(ox + 28, cy + 8, "FORMAT", size=10,
                    color=COLORS["text_secondary"]))
    els.append(text(ox + 28, cy + 22, "Stroke Play", size=14,
                    color=COLORS["text"], bold=True))
    els.append(text(ox + 200, cy + 8, "ENTRY FEE", size=10,
                    color=COLORS["text_secondary"]))
    els.append(text(ox + 200, cy + 22, "$10", size=14,
                    color=COLORS["text"], bold=True))
    els.append(divider(ox + 28, cy + 42, PHONE_W - 72))
    els.append(text(ox + 28, cy + 50, "COURSE", size=10,
                    color=COLORS["text_secondary"]))
    els.append(text(ox + 28, cy + 64, "Pirate's Cove", size=14,
                    color=COLORS["text"], bold=True))
    els.append(text(ox + 200, cy + 50, "HOLES", size=10,
                    color=COLORS["text_secondary"]))
    els.append(text(ox + 200, cy + 64, "18", size=14,
                    color=COLORS["text"], bold=True))
    cy += 92

    # Course map button
    els += button(ox + 16, cy, PHONE_W - 32, 40, "View Course Map", "ghost")
    cy += 56

    els.append(divider(ox + 16, cy, PHONE_W - 32))
    cy += 16

    # Registered players
    els.append(text(ox + 16, cy, "Registered Players (8/16)", size=18,
                    bold=True, color=COLORS["text"]))
    cy += 32

    initials = ["JD", "SM", "KL", "AR", "BP", "TC", "MR", "LW"]
    for i, init in enumerate(initials):
        row = i // 4
        col = i % 4
        ax = ox + 28 + col * 84
        ay = cy + row * 56
        els += avatar_circle(ax, ay, init, 40)
    cy += 120

    els.append(text(ox + 16, cy, "8 spots remaining", size=13,
                    color=COLORS["text_secondary"]))
    cy += 36

    # Register button (sticky bottom)
    btn_y = oy + PHONE_H - NAV_BAR_H - SAFE_BOTTOM - 64
    els.append(rect(ox, btn_y - 8, PHONE_W, 72,
                    stroke="transparent", fill=COLORS["surface"]))
    els += button(ox + 16, btn_y, PHONE_W - 32, 48, "Register", "primary")

    return els

def screen_scorecard():
    ox, oy = 0, PHONE_H + 80
    els = []
    els += phone_frame(ox, oy)
    cy = oy + STATUS_BAR_H + 8

    els.append(text(ox + 16, cy, "← Back", size=14, color=COLORS["secondary"]))
    els.append(text(ox + 120, cy, "Pirate's Cove", size=14,
                    bold=True, color=COLORS["text"], align="center"))
    cy += 22
    els.append(text(ox + 120, cy, "6 of 18 holes", size=12,
                    color=COLORS["text_secondary"], align="center"))
    cy += 28

    # Front Nine grid
    els.append(section_header(ox + 16, cy, "FRONT NINE"))
    cy += 20

    # Grid header
    cell_w = 52
    grid_x = ox + 12
    holes_front = [
        (1, 3, "3", "="),  (2, 4, "4", "="),  (3, 3, "2", "-1"),
        (4, 5, "5", "="),  (5, 3, "4", "+1"), (6, 4, "·", ""),
        (7, 3, "·", ""),   (8, 4, "·", ""),   (9, 3, "·", ""),
    ]

    for row in range(3):
        for col in range(min(6, 9 - row * 3) if row < 2 else 3):
            idx = row * 6 + col if row == 0 else (6 + col if row == 1 else 6 + 3 + col)
            if row == 0 and col < 6:
                idx = col
            elif row == 1 and col < 3:
                idx = 6 + col
            else:
                continue

            if idx >= len(holes_front):
                continue

            hole, par, score, diff = holes_front[idx]
            cx = grid_x + col * cell_w
            cell_y = cy + (row * 70)

            # Cell bg
            fill = COLORS["surface"]
            stroke_c = COLORS["border"]
            els.append(rect(cx, cell_y, cell_w - 2, 66, radius=6,
                            stroke=stroke_c, fill=fill))

            # Hole number
            els.append(text(cx + 4, cell_y + 4, str(hole), size=10,
                            color=COLORS["text_secondary"]))
            # Par
            els.append(text(cx + cell_w - 28, cell_y + 4, f"p{par}", size=10,
                            color=COLORS["text_secondary"]))

            # Score
            score_color = COLORS["text"]
            if diff == "-1":
                score_color = COLORS["score_under"]
            elif diff == "+1":
                score_color = COLORS["score_over"]
            elif diff == "=":
                score_color = COLORS["score_par"]

            els.append(text(cx + cell_w/2 - 6, cell_y + 22, score,
                            size=20, bold=True, color=score_color, align="center"))

            # Diff
            if diff and score != "·":
                els.append(text(cx + cell_w/2 - 6, cell_y + 48, diff,
                                size=10, color=score_color, align="center"))

    # OUT total
    cx_out = grid_x + 3 * cell_w
    cy_out = cy + 70
    els.append(rect(cx_out + cell_w + 2, cy_out, cell_w + 18, 66, radius=6,
                    stroke=COLORS["border"], fill=COLORS["muted"]))
    els.append(text(cx_out + cell_w + 10, cy_out + 4, "OUT", size=10,
                    color=COLORS["text_secondary"], bold=True))
    els.append(text(cx_out + cell_w + 14, cy_out + 24, "18", size=18,
                    bold=True, color=COLORS["text"]))
    cy += 160

    # Back Nine section header
    els.append(section_header(ox + 16, cy, "BACK NINE"))
    cy += 20

    for row in range(3):
        for col in range(6 if row == 0 else 3):
            idx = row * 6 + col if row == 0 else (6 + col if row == 1 else 9 + col)
            hole_num = 10 + (row * 6 + col if row == 0 else (6 + col if row == 1 else 9 + col))
            if hole_num > 18:
                continue

            cx = grid_x + col * cell_w
            cell_y = cy + (row * 70)

            els.append(rect(cx, cell_y, cell_w - 2, 66, radius=6,
                            stroke=COLORS["border"], fill=COLORS["surface"]))
            els.append(text(cx + 4, cell_y + 4, str(hole_num), size=10,
                            color=COLORS["text_secondary"]))
            par_val = [4,3,4,3,5,3,4,3,4][hole_num - 10] if hole_num <= 18 else 3
            els.append(text(cx + cell_w - 28, cell_y + 4, f"p{par_val}", size=10,
                            color=COLORS["text_secondary"]))
            els.append(text(cx + cell_w/2 - 4, cell_y + 24, "·",
                            size=18, color=COLORS["muted_fg"], align="center"))

    # IN total placeholder
    cx_in = grid_x + 3 * cell_w
    cy_in = cy + 70
    els.append(rect(cx_in + cell_w + 2, cy_in, cell_w + 18, 66, radius=6,
                    stroke=COLORS["border"], fill=COLORS["muted"]))
    els.append(text(cx_in + cell_w + 10, cy_in + 4, "IN", size=10,
                    color=COLORS["text_secondary"], bold=True))
    els.append(text(cx_in + cell_w + 14, cy_in + 24, "—", size=18,
                    color=COLORS["muted_fg"]))
    cy += 160

    # Running total bar
    els.append(rect(ox + 8, cy, PHONE_W - 16, 44, radius=10,
                    stroke=COLORS["primary"], fill=COLORS["primary"]))
    els.append(text(ox + 20, cy + 6, "TOTAL", size=10,
                    color=COLORS["surface"], bold=True))
    els.append(text(ox + 80, cy + 4, "18", size=22,
                    color=COLORS["surface"], bold=True))
    els.append(text(ox + 140, cy + 10, "+0 par", size=14,
                    color=COLORS["surface"]))
    els.append(text(ox + 240, cy + 14, "(6 holes in)", size=11,
                    color="#BBFFCC"))

    els += bottom_nav(ox, oy, active_idx=2)
    return els

def screen_score_entry_stepper():
    ox, oy = PHONE_W + 80, PHONE_H + 80
    els = []

    # Just the stepper component (no full phone frame)
    w, h = 280, 200
    els.append(rect(ox, oy, w, h, radius=20,
                    stroke=COLORS["border"], fill=COLORS["surface"],
                    strokeWidth=2))

    els.append(text(ox + w/2 - 50, oy + 20, "Hole 7 · Par 3", size=16,
                    color=COLORS["text_secondary"], align="center"))

    # Minus button
    els.append(rect(ox + 40, oy + 60, 48, 48, radius=24,
                    stroke=COLORS["border"], fill=COLORS["muted"]))
    els.append(text(ox + 56, oy + 68, "−", size=24, color=COLORS["text"],
                    bold=True, align="center"))

    # Score
    els.append(text(ox + w/2 - 12, oy + 56, "3", size=44, bold=True,
                    color=COLORS["text"], align="center"))

    # Plus button
    els.append(rect(ox + w - 88, oy + 60, 48, 48, radius=24,
                    stroke=COLORS["border"], fill=COLORS["muted"]))
    els.append(text(ox + w - 72, oy + 68, "+", size=24, color=COLORS["text"],
                    bold=True, align="center"))

    # Par indicator
    els.append(text(ox + w/2 - 20, oy + 116, "Par (=)", size=14,
                    color=COLORS["score_par"], align="center"))

    # Done button
    els += button(ox + 60, oy + 148, 160, 36, "Done", "primary")

    # Label
    els.append(text(ox, oy + h + 16, "Score Entry Stepper", size=14,
                    bold=True, color=COLORS["text_secondary"]))

    return els

def screen_scorecard_review():
    ox, oy = (PHONE_W + 80) * 2, PHONE_H + 80
    els = []
    els += phone_frame(ox, oy)
    cy = oy + STATUS_BAR_H + 8

    els.append(text(ox + 16, cy, "← Back", size=14, color=COLORS["secondary"]))
    els.append(text(ox + 140, cy, "Review Scorecard", size=14,
                    bold=True, color=COLORS["text"]))
    cy += 40

    # Big score
    score_box_w, score_box_h = 120, 100
    sx = ox + PHONE_W/2 - score_box_w/2
    els.append(rect(sx, cy, score_box_w, score_box_h, radius=20,
                    stroke=COLORS["border"], fill=COLORS["surface"],
                    strokeWidth=2))
    els.append(text(sx + score_box_w/2 - 24, cy + 16, "52", size=40,
                    bold=True, color=COLORS["text"], align="center"))
    els.append(text(sx + score_box_w/2 - 12, cy + 66, "+4", size=18,
                    color=COLORS["score_over"], align="center"))
    cy += 116

    # Front/Back split
    els.append(text(ox + 40, cy, "Front 9: 25 (+1)", size=14,
                    color=COLORS["text"]))
    els.append(text(ox + 200, cy, "Back 9: 27 (+3)", size=14,
                    color=COLORS["text"]))
    cy += 32

    # Highlights card
    els.append(card(ox + 16, cy, PHONE_W - 32, 100))
    els.append(section_header(ox + 28, cy + 10, "HIGHLIGHTS"))
    els.append(text(ox + 28, cy + 30, "Best:  Hole 3 — 2 (birdie)", size=13,
                    color=COLORS["score_under"]))
    els.append(text(ox + 28, cy + 50, "Worst: Hole 14 — 7 (+2)", size=13,
                    color=COLORS["score_double"]))
    els.append(text(ox + 28, cy + 70, "Pars:  11 of 18", size=13,
                    color=COLORS["text"]))
    cy += 112

    # Expandable scorecard
    els.append(text(ox + 16, cy, "Full Scorecard ▼", size=14,
                    color=COLORS["secondary"]))
    cy += 28

    # Mini grid (abbreviated)
    grid_x = ox + 16
    for col in range(6):
        holes = [1, 2, 3, 4, 5, 6]
        scores = ["3", "4", "2", "5", "4", "4"]
        cw = 52
        els.append(rect(grid_x + col * cw, cy, cw - 2, 44, radius=4,
                        stroke=COLORS["border"], fill=COLORS["surface"]))
        els.append(text(grid_x + col * cw + 4, cy + 4, str(holes[col]),
                        size=10, color=COLORS["text_secondary"]))
        els.append(text(grid_x + col * cw + cw/2 - 4, cy + 18, scores[col],
                        size=16, bold=True, color=COLORS["text"], align="center"))
    cy += 56

    els.append(text(ox + 16, cy, "... (18 holes)", size=12,
                    color=COLORS["text_secondary"]))
    cy += 32

    # Buttons
    els += button(ox + 16, cy, PHONE_W - 32, 40, "Edit Scores", "ghost")
    cy += 52
    els += button(ox + 16, cy, PHONE_W - 32, 48, "Submit Scorecard", "accent")

    return els

def screen_leaderboard():
    ox, oy = 0, (PHONE_H + 80) * 2
    els = []
    els += phone_frame(ox, oy)
    cy = oy + STATUS_BAR_H + 16

    els.append(text(ox + 16, cy, "Leaderboard", size=28, bold=True,
                    color=COLORS["text"]))
    cy += 44

    # Tab pills
    els.append(rect(ox + 16, cy, 80, 32, radius=16,
                    stroke=COLORS["primary"], fill=COLORS["primary"]))
    els.append(text(ox + 30, cy + 8, "Season", size=13,
                    color=COLORS["surface"], bold=True))
    els.append(rect(ox + 106, cy, 100, 32, radius=16,
                    stroke=COLORS["border"], fill="transparent"))
    els.append(text(ox + 116, cy + 8, "Last Event", size=13,
                    color=COLORS["text_secondary"]))
    cy += 48

    # Column headers
    els.append(text(ox + 20, cy, "RK", size=10, bold=True,
                    color=COLORS["text_secondary"]))
    els.append(text(ox + 60, cy, "NAME", size=10, bold=True,
                    color=COLORS["text_secondary"]))
    els.append(text(ox + 230, cy, "AVG", size=10, bold=True,
                    color=COLORS["text_secondary"]))
    els.append(text(ox + 300, cy, "PTS", size=10, bold=True,
                    color=COLORS["text_secondary"]))
    cy += 20

    els.append(divider(ox + 16, cy, PHONE_W - 32))
    cy += 4

    players = [
        (1, "Jane D.", "48.2", "210", "gold"),
        (2, "Sam M.", "49.1", "198", "silver"),
        (3, "Kim L.", "50.0", "192", "bronze"),
        (4, "Josh S. (You)", "51.3", "186", "you"),
        (5, "Alex R.", "51.8", "180", None),
        (6, "Beth P.", "52.4", "174", None),
        (7, "Tom C.", "53.1", "168", None),
        (8, "Maya R.", "53.5", "162", None),
        (9, "Leo W.", "54.2", "156", None),
        (10, "Cris F.", "55.0", "150", None),
    ]

    for rank, name, avg, pts, special in players:
        row_h = 38
        # Highlight current user
        if special == "you":
            els.append(rect(ox + 12, cy, PHONE_W - 24, row_h, radius=8,
                            stroke=COLORS["primary"], fill="#E8F5E9",
                            strokeWidth=1.5))
        elif rank % 2 == 0:
            els.append(rect(ox + 12, cy, PHONE_W - 24, row_h, radius=4,
                            stroke="transparent", fill=COLORS["muted"]))

        # Rank
        rank_color = COLORS["text"]
        if special == "gold":
            rank_color = COLORS["gold"]
        elif special == "silver":
            rank_color = COLORS["silver"]
        elif special == "bronze":
            rank_color = COLORS["bronze"]
        els.append(text(ox + 24, cy + 10, str(rank), size=14,
                        bold=True, color=rank_color))

        # Name
        name_color = COLORS["primary"] if special == "you" else COLORS["text"]
        els.append(text(ox + 60, cy + 10, name, size=14,
                        color=name_color, bold=special == "you"))

        # Avg
        els.append(text(ox + 230, cy + 10, avg, size=14,
                        color=COLORS["text"]))

        # Pts
        els.append(text(ox + 300, cy + 10, pts, size=14,
                        bold=True, color=COLORS["text"]))

        cy += row_h + 2

    cy += 8
    els.append(text(ox + 16, cy, "Tap a player to view stats", size=12,
                    color=COLORS["text_secondary"]))

    els += bottom_nav(ox, oy, active_idx=3)
    return els

def screen_player_stats():
    ox, oy = PHONE_W + 80, (PHONE_H + 80) * 2
    els = []
    els += phone_frame(ox, oy)
    cy = oy + STATUS_BAR_H + 8

    els.append(text(ox + 16, cy, "← Back", size=14, color=COLORS["secondary"]))
    cy += 32

    # Avatar + name
    els += avatar_circle(ox + 16, cy, "JS", 48)
    els.append(text(ox + 76, cy + 4, "Josh S.", size=22, bold=True,
                    color=COLORS["text"]))
    els.append(text(ox + 76, cy + 30, "Rank #4 · 186 pts", size=14,
                    color=COLORS["text_secondary"]))
    cy += 64

    # Stat cards
    els += stat_card(ox + 16, cy, "8/12", "played")
    els += stat_card(ox + 130, cy, "51.3", "avg score")
    els += stat_card(ox + 244, cy, "47", "best")
    cy += 88

    # Score Trend
    els.append(text(ox + 16, cy, "SCORE TREND", size=12, bold=True,
                    color=COLORS["text_secondary"]))
    cy += 20
    els.append(card(ox + 16, cy, PHONE_W - 32, 160))

    # Y axis labels
    for i, val in enumerate(["56", "54", "52", "50", "48"]):
        ly = cy + 16 + i * 28
        els.append(text(ox + 24, ly, val, size=10,
                        color=COLORS["text_secondary"]))
        els.append(line([(ox + 50, ly + 6), (ox + PHONE_W - 28, ly + 6)],
                        stroke=COLORS["border"], strokeWidth=0.5))

    # Data line
    chart_pts = [
        (ox+70, cy+72), (ox+110, cy+56), (ox+150, cy+64),
        (ox+190, cy+44), (ox+230, cy+52), (ox+270, cy+36),
        (ox+310, cy+48), (ox+340, cy+28)
    ]
    els.append(line(chart_pts, stroke=COLORS["primary"], strokeWidth=2.5))
    # Data points
    for px, py in chart_pts:
        els.append(ellipse(px - 4, py - 4, 8, 8,
                           stroke=COLORS["primary"], fill=COLORS["surface"],
                           strokeWidth=2))

    # X axis labels
    for i, label in enumerate(["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8"]):
        els.append(text(ox + 64 + i * 40, cy + 140, label, size=9,
                        color=COLORS["text_secondary"]))
    cy += 172

    # Performance
    els.append(text(ox + 16, cy, "PERFORMANCE", size=12, bold=True,
                    color=COLORS["text_secondary"]))
    cy += 20
    els.append(card(ox + 16, cy, PHONE_W - 32, 96))
    # Bars
    bar_data = [("Under par", 0.42, COLORS["score_under"]),
                ("At par", 0.35, COLORS["score_par"]),
                ("Over par", 0.23, COLORS["score_over"])]
    for i, (label, pct, color) in enumerate(bar_data):
        by = cy + 12 + i * 28
        els.append(text(ox + 28, by, label, size=12,
                        color=COLORS["text"]))
        bar_max_w = 150
        els.append(rect(ox + 120, by + 2, bar_max_w, 14, radius=7,
                        stroke="transparent", fill=COLORS["muted"]))
        els.append(rect(ox + 120, by + 2, bar_max_w * pct, 14, radius=7,
                        stroke="transparent", fill=color))
        els.append(text(ox + 120 + bar_max_w + 8, by, f"{int(pct*100)}%",
                        size=12, bold=True, color=color))
    cy += 108

    # Event History
    els.append(text(ox + 16, cy, "EVENT HISTORY", size=12, bold=True,
                    color=COLORS["text_secondary"]))
    cy += 20
    history = [
        ("Mar 29", "Pirate's Cove", "49 (-2)", "2nd", COLORS["score_under"]),
        ("Mar 15", "Volcano Valley", "54 (+3)", "6th", COLORS["score_over"]),
        ("Mar 1", "Tiki Island", "51 (+1)", "4th", COLORS["score_over"]),
    ]
    for date, course, score, rank, color in history:
        els.append(card(ox + 16, cy, PHONE_W - 32, 48))
        els.append(text(ox + 28, cy + 6, f"{date}  {course}", size=13,
                        color=COLORS["text"]))
        els.append(text(ox + 28, cy + 26, f"{score} · {rank}", size=13,
                        color=color))
        cy += 56

    return els

def screen_registration_sheet():
    ox, oy = (PHONE_W + 80) * 2, (PHONE_H + 80) * 2
    els = []

    # Bottom sheet (standalone component)
    w, h = 375, 260
    els.append(rect(ox, oy, w, h, radius=20,
                    stroke=COLORS["border"], fill=COLORS["surface"],
                    strokeWidth=2))

    # Drag handle
    els.append(rect(ox + w/2 - 20, oy + 10, 40, 4, radius=2,
                    stroke="transparent", fill=COLORS["muted_fg"]))

    els.append(text(ox + 16, oy + 30, "Confirm Registration", size=20,
                    bold=True, color=COLORS["text"]))

    els.append(text(ox + 16, oy + 64, "Pirate's Cove Classic", size=16,
                    bold=True, color=COLORS["text"]))
    els.append(text(ox + 16, oy + 86, "Saturday, April 12 · 2:00 PM", size=14,
                    color=COLORS["text_secondary"]))
    els.append(text(ox + 16, oy + 108, "Entry fee: $10", size=14,
                    color=COLORS["text_secondary"]))

    els += button(ox + 16, oy + 148, w - 32, 48, "Confirm Registration", "primary")
    els.append(text(ox + w/2 - 24, oy + 212, "Cancel", size=14,
                    color=COLORS["text_secondary"], align="center"))

    # Label
    els.append(text(ox, oy + h + 16, "Registration Bottom Sheet", size=14,
                    bold=True, color=COLORS["text_secondary"]))

    return els

def screen_success():
    ox, oy = (PHONE_W + 80) * 2, (PHONE_H + 80) * 2 + 340
    els = []
    els += phone_frame(ox, oy)

    cx = ox + PHONE_W / 2
    cy_base = oy + PHONE_H / 2 - 140

    # Checkmark circle
    els.append(ellipse(cx - 32, cy_base, 64, 64,
                       stroke=COLORS["primary"], fill="#E8F5E9", strokeWidth=3))
    els.append(text(cx - 10, cy_base + 16, "✓", size=28,
                    bold=True, color=COLORS["primary"], align="center"))

    # Title
    els.append(text(cx - 80, cy_base + 80, "Score Submitted!", size=22,
                    bold=True, color=COLORS["text"], align="center"))

    # Big score
    els.append(text(cx - 18, cy_base + 120, "52", size=44,
                    bold=True, color=COLORS["text"], align="center"))
    els.append(text(cx - 10, cy_base + 170, "+4", size=18,
                    color=COLORS["score_over"], align="center"))

    # Event info
    els.append(text(cx - 85, cy_base + 204, "Pirate's Cove Classic", size=14,
                    color=COLORS["text"], align="center"))
    els.append(text(cx - 55, cy_base + 224, "April 12, 2026", size=13,
                    color=COLORS["text_secondary"], align="center"))

    # Buttons
    els += button(ox + 40, cy_base + 268, PHONE_W - 80, 48,
                  "View Leaderboard", "primary")
    els.append(text(cx - 45, cy_base + 332, "Back to Home", size=14,
                    color=COLORS["text_secondary"], align="center"))

    return els

def screen_onboarding_welcome():
    ox, oy = 0, (PHONE_H + 80) * 3
    els = []
    els += phone_frame(ox, oy)

    cx = ox + PHONE_W / 2
    cy_base = oy + PHONE_H / 2 - 180

    # Logo placeholder
    els.append(ellipse(cx - 40, cy_base, 80, 80,
                       stroke=COLORS["primary"], fill=COLORS["primary"],
                       strokeWidth=0))
    els.append(text(cx - 14, cy_base + 26, "PL", size=24,
                    bold=True, color=COLORS["surface"], align="center"))

    # Title
    els.append(text(cx - 80, cy_base + 100, "Putters League", size=28,
                    bold=True, color=COLORS["text"], align="center"))

    # Tagline
    els.append(text(cx - 100, cy_base + 152, "Track your mini golf game.", size=16,
                    color=COLORS["text_secondary"], align="center"))
    els.append(text(cx - 90, cy_base + 174, "Compete with friends.", size=16,
                    color=COLORS["text_secondary"], align="center"))
    els.append(text(cx - 88, cy_base + 196, "Improve every round.", size=16,
                    color=COLORS["text_secondary"], align="center"))

    # Buttons
    els += button(ox + 40, cy_base + 252, PHONE_W - 80, 48,
                  "Create Account", "primary")
    els.append(text(cx - 85, cy_base + 320, "Already have an account?", size=13,
                    color=COLORS["text_secondary"], align="center"))
    els.append(text(cx - 22, cy_base + 340, "Sign In", size=14,
                    bold=True, color=COLORS["secondary"], align="center"))

    return els

def screen_create_account():
    ox, oy = PHONE_W + 80, (PHONE_H + 80) * 3
    els = []
    els += phone_frame(ox, oy)
    cy = oy + STATUS_BAR_H + 8

    els.append(text(ox + 16, cy, "← Back", size=14, color=COLORS["secondary"]))
    cy += 40

    els.append(text(ox + 16, cy, "Create Account", size=28, bold=True,
                    color=COLORS["text"]))
    cy += 48

    # Display Name
    field_els, fh = input_field(ox + 16, cy, PHONE_W - 32,
                                "Display Name *", "Your name")
    els += field_els
    cy += fh + 8

    # Email
    field_els, fh = input_field(ox + 16, cy, PHONE_W - 32,
                                "Email *", "you@example.com")
    els += field_els
    cy += fh + 8

    # Password
    field_els, fh = input_field(ox + 16, cy, PHONE_W - 32,
                                "Password *", "••••••••", "Min 8 characters")
    els += field_els
    # Show/hide toggle icon
    els.append(rect(ox + PHONE_W - 62, cy + 20, 32, 44, radius=8,
                    stroke="transparent", fill="transparent"))
    els.append(text(ox + PHONE_W - 58, cy + 33, "👁", size=16,
                    color=COLORS["text_secondary"]))
    cy += fh + 24

    # Create button
    els += button(ox + 16, cy, PHONE_W - 32, 48, "Create Account", "primary")

    return els

def screen_empty_states():
    ox, oy = (PHONE_W + 80) * 2, (PHONE_H + 80) * 3
    els = []

    # No upcoming events
    w, h = 300, 180
    els.append(rect(ox, oy, w, h, radius=16,
                    stroke=COLORS["border"], fill=COLORS["surface"]))
    cx = ox + w / 2
    els.append(ellipse(cx - 20, oy + 20, 40, 40,
                       stroke=COLORS["muted_fg"], fill=COLORS["muted"]))
    els.append(text(cx - 7, oy + 32, "📅", size=16,
                    color=COLORS["muted_fg"]))
    els.append(text(cx - 65, oy + 72, "No upcoming events", size=16,
                    bold=True, color=COLORS["text"], align="center"))
    els.append(text(cx - 85, oy + 96, "Check back soon for new", size=13,
                    color=COLORS["text_secondary"], align="center"))
    els.append(text(cx - 55, oy + 114, "events to join.", size=13,
                    color=COLORS["text_secondary"], align="center"))
    els += button(cx - 60, oy + 138, 120, 32, "Browse Events", "secondary")

    els.append(text(ox, oy + h + 12, "Empty State: No Events", size=12,
                    bold=True, color=COLORS["text_secondary"]))

    # No stats yet
    oy2 = oy + h + 48
    els.append(rect(ox, oy2, w, h, radius=16,
                    stroke=COLORS["border"], fill=COLORS["surface"]))
    els.append(ellipse(cx - 20, oy2 + 20, 40, 40,
                       stroke=COLORS["muted_fg"], fill=COLORS["muted"]))
    els.append(text(cx - 7, oy2 + 32, "🏆", size=16,
                    color=COLORS["muted_fg"]))
    els.append(text(cx - 45, oy2 + 72, "No stats yet", size=16,
                    bold=True, color=COLORS["text"], align="center"))
    els.append(text(cx - 100, oy2 + 96, "Play your first event to", size=13,
                    color=COLORS["text_secondary"], align="center"))
    els.append(text(cx - 85, oy2 + 114, "start tracking your game.", size=13,
                    color=COLORS["text_secondary"], align="center"))
    els += button(cx - 55, oy2 + 138, 110, 32, "Find an Event", "primary")

    els.append(text(ox, oy2 + h + 12, "Empty State: No Stats", size=12,
                    bold=True, color=COLORS["text_secondary"]))

    # Offline banner
    oy3 = oy2 + h + 48
    bw = 340
    els.append(rect(ox, oy3, bw, 44, radius=8,
                    stroke=COLORS["warning"], fill="#FEF9C3"))
    els.append(text(ox + 12, oy3 + 13,
                    "⚠ Offline — scores will sync automatically",
                    size=13, color="#92400E"))
    els.append(text(ox, oy3 + 56, "Offline Banner", size=12,
                    bold=True, color=COLORS["text_secondary"]))

    return els


# ── File Generation ────────────────────────────────────────────

def make_excalidraw(elements):
    return {
        "type": "excalidraw",
        "version": 2,
        "source": "https://excalidraw.com",
        "elements": elements,
        "appState": {
            "gridSize": null if False else None,
            "viewBackgroundColor": "#f5f5f5"
        },
        "files": {}
    }

def main():
    out_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "wireframes")
    os.makedirs(out_dir, exist_ok=True)

    # Build all screens into one file for easy overview
    all_elements = []
    all_elements += screen_home()
    all_elements += screen_events_list()
    all_elements += screen_event_detail()
    all_elements += screen_scorecard()
    all_elements += screen_score_entry_stepper()
    all_elements += screen_scorecard_review()
    all_elements += screen_leaderboard()
    all_elements += screen_player_stats()
    all_elements += screen_registration_sheet()
    all_elements += screen_success()
    all_elements += screen_onboarding_welcome()
    all_elements += screen_create_account()
    all_elements += screen_empty_states()

    # Add screen labels
    labels = [
        (0, -30, "1. Home"),
        (PHONE_W + 80, -30, "2. Events List"),
        ((PHONE_W + 80) * 2, -30, "3. Event Detail"),
        (0, PHONE_H + 50, "4. Scorecard"),
        (PHONE_W + 80, PHONE_H + 50, "5. Score Stepper"),
        ((PHONE_W + 80) * 2, PHONE_H + 50, "6. Review & Submit"),
        (0, (PHONE_H + 80) * 2 - 30, "7. Leaderboard"),
        (PHONE_W + 80, (PHONE_H + 80) * 2 - 30, "8. Player Stats"),
        ((PHONE_W + 80) * 2, (PHONE_H + 80) * 2 - 30, "9. Registration Sheet"),
        ((PHONE_W + 80) * 2, (PHONE_H + 80) * 2 + 310, "10. Success"),
        (0, (PHONE_H + 80) * 3 - 30, "11. Welcome"),
        (PHONE_W + 80, (PHONE_H + 80) * 3 - 30, "12. Create Account"),
        ((PHONE_W + 80) * 2, (PHONE_H + 80) * 3 - 30, "13. Empty States"),
    ]
    for lx, ly, label in labels:
        all_elements.append(text(lx, ly, label, size=18, bold=True,
                                 color=COLORS["primary"]))

    # Write combined file
    data = make_excalidraw(all_elements)
    path = os.path.join(out_dir, "all-screens.excalidraw")
    with open(path, "w") as f:
        json.dump(data, f, indent=2)
    print(f"✓ {path}")

    # Also write individual screen files
    screens = {
        "01-home": screen_home,
        "02-events-list": screen_events_list,
        "03-event-detail": screen_event_detail,
        "04-scorecard": screen_scorecard,
        "05-score-stepper": screen_score_entry_stepper,
        "06-review-submit": screen_scorecard_review,
        "07-leaderboard": screen_leaderboard,
        "08-player-stats": screen_player_stats,
        "09-registration-sheet": screen_registration_sheet,
        "10-success": screen_success,
        "11-welcome": screen_onboarding_welcome,
        "12-create-account": screen_create_account,
        "13-empty-states": screen_empty_states,
    }

    for name, builder in screens.items():
        global _counter
        _counter = 0  # Reset IDs per file
        elements = builder()
        # Normalize positions to start near origin
        if elements:
            min_x = min(e["x"] for e in elements)
            min_y = min(e["y"] for e in elements)
            for e in elements:
                e["x"] -= min_x - 20
                e["y"] -= min_y - 20
                if e["type"] == "line" and "points" in e:
                    pass  # points are relative, no adjustment needed

        data = make_excalidraw(elements)
        path = os.path.join(out_dir, f"{name}.excalidraw")
        with open(path, "w") as f:
            json.dump(data, f, indent=2)
        print(f"✓ {path}")

    print(f"\nDone! {len(screens) + 1} files written to {out_dir}/")

if __name__ == "__main__":
    main()
