#!/usr/bin/env python3
"""生成不依赖第三方库的 PWA 图标：青绿底、白色闪电。"""

from __future__ import annotations

import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "public" / "icons"


def in_round_rect(x: int, y: int, size: int, radius: int) -> bool:
    if radius <= 0:
        return True
    left, right = radius, size - radius
    top, bottom = radius, size - radius
    if left <= x < right or top <= y < bottom:
        return True
    corners = ((left, top), (right - 1, top), (left, bottom - 1), (right - 1, bottom - 1))
    return any((x - cx) ** 2 + (y - cy) ** 2 <= radius**2 for cx, cy in corners)


def in_bolt(x: float, y: float, size: float) -> bool:
    # 归一化到 0-1 后的闪电多边形
    points = [
        (0.55, 0.14),
        (0.28, 0.52),
        (0.46, 0.52),
        (0.38, 0.86),
        (0.74, 0.42),
        (0.54, 0.42),
        (0.64, 0.14),
    ]
    px, py = x / size, y / size
    inside = False
    j = len(points) - 1
    for i in range(len(points)):
        xi, yi = points[i]
        xj, yj = points[j]
        if ((yi > py) != (yj > py)) and (px < (xj - xi) * (py - yi) / (yj - yi + 1e-9) + xi):
            inside = not inside
        j = i
    return inside


def write_png(path: Path, size: int, maskable: bool) -> None:
    teal = (46, 196, 182, 255)
    white = (255, 255, 255, 255)
    clear = (0, 0, 0, 0)
    radius = int(size * (0.22 if not maskable else 0.28))
    margin = int(size * (0.18 if maskable else 0.08))
    raw = bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            if maskable:
                visible = margin <= x < size - margin and margin <= y < size - margin and in_round_rect(
                    x - margin, y - margin, size - margin * 2, radius
                )
                local_x, local_y, local_size = x, y, size
            else:
                visible = in_round_rect(x, y, size, radius)
                local_x, local_y, local_size = x, y, size
            if not visible:
                raw.extend(clear)
                continue
            color = white if in_bolt(local_x, local_y, local_size) else teal
            raw.extend(color)
    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(bytes(raw), 9))
    png += chunk(b"IEND", b"")
    path.write_bytes(png)


def main() -> None:
    ROOT.mkdir(parents=True, exist_ok=True)
    write_png(ROOT / "icon-192.png", 192, False)
    write_png(ROOT / "icon-512.png", 512, False)
    write_png(ROOT / "icon-maskable-512.png", 512, True)
    write_png(ROOT / "apple-touch-icon.png", 180, False)
    print("icons ok")


if __name__ == "__main__":
    main()
