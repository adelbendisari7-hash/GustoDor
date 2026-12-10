"""Génère les deux QR codes à partir de l'adresse du site en ligne.

    pip install segno opencv-python-headless
    python generer_qr.py https://mon-site.vercel.app

QR 1 : les photos du menu.  QR 2 : le site (commande).
Les fichiers vont dans le dossier qr-codes (PNG à imprimer et SVG).
"""
import sys
from pathlib import Path

import cv2
import segno

if len(sys.argv) < 2 or not sys.argv[1].startswith("https://"):
    sys.exit("Usage : python generer_qr.py https://adresse-du-site")

base = sys.argv[1].rstrip("/")
dossier = Path(sys.argv[2] if len(sys.argv) > 2 else Path(__file__).parent / "qr-codes")
dossier.mkdir(parents=True, exist_ok=True)

for nom, url in [("qr-1-menu-photos", base + "/carte.html"), ("qr-2-site-web", base + "/")]:
    qr = segno.make(url, error="q", micro=False)
    qr.save(dossier / f"{nom}.png", scale=40, border=4)
    qr.save(dossier / f"{nom}.svg", scale=10, border=4)
    # relecture : le code doit redonner exactement l'adresse
    image = cv2.imread(str(dossier / f"{nom}.png"), cv2.IMREAD_GRAYSCALE)
    petite = cv2.resize(image, None, fx=0.25, fy=0.25, interpolation=cv2.INTER_AREA)
    lu = cv2.QRCodeDetector().detectAndDecode(petite)[0]
    if lu != url:
        sys.exit(f"{nom} : relecture incorrecte ({lu!r} au lieu de {url!r})")
    print(f"{nom} -> {url} (relu et vérifié)")
