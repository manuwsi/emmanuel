"""Foil v3 — les quatre écrans clés (Accueil, Opportunité, Fiche, Revente).

HTML rendu en PNG à 3x (1170 × 2532). Chiffres : démonstration calée sur des prix publics de 2026
(Card Rush 57 800 ¥ pour Reshiram ex BWR état A−, Cardmarket pour Zekrom ex 172/086, 1 € = 185 ¥),
et règles fiscales vérifiées (franchise 430 €, détaxe japonaise 10 %, forfait 2,5 % jusqu'à 700 €).
Usage : python3 screens3.py  (Playwright + @fontsource/geist-sans dans /home/claude/foilcard)
"""
import asyncio, math, random
from playwright.async_api import async_playwright

FD = '/home/claude/foilcard/node_modules/@fontsource/geist-sans/files'
CARDS = 'file:///home/claude/emmanuel/public/foil/cards/'
OUT = '/home/claude/foilcard/v3/'
RES, ZEK, ROG, STA, MEW = (CARDS + n + '.webp' for n in ('reshiram', 'zekrom', 'roger', 'stardust', 'mewtwo'))

FF = ''.join(f"@font-face{{font-family:Geist;font-weight:{w};src:url('file://{FD}/geist-sans-latin-{w}-normal.woff2') format('woff2')}}" for w in (200, 300, 400, 500))
CSS = FF + """
*{box-sizing:border-box;margin:0;padding:0}
body{width:390px;height:844px;background:#050608;color:#f2f2f4;font-family:Geist;font-feature-settings:'tnum' 1;overflow:hidden;position:relative;-webkit-font-smoothing:antialiased}
.bg{position:absolute;inset:0;background:radial-gradient(130% 55% at 50% 0%,#14161b 0%,#050608 72%)}
.sb{position:relative;display:flex;justify-content:space-between;align-items:center;padding:15px 30px 0;font-size:15px;font-weight:500;height:44px}
.sb i{display:inline-block;width:24px;height:11px;border:1.4px solid #f2f2f4;border-radius:3px;position:relative;opacity:.9}
.sb i:after{content:'';position:absolute;inset:1.5px;right:5px;background:#f2f2f4;border-radius:1px}
.lab{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#8d909a}
.mut{color:#8d909a}
.num{font-weight:200;letter-spacing:-.045em;line-height:1}
.ttl{font-size:27px;font-weight:300;letter-spacing:-.035em;line-height:1.08}
.top{position:relative;display:flex;justify-content:space-between;align-items:center;padding:6px 22px 0;font-size:14px;color:#8d909a;height:30px}
.hr{height:1px;background:rgba(255,255,255,.09)}
.row{display:flex;justify-content:space-between;align-items:baseline;padding:12px 0;border-top:1px solid rgba(255,255,255,.09);font-size:15px}
.row:first-child{border-top:0}
.chip{display:inline-block;border:1px solid rgba(255,255,255,.22);border-radius:30px;padding:5px 11px;font-size:12px;color:#d7d8dd;white-space:nowrap}
.btn{border-radius:30px;padding:15px 0;text-align:center;font-weight:500;font-size:15px}
.btn.w{background:#f2f2f4;color:#050608}.btn.o{border:1px solid rgba(255,255,255,.28);color:#f2f2f4}
.tab{position:absolute;left:0;right:0;bottom:0;height:82px;display:flex;justify-content:space-around;padding-top:12px;font-size:11px;color:#6f727c;background:linear-gradient(transparent,#050608 30%)}
.tab span{display:flex;flex-direction:column;align-items:center;gap:6px}.tab b{color:#f2f2f4;font-weight:500}
.tab span:before{content:'';width:5px;height:5px;border-radius:50%;background:currentColor;opacity:.9}
.card{display:block;border-radius:4.2%/3%;box-shadow:0 26px 50px -18px #000,0 0 0 .5px rgba(255,255,255,.12)}
"""


def sb():
    return '<div class="sb"><span>9:41</span><i></i></div>'


def tab(active):
    items = ['Collection', 'Scanner', 'Voyage', 'Ventes']
    return '<div class="tab">' + ''.join(f'<span>{("<b>" + n + "</b>") if n == active else n}</span>' for n in items) + '</div>'


def page(body):
    return f"<html><head><meta charset='utf-8'><style>{CSS}</style></head><body><div class='bg'></div>{body}</body></html>"


