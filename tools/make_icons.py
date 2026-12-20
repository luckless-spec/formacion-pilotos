"""Dibuja los iconos de la app: un dron visto desde arriba sobre verde encina."""
from pathlib import Path
from PIL import Image, ImageDraw

GREEN = (31, 58, 46)
LIGHT = (242, 244, 238)
AMBER = (224, 161, 0)
OUT = Path(__file__).resolve().parent.parent / 'icons'


def draw(size, maskable=False):
    s = 4  # sobremuestreo para bordes suaves
    W = size * s
    img = Image.new('RGB', (W, W), GREEN)
    d = ImageDraw.Draw(img)
    pad = W * (0.22 if maskable else 0.14)
    c = W / 2
    arm = (W - 2 * pad) / 2 * 0.62
    rotor = (W - 2 * pad) / 2 * 0.30
    lw = int(W * 0.045)
    for dx, dy in [(-1, -1), (1, -1), (-1, 1), (1, 1)]:
        x, y = c + dx * arm, c + dy * arm
        d.line([(c, c), (x, y)], fill=LIGHT, width=lw)
        d.ellipse([x - rotor, y - rotor, x + rotor, y + rotor], outline=LIGHT, width=int(lw * 0.8))
    body = W * 0.085
    d.rounded_rectangle([c - body, c - body, c + body, c + body], radius=body * 0.35, fill=LIGHT)
    dot = W * 0.03
    d.ellipse([c - dot, c - body - dot * 2.6, c + dot, c - body - dot * 0.6], fill=AMBER)
    return img.resize((size, size), Image.LANCZOS)


OUT.mkdir(exist_ok=True)
draw(192).save(OUT / 'icon-192.png')
draw(512).save(OUT / 'icon-512.png')
draw(512, maskable=True).save(OUT / 'icon-maskable-512.png')
draw(180).save(OUT / 'apple-touch-icon.png')
print('iconos generados')
