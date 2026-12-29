"""Generate crisp 512x512 TOI-style face textures for Blender 3D sphere heads."""

from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "blender_faces"


def make_face(name: str, skin: str, mood: str, mouth_open: bool, blush: bool) -> None:
    W, H = 1024, 512  # Equirectangular UV: center front (+X/+Y) at (512, 256)
    img = Image.new("RGBA", (W, H), skin)
    d = ImageDraw.Draw(img)
    cx, cy = 512, 256
    INK = "#1c1330"

    if blush:
        for bx in (cx - 62, cx + 38):
            for k in range(3):
                x0 = bx + k * 9
                d.line([(x0, cy + 20), (x0 - 4, cy + 32)], fill="#fb7185", width=4)

    # Eyes
    eh = 26 if mood == "shock" else (16 if mood == "angry" else 22)
    for ex in (cx - 32, cx + 32):
        d.ellipse([ex - 16, cy - 10 - eh, ex + 16, cy - 10 + eh], fill=INK)
        d.ellipse([ex - 10, cy - 22, ex + 1, cy - 11], fill="#ffffff")

    # Brows
    if mood in ("worry", "sad"):
        d.line([(cx - 50, cy - 36), (cx - 16, cy - 45)], fill=INK, width=7)
        d.line([(cx + 16, cy - 45), (cx + 50, cy - 36)], fill=INK, width=7)
    elif mood == "angry":
        d.line([(cx - 52, cy - 44), (cx - 12, cy - 28)], fill=INK, width=7)
        d.line([(cx + 12, cy - 28), (cx + 52, cy - 44)], fill=INK, width=7)
    else:
        d.line([(cx - 48, cy - 42), (cx - 16, cy - 42)], fill=INK, width=7)
        d.line([(cx + 16, cy - 42), (cx + 48, cy - 42)], fill=INK, width=7)

    # Mouth
    if mouth_open or mood == "shock":
        d.ellipse([cx - 16, cy + 20, cx + 16, cy + 48], fill="#be123c", outline=INK, width=5)
    elif mood == "smug":
        d.arc([cx - 18, cy + 16, cx + 22, cy + 40], start=15, end=165, fill=INK, width=6)
    else:
        d.line([(cx - 18, cy + 32), (cx + 18, cy + 32)], fill=INK, width=6)

    img.save(OUT / f"{name}.png")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    make_face("hero_sad", "#ffffff", "sad", False, True)
    make_face("hero_worry", "#ffffff", "worry", False, True)
    make_face("hero_shock", "#ffffff", "shock", True, True)
    make_face("hero_calm", "#ffffff", "calm", False, True)
    make_face("hero_talk", "#ffffff", "calm", True, True)

    make_face("leo_angry", "#fed7aa", "angry", False, False)
    make_face("leo_talk", "#fed7aa", "angry", True, False)
    make_face("leo_smug", "#fed7aa", "smug", False, False)
    make_face("bg_calm", "#ffffff", "calm", False, False)
    print(f"Generated face textures in {OUT}")


if __name__ == "__main__":
    main()
