"""App-Symbol, Android-Symbole, Startbilder und Symbole der Webseite.

Vorlagen: design/gemini/icon.jpg (App-Symbol des Users aus Gemini, 1024 px) und für die Startbilder
der Ozean-Hintergrund mit Logo und Maskottchen (src/bilder/). Aufruf: npm run app:bilder
⚠ Apple lehnt Symbole mit Alphakanal ab: Alles für Store und iOS wird ohne Alpha gespeichert.
"""
from pathlib import Path
from PIL import Image, ImageDraw

ICON = Image.open('design/gemini/icon.jpg').convert('RGB')
BG = Image.open('src/bilder/ozean.jpg').convert('RGB')
LOGO = Image.open('src/bilder/logo.webp').convert('RGBA')
MASK = Image.open('src/bilder/maskottchen.webp').convert('RGBA')
RES, IOS = Path('android/app/src/main/res'), Path('ios/App/App/Assets.xcassets')


def icon(b, maske=None):
    im = ICON.resize((b, b), Image.LANCZOS).convert('RGBA')
    if maske:
        m = Image.new('L', (b * 4, b * 4), 0)
        d = ImageDraw.Draw(m)
        if maske == 'kreis': d.ellipse((0, 0, b * 4 - 1, b * 4 - 1), fill=255)
        else: d.rounded_rectangle((0, 0, b * 4 - 1, b * 4 - 1), radius=int(b * 4 * .18), fill=255)
        im.putalpha(m.resize((b, b), Image.LANCZOS))
    return im


def start(b, h):
    """Ozean bildfüllend, Logo in der Mitte, Maskottchen rechts darunter."""
    s = max(b / BG.width, h / BG.height)
    bg = BG.resize((round(BG.width * s), round(BG.height * s)), Image.LANCZOS)
    bild = bg.crop(((bg.width - b) // 2, (bg.height - h) // 2, (bg.width - b) // 2 + b, (bg.height - h) // 2 + h)).convert('RGBA')
    lb = int(min(b, h) * .62)
    logo = LOGO.resize((lb, round(LOGO.height * lb / LOGO.width)), Image.LANCZOS)
    x, y = (b - logo.width) // 2, (h - logo.height) // 2 - int(min(b, h) * .04)
    bild.alpha_composite(logo, (x, y))
    mb = int(lb * .3)
    m = MASK.resize((mb, round(MASK.height * mb / MASK.width)), Image.LANCZOS)
    bild.alpha_composite(m, (x + logo.width - int(mb * .55), y + logo.height - int(m.height * .75)))
    return bild.convert('RGB')


def speichere(im, pfad, alpha=False):
    pfad = Path(pfad); pfad.parent.mkdir(parents=True, exist_ok=True)
    (im if alpha else im.convert('RGB')).save(pfad)


# Webseite
for b in (180, 192, 512): speichere(icon(b), f'public/icons/icon-{b}.png')
mk = Image.new('RGB', (512, 512), (11, 63, 85)); mk.paste(ICON.resize((410, 410), Image.LANCZOS), (51, 51))
speichere(mk, 'public/icons/maskable-512.png')
# Store
speichere(icon(1024), 'store-assets/icon/icon-1024.png')
speichere(icon(512), 'store-assets/icon/icon-512.png')
anzahl = 0
# iOS
if IOS.exists():
    speichere(icon(1024), IOS / 'AppIcon.appiconset/AppIcon-512@2x.png')
    for p in sorted((IOS / 'Splash.imageset').glob('*.png')):
        speichere(start(*Image.open(p).size), p); anzahl += 1
# Android: adaptives Symbol (Bild hinten, vorne leer), dazu eckig und rund für alte Geräte
if RES.exists():
    for ordner, alt in (('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)):
        adaptiv = round(alt * 108 / 48)
        speichere(Image.new('RGBA', (adaptiv, adaptiv), (0, 0, 0, 0)), RES / f'mipmap-{ordner}/ic_launcher_foreground.png', alpha=True)
        speichere(icon(adaptiv), RES / f'mipmap-{ordner}/ic_launcher_background.png')
        speichere(icon(alt, 'eckig'), RES / f'mipmap-{ordner}/ic_launcher.png', alpha=True)
        speichere(icon(alt, 'kreis'), RES / f'mipmap-{ordner}/ic_launcher_round.png', alpha=True)
    for p in sorted(RES.glob('drawable*/splash.png')):
        speichere(start(*Image.open(p).size), p); anzahl += 1
print(f'Symbole geschrieben, {anzahl} Startbilder')
