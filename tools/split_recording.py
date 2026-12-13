#!/usr/bin/env python3
"""把一段長錄音切成逐句的錄音檔，放進 recordings/，檔名用錄音稿的編號。

用法：
  PROJECT=report python3 tools/split_recording.py <錄音檔> <段落編號> <第一句編號> <切點秒數,...>
例如：
  PROJECT=report python3 tools/split_recording.py raw.m4a 04 1 0,3.2,6.8,14.4,20.2,25.6
會產生 04-01.wav … 04-05.wav。每個切點會自動移到附近最安靜的位置。
"""
import os
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
PROJ = (ROOT / os.environ.get("PROJECT", ".")).resolve()
SR = 48000


def main():
    src, sec, first, cuts = sys.argv[1], sys.argv[2], int(sys.argv[3]), [float(x) for x in sys.argv[4].split(",")]
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
    a = np.frombuffer(raw, dtype=np.float32)
    win = int(0.03 * SR)
    energy = np.convolve(a ** 2, np.ones(win) / win, "same")

    def quiet(t, span=0.35):
        if t <= 0 or t >= len(a) / SR:
            return min(max(t, 0), len(a) / SR)
        i0, i1 = int(max(0, t - span) * SR), int(min(len(a) / SR, t + span) * SR)
        return (i0 + int(np.argmin(energy[i0:i1]))) / SR

    pts = [quiet(t) for t in cuts]
    out = PROJ / "recordings"
    out.mkdir(parents=True, exist_ok=True)
    for k in range(len(pts) - 1):
        name = out / f"{sec}-{first + k:02d}.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ss", f"{pts[k]:.3f}", "-to", f"{pts[k + 1]:.3f}",
                        "-ac", "1", "-ar", "48000", "-af", "highpass=f=80,afftdn=nf=-28", str(name)], check=True)
        print(f"{name.name}: {pts[k]:.2f}–{pts[k + 1]:.2f}s")


if __name__ == "__main__":
    main()
