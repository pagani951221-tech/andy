#!/usr/bin/env python3
"""逐句產生旁白配音（edge-tts，zh-TW 語音），並輸出每句的長度與字幕時間點。

自己錄的句子放在 recordings/，檔名用錄音稿的編號（例如 recordings/03-05.m4a，
支援 m4a/mp3/wav/aac/ogg/flac）。有錄音的句子用錄音，沒有的仍用 AI 配音。

輸出：
  audio/lines/<hash>.mp3   每句的語音（依 聲音+語速+文字 快取）
  audio/lines.json         每句的長度、字幕片段與片段起始時間
"""
import asyncio
import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
# PROJECT 環境變數指定影片專案目錄（預設是本目錄，也就是原本的豐年祭影片）
PROJ = (ROOT / os.environ.get("PROJECT", ".")).resolve()
OUT = ROOT / "audio" / "lines"
REC = PROJ / "recordings"
REC_EXT = (".m4a", ".mp3", ".wav", ".aac", ".ogg", ".flac")
PROXY = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")

MARK = re.compile(r"\{([^|{}]+)\|([^|{}]+)\}")
SPLIT = re.compile(r"(?<=[，。：；！？])")
PUNCT = re.compile(r"[，。：；！？、「」『』・\s,.!?:;'\"()（）]")
MAX_SUB = 21  # 字幕單行最多字數


def say_text(s):
    return MARK.sub(lambda m: m.group(2), s)


def sub_text(s):
    return MARK.sub(lambda m: m.group(1), s)


def bare(s):
    return PUNCT.sub("", s)


def fragments(line):
    """把一句話依標點切成字幕片段：[(字幕文字, 朗讀字數)]"""
    parts = [p for p in SPLIT.split(line) if p]
    out, cur = [], ""
    for p in parts:
        if cur and len(bare(sub_text(cur + p))) > MAX_SUB:
            out.append(cur)
            cur = p
        else:
            cur += p
    if cur:
        out.append(cur)
    res = []
    for f in out:
        shown = sub_text(f).strip()
        shown = re.sub(r"[，。：；]+$", "", shown)
        res.append((shown, len(bare(say_text(f)))))
    return res


def audio_span(path):
    """回傳 (總長度, 語音開始, 語音結束) 秒：以靜音偵測去掉頭尾空白"""
    dur = float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", str(path)]).decode().strip())
    err = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(path), "-af",
         "silencedetect=noise=-45dB:d=0.08", "-f", "null", "-"],
        capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\-\d.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\-\d.]+)", err)]
    begin, end = 0.0, dur
    if starts and starts[0] <= 0.02 and ends:
        begin = ends[0]
    if starts and (len(starts) > len(ends) or abs(ends[-1] - dur) < 0.05):
        end = starts[-1]
    return dur, max(0.0, begin), min(dur, end)


async def synth(text, voice, rate, path, sem):
    async with sem:
        for attempt in range(5):
            try:
                com = edge_tts.Communicate(text, voice, rate=rate,
                                           boundary="WordBoundary", proxy=PROXY)
                words, buf = [], bytearray()
                async for ch in com.stream():
                    if ch["type"] == "audio":
                        buf.extend(ch["data"])
                    elif ch["type"] == "WordBoundary":
                        words.append({"t": ch["offset"] / 1e7, "text": ch["text"]})
                if not buf:
                    raise RuntimeError("empty audio")
                path.write_bytes(bytes(buf))
                path.with_suffix(".json").write_text(
                    json.dumps(words, ensure_ascii=False))
                return
            except Exception as e:  # noqa: BLE001
                if attempt == 4:
                    raise
                print(f"  retry {attempt + 1}: {e}", file=sys.stderr)
                await asyncio.sleep(2 * (attempt + 1))


def import_recording(src):
    """把使用者的錄音轉成 24kHz 單聲道 mp3：句中超過 0.35 秒的停頓縮成 0.22 秒，音量調到和 AI 配音相近"""
    st = src.stat()
    h = hashlib.sha1(f"{src.name}|{st.st_size}|{int(st.st_mtime)}|v3".encode()).hexdigest()[:12]
    dst = OUT / f"rec_{h}.mp3"
    if not dst.exists():
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-ac", "1", "-ar", "24000",
                        "-af", "highpass=f=70,silenceremove=stop_periods=-1:stop_duration=0.35:stop_threshold=-42dB:stop_silence=0.22,loudnorm=I=-19:TP=-2:LRA=9", "-b:a", "96k", str(dst)],
                       check=True)
    return dst


async def main():
    data = json.loads((PROJ / "script" / "narration.json").read_text())
    voice, rate = data["voice"], data.get("rate", "+0%")
    OUT.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(4)
    jobs, items = [], []
    recs = {}
    if REC.is_dir():
        for f in REC.iterdir():
            if f.suffix.lower() in REC_EXT:
                recs[f.stem] = f
    used = 0
    for si, sc in enumerate(data["scenes"]):
        for i, line in enumerate(sc["lines"]):
            line = line if isinstance(line, str) else line["say"]
            key = f"{sc.get('key', f'{si:02d}')}-{i + 1:02d}"
            if key in recs:
                items.append((sc["id"], i, line, import_recording(recs[key])))
                used += 1
                continue
            say = say_text(line)
            h = hashlib.sha1(f"{voice}|{rate}|{say}".encode()).hexdigest()[:12]
            p = OUT / f"{h}.mp3"
            items.append((sc["id"], i, line, p))
            if not p.exists() or not p.with_suffix(".json").exists():
                jobs.append(synth(say, voice, rate, p, sem))
    if jobs:
        print(f"synthesizing {len(jobs)} lines …")
        await asyncio.gather(*jobs)

    result, total, chars = {}, 0.0, 0
    for sid, i, line, p in items:
        dur, begin, end = audio_span(p)
        wj = p.with_suffix(".json")
        if wj.exists():
            words = json.loads(wj.read_text())
        else:
            # 自己的錄音沒有逐字時間：依字數平均分配字幕片段
            n_all = max(1, len(bare(say_text(line))))
            words = [{"t": begin + (end - begin) * k / n_all, "text": ch}
                     for k, ch in enumerate(bare(say_text(line)))]
        # 每個片段的起始時間 = 累計字數對應到的詞的時間
        cum, acc = [], 0
        for w in words:
            cum.append((acc, w["t"]))
            acc += len(bare(w["text"]))
        frs, pos, subs = fragments(line), 0, []
        for shown, n in frs:
            t = begin
            for c, wt in cum:
                if c >= pos:
                    t = wt
                    break
            subs.append({"text": shown, "t": round(max(0.0, t - begin), 3)})
            pos += n
        subs[0]["t"] = 0.0
        result.setdefault(sid, []).append({
            "file": str(p.relative_to(ROOT)),
            "trim": round(begin, 3),
            "dur": round(end - begin, 3),
            "subs": subs,
        })
        total += end - begin
        chars += len(bare(say_text(line)))
    (PROJ / "audio").mkdir(parents=True, exist_ok=True)
    (PROJ / "audio" / "lines.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=1))
    print(f"自己的錄音 {used} 句，AI 配音 {len(items) - used} 句")
    print(f"lines={len(items)} chars={chars} speech={total:.1f}s "
          f"({chars / total:.2f} 字/秒)")
    for sid, ls in result.items():
        print(f"  {sid:10s} {len(ls):2d} 句 {sum(x['dur'] for x in ls):6.1f}s")


if __name__ == "__main__":
    asyncio.run(main())
