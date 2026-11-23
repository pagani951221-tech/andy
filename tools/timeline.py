#!/usr/bin/env python3
"""依每句語音長度排出全片時間軸，總長固定為 600 秒（10 分鐘）。

輸出 build/timeline.json，動畫與混音都以它為準。
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FPS = 30
TOTAL = 600.0
LEAD = 2.8        # 每個場景開頭（章節標題）留白
TAIL = 1.8        # 每個場景結尾留白
OPEN_EXTRA = 4.6  # 片頭標題
END_EXTRA = 9.0   # 片尾字幕


def main():
    nar = json.loads((ROOT / "script" / "narration.json").read_text())
    lines = json.loads((ROOT / "audio" / "lines.json").read_text())
    scenes = nar["scenes"]
    speech = sum(l["dur"] for s in scenes for l in lines[s["id"]])
    n_gaps = sum(len(lines[s["id"]]) - 1 for s in scenes)
    fixed = len(scenes) * (LEAD + TAIL) + OPEN_EXTRA + END_EXTRA
    gap = (TOTAL - speech - fixed) / n_gaps
    assert 0.3 < gap < 1.6, f"句間停頓 {gap:.2f}s 不合理，請調整講稿或語速"

    out, cursor = [], 0.0
    for idx, sc in enumerate(scenes):
        t = LEAD + (OPEN_EXTRA if idx == 0 else 0.0)
        ls = []
        for k, l in enumerate(lines[sc["id"]]):
            subs = []
            for j, s in enumerate(l["subs"]):
                end = l["subs"][j + 1]["t"] if j + 1 < len(l["subs"]) else l["dur"]
                subs.append({"text": s["text"], "start": round(t + s["t"], 3),
                             "end": round(t + end, 3)})
            ls.append({"file": l["file"], "trim": l["trim"],
                       "start": round(t, 3), "dur": l["dur"], "subs": subs})
            t += l["dur"] + (gap if k < len(lines[sc["id"]]) - 1 else 0.0)
        dur = t + TAIL + (END_EXTRA if idx == len(scenes) - 1 else 0.0)
        out.append({"id": sc["id"], "title": sc["title"], "index": idx,
                    "start": cursor, "dur": dur, "lines": ls})
        cursor += dur

    # 對齊到影格，並確保總長剛好 TOTAL
    total_frames = round(TOTAL * FPS)
    f = 0
    for i, sc in enumerate(out):
        f0 = f
        f = total_frames if i == len(out) - 1 else round((sc["start"] + sc["dur"]) * FPS)
        sc["startFrame"], sc["frames"] = f0, f - f0
        sc["start"], sc["dur"] = round(f0 / FPS, 4), round((f - f0) / FPS, 4)

    (ROOT / "build").mkdir(exist_ok=True)
    (ROOT / "build" / "timeline.json").write_text(json.dumps(
        {"fps": FPS, "total": TOTAL, "frames": total_frames, "gap": round(gap, 3),
         "scenes": out}, ensure_ascii=False, indent=1))
    print(f"speech={speech:.1f}s gap={gap:.2f}s total={out[-1]['start'] + out[-1]['dur']:.2f}s")
    for sc in out:
        m, s = divmod(sc["start"], 60)
        print(f"  {int(m):02d}:{s:05.2f}  {sc['id']:10s} {sc['dur']:6.2f}s  {sc['title']}")


if __name__ == "__main__":
    main()
