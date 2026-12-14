"""Build painted lobby hall shell textures (wall1..7, floor1..7, ceiling1..7) from seamless ChatGPT tiles.

Inputs under <inbox>/sheets/:
  - lobby-tile-wall.png    (stone masonry, required for stone/sandstone/rune/marble tiers)
  - lobby-tile-floor.png   (oak planks, required for wood floors and plank walls)
  - lobby-tile-ceiling.png (beamed timber ceiling)
  - lobby-tile-logs.png    (optional dedicated rustic log wall for tier 1)
  - lobby-tile-marble.png  (optional dedicated cream marble wall for tier 7)

Each of the seven castle tiers receives a distinct painted material, palette and architectural
trim so all seven halls remain unmistakably different (tests/e2e/lobby.spec.ts), while keeping
horizontal wrap seamless across the 400-unit tiles.
"""
from __future__ import annotations

import math
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

TW = 400
WALL_H = 380
FLOOR_H = 280
CEIL_H = 72
QUALITY = 88


def _grade(
    im: Image.Image,
    rgb_mul: tuple[float, float, float] = (1.0, 1.0, 1.0),
    rgb_add: tuple[float, float, float] = (0.0, 0.0, 0.0),
    sat: float = 1.0,
    con: float = 1.0,
    bri: float = 1.0,
) -> Image.Image:
    out = im.convert('RGB')
    if sat != 1.0:
        out = ImageEnhance.Color(out).enhance(sat)
    if con != 1.0:
        out = ImageEnhance.Contrast(out).enhance(con)
    if bri != 1.0:
        out = ImageEnhance.Brightness(out).enhance(bri)
    if rgb_mul != (1.0, 1.0, 1.0) or rgb_add != (0.0, 0.0, 0.0):
        r, g, b = out.split()
        r = r.point(lambda v: max(0, min(255, round(v * rgb_mul[0] + rgb_add[0]))))
        g = g.point(lambda v: max(0, min(255, round(v * rgb_mul[1] + rgb_add[1]))))
        b = b.point(lambda v: max(0, min(255, round(v * rgb_mul[2] + rgb_add[2]))))
        out = Image.merge('RGB', (r, g, b))
    return out


def _vertical_gradient(w: int, h: int, stops: list[tuple[float, tuple[int, int, int, int]]]) -> Image.Image:
    grad = Image.new('RGBA', (1, h))
    px = grad.load()
    for y in range(h):
        u = y / max(1, h - 1)
        lo = stops[0]
        hi = stops[-1]
        for i in range(len(stops) - 1):
            if stops[i][0] <= u <= stops[i + 1][0]:
                lo, hi = stops[i], stops[i + 1]
                break
        span = max(1e-6, hi[0] - lo[0])
        t = max(0.0, min(1.0, (u - lo[0]) / span))
        px[0, y] = tuple(round(lo[1][c] + (hi[1][c] - lo[1][c]) * t) for c in range(4))
    return grad.resize((w, h), Image.Resampling.NEAREST)


def _wall_base(src: Image.Image, tile_h: int = 400) -> Image.Image:
    scaled = src.convert('RGB').resize((TW, tile_h), Image.Resampling.LANCZOS)
    return scaled.crop((0, 0, TW, WALL_H))


def _floor_perspective(src: Image.Image, v_repeats: float = 1.45, power: float = 0.72) -> Image.Image:
    """Resamples a seamless square floor tile with denser rows at the back wall (y=0)."""
    sq = src.convert('RGB').resize((TW, TW), Image.Resampling.LANCZOS)
    out = Image.new('RGB', (TW, FLOOR_H))
    for y in range(FLOOR_H):
        u = y / max(1, FLOOR_H - 1)
        # Non-linear mapping compresses rows near the wall and expands them toward the front.
        sy = int((math.pow(u, power) * v_repeats * TW)) % TW
        row = sq.crop((0, sy, TW, sy + 1))
        out.paste(row, (0, y))
    return out


def _finish_wall(im: Image.Image, top_alpha: int = 92, bot_alpha: int = 58) -> Image.Image:
    rgba = im.convert('RGBA')
    shade = _vertical_gradient(TW, WALL_H, [
        (0.0, (24, 16, 12, top_alpha)),
        (0.09, (24, 16, 12, 0)),
        (0.90, (24, 16, 12, 0)),
        (1.0, (24, 16, 12, bot_alpha)),
    ])
    rgba.alpha_composite(shade)
    return rgba.convert('RGB')


