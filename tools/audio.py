#!/usr/bin/env python3
"""混音：把逐句旁白排上時間軸，並以程式合成一段原創的背景配樂。

配樂是用正弦波與雜訊即時合成的原創樂段（五聲音階、撥奏與手鼓音色），
並不是、也不模仿任何阿美族的傳統祭典歌謠。

輸出 build/mix.wav（48kHz 立體聲）。
"""
import json
import os
import subprocess
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parent.parent
# PROJECT 環境變數指定影片專案目錄（預設是本目錄，也就是原本的豐年祭影片）
PROJ = (ROOT / os.environ.get("PROJECT", ".")).resolve()
SR = 48000
BPM = 80
BEAT = 60.0 / BPM
BAR = BEAT * 4

# 各場景的配樂強度（0~1）與是否加入鼓、海浪
MOOD = {
    "open": (0.75, False, True), "people": (0.35, False, False),
    "what": (0.40, False, False), "when": (0.45, False, True),
    "age": (0.45, False, False), "prep": (0.55, True, False),
    "ritual": (0.65, True, False), "dance": (0.80, True, False),
    "attire": (0.45, False, False), "etiquette": (0.35, False, False),
    "home": (0.55, False, True), "end": (0.80, True, True),
}


def smooth(x, k):
    """長度 k 的移動平均（置中），O(N)"""
    c = np.cumsum(np.concatenate([np.zeros(1), x.astype(np.float64)]))
    out = (c[k:] - c[:-k]) / k
    left = (k - 1) // 2
    return np.pad(out, (left, len(x) - len(out) - left), mode="edge").astype(np.float32)


def decode(path, trim, dur):
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-ss", f"{max(0, trim - 0.03):.3f}", "-t",
         f"{dur + 0.12:.3f}", "-i", str(ROOT / path), "-f", "f32le", "-ac", "1",
         "-ar", str(SR), "-"])
    a = np.frombuffer(raw, dtype=np.float32).copy()
    n = int(0.01 * SR)
    a[:n] *= np.linspace(0, 1, n)
    a[-n:] *= np.linspace(1, 0, n)
    return a


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def add(buf, start, mono, pan=0.0, gain=1.0):
    i = int(start * SR)
    if i >= buf.shape[0] or i < 0:
        return
    mono = mono[: buf.shape[0] - i]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + len(mono), 0] += mono * l * gain
    buf[i:i + len(mono), 1] += mono * r * gain


def pluck(f, dur=1.6):
    t = np.arange(int(dur * SR)) / SR
    a = (np.sin(2 * np.pi * f * t) * np.exp(-t * 4.5)
         + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 7)
         + 0.18 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t * 22))
    a *= np.minimum(1, t / 0.004)
    return a.astype(np.float32)


def pad(f, dur):
    t = np.arange(int(dur * SR)) / SR
    env = np.minimum(1, t / 1.8) * np.minimum(1, (dur - t) / 2.2)
    a = np.zeros_like(t)
    for det, g in ((0.997, 0.5), (1.0, 1.0), (1.004, 0.5)):
        a += g * np.sin(2 * np.pi * f * det * t)
        a += g * 0.22 * np.sin(2 * np.pi * 2 * f * det * t)
    a *= env * (0.85 + 0.15 * np.sin(2 * np.pi * 0.18 * t))
    return (a / 2.4).astype(np.float32)


def drum(f0=118, f1=62, dur=0.5, click=0.25, rng=None):
    t = np.arange(int(dur * SR)) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 28)
    a = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    if rng is not None:
        n = rng.standard_normal(len(t)) * np.exp(-t * 90) * click
        a += n
    return a.astype(np.float32)


def shaker(rng, dur=0.09):
    t = np.arange(int(dur * SR)) / SR
    n = rng.standard_normal(len(t)) * np.exp(-t * 55)
    b, a = signal.butter(2, [5000 / (SR / 2), 11000 / (SR / 2)], "band")
    return signal.lfilter(b, a, n).astype(np.float32)


