#!/usr/bin/env python3
"""用組員本人的錄音當樣本，以 F5-TTS 模擬他們的聲音唸出講稿中標記 clone 的句子。

只用在本人同意的情況下。產生的句子在影片中會標示「AI 模擬聲音」。

講稿 meta.voices 設定每個人的樣本：{"姓名": {"ref": "recordings/04-03.wav", "text": "樣本內容"}}
（ref 可以是逗號分隔的多個檔案，會先接起來）。
輸出 recordings/<段落>-<句>.wav，tts.py 會把它當成錄音使用。

用法：HF_HUB_DISABLE_XET=1 PROJECT=report python3 tools/clone_voice.py
"""
import hashlib
import json
import os
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJ = (ROOT / os.environ.get("PROJECT", ".")).resolve()
MARK = re.compile(r"\{([^|{}]+)\|([^|{}]+)\}")


def ref_file(name, spec):
    refs = [PROJ / r.strip() for r in spec["ref"].split(",")]
    if len(refs) == 1:
        return str(refs[0])
    out = PROJ / "voices" / f"{name}.wav"
    out.parent.mkdir(exist_ok=True)
    if not out.exists():
        inputs = sum([["-i", str(r)] for r in refs], [])
        subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex",
                        f"concat=n={len(refs)}:v=0:a=1", str(out)], check=True)
    return str(out)


def main():
    d = json.loads((PROJ / "script" / "narration.json").read_text())
    voices = d.get("meta", {}).get("voices", {})
    jobs = []
    for si, sc in enumerate(d["scenes"]):
        for i, line in enumerate(sc["lines"]):
            if isinstance(line, dict) and line.get("clone"):
                text = line.get("gen") or MARK.sub(lambda m: m.group(2), line["say"])  # gen：只給語音用的唸法
                key = f"{sc.get('key', f'{si:02d}')}-{i + 1:02d}"
                who = line["clone"]
                sig = hashlib.sha1(f"{who}|{voices[who]['ref']}|{text}".encode()).hexdigest()[:12]
                out = PROJ / "recordings" / f"{key}.wav"
                stamp = out.with_suffix(".clone")
                if out.exists() and stamp.exists() and stamp.read_text() == sig:
                    continue
                jobs.append((key, who, text, out, stamp, sig))
    print(f"{len(jobs)} 句要產生")
    if not jobs:
        return
    from f5_tts.api import F5TTS
    f5 = F5TTS(device="cpu")
    for key, who, text, out, stamp, sig in jobs:
        v = voices[who]
        out.parent.mkdir(exist_ok=True)
        f5.infer(ref_file=ref_file(who, v), ref_text=v["text"], gen_text=text,
                 file_wave=str(out), nfe_step=32, remove_silence=False)
        stamp.write_text(sig)
        print(f"{key} {who}：{text}", flush=True)


if __name__ == "__main__":
    main()
