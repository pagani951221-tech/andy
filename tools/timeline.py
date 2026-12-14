#!/usr/bin/env python3
"""依每句語音長度排出全片時間軸。

講稿的 timing 可設定 gap（固定句間停頓、總長自動）或 total（固定總長，預設 600 秒）。

輸出 build/timeline.json，動畫與混音都以它為準。
"""
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
# PROJECT 環境變數指定影片專案目錄（預設是本目錄，也就是原本的豐年祭影片）
PROJ = (ROOT / os.environ.get("PROJECT", ".")).resolve()
FPS = 30
TOTAL = 600.0
LEAD = 2.8        # 每個場景開頭（章節標題）留白
TAIL = 1.8        # 每個場景結尾留白
OPEN_EXTRA = 4.6  # 片頭標題
END_EXTRA = 9.0   # 片尾字幕


def main():
    nar = json.loads((PROJ / "script" / "narration.json").read_text())
    lines = json.loads((PROJ / "audio" / "lines.json").read_text())
    scenes = nar["scenes"]
    tm = nar.get("timing", {})
    lead, tail = tm.get("lead", LEAD), tm.get("tail", TAIL)
    open_extra, end_extra = tm.get("open_extra", OPEN_EXTRA), tm.get("end_extra", END_EXTRA)
    speech = sum(l["dur"] for s in scenes for l in lines.get(s["id"], []))
    n_gaps = sum(max(0, len(lines.get(s["id"], [])) - 1) for s in scenes)
    fixed = sum(s.get("hold", 0) if not lines.get(s["id"]) else lead + tail for s in scenes) + (0 if not lines.get(scenes[0]["id"]) else open_extra) + (0 if not lines.get(scenes[-1]["id"]) else end_extra)
    if "gap" in tm:
        # 句間停頓固定，總長隨旁白長度而定
        gap = tm["gap"]
        total = speech + fixed + gap * n_gaps
    else:
        # 總長固定（原本的 10 分鐘影片），句間停頓自動計算
        total = tm.get("total", TOTAL)
        gap = (total - speech - fixed) / n_gaps
        assert 0.3 < gap < 1.6, f"句間停頓 {gap:.2f}s 不合理，請調整講稿或語速"

    out, cursor = [], 0.0
    for idx, sc in enumerate(scenes):
        t = lead + (open_extra if idx == 0 else 0.0)
        ls = []
        for k, l in enumerate(lines.get(sc["id"], [])):
            subs = []
            for j, s in enumerate(l["subs"]):
                e = l["subs"][j + 1]["t"] if j + 1 < len(l["subs"]) else l["dur"]
                subs.append({"text": s["text"], "start": round(t + s["t"], 3),
                             "end": round(t + e, 3)})
            src = sc["lines"][k]
            meta = {} if isinstance(src, str) else {a: b for a, b in src.items() if a != "say"}
            ls.append({"file": l["file"], "trim": l["trim"], "start": round(t, 3),
                       "dur": l["dur"], "subs": subs, **meta})
            t += l["dur"] + (gap if k < len(lines.get(sc["id"], [])) - 1 else 0.0)
        dur = sc["hold"] if not lines.get(sc["id"]) else t + tail + (end_extra if idx == len(scenes) - 1 else 0.0)
        info = {a: b for a, b in sc.items() if a not in ("lines", "id", "title")}
        out.append({"id": sc["id"], "title": sc.get("title", ""), "index": idx,
                    "start": cursor, "dur": dur, "lines": ls, **info})
        cursor += dur
    TOTAL_ = round(cursor * FPS) / FPS if "gap" in tm else total

    # 對齊到影格，並確保總長剛好 TOTAL
    total_frames = round(TOTAL_ * FPS)
    f = 0
    for i, sc in enumerate(out):
        f0 = f
        f = total_frames if i == len(out) - 1 else round((sc["start"] + sc["dur"]) * FPS)
        sc["startFrame"], sc["frames"] = f0, f - f0
        sc["start"], sc["dur"] = round(f0 / FPS, 4), round((f - f0) / FPS, 4)

    (PROJ / "build").mkdir(exist_ok=True)
    (PROJ / "build" / "timeline.json").write_text(json.dumps(
        {"fps": FPS, "total": TOTAL_, "frames": total_frames, "output": nar.get("output", "amis-harvest-festival.mp4"), "meta": nar.get("meta", {}), "gap": round(gap, 3),
         "scenes": out}, ensure_ascii=False, indent=1))
    print(f"speech={speech:.1f}s gap={gap:.2f}s total={out[-1]['start'] + out[-1]['dur']:.2f}s")
    for sc in out:
        m, s = divmod(sc["start"], 60)
        print(f"  {int(m):02d}:{s:05.2f}  {sc['id']:10s} {sc['dur']:6.2f}s  {sc['title']}")


if __name__ == "__main__":
    main()
