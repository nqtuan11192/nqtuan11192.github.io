#!/usr/bin/env python3
"""Generate crisp WebP full-res images, Retina WebP thumbnails, and OG cover directly from images_original/."""

from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import subprocess
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
ORIG_IMAGES = ROOT / "images_original"
PUBLIC_IMAGES = ROOT / "public" / "images"
WEBP_DIR = PUBLIC_IMAGES / "webp"
THUMBS_DIR = PUBLIC_IMAGES / "thumbs"

ALBUM_DIRS = [f"album_{i}" for i in range(1, 6)]
EXTRA_IMAGES = ["d3c91715-c1c5-4570-b17d-d671b7a54088.jpeg"]

FULL_MAX_SIDE = 2400
FULL_QUALITY = 88
THUMB_MAX_WIDTH = 900
THUMB_QUALITY = 84


def optimize_one(task: tuple[Path, Path, Path, bool]) -> tuple[int, int, int, bool]:
    src, fallback_src, rel_path, from_original = task
    webp_rel = rel_path.with_suffix(".webp")
    full_dst = WEBP_DIR / webp_rel
    thumb_dst = THUMBS_DIR / webp_rel

    full_dst.parent.mkdir(parents=True, exist_ok=True)
    thumb_dst.parent.mkdir(parents=True, exist_ok=True)

    actual_src = src
    used_original = from_original

    if src.suffix.lower() in {".heic", ".heif"}:
        try:
            subprocess.run(
                [
                    "magick",
                    str(src),
                    "-auto-orient",
                    "-resize",
                    f"{FULL_MAX_SIDE}x{FULL_MAX_SIDE}>",
                    "-quality",
                    str(FULL_QUALITY),
                    str(full_dst),
                ],
                check=True,
                stderr=subprocess.DEVNULL,
            )
            subprocess.run(
                [
                    "magick",
                    str(src),
                    "-auto-orient",
                    "-resize",
                    f"{THUMB_MAX_WIDTH}x>",
                    "-quality",
                    str(THUMB_QUALITY),
                    str(thumb_dst),
                ],
                check=True,
                stderr=subprocess.DEVNULL,
            )
            return src.stat().st_size, full_dst.stat().st_size, thumb_dst.stat().st_size, True
        except Exception:
            actual_src = fallback_src
            used_original = False

    with Image.open(actual_src) as img:
        img = ImageOps.exif_transpose(img).convert("RGB")

        # High-res WebP for HeroSlider & Lightbox (sharp on Retina & zoom)
        full_img = img.copy()
        full_img.thumbnail((FULL_MAX_SIDE, FULL_MAX_SIDE), Image.Resampling.LANCZOS)
        full_img.save(full_dst, "WEBP", quality=FULL_QUALITY, method=5)

        # Retina-ready Thumbnail WebP for masonry grid & lightbox strip
        thumb_img = img.copy()
        if thumb_img.width > THUMB_MAX_WIDTH:
            ratio = THUMB_MAX_WIDTH / thumb_img.width
            new_height = max(1, round(thumb_img.height * ratio))
            thumb_img = thumb_img.resize((THUMB_MAX_WIDTH, new_height), Image.Resampling.LANCZOS)
        thumb_img.save(thumb_dst, "WEBP", quality=THUMB_QUALITY, method=5)

    return actual_src.stat().st_size, full_dst.stat().st_size, thumb_dst.stat().st_size, used_original


def generate_og_cover() -> None:
    orig_src = ORIG_IMAGES / "album_1" / "HAN02210.jpg"
    src = orig_src if orig_src.exists() else (PUBLIC_IMAGES / "album_1" / "HAN02210.jpg")
    dst = PUBLIC_IMAGES / "og-cover.jpg"
    if not src.exists():
        return
    with Image.open(src) as img:
        img = ImageOps.exif_transpose(img).convert("RGB")
        og = ImageOps.fit(img, (1200, 630), method=Image.Resampling.LANCZOS, centering=(0.5, 0.35))
        og.save(dst, "JPEG", quality=90, optimize=True, progressive=True)
        print(f"OG cover generated from {src.relative_to(ROOT)}: {dst.relative_to(ROOT)} ({dst.stat().st_size / 1024:.1f} KB)")


def main() -> None:
    tasks: list[tuple[Path, Path, Path, bool]] = []

    for album in ALBUM_DIRS:
        pub_album = PUBLIC_IMAGES / album
        orig_album = ORIG_IMAGES / album
        if not pub_album.exists():
            continue

        orig_lookup = (
            {
                f.stem.lower(): f
                for f in orig_album.iterdir()
                if f.is_file() and f.suffix.lower() in {".jpg", ".jpeg", ".png", ".heic", ".heif"}
            }
            if orig_album.exists()
            else {}
        )

        for file in sorted(pub_album.iterdir()):
            if file.is_file() and file.suffix.lower() in {".jpg", ".jpeg", ".png"}:
                master = orig_lookup.get(file.stem.lower())
                if master is not None:
                    tasks.append((master, file, Path(album) / file.name, True))
                else:
                    tasks.append((file, file, Path(album) / file.name, False))

    for extra in EXTRA_IMAGES:
        orig_extra = ORIG_IMAGES / extra
        pub_extra = PUBLIC_IMAGES / extra
        if orig_extra.exists():
            tasks.append((orig_extra, pub_extra if pub_extra.exists() else orig_extra, Path(extra), True))
        elif pub_extra.exists():
            tasks.append((pub_extra, pub_extra, Path(extra), False))

    total_orig = 0
    total_full = 0
    total_thumb = 0
    from_master_count = 0

    with ProcessPoolExecutor() as executor:
        for o, f, t, from_orig in executor.map(optimize_one, tasks):
            total_orig += o
            total_full += f
            total_thumb += t
            if from_orig:
                from_master_count += 1

    generate_og_cover()
    print(f"Optimized {len(tasks)} images ({from_master_count} directly from images_original/):")
    print(f"  Source masters:    {total_orig / (1024 * 1024):.2f} MB")
    print(f"  Full WebP (2400px, q88):  {total_full / (1024 * 1024):.2f} MB")
    print(f"  Thumbs (900px, q84):      {total_thumb / (1024 * 1024):.2f} MB")


if __name__ == "__main__":
    main()
