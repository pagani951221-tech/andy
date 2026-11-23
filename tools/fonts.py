#!/usr/bin/env python3
"""從系統的 Noto CJK 字型集（.ttc）取出繁體中文（TC）字型，放到 build/fonts/。

需要先安裝：apt-get install fonts-noto-cjk
"""
from pathlib import Path

from fontTools.ttLib import TTCollection

ROOT = Path(__file__).resolve().parent.parent
SRC = Path("/usr/share/fonts/opentype/noto")
OUT = ROOT / "build" / "fonts"
WANT = {
    "NotoSansCJK-Regular.ttc": ("Noto Sans CJK TC", "NotoSansTC-Regular.otf"),
    "NotoSansCJK-Bold.ttc": ("Noto Sans CJK TC", "NotoSansTC-Bold.otf"),
    "NotoSerifCJK-Bold.ttc": ("Noto Serif CJK TC", "NotoSerifTC-Bold.otf"),
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for src, (family, dst) in WANT.items():
        if (OUT / dst).exists():
            continue
        col = TTCollection(str(SRC / src))
        for font in col.fonts:
            if font["name"].getDebugName(1) == family:
                font.save(str(OUT / dst))
                print("wrote", dst)
                break
        else:
            raise SystemExit(f"{family} not found in {src}")


if __name__ == "__main__":
    main()
