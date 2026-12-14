#!/usr/bin/env python3
"""依講稿產生錄音稿（script/recording-script.md）。用法：PROJECT=report python3 tools/recording_script.py"""
import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJ = (ROOT / os.environ.get("PROJECT", ".")).resolve()
MARK = re.compile(r"\{([^|{}]+)\|([^|{}]+)\}")

d = json.loads((PROJ / "script" / "narration.json").read_text())
title = d.get("meta", {}).get("title", "阿美族豐年祭")
out = [f"# 錄音稿：{title}", "",
       "每句前面的編號就是檔名，例如第五段第 3 句存成 `05-03.m4a`。開場是 00，結尾是最後一個編號。", "",
       "- 建議每位組員錄自己負責的段落；用手機在安靜的地方錄就可以，m4a、mp3、wav 都行。",
       "- 一句一個檔最方便；也可以一次錄完整段，句子之間停 2 秒，再切開。",
       "- 照自己的節奏唸就好，動畫和字幕會自動對齊。",
       "- 不必一次錄完：錄好的句子用你們的聲音，還沒錄的先用 AI 配音。",
       "- 底線是族語，括號內是唸法。", ""]
for si, sc in enumerate(d["scenes"]):
    if sc.get("num"):
        head = f"第{sc['num']}段　{sc['title']}" + (f"（報告：{sc['by']}）" if sc.get("by") else "")
    else:
        head = "開場" if si == 0 else "結尾"
    k = sc.get("key", f"{si:02d}")
    out += [f"## {k}　{head}", ""]
    for i, line in enumerate(sc["lines"]):
        t = line if isinstance(line, str) else line["say"]
        out += [f"**{k}-{i + 1:02d}**　" + MARK.sub(lambda m: f"__{m.group(1)}__（{m.group(2)}）", t), ""]
(PROJ / "script" / "recording-script.md").write_text("\n".join(out))
print("wrote", PROJ / "script" / "recording-script.md")