def _finish_floor(im: Image.Image) -> Image.Image:
    rgba = im.convert('RGBA')
    shade = _vertical_gradient(TW, FLOOR_H, [
        (0.0, (22, 14, 10, 155)),
        (0.07, (22, 14, 10, 35)),
        (0.22, (22, 14, 10, 0)),
        (0.68, (22, 14, 24, 0)),
        (1.0, (22, 14, 24, 88)),
    ])
    rgba.alpha_composite(shade)
    draw = ImageDraw.Draw(rgba)
    draw.rectangle([0, 0, TW - 1, 3], fill=(43, 33, 24, 255))
    return rgba.convert('RGB')


def _finish_ceiling(im: Image.Image) -> Image.Image:
    rgba = im.convert('RGBA')
    shade = _vertical_gradient(TW, CEIL_H, [
        (0.0, (18, 12, 8, 70)),
        (0.55, (18, 12, 8, 0)),
        (1.0, (18, 12, 8, 95)),
    ])
    rgba.alpha_composite(shade)
    draw = ImageDraw.Draw(rgba)
    draw.rectangle([0, CEIL_H - 4, TW - 1, CEIL_H - 1], fill=(43, 33, 24, 255))
    return rgba.convert('RGB')


def _draw_rivet(draw: ImageDraw.ImageDraw, cx: int, cy: int, r: int = 3) -> None:
    draw.ellipse([cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1], fill=(35, 28, 24, 255))
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(108, 114, 122, 255))
    draw.ellipse([cx - r + 1, cy - r + 1, cx, cy], fill=(190, 198, 206, 255))


def _draw_rune(draw: ImageDraw.ImageDraw, kind: int, cx: int, cy: int, s: float, col: tuple[int, int, int, int], w: int) -> None:
    k = lambda v: round(v * s)
    if kind % 4 == 0:
        draw.line([(cx, cy - k(1)), (cx, cy + k(1))], fill=col, width=w)
        draw.line([(cx, cy - k(1)), (cx + k(0.6), cy - k(0.4)), (cx, cy + k(0.1))], fill=col, width=w)
    elif kind % 4 == 1:
        draw.line([(cx - k(0.6), cy + k(0.7)), (cx, cy - k(1)), (cx + k(0.6), cy + k(0.7))], fill=col, width=w)
        draw.line([(cx - k(0.35), cy + k(0.1)), (cx + k(0.35), cy + k(0.1))], fill=col, width=w)
    elif kind % 4 == 2:
        draw.line([(cx - k(0.4), cy + k(1)), (cx - k(0.4), cy - k(1)), (cx + k(0.45), cy - k(0.3)), (cx - k(0.4), cy + k(0.3))], fill=col, width=w)
    else:
        draw.line([(cx - k(0.5), cy - k(1)), (cx - k(0.5), cy + k(1))], fill=col, width=w)
        draw.line([(cx + k(0.5), cy - k(1)), (cx + k(0.5), cy + k(1))], fill=col, width=w)
        draw.line([(cx - k(0.5), cy), (cx + k(0.5), cy - k(0.5))], fill=col, width=w)


def _apply_glow_runes(base: Image.Image, points: list[tuple[int, int, int, float]], lines: list[tuple[tuple[int, int], tuple[int, int]]] = ()) -> Image.Image:
    w, h = base.size
    rgba = base.convert('RGBA')
    carve = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    glow = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    core = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    dc, dg, dk = ImageDraw.Draw(carve), ImageDraw.Draw(glow), ImageDraw.Draw(core)
    for a, b in lines:
        dc.line([a, b], fill=(20, 28, 38, 230), width=5)
        dg.line([a, b], fill=(64, 232, 224, 190), width=4)
        dk.line([a, b], fill=(215, 255, 252, 240), width=2)
    for kind, x, y, s in points:
        _draw_rune(dc, kind, x, y, s, (20, 28, 38, 230), 5)
        _draw_rune(dg, kind, x, y, s, (64, 232, 224, 210), 4)
        _draw_rune(dk, kind, x, y, s, (224, 255, 252, 250), 2)
    glow = glow.filter(ImageFilter.GaussianBlur(radius=4.5))
    rgba.alpha_composite(carve)
    rgba.alpha_composite(glow)
    rgba.alpha_composite(core)
    return rgba.convert('RGB')


