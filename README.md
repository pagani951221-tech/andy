# 阿美族豐年祭｜10 分鐘介紹動畫

一支介紹阿美族豐年祭（Ilisin）的動畫影片：片長 10 分鐘、1920×1080、30fps，含臺灣華語旁白、中文字幕與背景配樂。

**成品：[`output/amis-harvest-festival.mp4`](output/amis-harvest-festival.mp4)**

## 內容大綱

| 時間 | 章節 | 內容 |
| --- | --- | --- |
| 00:00 | 片頭 | 太平洋岸的年度祭典 |
| 00:28 | 01 認識阿美族 | 人口、分布、Pangcah 與 'Amis 的由來、母系社會 |
| 01:20 | 02 豐年祭是什麼 | 各地名稱、小米到水稻、阿美族的新年 |
| 02:08 | 03 什麼時候舉行 | 七月到九月、由南向北、天數 |
| 02:51 | 04 年齡階級 | 加入、晉升、分工，Pakarongay 與 mama no kapah |
| 04:06 | 05 祭典的準備 | 搭棚、捕魚、toron、siraw、hakhak、野菜 |
| 04:59 | 06 迎靈・宴靈・送靈 | 三個階段與 Pakelang |
| 06:01 | 07 歌與舞 | 圓圈舞、領唱與應答、襯詞、歌謠的禁忌 |
| 06:59 | 08 服飾與情人袋 | 花蓮與臺東的配色、alofo |
| 07:48 | 09 參加祭典的禮儀 | 六個提醒 |
| 08:36 | 10 回家 | 返鄉、學習、都市豐年祭、傳承 |
| 09:26 | 片尾 | 結語與說明 |

完整旁白稿在 [`script/narration.json`](script/narration.json)。

## 製作方式

全片由程式產生，沒有使用任何外部圖片、影片或音樂素材。

- **旁白**：`tools/tts.py` 以 [edge-tts](https://github.com/rany2/edge-tts) 的 `zh-TW-HsiaoChenNeural` 語音逐句合成。字幕顯示族語拼音，朗讀時改唸中文音譯。
- **時間軸**：`tools/timeline.py` 依每句語音長度排出各場景時間，總長固定 600 秒。
- **配樂**：`tools/audio.py` 以正弦波與雜訊合成的原創樂段（五聲音階撥奏、手鼓、海浪聲），旁白出現時自動壓低音量。
- **動畫**：`src/` 以 Node.js 的 Canvas 逐格繪製（`src/lib.js` 是人物、山海、火堆、地圖等共用元件；`src/scenes/` 是 12 個場景），交給 ffmpeg 編碼。

### 重新建置

```bash
apt-get install -y ffmpeg fonts-noto-cjk
pip install edge-tts numpy scipy fonttools
npm install
./build.sh
```

### 換成自己的聲音

照著 [`script/recording-script.md`](script/recording-script.md) 錄音，檔名用每句的編號（例如 `recordings/03-05.m4a`），放進 `recordings/` 後重跑 `./build.sh`。有錄音的句子會用你的聲音，沒有的仍用 AI 配音，可以分次補錄。

修改講稿後重跑 `./build.sh` 即可；動畫會依新的語音長度自動對齊。要換聲音，改 `script/narration.json` 的 `voice` 與 `rate`。

檢查單一畫面：`node src/render.js sheet out.png dance:20 home:11`（`場景id:場景內秒數`）。

## 內容說明與限制

- 本片是**概括性介紹**。各部落的祭典名稱、日期、流程與禁忌並不相同，實際情形請以各部落的說明為準。
- 人口數（約 23.5 萬人、約占原住民族人口 37%）依內政部 2025 年底的統計。
- 「阿美」名稱的由來採用常見說法，並在片中標示為「一般認為」。
- 人物、服飾與紋飾是簡化的**示意畫法**，並非任何特定部落的實際樣式。
- 配樂是原創合成樂段，**不是**、也沒有模仿阿美族的傳統祭典歌謠（許多祭典歌謠只能在祭典期間吟唱）。
- 旁白由 AI 語音合成。edge-tts 使用的是微軟 Edge 瀏覽器朗讀功能的非官方介面；若影片要公開發表或商業使用，建議改用官方的語音服務重新產生旁白。
