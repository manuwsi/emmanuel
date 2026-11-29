# faces.py : the three watch screens that carry a state, redrawn from the product's own screens at 2048 px,
# to serve as light-emitting textures in close 3D shots (the originals are 440 px). Same words, same figures, same layout.
import asyncio, math, base64, pathlib
from playwright.async_api import async_playwright
F = pathlib.Path('/home/claude/emmanuel/public/proxy/prototype/fonts')
b64 = lambda n: base64.b64encode((F / n).read_bytes()).decode()
FACES = {
    'effort': dict(c0='#34353a', c1='#6e7075', c2='#9a9b9f', word='Effort · 4/8', fig='320', unit='M', sub='4:02 /km', prog=0.2, speed=0.72),
    'vite':   dict(c0='#532a30', c1='#8f555c', c2='#b98d92', word='Trop vite', fig='3:48', unit='/KM', sub='ralentis · cible 4:00', prog=0.32, speed=1.0),
    'recup':  dict(c0='#3a4662', c1='#77829b', c2='#a3abbe', word='Récup · 4/8', fig='0:42', unit='', sub='puis 400 m', prog=0.3, speed=0.3),
}
S = 2048; R = S / 2
def svg(f):
    dots = []
    n = 132                                               # the ring of dots: the repetition advancing, clockwise from the top
    for i in range(n):
        a = -math.pi / 2 + 2 * math.pi * i / n; on = (i / n) < f['prog']
        x = R + math.cos(a) * R * 0.925; y = R + math.sin(a) * R * 0.925
        dots.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{R * (0.0105 if on else 0.0072):.1f}" fill="#fff" fill-opacity="{0.95 if on else 0.3}"/>')
    g = R * 0.047                                          # the field of dots at the bottom: the faster, the larger
    for j in range(0, 22):
        for i in range(-22, 23):
            x = R + i * g + (g / 2 if j % 2 else 0); y = R * 1.26 + j * g * 0.86
            d = math.hypot(x - R, y - R) / R
            if d > 0.86 or y < R * 1.26: continue
            depth = (y - R * 1.26) / (R * 0.62)
            wave = 0.5 + 0.5 * math.sin(i * 0.55 + j * 0.3)
            r = R * (0.0045 + 0.0125 * depth * (0.45 + 0.55 * wave) * (0.35 + 0.65 * f['speed']))
            dots.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="#fff" fill-opacity="{min(0.9, 0.18 + 0.75 * depth):.2f}"/>')
    unit = f'<tspan dx="{R * 0.03:.0f}" font-size="{R * 0.105:.0f}" font-weight="400" letter-spacing="0">{f["unit"]}</tspan>' if f['unit'] else ''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 {S} {S}">
<defs><radialGradient id="g" cx="50%" cy="46%" r="56%"><stop offset="0" stop-color="{f['c0']}"/><stop offset="0.62" stop-color="{f['c1']}"/><stop offset="1" stop-color="{f['c2']}"/></radialGradient></defs>
<rect width="{S}" height="{S}" fill="{f['c2']}"/><circle cx="{R}" cy="{R}" r="{R}" fill="url(#g)"/>{''.join(dots)}
<g font-family="GS" fill="#fff" text-anchor="middle">
<text x="{R}" y="{R * 0.63:.0f}" font-size="{R * 0.105:.0f}" font-weight="400" letter-spacing="1">{f['word']}</text>
<text x="{R}" y="{R * 1.2:.0f}" font-size="{R * 0.62:.0f}" font-weight="300" letter-spacing="-{R * 0.012:.0f}">{f['fig']}{unit}</text>
<text x="{R}" y="{R * 1.45:.0f}" font-size="{R * 0.105:.0f}" font-weight="400" letter-spacing="1">{f['sub']}</text></g></svg>'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': S, 'height': S})
        for k, f in FACES.items():
            html = f"<style>@font-face{{font-family:GS;font-weight:300;src:url(data:font/otf;base64,{b64('GeneralSans-Light.otf')})}}@font-face{{font-family:GS;font-weight:400;src:url(data:font/otf;base64,{b64('GeneralSans-Regular.otf')})}}html,body{{margin:0}}svg{{display:block}}</style>{svg(f)}"
            await pg.set_content(html); await pg.wait_for_timeout(500); await pg.screenshot(path=f'face-{k}.png'); print('face', k)
        await b.close()
asyncio.run(main())