def _gold_band(rgba: Image.Image, y0: int, y1: int, diamonds: bool = True) -> None:
    draw = ImageDraw.Draw(rgba)
    draw.rectangle([0, y0, TW - 1, y1], fill=(212, 162, 56, 255))
    draw.rectangle([0, y0, TW - 1, y0 + 2], fill=(43, 33, 24, 255))
    draw.rectangle([0, y0 + 3, TW - 1, y0 + 5], fill=(255, 232, 152, 255))
    draw.rectangle([0, y1 - 4, TW - 1, y1 - 2], fill=(154, 102, 26, 255))
    draw.rectangle([0, y1 - 1, TW - 1, y1], fill=(43, 33, 24, 255))
    if diamonds:
        cy = (y0 + y1) // 2
        for x in range(25, TW, 50):
            draw.polygon([(x, cy - 4), (x + 6, cy), (x, cy + 4), (x - 6, cy)], fill=(255, 235, 160, 220), outline=(138, 88, 22, 255))


def _make_walls(wall_src: Image.Image, floor_src: Image.Image, logs_src: Image.Image | None, marble_src: Image.Image | None) -> dict[int, Image.Image]:
    out: dict[int, Image.Image] = {}

    # Tier 1: Oak Gate — rustic dark horizontal timber planks/logs
    if logs_src is not None:
        w1 = _wall_base(logs_src)
    else:
        w1 = _grade(_wall_base(floor_src, 380), rgb_mul=(0.76, 0.65, 0.56), sat=0.82, con=1.12, bri=0.86)
    out[1] = _finish_wall(w1, top_alpha=110, bot_alpha=75)

    # Tier 2: Iron-Bound Gate — vertical oak planks with forged iron straps & rivets
    vert_wood = floor_src.convert('RGB').rotate(90, expand=True)
    w2 = _grade(_wall_base(vert_wood, 400), rgb_mul=(0.90, 0.80, 0.72), sat=0.88, con=1.06, bri=0.92).convert('RGBA')
    d2 = ImageDraw.Draw(w2)
    for y in (72, 272):
        # Drop shadow under iron strap
        d2.rectangle([0, y + 20, TW - 1, y + 25], fill=(24, 16, 12, 95))
        d2.rectangle([0, y, TW - 1, y + 20], fill=(72, 78, 86, 255))
        d2.rectangle([0, y, TW - 1, y + 2], fill=(43, 33, 24, 255))
        d2.rectangle([0, y + 3, TW - 1, y + 5], fill=(138, 146, 156, 220))
        d2.rectangle([0, y + 16, TW - 1, y + 18], fill=(42, 46, 52, 255))
        d2.rectangle([0, y + 19, TW - 1, y + 20], fill=(43, 33, 24, 255))
        for rx in range(20, TW, 40):
            _draw_rivet(d2, rx, y + 10, 3)
    out[2] = _finish_wall(w2.convert('RGB'))

    # Tier 3: Stone Keep — authentic warm grey-beige alpine stone wall
    w3 = _grade(_wall_base(wall_src), rgb_mul=(0.94, 0.94, 0.96), sat=0.72, con=1.04, bri=0.96)
    out[3] = _finish_wall(w3)

    # Tier 4: Bannered Keep — warm golden sandstone masonry (no duplicate SVG banner behind the door)
    w4 = _grade(_wall_base(wall_src), rgb_mul=(1.08, 0.96, 0.80), rgb_add=(8, 2, -6), sat=1.18, con=1.04, bri=1.03).convert('RGBA')
    d4 = ImageDraw.Draw(w4)
    # Warm sandstone baseboard and thin crimson-gold trim near the floor
    d4.rectangle([0, WALL_H - 18, TW - 1, WALL_H - 1], fill=(122, 84, 52, 165))
    d4.rectangle([0, WALL_H - 20, TW - 1, WALL_H - 17], fill=(43, 33, 24, 220))
    d4.rectangle([0, WALL_H - 17, TW - 1, WALL_H - 14], fill=(220, 178, 92, 200))
    out[4] = _finish_wall(w4.convert('RGB'))

    # Tier 5: Gilded Keep — honey sandstone above, rich dark wood wainscot below, polished gold molding
    upper5 = _grade(_wall_base(wall_src), rgb_mul=(1.12, 0.98, 0.74), rgb_add=(12, 4, -8), sat=1.22, con=1.02, bri=1.08)
    lower5 = _grade(_wall_base(floor_src, 380), rgb_mul=(0.64, 0.50, 0.40), sat=0.92, con=1.15, bri=0.72)
    w5 = upper5.copy()
    w5.paste(lower5.crop((0, 260, TW, WALL_H)), (0, 260))
    w5_rgba = w5.convert('RGBA')
    d5 = ImageDraw.Draw(w5_rgba)
    for px in range(0, TW, 100):
        # Recessed wooden wainscot panels
        d5.rounded_rectangle([px + 12, 282, px + 88, 362], radius=5, fill=(76, 44, 24, 150), outline=(43, 33, 24, 235), width=3)
        d5.rounded_rectangle([px + 16, 286, px + 84, 358], radius=3, outline=(168, 114, 62, 160), width=2)
    _gold_band(w5_rgba, 246, 266, diamonds=True)
    out[5] = _finish_wall(w5_rgba.convert('RGB'))

    # Tier 6: Runic Fortress — moody dark slate-blue stone with glowing cyan runes
    w6 = _grade(_wall_base(wall_src), rgb_mul=(0.56, 0.66, 0.84), rgb_add=(-12, -8, 6), sat=0.55, con=1.18, bri=0.76)
    rune_pts = [
        (0, 58, 96, 13), (1, 188, 154, 13), (2, 326, 96, 13),
        (3, 116, 224, 13), (0, 268, 288, 13), (1, 358, 224, 12),
    ]
    w6 = _apply_glow_runes(w6, rune_pts)
    out[6] = _finish_wall(w6, top_alpha=120, bot_alpha=85)

    # Tier 7: Alpine Citadel — luminous cream-ivory marble with fluted gold pilaster
    if marble_src is not None:
        w7 = _wall_base(marble_src)
    else:
        soft_stone = _wall_base(wall_src).filter(ImageFilter.GaussianBlur(radius=0.8))
        w7 = _grade(soft_stone, rgb_mul=(0.98, 0.96, 0.90), rgb_add=(132, 126, 114), sat=0.14, con=0.42, bri=1.18)
    w7_rgba = w7.convert('RGBA')
    d7 = ImageDraw.Draw(w7_rgba)
    # Marble & gold plinth along the floor
    d7.rectangle([0, 344, TW - 1, WALL_H - 1], fill=(222, 210, 190, 235))
    _gold_band(w7_rgba, 334, 346, diamonds=False)
    # Centered fluted gold pilaster column (wraps cleanly, never cut by edges)
    d7.rectangle([176, 36, 224, 334], fill=(214, 166, 62, 255), outline=(43, 33, 24, 255), width=3)
    d7.rectangle([180, 40, 192, 330], fill=(248, 216, 124, 210))
    d7.rectangle([210, 40, 221, 330], fill=(168, 118, 34, 180))
    for fx in (189, 200, 211):
        d7.line([(fx, 46), (fx, 324)], fill=(138, 92, 24, 210), width=2)
    # Capital & base
    d7.rounded_rectangle([166, 20, 234, 42], radius=4, fill=(238, 196, 94, 255), outline=(43, 33, 24, 255), width=3)
    d7.rounded_rectangle([166, 322, 234, 340], radius=4, fill=(224, 176, 72, 255), outline=(43, 33, 24, 255), width=3)
    out[7] = _finish_wall(w7_rgba.convert('RGB'), top_alpha=46, bot_alpha=38)

    return out


