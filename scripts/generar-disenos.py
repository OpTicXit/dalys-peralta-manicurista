"""
Genera las ilustraciones (SVG) de las tarjetas de diseños en assets/disenos/.
(Ya no se usan: las tarjetas tienen fotos de trabajos de Dalys en assets/disenos/.)
Uso: python3 scripts/generar-disenos.py
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "assets" / "disenos"
W, H = 800, 600

SKIN = """
  <linearGradient id="skin" x1="0" x2="1">
    <stop offset="0" stop-color="#e2b394"/><stop offset=".45" stop-color="#f5d6c1"/>
    <stop offset=".6" stop-color="#f3d2bc"/><stop offset="1" stop-color="#dcaa8a"/>
  </linearGradient>"""

# Uña almendrada, centrada en x=0; la yema del dedo arranca en y=0.
NAIL = "M -34,128 C -37,52 -30,-14 0,-26 C 30,-14 37,52 34,128 Q 0,142 -34,128 Z"
FINGER = "M -48,48 A 48,48 0 0 1 48,48 L 48,760 L -48,760 Z"
# Dedos: (x, altura de la yema, rotación)
FINGERS = [(205, 255, -9), (312, 178, -3), (418, 150, 1), (522, 182, 5), (622, 262, 10)]


def background(c1, c2, extra=""):
    return f"""
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/>
    </linearGradient>
    <radialGradient id="glow" cx=".5" cy=".35" r=".6">
      <stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#5e4424" flood-opacity=".22"/>
    </filter>
    {SKIN}
    {extra}
  </defs>
  <rect width="{W}" height="{H}" fill="url(#bg)"/>
  <rect width="{W}" height="{H}" fill="url(#glow)"/>
  <g fill="#fff" opacity=".7">
    <path d="M90 90 l6 16 l16 6 l-16 6 l-6 16 l-6 -16 l-16 -6 l16 -6z"/>
    <path d="M700 130 l4 11 l11 4 l-11 4 l-4 11 l-4 -11 l-11 -4 l11 -4z"/>
    <path d="M110 420 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3z"/>
    <circle cx="690" cy="420" r="5"/><circle cx="150" cy="200" r="3"/><circle cx="660" cy="250" r="3"/>
  </g>"""


def gloss():
    return '<path d="M -16,4 C -22,36 -22,72 -18,108" stroke="#fff" stroke-opacity=".7" stroke-width="7" stroke-linecap="round" fill="none"/>'


def hand(nail_inner):
    parts = []
    for i, (x, y, r) in enumerate(FINGERS):
        parts.append(f"""
    <g transform="translate({x},{y}) rotate({r})">
      <path d="{FINGER}" fill="url(#skin)"/>
      <path d="M -26,250 Q 0,262 26,250" stroke="#c99878" stroke-opacity=".5" stroke-width="3" fill="none"/>
      <clipPath id="n{i}"><path d="{NAIL}"/></clipPath>
      <g clip-path="url(#n{i})">{nail_inner}</g>
      <path d="{NAIL}" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="2"/>
      {gloss()}
    </g>""")
    return f'<g filter="url(#shadow)">{"".join(parts)}</g>'


def svg(body, title):
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="{title}">
  <title>{title}</title>{body}
</svg>
"""


def francesa():
    inner = """
      <rect x="-60" y="-60" width="120" height="220" fill="#f6d3cd"/>
      <path d="M -60,-60 L 60,-60 L 60,30 Q 0,2 -60,30 Z" fill="#fffdfa"/>
      <path d="M -60,30 Q 0,2 60,30" stroke="#e9c9c2" stroke-width="2" fill="none"/>"""
    return svg(background("#f8e6e2", "#ecc0bf") + hand(inner), "Ilustración: uñas francesa clásica")


def baby_boomer():
    extra = """<linearGradient id="bb" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#f2b9bf"/><stop offset=".45" stop-color="#f8d7d8"/>
      <stop offset=".8" stop-color="#fff9f6"/><stop offset="1" stop-color="#ffffff"/>
    </linearGradient>"""
    inner = '<rect x="-60" y="-60" width="120" height="220" fill="url(#bb)"/>'
    return svg(background("#fdeef0", "#f2b8c6", extra) + hand(inner), "Ilustración: uñas baby boomer")


def cromado():
    extra = """<linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fbe9dc"/><stop offset=".22" stop-color="#c9967a"/>
      <stop offset=".42" stop-color="#fff4ec"/><stop offset=".6" stop-color="#a3735b"/>
      <stop offset=".8" stop-color="#f3d2bf"/><stop offset="1" stop-color="#8f6249"/>
    </linearGradient>"""
    inner = """
      <rect x="-60" y="-60" width="120" height="220" fill="url(#chrome)"/>
      <path d="M -60,90 Q 0,40 60,70 L 60,160 L -60,160 Z" fill="#7a5040" opacity=".18"/>"""
    return svg(background("#f1e8e2", "#b9a79a", extra) + hand(inner), "Ilustración: uñas cromadas")


def pedicure():
    extra = """<linearGradient id="polish" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#d4505e"/><stop offset="1" stop-color="#8e2335"/>
    </linearGradient>"""
    # Dedos del pie vistos desde arriba: (x, y de la punta, ancho, alto)
    toes = [(250, 150, 132, 250), (372, 182, 86, 200), (458, 208, 78, 180), (536, 240, 72, 160), (606, 282, 64, 140)]
    parts = ['<path d="M 184,330 C 184,300 230,290 300,300 C 420,310 600,330 650,380 C 672,402 676,430 676,470 L 690,640 L 172,640 Z" fill="url(#skin)"/>']
    for x, y, w, h in toes:
        r = w / 2
        nw, nh = w * 0.62, h * 0.36
        parts.append(f"""
    <g transform="translate({x},{y})">
      <rect x="{-r}" y="0" width="{w}" height="{h + 420}" rx="{r}" fill="url(#skin)"/>
      <path d="M {-r * .55},{h * .62} Q 0,{h * .7} {r * .55},{h * .62}" stroke="#c99878" stroke-opacity=".45" stroke-width="3" fill="none"/>
      <rect x="{-nw / 2}" y="{w * .16}" width="{nw}" height="{nh}" rx="{nw * .42}" fill="url(#polish)"/>
      <rect x="{-nw / 2 + nw * .18}" y="{w * .16 + nh * .14}" width="{nw * .14}" height="{nh * .6}" rx="{nw * .07}" fill="#fff" opacity=".55"/>
    </g>""")
    body = background("#fdeee4", "#eab08f", extra) + f'<g filter="url(#shadow)">{"".join(parts)}</g>'
    return svg(body, "Ilustración: pedicure")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in [("francesa", francesa), ("baby-boomer", baby_boomer), ("cromado", cromado), ("pedicure", pedicure)]:
        (OUT / f"{name}.svg").write_text(fn(), encoding="utf-8")
        print("✓", OUT / f"{name}.svg")
