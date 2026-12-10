"""Crée les affiches à imprimer (logo + « Scannez-moi » + QR code).

    pip install playwright opencv-python-headless && playwright install chromium
    python generer_affiches.py          (après generer_qr.py)

Résultat : qr-codes/affiche-1-menu.png et affiche-2-commande.png (format A6, 300 dpi).
"""
import sys
from pathlib import Path

import cv2
from playwright.sync_api import sync_playwright

RACINE = Path(__file__).parent
ASSETS = RACINE / "site" / "assets"
SORTIE = RACINE / "qr-codes"

AFFICHES = [
    ("affiche-1-menu", "qr-1-menu-photos", "pour voir le menu", "/carte.html"),
    ("affiche-2-commande", "qr-2-site-web", "pour commander", "/"),
]

MODELE = """<!DOCTYPE html><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;700&display=block" rel="stylesheet">
<style>
  * {{ margin: 0; padding: 0; box-sizing: border-box; }}
  body {{ width: 620px; height: 874px; background: #FBF7EC; color: #050505; font-family: Montserrat, sans-serif; text-align: center;
         display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 26px; position: relative; }}
  body::before {{ content: ""; position: absolute; inset: 24px; border: 3px solid #92765A; outline: 1px solid #92765A; outline-offset: -10px; }}
  .coin {{ position: absolute; width: 92px; }}
  .hg {{ left: 15px; top: 15px; }} .hd {{ right: 15px; top: 15px; transform: scaleX(-1); }}
  .bg {{ left: 15px; bottom: 15px; transform: scaleY(-1); }} .bd {{ right: 15px; bottom: 15px; transform: scale(-1); }}
  .logo {{ width: 420px; }}
  h1 {{ font-size: 58px; font-weight: 700; line-height: 1.1; }}
  p {{ font-size: 28px; font-weight: 500; color: #6E5640; margin-top: 4px; }}
  .qr {{ width: 390px; height: 390px; background: #fff; border: 3px solid #050505; border-radius: 20px; padding: 6px; }}
  .qr img {{ display: block; width: 100%; height: 100%; }}
</style>
<img class="coin hg" src="{coin}"><img class="coin hd" src="{coin}">
<img class="coin bg" src="{coin}"><img class="coin bd" src="{coin}">
<img class="logo" src="{logo}">
<div><h1>Scannez-moi</h1><p>{message}</p></div>
<div class="qr"><img src="{qr}"></div>
"""

temporaire = SORTIE / "_affiche.html"
with sync_playwright() as p:
    navigateur = p.chromium.launch()
    page = navigateur.new_page(viewport={"width": 620, "height": 874}, device_scale_factor=2)
    for nom, qr, message, chemin in AFFICHES:
        temporaire.write_text(MODELE.format(
            coin=(ASSETS / "coin.png").as_uri(), logo=(ASSETS / "logo.png").as_uri(),
            qr=(SORTIE / f"{qr}.svg").as_uri(), message=message), encoding="utf-8")
        page.goto(temporaire.as_uri(), wait_until="networkidle")
        page.evaluate("document.fonts.ready")
        fichier = SORTIE / f"{nom}.png"
        page.screenshot(path=fichier)
        # relecture du QR code sur l'affiche finie
        lu = cv2.QRCodeDetector().detectAndDecode(cv2.imread(str(fichier)))[0]
        if not (lu.startswith("https://") and lu.endswith(chemin)):
            temporaire.unlink()
            sys.exit(f"{nom} : QR code illisible ou inattendu ({lu!r})")
        print(f"{nom}.png -> {lu} (relu et vérifié)")
    navigateur.close()
temporaire.unlink()