def _make_floors(wall_src: Image.Image, floor_src: Image.Image) -> dict[int, Image.Image]:
    out: dict[int, Image.Image] = {}
    wood_persp = _floor_perspective(floor_src, v_repeats=1.55, power=0.72)
    stone_persp = _floor_perspective(wall_src, v_repeats=1.65, power=0.72)

    # Tier 1: Oak Gate — rustic dark earthy planks with scattered golden straw wisps
    f1 = _grade(wood_persp, rgb_mul=(0.72, 0.62, 0.50), sat=0.65, con=0.92, bri=0.80).convert('RGBA')
    d1 = ImageDraw.Draw(f1)
    rng = random.Random(111)
    for _ in range(52):
        y = 14 + (rng.random() ** 0.85) * (FLOOR_H - 26)
        x = rng.random() * TW
        length = 11 + (y / FLOOR_H) * 20
        ang = (rng.random() - 0.5) * 1.0
        dx, dy = math.cos(ang) * length, math.sin(ang) * length * 0.45
        for shift in (0, -TW, TW):
            d1.line([(x + shift, y), (x + shift + dx, y + dy)], fill=(136, 102, 34, 215), width=3)
            d1.line([(x + shift, y - 0.5), (x + shift + dx, y + dy - 0.5)], fill=(236, 200, 96, 230), width=1)
    out[1] = _finish_floor(f1.convert('RGB'))

    # Tier 2: Iron-Bound Gate — warm natural oak planks
    f2 = _grade(wood_persp, rgb_mul=(0.95, 0.90, 0.85), sat=0.92, con=1.04, bri=0.92)
    out[2] = _finish_floor(f2)

    # Tier 3: Stone Keep — cool alpine flagstone floor
    f3 = _grade(stone_persp, rgb_mul=(0.86, 0.87, 0.90), sat=0.52, con=1.08, bri=0.84)
    out[3] = _finish_floor(f3)

    # Tier 4: Bannered Keep — polished oak planks with a lush royal crimson & gold runner carpet
    f4 = _grade(wood_persp, rgb_mul=(1.02, 0.96, 0.88), sat=1.02, con=1.04, bri=0.96).convert('RGBA')
    d4 = ImageDraw.Draw(f4)
    y0, y1 = 108, 198
    # Soft shadow under carpet edges
    d4.rectangle([0, y0 - 4, TW - 1, y0], fill=(32, 18, 12, 95))
    d4.rectangle([0, y1, TW - 1, y1 + 7], fill=(32, 18, 12, 115))
    # Crimson runner body (opaque plush woven carpet, no plank seams bleeding through)
    d4.rectangle([0, y0, TW - 1, y1], fill=(162, 34, 42, 255))
    carpet_grad = _vertical_gradient(TW, y1 - y0, [
        (0.0, (224, 96, 86, 55)),
        (0.25, (255, 220, 180, 18)),
        (0.75, (80, 12, 18, 22)),
        (1.0, (54, 10, 16, 75)),
    ])
    f4.alpha_composite(carpet_grad, (0, y0))
    d4 = ImageDraw.Draw(f4)
    d4.rectangle([0, y0, TW - 1, y0 + 2], fill=(43, 33, 24, 255))
    d4.rectangle([0, y1 - 2, TW - 1, y1], fill=(43, 33, 24, 255))
    d4.rectangle([0, y0 + 7, TW - 1, y0 + 12], fill=(232, 182, 68, 255))
    d4.rectangle([0, y1 - 12, TW - 1, y1 - 7], fill=(232, 182, 68, 255))
    cy = (y0 + y1) // 2
    for x in range(25, TW, 50):
        d4.polygon([(x, cy - 18), (x + 13, cy), (x, cy + 18), (x - 13, cy)], fill=(234, 184, 72, 235), outline=(112, 22, 28, 230))
        d4.polygon([(x, cy - 9), (x + 6, cy), (x, cy + 9), (x - 6, cy)], fill=(255, 226, 138, 210))
    out[4] = _finish_floor(f4.convert('RGB'))

    # Tier 5: Gilded Keep — rich polished honey-chestnut planks with warm gilded border
    f5 = _grade(wood_persp, rgb_mul=(1.08, 0.94, 0.78), sat=1.16, con=1.12, bri=0.98).convert('RGBA')
    d5 = ImageDraw.Draw(f5)
    d5.rectangle([0, 22, TW - 1, 26], fill=(228, 178, 66, 210))
    d5.rectangle([0, FLOOR_H - 22, TW - 1, FLOOR_H - 18], fill=(228, 178, 66, 190))
    out[5] = _finish_floor(f5.convert('RGB'))

    # Tier 6: Runic Fortress — dark midnight slate floor with glowing cyan rune inlay
    f6 = _grade(stone_persp, rgb_mul=(0.48, 0.56, 0.72), rgb_add=(-14, -10, 4), sat=0.52, con=1.18, bri=0.70)
    rune_pts = [(i, 50 + i * 100, 136, 9) for i in range(4)]
    f6 = _apply_glow_runes(f6, rune_pts, lines=[((0, 120), (TW, 120)), ((0, 152), (TW, 152))])
    out[6] = _finish_floor(f6)

    # Tier 7: Alpine Citadel — polished painted ivory & royal burgundy marble checkerboard
    vein = _grade(stone_persp.filter(ImageFilter.GaussianBlur(radius=3.0)), rgb_mul=(1.0, 0.99, 0.97), rgb_add=(195, 192, 188), sat=0.08, con=0.22, bri=1.02)
    board = Image.new('RGB', (TW, FLOOR_H), (242, 234, 218))
    db = ImageDraw.Draw(board)
    rows: list[tuple[int, int]] = []
    ry, rh = 0.0, 22.0
    while ry < FLOOR_H:
        rows.append((round(ry), round(rh)))
        ry += rh
        rh *= 1.18
    for i, (y, h) in enumerate(rows):
        for j, x in enumerate(range(0, TW, 50)):
            col = (246, 238, 222) if (i + j) % 2 else (130, 44, 58)
            db.rectangle([x, y, x + 49, min(FLOOR_H - 1, y + h)], fill=col)
            # Subtle upper-left specular highlight on each polished tile
            hi = (255, 252, 244) if (i + j) % 2 else (162, 64, 78)
            db.line([(x + 3, y + 3), (x + 44, y + 3)], fill=hi, width=2)
    f7 = ImageChops.multiply(board, vein).convert('RGBA')
    d7 = ImageDraw.Draw(f7)
    for y, _ in rows:
        d7.line([(0, y), (TW, y)], fill=(184, 138, 46, 220), width=3)
        d7.line([(0, y), (TW, y)], fill=(252, 224, 138, 200), width=1)
    for x in range(0, TW, 50):
        d7.line([(x, 0), (x, FLOOR_H)], fill=(184, 138, 46, 210), width=2)
    out[7] = _finish_floor(f7.convert('RGB'))

    return out


