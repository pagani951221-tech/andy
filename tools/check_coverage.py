#!/usr/bin/env python3
"""比對 Google 文件原文與影片講稿，列出每段沒有唸到的句子。
用法：PROJECT=report python3 tools/check_coverage.py <原文.txt>"""
import json, os, re, sys
from difflib import SequenceMatcher
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
PROJ = (ROOT / os.environ.get("PROJECT", ".")).resolve()
MARK = re.compile(r"\{([^|{}]+)\|([^|{}]+)\}")
norm = lambda s: re.sub(r"[\W_a-zA-Z0-9]+", "", MARK.sub(lambda m: m.group(1), s).replace("台", "臺"))
HEAD = re.compile(r"^(一|二|三|四|五|六|七|八|九|十)\s*[、.．:：]")
NUM = "一二三四五六七八九十"
doc = Path(sys.argv[1]).read_text().split("\n")
secs, cur = {}, None
for ln in doc:
    m = HEAD.match(ln)
    # 段落標題：中文數字開頭且後面是標題（九的子標題「一、現代社會的影響」不算）
    if m and ("豐年祭" in ln or "阿美族的文化背景" in ln or "年齡階級制度" in ln or "傳統飲食" in ln or "傳統歌舞" in ln):
        cur = NUM.index(m.group(1)) + 1; secs[cur] = []; continue
    if cur and ln and not ln.startswith(("資料來源", "參考資料", "臺灣原住民族事典", "https", "這裡只介紹")):
        secs[cur].append(ln)
nar = json.loads((PROJ / "script" / "narration.json").read_text())
by = {s.get("num"): s for s in nar["scenes"] if s.get("num")}
for k in sorted(secs):
    sc = by[NUM[k - 1]]
    said = norm("".join(l if isinstance(l, str) else l["say"] for l in sc["lines"]))
    miss = []
    for ln in secs[k]:
        # 文件一行可能有好幾句，逐句比對
        for sent in re.split(r"(?<=[。！？])", ln):
            n = norm(sent)
            if len(n) < 4: continue
            sm = SequenceMatcher(None, n, said, autojunk=False)
            hit = sum(b.size for b in sm.get_matching_blocks())
            if hit / len(n) < 0.85: miss.append((round(hit / len(n), 2), sent.strip()))
    voices = sorted({(l.get("rec") or l.get("clone") or "AI") if isinstance(l, dict) else "AI" for l in sc["lines"]})
    print(f"第{NUM[k-1]}段 {sc['title']}｜{sc.get('by') or '（未定）'}｜聲音：{'、'.join(voices)}｜缺 {len(miss)} 句")
    for r, s in miss: print(f"    {r:.2f}  {s}")
