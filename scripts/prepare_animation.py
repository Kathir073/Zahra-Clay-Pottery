"""Reproducible asset preparation pipeline for ZAHRA scroll-controlled pottery animation.

Usage (from repo root):
    uv run --with pillow python scripts/prepare_animation.py
"""

from __future__ import annotations

import hashlib
import io
import json
import re
import zipfile
from pathlib import Path
from typing import Any

from PIL import Image, ImageChops, ImageStat

REPO_ROOT = Path(__file__).resolve().parent.parent
ANIMATIONS_DIR = REPO_ROOT / "animations"
OUTPUT_DIR = REPO_ROOT / "apps" / "web" / "public" / "animations" / "pottery"

SOURCE_ARCHIVES = [
    "vibrant-jpg-frames.zip",
]

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp"}
NATURAL_NUM_RE = re.compile(r"(\d+)")


def natural_sort_key(name: str) -> list[int | str]:
    """Sort filenames naturally so frame_2 comes before frame_10."""
    return [int(part) if part.isdigit() else part.lower() for part in NATURAL_NUM_RE.split(name)]


def safe_image_entries(zf: zipfile.ZipFile) -> list[zipfile.ZipInfo]:
    """Return validated image entries, rejecting path traversal."""
    entries: list[zipfile.ZipInfo] = []
    for info in zf.infolist():
        if info.is_dir():
            continue
        norm = info.filename.replace("\\", "/")
        if norm.startswith("/") or ".." in norm.split("/"):
            raise ValueError(f"Unsafe path detected inside ZIP archive: {info.filename}")
        if Path(norm).suffix.lower() in IMAGE_EXTS:
            entries.append(info)
    entries.sort(key=lambda item: natural_sort_key(item.filename))
    return entries


def mean_abs_diff(img_a: Image.Image, img_b: Image.Image) -> float:
    """Compute average per-channel pixel difference on downscaled copies."""
    a = img_a.resize((160, 90)).convert("RGB")
    b = img_b.resize((160, 90)).convert("RGB")
    diff = ImageChops.difference(a, b)
    stat = ImageStat.Stat(diff)
    return sum(stat.mean) / len(stat.mean)


def sample_edge_hex(img: Image.Image) -> str:
    """Sample average corner color so the page background blends seamlessly."""
    rgb = img.convert("RGB")
    w, h = rgb.size
    samples = [
        rgb.getpixel((4, 4)),
        rgb.getpixel((w - 5, 4)),
        rgb.getpixel((4, h - 5)),
        rgb.getpixel((w - 5, h - 5)),
    ]
    r = round(sum(s[0] for s in samples) / len(samples))
    g = round(sum(s[1] for s in samples) / len(samples))
    b = round(sum(s[2] for s in samples) / len(samples))
    return f"#{r:02X}{g:02X}{b:02X}"


def main() -> None:
    desktop_dir = OUTPUT_DIR / "desktop"
    mobile_dir = OUTPUT_DIR / "mobile"
    posters_dir = OUTPUT_DIR / "posters"
    for d in (desktop_dir, mobile_dir, posters_dir):
        d.mkdir(parents=True, exist_ok=True)

    raw_frames: list[tuple[str, bytes, str]] = []
    archive_stats: list[dict[str, Any]] = []

    for archive_name in SOURCE_ARCHIVES:
        archive_path = ANIMATIONS_DIR / archive_name
        if not archive_path.exists():
            raise FileNotFoundError(f"Missing source archive: {archive_path}")
        with zipfile.ZipFile(archive_path) as zf:
            entries = safe_image_entries(zf)
            uncompressed = sum(e.file_size for e in entries)
            archive_stats.append(
                {
                    "filename": archive_name,
                    "frameCount": len(entries),
                    "archiveBytes": archive_path.stat().st_size,
                    "uncompressedBytes": uncompressed,
                }
            )
            for info in entries:
                data = zf.read(info)
                digest = hashlib.sha256(data).hexdigest()
                raw_frames.append((archive_name, data, digest))

    # Clear old frames so no stale frames remain when switching source archives.
    for old_file in (*desktop_dir.glob("*.webp"), *mobile_dir.glob("*.webp")):
        old_file.unlink()

    # Inspect boundary between archive 1 and archive 2 (if multiple archives)
    boundary_diff = 0.0
    exact_hash_match = False
    duplicates_removed = 0
    if len(archive_stats) > 1:
        first_arch_count = archive_stats[0]["frameCount"]
        last_of_first = raw_frames[first_arch_count - 1]
        first_of_second = raw_frames[first_arch_count]
        img_last = Image.open(io.BytesIO(last_of_first[1]))
        img_next = Image.open(io.BytesIO(first_of_second[1]))
        boundary_diff = mean_abs_diff(img_last, img_next)
        exact_hash_match = last_of_first[2] == first_of_second[2]

        if exact_hash_match or boundary_diff < 0.75:
            del raw_frames[first_arch_count]
            duplicates_removed = 1

    desktop_size = (1920, 1080)
    mobile_size = (1280, 720)
    desktop_bytes = 0
    mobile_bytes = 0
    bg_hex = "#211B17"

    total = len(raw_frames)
    for idx, (_, data, _) in enumerate(raw_frames, start=1):
        img = Image.open(io.BytesIO(data)).convert("RGB")
        if idx == 1:
            bg_hex = sample_edge_hex(img)

        filename = f"frame_{idx:04d}.webp"

        d_img = img if img.size == desktop_size else img.resize(desktop_size, Image.Resampling.LANCZOS)
        d_path = desktop_dir / filename
        d_img.save(d_path, "WEBP", quality=92, method=4)
        desktop_bytes += d_path.stat().st_size

        m_img = img.resize(mobile_size, Image.Resampling.LANCZOS)
        m_path = mobile_dir / filename
        m_img.save(m_path, "WEBP", quality=88, method=4)
        mobile_bytes += m_path.stat().st_size

        if idx == 1:
            d_img.save(posters_dir / "first.webp", "WEBP", quality=95, method=4)
        if idx == total:
            d_img.save(posters_dir / "final.webp", "WEBP", quality=95, method=4)

    manifest = {
        "id": "zahra-pottery-formation",
        "frameCount": total,
        "framePattern": "frame_{index}.webp",
        "padLength": 4,
        "startIndex": 1,
        "fpsEstimate": 24,
        "durationSeconds": round(total / 24, 2),
        "backgroundColor": bg_hex,
        "assetBaseUrl": "/animations/pottery",
        "variants": {
            "desktop": {
                "path": "desktop",
                "width": desktop_size[0],
                "height": desktop_size[1],
                "totalBytes": desktop_bytes,
            },
            "mobile": {
                "path": "mobile",
                "width": mobile_size[0],
                "height": mobile_size[1],
                "totalBytes": mobile_bytes,
            },
        },
        "posters": {
            "first": "posters/first.webp",
            "final": "posters/final.webp",
        },
        "sources": archive_stats,
        "boundary": {
            "exactHashMatch": exact_hash_match,
            "meanPixelDiff": round(boundary_diff, 3),
            "duplicatesRemoved": duplicates_removed,
        },
    }

    manifest_path = OUTPUT_DIR / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    print(f"Prepared {total} frames (duplicates removed: {duplicates_removed}, boundary diff: {boundary_diff:.3f})")
    print(f"Sampled edge background color: {bg_hex}")
    print(f"Desktop total: {desktop_bytes / 1024 / 1024:.2f} MB | Mobile total: {mobile_bytes / 1024 / 1024:.2f} MB")
    print(f"Manifest written to: {manifest_path}")


if __name__ == "__main__":
    main()