def _make_ceilings(ceil_src: Image.Image, wall_src: Image.Image) -> dict[int, Image.Image]:
    out: dict[int, Image.Image] = {}
    # Scale ceiling tile horizontally to 400 and extract a clean horizontal beam band (top 72 px from a 400x400 tile).
    base_sq = ceil_src.convert('RGB').resize((TW, TW), Image.Resampling.LANCZOS)
    # Grab a band that contains rivets on both vertical beams (around y=10..82 of the 400x400 tile).
    band = base_sq.crop((0, 8, TW, 8 + CEIL_H))
    stone_band = wall_src.convert('RGB').resize((TW, TW), Image.Resampling.LANCZOS).crop((0, 0, TW, CEIL_H))

    # Tier 1: Oak Gate — darker rustic beams
    out[1] = _finish_ceiling(_grade(band, rgb_mul=(0.78, 0.70, 0.62), sat=0.80, con=1.08, bri=0.82))

    # Tier 2: Iron-Bound Gate — oak beams with forged iron straps
    c2 = _grade(band, rgb_mul=(0.90, 0.84, 0.78), sat=0.92, bri=0.92).convert('RGBA')
    d2 = ImageDraw.Draw(c2)
    d2.rectangle([0, CEIL_H - 14, TW - 1, CEIL_H - 4], fill=(74, 80, 88, 240))
    d2.rectangle([0, CEIL_H - 14, TW - 1, CEIL_H - 12], fill=(140, 148, 158, 200))
    for rx in range(25, TW, 50):
        _draw_rivet(d2, rx, CEIL_H - 9, 2)
    out[2] = _finish_ceiling(c2.convert('RGB'))

    # Tier 3: Stone Keep — natural walnut & oak beamed ceiling
    out[3] = _finish_ceiling(_grade(band, bri=0.98))

    # Tier 4: Bannered Keep — warm mahogany timber with crimson-gold cornice stripe
    c4 = _grade(band, rgb_mul=(1.06, 0.96, 0.86), sat=1.08, bri=1.02).convert('RGBA')
    d4 = ImageDraw.Draw(c4)
    d4.rectangle([0, CEIL_H - 12, TW - 1, CEIL_H - 4], fill=(166, 40, 44, 240))
    d4.rectangle([0, CEIL_H - 14, TW - 1, CEIL_H - 12], fill=(232, 184, 72, 240))
    out[4] = _finish_ceiling(c4.convert('RGB'))

    # Tier 5: Gilded Keep — rich dark walnut with polished gold cornice
    c5 = _grade(band, rgb_mul=(0.86, 0.74, 0.62), sat=1.06, con=1.14, bri=0.86).convert('RGBA')
    _gold_band(c5, CEIL_H - 16, CEIL_H - 4, diamonds=False)
    out[5] = _finish_ceiling(c5.convert('RGB'))

    # Tier 6: Runic Fortress — dark slate beams with glowing cyan line & runes
    c6 = _grade(stone_band, rgb_mul=(0.48, 0.56, 0.72), rgb_add=(-16, -12, 4), sat=0.50, con=1.20, bri=0.68)
    c6 = _apply_glow_runes(c6, [(i + 1, 50 + i * 100, 34, 8) for i in range(4)], lines=[((0, CEIL_H - 10), (TW, CEIL_H - 10))])
    out[6] = _finish_ceiling(c6)

    # Tier 7: Alpine Citadel — ivory-cream marble coffered ceiling with gold cornice
    c7 = _grade(stone_band, rgb_mul=(1.04, 1.02, 0.96), rgb_add=(105, 100, 90), sat=0.22, con=0.65, bri=1.20).convert('RGBA')
    d7 = ImageDraw.Draw(c7)
    for px in range(0, TW, 100):
        d7.rounded_rectangle([px + 12, 8, px + 88, 48], radius=5, fill=(246, 238, 222, 170), outline=(186, 146, 62, 230), width=2)
        d7.polygon([(px + 50, 18), (px + 58, 28), (px + 50, 38), (px + 42, 28)], fill=(232, 184, 72, 240), outline=(43, 33, 24, 230))
    _gold_band(c7, CEIL_H - 16, CEIL_H - 4, diamonds=False)
    out[7] = _finish_ceiling(c7.convert('RGB'))

    return out


