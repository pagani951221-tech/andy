#!/usr/bin/env bash
# 一鍵重建影片：配音 → 時間軸 → 混音 → 動畫渲染 → output/amis-harvest-festival.mp4
#
# 需求：Node.js 22+、Python 3.10+、ffmpeg、fonts-noto-cjk
#   apt-get install -y ffmpeg fonts-noto-cjk
#   pip install edge-tts numpy scipy fonttools
#   npm install
#
# 配音使用 edge-tts（微軟 Edge 朗讀語音，需能連線到 speech.platform.bing.com）。
# audio/lines/ 已存有產生好的語音；講稿沒有改動時不會重新連線。
set -euo pipefail
cd "$(dirname "$0")"

python3 tools/fonts.py      # 取出繁體中文字型到 build/fonts/
python3 tools/tts.py        # 逐句配音（有快取）
python3 tools/timeline.py   # 排出 10 分鐘時間軸
python3 tools/audio.py      # 旁白 + 原創配樂混音
node src/render.js all "$@" # 逐格渲染並合併音訊（加 --force 可重畫全部片段）
