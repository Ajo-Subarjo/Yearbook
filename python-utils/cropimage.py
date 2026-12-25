
from pathlib import Path
from PIL import Image, ImageOps

ROOT_DIR = Path("output")
TARGET_SIZE = (342, 567)

SUPPORTED = {".jpg", ".jpeg", ".png", ".webp"}

images = [
    p for p in ROOT_DIR.rglob("*")
    if p.is_file() and p.suffix.lower() in SUPPORTED
]

for i, path in enumerate(images, 1):
    try:
        with Image.open(path) as img:
            img = ImageOps.exif_transpose(img).convert("RGB")
            img = ImageOps.fit(
                img,    
                TARGET_SIZE,
                method=Image.Resampling.LANCZOS
            )

            img.save(path, "WEBP", quality=90)

        print(f"[{i}/{len(images)}] {path}")

    except Exception as e:
        print(f"[ERROR] {path}: {e}")

print("Done!")