def build_lobby_tiles(inbox: Path, out_root: Path) -> tuple[dict[str, str], int]:
    """Generates lobby/wall1..7.webp, floor1..7.webp, ceiling1..7.webp if the base tiles exist."""
    sheets = inbox / 'sheets'
    wall_p = sheets / 'lobby-tile-wall.png'
    floor_p = sheets / 'lobby-tile-floor.png'
    ceil_p = sheets / 'lobby-tile-ceiling.png'
    if not (wall_p.exists() and floor_p.exists() and ceil_p.exists()):
        return {}, 0

    logs_p = sheets / 'lobby-tile-logs.png'
    marble_p = sheets / 'lobby-tile-marble.png'
    src_mtime = max(
        p.stat().st_mtime
        for p in (wall_p, floor_p, ceil_p, Path(__file__), *(p for p in (logs_p, marble_p) if p.exists()))
    )

    lobby_out = out_root / 'lobby'
    lobby_out.mkdir(parents=True, exist_ok=True)

    done: dict[str, str] = {}
    targets = [(f'lobby:{kind}{t}', f'lobby/{kind}{t}.webp') for kind in ('wall', 'floor', 'ceiling') for t in range(1, 8)]
    if all((out_root / rel).exists() and (out_root / rel).stat().st_mtime >= src_mtime for _, rel in targets):
        return dict(targets), 0

    wall_src = Image.open(wall_p)
    floor_src = Image.open(floor_p)
    ceil_src = Image.open(ceil_p)
    logs_src = Image.open(logs_p) if logs_p.exists() else None
    marble_src = Image.open(marble_p) if marble_p.exists() else None

    walls = _make_walls(wall_src, floor_src, logs_src, marble_src)
    floors = _make_floors(wall_src, floor_src)
    ceilings = _make_ceilings(ceil_src, wall_src)

    written = 0
    for kind, group in (('wall', walls), ('floor', floors), ('ceiling', ceilings)):
        for t, img in group.items():
            rel = f'lobby/{kind}{t}.webp'
            dest = out_root / rel
            img.save(dest, 'WEBP', quality=QUALITY, method=6)
            done[f'lobby:{kind}{t}'] = rel
            written += 1

    return done, written