def main():
    tl = json.loads((PROJ / "build" / "timeline.json").read_text())
    total = tl["total"]
    N = int(total * SR)
    rng = np.random.default_rng(20261123)

    # ---------- 旁白 ----------
    voice = np.zeros(N, dtype=np.float32)
    for sc in tl["scenes"]:
        for l in sc["lines"]:
            a = decode(l["file"], l["trim"], l["dur"])
            i = int((sc["start"] + l["start"] - 0.03) * SR)
            voice[i:i + len(a)] += a[: N - i]
    voice *= 0.89 / max(1e-6, np.max(np.abs(voice)))

    # ---------- 場景強度曲線 ----------
    def curve(idx):
        c = np.zeros(N, dtype=np.float32)
        for sc in tl["scenes"]:
            v = (sc["mood"] if "mood" in sc else MOOD.get(sc["id"], (0.4, False, False)))[idx]
            c[int(sc["start"] * SR): int((sc["start"] + sc["dur"]) * SR)] = float(v)
        return smooth(c, int(1.5 * SR))

    intensity, drums_on, sea_on = curve(0), curve(1), curve(2)

    def at(c, t):
        return float(c[min(N - 1, max(0, int(t * SR)))])

    # ---------- 配樂 ----------
    music = np.zeros((N + SR * 6, 2), dtype=np.float32)
    perc = np.zeros((N + SR * 6, 2), dtype=np.float32)
    scale = [62, 64, 66, 69, 71, 74, 76, 78, 81]          # D 大調五聲音階
    chords = [(50, 57, 62, 66), (50, 57, 62, 66), (47, 54, 59, 62), (47, 54, 62, 66),
              (43, 50, 59, 62), (43, 55, 59, 64), (45, 52, 57, 64), (45, 52, 61, 64)]
    strong = {0: [0, 2, 3, 5], 1: [0, 2, 3, 5], 2: [2, 4, 5, 0], 3: [2, 4, 5, 0],
              4: [0, 4, 3, 5], 5: [0, 4, 1, 5], 6: [1, 3, 6, 4], 7: [1, 3, 6, 4]}
    bars = int(np.ceil(total / BAR))
    pos = 3
    for b in range(bars):
        t0 = b * BAR
        inten = at(intensity, t0 + BAR / 2)
        ch = chords[b % 8]
        for k, m in enumerate(ch):
            add(music, t0, pad(hz(m), BAR + 2.4), pan=(-0.5, 0.5, -0.2, 0.2)[k],
                gain=0.11 * (0.7 + 0.5 * inten))
        # 撥奏旋律：在音階上做小幅度的隨機行走，強拍落在和弦音
        for e in range(8):
            p_note = 0.30 + 0.55 * inten if e % 2 == 0 else 0.10 + 0.45 * inten
            if rng.random() > p_note:
                continue
            if e in (0, 4):
                pos = int(rng.choice(strong[b % 8]))
            else:
                pos = int(np.clip(pos + rng.choice([-2, -1, -1, 1, 1, 2]), 0, len(scale) - 1))
            tt = t0 + e * BEAT / 2 + rng.normal(0, 0.006)
            g = 0.16 * (0.75 + 0.5 * rng.random()) * (1.15 if e in (0, 4) else 0.85)
            add(music, max(0, tt), pluck(hz(scale[pos])), pan=rng.uniform(-0.45, 0.45), gain=g)
        d = at(drums_on, t0 + BAR / 2)
        if d > 0.05:
            for beat in range(4):
                tt = t0 + beat * BEAT
                g = d * (0.55 if beat == 0 else 0.34 if beat == 2 else 0.24)
                add(perc, tt, drum(rng=rng), gain=g)
            for e in (3, 7):
                add(perc, t0 + e * BEAT / 2, drum(190, 120, 0.25, 0.4, rng), pan=0.25, gain=d * 0.16)
            for e in range(8):
                add(perc, t0 + e * BEAT / 2, shaker(rng), pan=-0.3, gain=d * (0.10 if e % 2 else 0.05))

    music, perc = music[:N], perc[:N]
    # 回音與殘響（讓撥奏音色柔和）
    dl = int(BEAT * 0.75 * SR)
    echo = np.zeros_like(music)
    echo[dl:] = music[:-dl] * 0.30
    echo[2 * dl:] += music[:-2 * dl][:, ::-1] * 0.13
    music += echo
    ir_t = np.arange(int(2.2 * SR)) / SR
    wet = np.zeros_like(music)
    for c in range(2):
        ir = (rng.standard_normal(len(ir_t)) * np.exp(-ir_t * 3.2)).astype(np.float32)
        ir /= np.sqrt(np.sum(ir ** 2))
        wet[:, c] = signal.fftconvolve(music[:, c] + 0.5 * perc[:, c], ir)[:N]
    music = music + 0.28 * wet + perc

    # 海浪聲：低頻雜訊加上緩慢起伏
    noise = rng.standard_normal(N).astype(np.float32)
    b_, a_ = signal.butter(2, [180 / (SR / 2), 1400 / (SR / 2)], "band")
    noise = signal.lfilter(b_, a_, noise).astype(np.float32)
    tt = np.arange(N) / SR
    swell = (0.5 + 0.5 * np.sin(2 * np.pi * tt / 7.3 - 1.2)) ** 2.2 * 0.8 + 0.2
    sea = noise * swell.astype(np.float32) * sea_on * 0.9
    music[:, 0] += sea * 0.9
    music[:, 1] += np.roll(sea, 911) * 0.9

    # ---------- 自動壓低配樂（旁白出現時） ----------
    env = np.abs(voice)
    env = smooth(env, int(0.35 * SR))
    talking = (env > 0.01).astype(np.float32)
    talking = np.minimum(1, smooth(talking, int(0.9 * SR)) * 2.2)
    music *= 0.5 / max(1e-6, np.percentile(np.abs(music), 99.9))
    duck = 0.62 - 0.40 * talking          # 有旁白時約 -13dB，空檔時回升
    fade = np.minimum(1, tt / 1.5) * np.minimum(1, (total - tt) / 3.0)
    music *= (duck * fade)[:, None].astype(np.float32)

    mix = music + voice[:, None]
    mix *= 0.97 / max(0.97, np.max(np.abs(mix)))
    (PROJ / "build").mkdir(exist_ok=True)
    wavfile.write(PROJ / "build" / "mix.wav", SR, (mix * 32767).astype(np.int16))
    rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
    print(f"mix.wav {N / SR:.2f}s  voice rms {rms(voice):.1f} dB  music rms {rms(music):.1f} dB")


if __name__ == "__main__":
    main()