# ------------------------------------------------------------------ the value band (shared with the case)
SALES = [281, 289, 296, 304, 316, 322, 338, 347, 374, 386, 395, 409]   # 12 ventes sur 30 j, démo. Quartiles : Q1 = 300, Q3 = 380 (la moitié centrale), médiane 330
LO, HI, THR = 300, 380, 314


def band(w=346, h=112, lo_axis=265, hi_axis=425):
    """Un point = une vente. Rien d'autre n'est encodé : la taille est constante, seul le ton distingue l'intérieur de la fourchette."""
    x = lambda v: 8 + (v - lo_axis) / (hi_axis - lo_axis) * (w - 16)
    base = h - 30
    o = ''
    # the axis as a dotted line
    for i in range(0, int(w - 16) // 6 + 1):
        o += f'<circle cx="{8 + i * 6}" cy="{base}" r=".9" fill="#fff" fill-opacity=".28"/>'
    # the likely range (the middle half of sales): a band of light
    o += f'<rect x="{x(LO):.1f}" y="22" width="{x(HI) - x(LO):.1f}" height="{base - 22}" rx="2" fill="#fff" fill-opacity=".055"/>'
    o += f'<line x1="{x(LO):.1f}" y1="{h - 20}" x2="{x(HI):.1f}" y2="{h - 20}" stroke="#fff" stroke-width="1.2"/>'
    o += ''.join(f'<line x1="{x(v):.1f}" y1="{h - 24}" x2="{x(v):.1f}" y2="{h - 16}" stroke="#fff" stroke-width="1.2"/>' for v in (LO, HI))
    # each sale: one dot
    for v in SALES:
        inside = LO <= v <= HI
        o += f'<circle cx="{x(v):.1f}" cy="{base - 13}" r="3.7" fill="#fff" fill-opacity="{.96 if inside else .34}"/>'
    # break-even threshold
    o += f'<line x1="{x(THR):.1f}" y1="16" x2="{x(THR):.1f}" y2="{base - 2}" stroke="#fff" stroke-width="1" stroke-dasharray="2 3"/>'
    lab = lambda v, t, a='middle', c='#f2f2f4': f'<text x="{x(v):.1f}" y="{h - 2}" fill="{c}" font-size="11" text-anchor="{a}" font-family="Geist">{t}</text>'
    o += lab(LO, '300 €', 'end') + lab(HI, '380 €', 'start')
    o += f'<text x="{x(THR) - 5:.1f}" y="12" fill="#8d909a" font-size="10.5" text-anchor="end" font-family="Geist">rentable au-delà de</text><text x="{x(THR) + 5:.1f}" y="12" fill="#f2f2f4" font-size="10.5" font-family="Geist">314 €</text>'
    return f'<svg width="{w}" height="{h}" style="display:block">{o}</svg>'


def opportunite():
    R = lambda a, b, s='', sub='': f'<div class="row" style="padding:15px 0"><span class="mut">{a}</span><span style="text-align:right;{s}">{b}{("<div class=mut style=font-size:11.5px;margin-top:3px>" + sub + "</div>") if sub else ""}</span></div>'
    return page(f"""{sb()}<div class="top"><span>‹ Scanner</span><span><span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:#f2f2f4;margin-right:7px;vertical-align:1px"></span>Akihabara</span></div>
<div style="position:relative;display:flex;gap:14px;align-items:center;padding:14px 22px 0"><img class="card" src="{RES}" style="width:58px;border-radius:3px"><div style="flex:1"><div style="font-size:17px;font-weight:500;letter-spacing:-.01em">Reshiram ex</div><div class="mut" style="font-size:12.5px;margin-top:2px">174/086 · Black White Rare · JP</div><div style="margin-top:7px"><span class="chip">État A− · déclaré</span></div></div></div>
<div style="position:relative;padding:26px 22px 0"><div class="lab">Prix demandé</div><div class="num" style="font-size:54px;margin-top:8px">57 800<span style="font-size:24px;letter-spacing:-.02em"> ¥</span></div><div class="mut" style="font-size:13.5px;margin-top:7px">≈ 312 € · 1 € = 185 ¥</div></div>
<div style="position:relative;margin:26px 22px 0"><div style="display:flex;justify-content:space-between"><span class="lab">Valeur en Europe</span><span class="mut" style="font-size:11px">12 ventes · 30 j</span></div><div style="margin:12px -4px 0">{band()}</div></div>
<div style="position:relative;margin:10px 22px 0">{R('Marge nette', '−13 à +63 €', 'font-size:17px;font-weight:500', 'détaxe comprise, après frais et envoi')}{R('Incertitude', 'Moyenne', '', 'peu de ventes · état non vérifié')}{R('Franchise du voyage', '312 / 430 €')}</div>
<div class="mut" style="position:absolute;left:22px;right:22px;bottom:96px;font-size:10.5px">Ventes en Europe, version japonaise · relevé le 14 nov.</div>
<div style="position:absolute;left:22px;right:22px;bottom:34px;display:flex;gap:10px"><div class="btn o" style="flex:1">Garder en vue</div><div class="btn w" style="flex:1">Noter l’achat</div></div>""")


def accueil():
    small = lambda src, n: f'<div style="width:86px"><img class="card" src="{src}" style="width:86px;height:120px;object-fit:cover;border-radius:4px"><div style="font-size:11.5px;margin-top:8px;white-space:nowrap">{n}</div></div>'
    return page(f"""{sb()}<div style="position:relative;padding:14px 22px 0;display:flex;justify-content:space-between;align-items:flex-end"><div><div class="lab">Collection</div><div class="num" style="font-size:44px;margin-top:8px">148 <span style="font-size:20px;letter-spacing:-.02em" class="mut">cartes</span></div></div><div class="mut" style="font-size:12.5px;text-align:right;padding-bottom:4px">3 jeux<br>4 langues</div></div>
<div style="position:relative;margin-top:26px;text-align:center"><div class="lab" style="margin-bottom:14px">Dernière arrivée</div><img class="card" src="{RES}" style="width:196px;margin:0 auto"><div style="font-size:17px;font-weight:500;margin-top:16px;letter-spacing:-.01em">Reshiram ex</div><div class="mut" style="font-size:12.5px;margin-top:3px">Akihabara · 14 nov. · 57 800 ¥</div></div>
<div style="position:relative;margin:24px 22px 0"><div style="display:flex;justify-content:space-between"><span class="lab">Vitrine</span><span class="mut" style="font-size:12px">Tout voir</span></div><div style="display:flex;justify-content:space-between;margin-top:12px">{small(ZEK, 'Zekrom ex')}{small(ROG, 'Gol D. Roger')}{small(STA, 'Stardust Dragon')}</div></div>
<div style="position:absolute;left:22px;right:22px;bottom:92px;display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid rgba(255,255,255,.09);padding-top:12px;font-size:13px"><span class="mut">Valeur estimée</span><span>3 900 – 4 600 €</span></div>{tab('Collection')}""")


def fiche():
    # Zekrom ex EN, Cardmarket au 11 oct. 2026 : plus bas 230, moy. 30 j 497, tendance 642, moy. 7 j 841, moy. 1 j 1 504
    pts = [(230, 'plus bas'), (497, '30 j'), (642, 'tendance'), (841, '7 j'), (1504, '1 j')]
    w, a0, a1 = 346, 150, 1600
    x = lambda v: 6 + (v - a0) / (a1 - a0) * (w - 12)
    s = ''.join(f'<circle cx="{6 + i * 7}" cy="22" r=".9" fill="#fff" fill-opacity=".28"/>' for i in range(int((w - 12) / 7) + 1))
    s += f'<rect x="{x(497):.1f}" y="13" width="{x(642) - x(497):.1f}" height="18" rx="3" fill="#fff" fill-opacity=".1"/>'
    for v, n in pts:
        big = v in (497, 642)
        s += f'<circle cx="{x(v):.1f}" cy="22" r="{3.2 if big else 2.2}" fill="#fff" fill-opacity="{1 if big else .55}"/>'
    lbl = [(230, 'plus bas 230 €', 'start', 46), (841, 'moy. 7 j 841 €', 'middle', 8), (1504, 'moy. 1 j 1 504 €', 'end', 46)]
    s += ''.join(f'<text x="{x(v):.1f}" y="{y}" fill="#8d909a" font-size="10" text-anchor="{a_}" font-family="Geist">{t_}</text>' for v, t_, a_, y in lbl)
    R = lambda a, b: f'<div class="row" style="padding:10px 0;font-size:14px"><span class="mut">{a}</span><span>{b}</span></div>'
    return page(f"""{sb()}<div class="top"><span>‹ Collection</span><span>Pokémon · EN</span></div>
<div style="position:relative;margin:14px auto 0;width:216px;padding:9px;border-radius:12px;background:linear-gradient(140deg,rgba(255,255,255,.16),rgba(255,255,255,.03) 40%,rgba(255,255,255,.08));box-shadow:inset 0 0 0 1px rgba(255,255,255,.22),0 30px 60px -24px #000"><img class="card" src="{ZEK}" style="width:198px"></div>
<div style="position:relative;padding:18px 22px 0;display:flex;justify-content:space-between;align-items:flex-end"><div><div style="font-size:24px;font-weight:300;letter-spacing:-.035em">Zekrom ex</div><div class="mut" style="font-size:12.5px;margin-top:3px">172/086 · Black White Rare · Black Bolt</div></div></div>
<div style="position:relative;margin:12px 22px 0"><div class="lab" style="margin-bottom:2px">Provenance</div>{R('Origine', 'Booster, le jour de sa sortie')}{R('Rareté', '≈ 1 booster sur 992')}{R('Protection', 'Toploader')}</div>
<div style="position:relative;margin:12px 22px 0"><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="lab">Valeur estimée</span><span class="chip" style="padding:3px 9px;font-size:11px">Incertitude élevée</span></div><div class="num" style="font-size:34px;margin-top:8px">497 – 642 €</div><svg width="{w}" height="52" style="display:block;margin-top:4px">{s}</svg><div class="mut" style="font-size:10.5px;margin-top:4px">Moyennes et tendance Cardmarket · 11 oct. 2026</div></div>{tab('Collection')}""")


def revente():
    R = lambda a, b, s='': f'<div class="row" style="padding:11px 0"><span class="mut">{a}</span><span style="{s}">{b}</span></div>'
    knob = ''.join(f'<circle cx="{5 + i * 8.4:.1f}" cy="10" r="{4.6 if i == 30 else 1.7}" fill="#fff" fill-opacity="{1 if i <= 30 else .3}"/>' for i in range(41))   # 300 → 380 € ; le curseur à 360 € (30/40)
    return page(f"""{sb()}<div class="top"><span>‹ Reshiram ex</span><span>Cardmarket</span></div>
<div style="position:relative;padding:16px 22px 0"><div class="lab">Ce qu’il te reste</div><div class="num" style="font-size:72px;margin-top:10px">+ 44 €</div><div class="mut" style="font-size:13.5px;margin-top:8px">pour une vente à 360 €, dans la franchise du voyage</div></div>
<div style="position:relative;margin:20px 22px 0"><div style="position:relative;height:16px;font-size:12px" class="mut"><span style="position:absolute;left:0">300 €</span><span style="position:absolute;left:257px;transform:translateX(-50%);color:#f2f2f4">360 €</span><span style="position:absolute;right:0">380 €</span></div><svg width="346" height="20" style="display:block;margin-top:6px">{knob}</svg></div>
<div style="position:relative;margin:16px 22px 0">{R('Prix de vente', '360 €')}{R('Commission Cardmarket · 5 %', '− 18 €')}{R('Envoi assuré', '− 14 €')}{R('Payé · 57 800 ¥ au taux d’achat', '− 312 €')}{R('Détaxe japonaise obtenue', '+ 28 €')}{R('TVA d’import · franchise 430 €', '0 €')}</div>
<div style="position:relative;margin:12px 22px 0;padding:12px 14px;border:1px solid rgba(255,255,255,.14);border-radius:14px;font-size:12.5px;line-height:1.45"><span class="mut">Hors franchise, avec le forfait de 2,5 % et la TVA de 20 %, il resterait </span>− 28 €<span class="mut">.</span></div>
<div style="position:absolute;left:22px;right:22px;bottom:34px" class="btn w">Mettre en vente</div>""")


S = {'accueil': accueil, 'opportunite': opportunite, 'fiche': fiche, 'revente': revente}

# ------------------------------------------------------------------ English variants (phrases first, then figures)
EN = [
    ('57 800<span style="font-size:24px;letter-spacing:-.02em"> ¥</span>', '<span style="font-size:24px;letter-spacing:-.02em">¥</span>57,800'),
    ('Hors franchise, avec le forfait de 2,5 % et la TVA de 20 %, il resterait ', 'Beyond the allowance, with the 2.5% flat duty and 20% VAT, you would keep '),
    ('Ventes en Europe, version japonaise · relevé le 14 nov.', 'Sales in Europe, Japanese print · read on 14 Nov'),
    ('Moyennes et tendance Cardmarket · 11 oct. 2026', 'Cardmarket averages and trend · 11 Oct 2026'),
    ('pour une vente à 360 €, dans la franchise du voyage', 'for a sale at €360, within the trip allowance'),
    ('détaxe comprise, après frais et envoi', 'tax refund included, after fees and shipping'),
    ('Payé · 57 800 ¥ au taux d’achat', 'Paid · ¥57,800 at the purchase rate'),
    ('peu de ventes · état non vérifié', 'few sales · condition unchecked'),
    ('Akihabara · 14 nov. · 57 800 ¥', 'Akihabara · 14 Nov · ¥57,800'),
    ('TVA d’import · franchise 430 €', 'Import VAT · €430 allowance'),
    ('Booster, le jour de sa sortie', 'Booster, on release day'),
    ('Commission Cardmarket · 5 %', 'Cardmarket commission · 5%'),
    ('Détaxe japonaise obtenue', 'Japanese tax refund received'),
    ('≈ 312 € · 1 € = 185 ¥', '≈ €312 · €1 = ¥185'),
    ('≈ 1 booster sur 992', '≈ 1 booster in 992'),
    ('rentable au-delà de', 'pays off above'),
    ('moy. 1 j 1 504 €', '1-day avg €1,504'),
    ('3 900 – 4 600 €', '€3,900 – 4,600'),
    ('Incertitude élevée', 'High uncertainty'),
    ('État A− · déclaré', 'Grade A− · declared'),
    ('Franchise du voyage', 'Trip allowance'),
    ('Ce qu’il te reste', 'What you keep'),
    ('12 ventes · 30 j', '12 sales · 30 d'),
    ('moy. 7 j 841 €', '7-day avg €841'),
    ('plus bas 230 €', 'lowest €230'),
    ('Dernière arrivée', 'Latest arrival'),
    ('Valeur en Europe', 'Value in Europe'),
    ('Valeur estimée', 'Estimated value'),
    ('Mettre en vente', 'List for sale'),
    ('−13 à +63 €', '−€13 to +€63'),
    ('312 / 430 €', '€312 / 430'),
    ('497 – 642 €', '€497 – 642'),
    ('Noter l’achat', 'Log the purchase'),
    ('Garder en vue', 'Keep in view'),
    ('Prix de vente', 'Sale price'),
    ('Envoi assuré', 'Insured shipping'),
    ('Prix demandé', 'Asking price'),
    ('3 jeux<br>4 langues', '3 games<br>4 languages'),
    ('Marge nette', 'Net margin'),
    ('Incertitude', 'Uncertainty'),
    ('‹ Scanner', '‹ Scan'),
    ('>Scanner<', '>Scan<'),
    ('Tout voir', 'See all'),
    ('>Moyenne<', '>Medium<'),
    ('>Voyage<', '>Trip<'),
    ('>Ventes<', '>Sales<'),
    ('>Vitrine<', '>Showcase<'),
    ('>Origine<', '>Origin<'),
    ('>Rareté<', '>Rarity<'),
    ('>cartes<', '>cards<'),
]


def nbsp(html):
    import re
    head, body = html.split('</head>', 1)
    body = re.sub(r'(\d) (\d{3})(?!\d)', r'\1&nbsp;\2', body)
    body = re.sub(r'(\d) ([€%¥])', r'\1&nbsp;\2', body)
    body = re.sub(r'([−+]) (\d)', r'\1&nbsp;\2', body)
    return head + '</head>' + body


def to_en(html):
    import re
    head, body = html.split('</head>', 1)
    for fr, en in EN:
        body = body.replace(fr, en)
    body = re.sub(r'(\d{1,3}(?: \d{3})*) €', lambda m: '€' + m.group(1).replace(' ', ','), body)
    return head + '</head>' + body


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=3)
        for k, f in S.items():
            for lang in ('', '-en'):
                html = nbsp(f() if not lang else to_en(f()))
                open(OUT + '_s.html', 'w').write(html)
                await pg.goto('file://' + OUT + '_s.html')
                await pg.evaluate('document.fonts.ready')
                await pg.wait_for_timeout(400)
                await pg.screenshot(path=f'{OUT}{k}{lang}.png')
        await b.close()

asyncio.run(main())
