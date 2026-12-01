# -*- coding: utf-8 -*-
"""皇城新增徽章后处理：把 art-source/generated/court-icons/*-raw.png 切成 128×128 圆角 webp。
用法：在项目根目录运行  python scripts/prepare-court-icons.py
流程：测框 → 归一化（金框缩放 106px 贴回 11..117）→ 圆角遮罩（inset=10, r=22）→ webp q90。
"""
from PIL import Image, ImageDraw
from pathlib import Path

SRC = Path("art-source/generated/court-icons")
DST = Path("public/assets/icons/court")
SIZE = 128
THR = 42      # 与背景色的 RGB 最大差值，超过即认为碰到金框
TARGET = 11   # office-02/04/09 实测金框外沿都在 11px，新图对齐到这里
RADIUS = 22   # 与 office-02/04/09 实测的 20–24 对齐


def corner_bg(im: Image.Image) -> tuple:
    """取四角 3×3 均值当背景色（提示词已要求纯色深灰背景）。"""
    px = im.load()
    pts = [(0, 0), (im.width - 1, 0), (0, im.height - 1), (im.width - 1, im.height - 1)]
    cols = [px[x, y] for x, y in pts]
    return tuple(sum(c[i] for c in cols) // len(cols) for i in range(3))


def detect_inset(im: Image.Image, bg: tuple) -> int:
    """沿四条中线向内扫，返回金框外沿到画幅边的平均留白（像素）。"""
    w, h, px = im.width, im.height, im.load()

    def far(c: tuple) -> bool:
        return max(abs(c[i] - bg[i]) for i in range(3)) > THR

    left = next((x for x in range(w // 2) if far(px[x, h // 2])), 0)
    right = next((x for x in range(w - 1, w // 2, -1) if far(px[x, h // 2])), w - 1)
    top = next((y for y in range(h // 2) if far(px[w // 2, y])), 0)
    bottom = next((y for y in range(h - 1, h // 2, -1) if far(px[w // 2, y])), h - 1)
    return round((left + top + (w - 1 - right) + (h - 1 - bottom)) / 4)


def rounded_mask(size: int, inset: int, radius: int) -> Image.Image:
    """4 倍超采样再缩回，避免遮罩边缘出现锯齿。"""
    k = 4
    mask = Image.new("L", (size * k, size * k), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (inset * k, inset * k, (size - inset) * k - 1, (size - inset) * k - 1),
        radius=radius * k,
        fill=255,
    )
    return mask.resize((size, size), Image.LANCZOS)


def main():
    if not SRC.is_dir():
        print(f"缺目录 {SRC}，请在项目根目录运行本脚本")
        return 1
    DST.mkdir(parents=True, exist_ok=True)
    for raw in sorted(SRC.glob("*-raw.png")):
        im = Image.open(raw).convert("RGB")
        w, h = im.size
        side = min(w, h)
        im = im.crop(((w - side) // 2, (h - side) // 2, (w - side) // 2 + side, (h - side) // 2 + side))
        im = im.resize((SIZE, SIZE), Image.LANCZOS)
        bg = corner_bg(im)
        inset = detect_inset(im, bg)
        if not 5 <= inset <= 20:
            print(f"{raw.name:24s} 跳过：测到金框留白 {inset}px，请重跑生成")
            continue
        # 归一化：裁出金框 → 缩放 106 → 贴回 11..117
        frame = im.crop((inset, inset, SIZE - inset, SIZE - inset))
        frame = frame.resize((SIZE - 2 * TARGET, SIZE - 2 * TARGET), Image.LANCZOS)
        canvas = Image.new("RGB", (SIZE, SIZE), bg)
        canvas.paste(frame, (TARGET, TARGET))
        out_im = canvas.convert("RGBA")
        out_im.putalpha(rounded_mask(SIZE, TARGET - 1, RADIUS))
        out = DST / f"{raw.name.replace('-raw.png', '')}.webp"
        out_im.save(out, "WEBP", quality=90, method=6)
        print(f"{out.name:24s} inset={inset:<3d} {out.stat().st_size / 1024:.1f} KB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
