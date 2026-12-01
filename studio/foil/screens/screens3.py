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


# ------------------------------------------------------------------ en boutique : scanner, vérifier l'état, le panier ; puis la liste de chasse
def corner(x, y, dx, dy):
    return f'<path d="M{x + dx * 26} {y} H{x} V{y + dy * 26}" fill="none" stroke="#f2f2f4" stroke-width="1.6" stroke-linecap="round"/>'


def scan():
    # le moment du doute : deux versions de la même carte se ressemblent ; l'app montre où regarder, et ce que ça change
    cw, ch, cx, cy = 176, 246, 34, 112
    zx, zy, zs = 236, 150, 120   # la loupe : le coin bas gauche de la carte, agrandi
    def ver(n, sub, val, on):
        dot = '<span style="width:16px;height:16px;border-radius:50%;background:#f2f2f4;display:inline-block"></span>' if on else '<span style="width:16px;height:16px;border-radius:50%;border:1.4px solid rgba(255,255,255,.5);display:inline-block"></span>'
        return f'<div style="display:flex;gap:14px;align-items:center;padding:15px 0;border-top:1px solid rgba(255,255,255,.09)">{dot}<div style="flex:1"><div style="font-size:15.5px;font-weight:500;letter-spacing:-.01em">{n}</div><div class="mut" style="font-size:12px;margin-top:2px">{sub}</div></div><div style="text-align:right;font-size:15px" class="{"" if on else "mut"}">{val}</div></div>'
    return page(f"""<div style="position:absolute;inset:0;background:radial-gradient(90% 46% at 40% 30%,#2a2c31 0%,#0b0c0f 62%,#050608 100%)"></div>
{sb()}<div class="top"><span>Fermer</span><span><span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:#f2f2f4;margin-right:7px;vertical-align:1px"></span>Akihabara</span></div>
<img class="card" src="{RES}" style="position:absolute;left:{cx}px;top:{cy}px;width:{cw}px;transform:rotate(-1.6deg);box-shadow:0 40px 60px -20px #000">
<div style="position:absolute;left:{cx + 2}px;top:{cy + ch - 30}px;width:46px;height:22px;border:1.4px solid #f2f2f4;border-radius:4px"></div>
<svg width="390" height="500" style="position:absolute;left:0;top:0"><line x1="{cx + 48}" y1="{cy + ch - 19}" x2="{zx}" y2="{zy + zs / 2}" stroke="#f2f2f4" stroke-width="1" stroke-dasharray="2 4"/></svg>
<div style="position:absolute;left:{zx}px;top:{zy}px;width:{zs}px;height:{zs}px;border-radius:50%;overflow:hidden;box-shadow:0 0 0 1.4px #f2f2f4,0 20px 40px -10px #000;background:#ddd url('{RES}') no-repeat;background-size:{zs * 5.6:.0f}px auto;background-position:-58px {-(zs * 5.6 * 900 / 645) + zs + 4:.0f}px"></div>
<div style="position:absolute;left:{zx}px;top:{zy + zs + 12}px;width:{zs}px;text-align:center;font-size:12px" class="mut">Le numéro, en bas à gauche</div>
<div style="position:absolute;left:0;right:0;bottom:0;background:#0d0e12;border-radius:26px 26px 0 0;box-shadow:0 0 0 1px rgba(255,255,255,.08);padding:22px 22px 30px">
<div class="lab">Reshiram ex · deux versions se ressemblent</div>
<div class="ttl" style="font-size:23px;margin-top:10px">C’est le numéro qui tranche.</div>
<div style="margin-top:16px">{ver('174/086', 'Black White Rare · tout en relief', '300 – 380 €', True)}{ver('Un autre numéro', 'même illustration, autre rareté', 'à vérifier', False)}<div style="border-top:1px solid rgba(255,255,255,.09)"></div></div>
<div class="mut" style="font-size:12px;margin-top:14px">Reconnue hors connexion. Les fourchettes se mettent à jour au prochain réseau.</div>
<div class="btn w" style="margin-top:18px">C’est la 174/086</div></div>""")


