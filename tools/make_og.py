# -*- coding: utf-8 -*-
"""生成 1200x630 的社交分享封面。"""
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import numpy as np
import os

W, H = 1200, 630
PAPER = (243, 237, 223)
INK = (33, 31, 26)
RED = (163, 59, 43)
KAI = r"C:\Windows\Fonts\simkai.ttf"
SUN = r"C:\Windows\Fonts\simsun.ttc"

base = Image.new("RGB", (W, H), PAPER)

# 纸面细微颗粒
rng = np.random.default_rng(7)
noise = rng.normal(0, 7, (H, W)).astype(np.float32)
arr = np.asarray(base).astype(np.float32) + noise[..., None]
arr = np.clip(arr, 0, 255).astype(np.uint8)
base = Image.fromarray(arr)

# 柔和纸色晕染
wash = Image.new("RGBA", (W, H), (0, 0, 0, 0))
wd = ImageDraw.Draw(wash)
for i in range(40, 0, -1):
    a = int(2.2 * (40 - i) / 40)
    wd.ellipse([-200 + i * 4, -180 + i * 3, 700 - i * 3, 520 - i * 4],
               fill=(255, 252, 242, a))
base = Image.alpha_composite(base.convert("RGBA"), wash).convert("RGB")

# 红日
sun = Image.new("RGBA", (W, H), (0, 0, 0, 0))
sd = ImageDraw.Draw(sun)
sd.ellipse([735, 70, 1045, 380], fill=RED + (200,))
glow = sun.filter(ImageFilter.GaussianBlur(38))
base = Image.alpha_composite(base.convert("RGBA"), glow).convert("RGB")
sun2 = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(sun2).ellipse([760, 95, 1020, 355], fill=RED + (215,))
base = Image.alpha_composite(base.convert("RGBA"), sun2).convert("RGB")

# 远山、中山、近山
def mountain(y_base, amp, color, phase=0.0, alpha=255, step=8):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    pts = [(0, H)]
    for x in range(0, W + step, step):
        t = x / W
        y = y_base - amp * (0.55 + 0.45 * np.sin(t * 5.4 + phase)) * (0.55 + 0.45 * np.sin(t * 11.2 + phase * 1.7))
        pts.append((x, y))
    pts.append((W, H))
    d.polygon(pts, fill=color + (alpha,))
    return layer

base = Image.alpha_composite(base.convert("RGBA"), mountain(380, 90, (112, 126, 116), 0.4, 90)).convert("RGB")
base = Image.alpha_composite(base.convert("RGBA"), mountain(445, 115, (74, 88, 78), 1.3, 160)).convert("RGB")

mist = Image.new("RGBA", (W, H), (0, 0, 0, 0))
md = ImageDraw.Draw(mist)
md.rectangle([0, 410, W, 485], fill=PAPER + (185,))
mist = mist.filter(ImageFilter.GaussianBlur(26))
base = Image.alpha_composite(base.convert("RGBA"), mist).convert("RGB")

base = Image.alpha_composite(base.convert("RGBA"), mountain(515, 105, (28, 36, 30), 2.4, 238)).convert("RGB")

# 水纹与孤舟
d = ImageDraw.Draw(base)
for i, y in enumerate([560, 578, 596]):
    d.arc([690 - i * 24, y, 980 + i * 24, y + 16], 200, 340, fill=(214, 206, 190), width=1)
d.polygon([(820, 548), (852, 548), (845, 558), (826, 558)], fill=(243, 237, 223))
d.line([(836, 548), (836, 528)], fill=(243, 237, 223), width=2)
d.line([(836, 530), (848, 543)], fill=(243, 237, 223), width=1)

# 竖排标题
title_font = ImageFont.truetype(KAI, 128)
small_font = ImageFont.truetype(KAI, 34)
tiny_font = ImageFont.truetype(SUN, 19)
for i, ch in enumerate("听雨斋"):
    d.text((118, 92 + i * 138), ch, font=title_font, fill=INK)

# 竖排细线
d.line([(110, 90), (110, 512)], fill=(33, 31, 26, 90), width=1)

# 印章
seal = Image.new("RGBA", (W, H), (0, 0, 0, 0))
sdd = ImageDraw.Draw(seal)
sdd.rounded_rectangle([118, 505, 190, 577], radius=4, fill=RED + (236,))
sdd.rounded_rectangle([123, 510, 185, 572], radius=2, outline=(249, 240, 224, 140), width=2)
seal_font = ImageFont.truetype(KAI, 26)
sdd.text((143, 516), "听", font=seal_font, fill=(249, 240, 224))
sdd.text((143, 544), "雨", font=seal_font, fill=(249, 240, 224))
base = Image.alpha_composite(base.convert("RGBA"), seal).convert("RGB")

d = ImageDraw.Draw(base)

# 横向说明
d.text((300, 196), "云 舟 · 个 人 文 集", font=tiny_font, fill=(126, 117, 101))
d.text((300, 250), "一卷青山，", font=small_font, fill=(77, 72, 62))
d.text((300, 300), "半窗烟雨。", font=small_font, fill=(77, 72, 62))
d.line([(300, 372), (382, 372)], fill=RED, width=2)

# 右侧竖排小字
vfont = ImageFont.truetype(KAI, 21)
for i, ch in enumerate("雨窗下写的字"):
    d.text((1112, 120 + i * 32), ch, font=vfont, fill=(104, 96, 82))

out = os.path.join("assets", "img", "og-cover.png")
base.save(out, "PNG", optimize=True)
print("saved", out, base.size)