def etat():
    # quatre points à regarder, dans l'ordre où on incline la carte ; le résultat déplace la fourchette
    def chk(n, t_, r_, ok=True, sub=''):
        mark = '<span style="width:18px;height:18px;border-radius:50%;background:#f2f2f4;display:inline-block"></span>' if ok else '<span style="width:18px;height:18px;border-radius:50%;border:1.4px solid #f2f2f4;display:inline-block"></span>'
        return f'<div class="row" style="padding:17px 0;align-items:center"><span style="display:flex;gap:12px;align-items:center">{mark}<span><span class="mut" style="font-size:11px;margin-right:8px">{n}</span>{t_}{("<div class=mut style=font-size:11.5px;margin-top:2px;margin-left:0>" + sub + "</div>") if sub else ""}</span></span><span style="font-size:13.5px" class="{"" if not ok else "mut"}">{r_}</span></div>'
    w, a0, a1 = 346, 230, 425
    x = lambda v: 8 + (v - a0) / (a1 - a0) * (w - 16)
    s = ''.join(f'<circle cx="{8 + i * 6}" cy="34" r=".9" fill="#fff" fill-opacity=".28"/>' for i in range(int((w - 16) // 6) + 1))
    # la fourchette de l'état déclaré, en retrait ; celle de l'état constaté, pleine
    s += f'<line x1="{x(300):.1f}" y1="34" x2="{x(380):.1f}" y2="34" stroke="#fff" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="2 3"/>'
    s += f'<rect x="{x(262):.1f}" y="20" width="{x(331) - x(262):.1f}" height="28" rx="2" fill="#fff" fill-opacity=".07"/><line x1="{x(262):.1f}" y1="34" x2="{x(331):.1f}" y2="34" stroke="#fff" stroke-width="1.6"/>'
    s += ''.join(f'<line x1="{x(v):.1f}" y1="29" x2="{x(v):.1f}" y2="39" stroke="#fff" stroke-width="1.6"/>' for v in (262, 331))
    s += f'<line x1="{x(314):.1f}" y1="12" x2="{x(314):.1f}" y2="52" stroke="#fff" stroke-width="1" stroke-dasharray="2 3"/>'
    tx = lambda v, t_, a_, y, c='#f2f2f4': f'<text x="{x(v):.1f}" y="{y}" fill="{c}" font-size="11" text-anchor="{a_}" font-family="Geist">{t_}</text>'
    s += tx(262, '262 €', 'end', 66) + tx(331, '331 €', 'start', 66) + tx(380, 'déclaré 380 €', 'start', 14, '#8d909a') + tx(314, '314 €', 'middle', 8)
    return page(f"""{sb()}<div class="top"><span>‹ Reshiram ex</span><span>3 sur 4</span></div>
<div style="position:relative;padding:14px 22px 0"><div class="lab">État constaté</div><div style="display:flex;align-items:baseline;gap:12px;margin-top:8px"><div class="num" style="font-size:64px">B+</div><div class="mut" style="font-size:13.5px">déclaré A− par la boutique</div></div></div>
<div style="position:relative;margin:18px 22px 0">{chk('1', 'Coins', 'nets')}{chk('2', 'Bords', 'nets')}{chk('3', 'Surface', 'une rayure fine', False, 'visible en inclinant, sous la lampe')}{chk('4', 'Centrage', 'à regarder', False)}</div>
<div style="position:relative;margin:34px 22px 0"><div style="display:flex;justify-content:space-between"><span class="lab">Valeur en Europe, à cet état</span><span class="mut" style="font-size:11px">9 ventes · 30 j</span></div><svg width="{w}" height="72" style="display:block;margin:10px -4px 0">{s}</svg></div>
<div style="position:relative;margin:8px 22px 0"><div class="row" style="padding:14px 0"><span class="mut">Marge nette</span><span style="font-size:17px;font-weight:500;text-align:right">−49 à +16 €<div class="mut" style="font-size:11.5px;margin-top:3px;font-weight:400">elle était de −13 à +63 €</div></span></div><div class="row" style="padding:14px 0"><span class="mut">Incertitude</span><span style="text-align:right">Moyenne<div class="mut" style="font-size:11.5px;margin-top:3px">peu de ventes · état vérifié</div></span></div></div>
<div style="position:absolute;left:22px;right:22px;bottom:34px;display:flex;gap:10px"><div class="btn o" style="flex:1">Reprendre</div><div class="btn w" style="flex:1">Centrage</div></div>""")


def panier():
    def line(src, n, sub, yen, eur, m):
        return f'<div style="display:flex;gap:14px;align-items:center;padding:14px 0;border-top:1px solid rgba(255,255,255,.09)"><img class="card" src="{src}" style="width:46px;border-radius:3px"><div style="flex:1"><div style="font-size:15.5px;font-weight:500;letter-spacing:-.01em">{n}</div><div class="mut" style="font-size:12px;margin-top:2px">{sub}</div><div class="mut" style="font-size:12px;margin-top:6px">Marge nette <span style="color:#f2f2f4">{m}</span></div></div><div style="text-align:right"><div style="font-size:15.5px">{yen} ¥</div><div class="mut" style="font-size:12px;margin-top:2px">≈ {eur} €</div></div></div>'
    # la jauge de la franchise : 430 € = 43 points, 446 € engagés
    g = ''.join(f'<circle cx="{4 + i * 7.5:.1f}" cy="7" r="{2.1 if i < 43 else 2.6}" fill="#fff" fill-opacity="{.95 if i < 43 else 1}" {"" if i < 43 else "stroke=#fff stroke-width=1.2 fill-opacity=0"}/>' for i in range(46))
    return page(f"""{sb()}<div class="top"><span>‹ Voyage</span><span><span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:#f2f2f4;margin-right:7px;vertical-align:1px"></span>Akihabara</span></div>
<div style="position:relative;padding:14px 22px 0"><div class="lab">Sur le comptoir · 2 cartes</div><div class="num" style="font-size:54px;margin-top:8px">82 600<span style="font-size:24px;letter-spacing:-.02em"> ¥</span></div><div class="mut" style="font-size:13.5px;margin-top:7px">≈ 446 € · 1 € = 185 ¥</div></div>
<div style="position:relative;margin:22px 22px 0">{line(RES, 'Reshiram ex', '174/086 · État A− · déclaré', '57 800', '312', '−13 à +63 €')}{line(ROG, 'Gol D. Roger', 'OP09-118 · État A · déclaré', '24 800', '134', '+22 à +71 €')}<div style="border-top:1px solid rgba(255,255,255,.09)"></div></div>
<div style="position:relative;margin:22px 22px 0"><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="lab">Franchise du voyage</span><span style="font-size:13.5px">446 / 430 €</span></div><svg width="346" height="14" style="display:block;margin-top:12px">{g}</svg>
<div style="margin-top:16px;padding:14px;border:1px solid rgba(255,255,255,.2);border-radius:14px;font-size:13px;line-height:1.45">16 € au-dessus. <span class="mut">La valeur d’une carte ne se partage pas : l’une des deux serait taxée en entier à l’arrivée.</span></div></div>
<div style="position:relative;margin:14px 22px 0">{''.join(f'<div class="row" style="padding:12px 0;font-size:14px"><span class="mut">{a}</span><span>{b_}</span></div>' for a, b_ in (('Garder les deux, déclarer Gol D. Roger', '− 31 €'), ('Laisser Gol D. Roger', '0 €')))}</div>
<div style="position:absolute;left:22px;right:22px;bottom:34px;display:flex;gap:10px"><div class="btn o" style="flex:1">Scanner une autre</div><div class="btn w" style="flex:1">Noter l’achat</div></div>""")


def chasse():
    def row(src, n, sub, cap, seen='', ok=False):
        th = f'<img class="card" src="{src}" style="width:46px;border-radius:3px">' if src else '<div style="width:46px;height:64px;border-radius:3px;border:1px dashed rgba(255,255,255,.28)"></div>'
        st = f'<div style="font-size:12px;margin-top:6px">{("<span style=display:inline-block;width:6px;height:6px;border-radius:50%;background:#f2f2f4;margin-right:7px;vertical-align:1px></span>" if ok else "")}<span class="{"" if ok else "mut"}">{seen}</span></div>' if seen else ''
        return f'<div style="display:flex;gap:14px;align-items:center;padding:19px 0;border-top:1px solid rgba(255,255,255,.09)">{th}<div style="flex:1"><div style="font-size:15.5px;font-weight:500;letter-spacing:-.01em">{n}</div><div class="mut" style="font-size:12px;margin-top:2px">{sub}</div>{st}</div><div style="text-align:right"><div class="mut" style="font-size:11px">jusqu’à</div><div style="font-size:15.5px;margin-top:2px">{cap} ¥</div></div></div>'
    return page(f"""{sb()}<div style="position:relative;padding:14px 22px 0;display:flex;justify-content:space-between;align-items:flex-end"><div><div class="lab">Liste de chasse</div><div class="num" style="font-size:44px;margin-top:8px">4 <span style="font-size:20px;letter-spacing:-.02em" class="mut">cartes</span></div></div><div class="mut" style="font-size:12.5px;text-align:right;padding-bottom:4px">Tokyo<br>12 – 19 nov.</div></div>
<div style="position:relative;margin:20px 22px 0;font-size:13px;line-height:1.45" class="mut">Pour chaque carte, le prix en boutique au-dessous duquel la revente en Europe reste rentable.</div>
<div style="position:relative;margin:14px 22px 0">{row(RES, 'Reshiram ex', '174/086 · Black White Rare · JP', '58 100', 'Vue à 57 800 ¥ · Akihabara', True)}{row(ROG, 'Gol D. Roger', 'OP09-118 · JP', '33 900', 'Vue à 24 800 ¥ · Akihabara', True)}{row('', 'Zekrom ex', 'Black White Rare · JP', '61 400', 'Pas encore vue')}{row('', 'Umbreon ex', '217/187 · Special Art Rare · JP', '96 000', 'Vue à 118 000 ¥ · Nakano')}<div style="border-top:1px solid rgba(255,255,255,.09)"></div></div>
<div style="position:absolute;left:22px;right:22px;bottom:96px;display:flex;justify-content:space-between;align-items:baseline;font-size:13px"><span class="mut">Plafonds recalculés le 14 nov.</span><span>Ajouter une carte</span></div>{tab('Voyage')}""")


S = {'scan': scan, 'etat': etat, 'panier': panier, 'chasse': chasse} if __import__('sys').argv[1:] == ['boutique'] else {'accueil': accueil, 'opportunite': opportunite, 'fiche': fiche, 'revente': revente}

# ------------------------------------------------------------------ English variants (phrases first, then figures)
EN = [
    ('Reconnue hors connexion. Les fourchettes se mettent à jour au prochain réseau.', 'Recognised offline. Ranges update at the next connection.'),
    ('Reshiram ex · deux versions se ressemblent', 'Reshiram ex · two versions look alike'),
    ('même illustration, autre rareté', 'same artwork, another rarity'),
    ('Black White Rare · tout en relief', 'Black White Rare · fully embossed'),
    ('C’est le numéro qui tranche.', 'The number settles it.'),
    ('Le numéro, en bas à gauche', 'The number, bottom left'),
    ('C’est la 174/086', 'It is 174/086'),
    ('Un autre numéro', 'Another number'),
    ('à vérifier', 'to check'),
    ('300 – 380 €', '€300 – 380'),
    ('16 € au-dessus. <span class="mut">La valeur d’une carte ne se partage pas : l’une des deux serait taxée en entier à l’arrivée.</span>', '€16 over. <span class="mut">A card’s value cannot be split: one of the two would be taxed in full on arrival.</span>'),
    ('Pour chaque carte, le prix en boutique au-dessous duquel la revente en Europe reste rentable.', 'For each card, the shop price below which reselling in Europe still pays off.'),
    ('Garder les deux, déclarer Gol D. Roger', 'Keep both, declare Gol D. Roger'),
    ('peu de ventes · état vérifié', 'few sales · condition checked'),
    ('visible en inclinant, sous la lampe', 'visible when tilted, under the lamp'),
    ('Valeur en Europe, à cet état', 'Value in Europe, at this grade'),
    ('déclaré A− par la boutique', 'declared A− by the shop'),
    ('elle était de −13 à +63 €', 'it was −€13 to +€63'),
    ('Reconnue en 0,4 s · hors connexion', 'Recognised in 0.4 s · offline'),
    ('Vue à 118 000 ¥ · Nakano', 'Seen at ¥118,000 · Nakano'),
    ('Vue à 57 800 ¥ · Akihabara', 'Seen at ¥57,800 · Akihabara'),
    ('Vue à 24 800 ¥ · Akihabara', 'Seen at ¥24,800 · Akihabara'),
    ('Plafonds recalculés le 14 nov.', 'Ceilings recomputed on 14 Nov'),
    ('Sur le comptoir · 2 cartes', 'On the counter · 2 cards'),
    ('Laisser Gol D. Roger', 'Leave Gol D. Roger'),
    ('État A · déclaré', 'Grade A · declared'),
    ('Prix sur l’étiquette', 'Price on the label'),
    ('Voir ce qu’elle vaut', 'See what it is worth'),
    ('Scanner une autre', 'Scan another'),
    ('Ajouter une carte', 'Add a card'),
    ('Pas encore vue', 'Not seen yet'),
    ('Liste de chasse', 'Hunt list'),
    ('une rayure fine', 'one fine scratch'),
    ('déclaré 380 €', 'declared €380'),
    ('État constaté', 'Grade observed'),
    ('12 – 19 nov.', '12 – 19 Nov'),
    ('−49 à +16 €', '−€49 to +€16'),
    ('+22 à +71 €', '+€22 to +€71'),
    ('446 / 430 €', '€446 / 430'),
    ('à regarder', 'to check'),
    ('en yens', 'in yen'),
    ('Pas elle ?', 'Not this one?'),
    ('9 ventes · 30 j', '9 sales · 30 d'),
    ('3 sur 4', '3 of 4'),
    ('>Reprendre<', '>Start over<'),
    ('>Centrage<', '>Centring<'),
    ('>Surface<', '>Surface<'),
    ('>Coins<', '>Corners<'),
    ('>Bords<', '>Edges<'),
    ('>nets<', '>clean<'),
    ('>Fermer<', '>Close<'),
    ('>jusqu’à<', '>up to<'),
    ('‹ Voyage', '‹ Trip'),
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
