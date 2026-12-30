# JavaScript 音樂漫遊 - 30 天探索 Web Audio！

如同一道好料理需要具備色、香、味，一個好網站除了好內容之外，也需要透過互動性更高的視覺、聽覺，來與內容相輔相成。

本系列將從 `Web Audio API` 出發，以說明搭配範例，從實作中逐步認識 API 規格；並挑選數個主流、有趣的 Audio 相關套件如：[`Tone.js`](https://github.com/Tonejs/Tone.js)、[`wavesurfer.js`](https://github.com/wavesurfer-js/wavesurfer.js) 等，透過 JavaScript，玩轉聲音於程式的字裡行間。

歡迎您與我一同踏上這趟旅程，讓我們於科技與藝術的交會處相逢，一起在音樂中肆意漫遊。

[Live Demo](https://webaudio.garyc.fyi/)

![指揮家與管弦樂團](src/assets/ironman.png)

## 2019 iT 邦幫忙 鐵人賽

本專案為參加鐵人賽的程式部分；每篇文章皆可搭配當日的 branch 看程式範例。

![iron-man](https://ithelp.ithome.com.tw/images/ironman/10th/kv-bg-content.png)

- 參賽文章在 [這裡](https://ithelp.ithome.com.tw/users/20111380/ironman/1783)
- HackMD 好讀版在 [這裡](https://hackmd.io/c/Hksoyrxhm/%2FZyRVQ2LOQjenkhZG28iVhg)

## 技術棧

| 類別 | 技術 |
|------|------|
| 框架 | Vue 3.5 + TypeScript 5.9 |
| 建置 | Vite 7 |
| 樣式 | UnoCSS 66 + SCSS |
| 測試 | Vitest 4 + happy-dom |
| 音訊 | Web Audio API, Tone.js 15, wavesurfer.js 7 |
| 工具 | ESLint 10 (flat config), vue-tsc |

## 執行專案

使用 Node.js 24（見 `.nvmrc`）和 pnpm 10.28.2。GitHub Actions 以 pnpm 為主，另保留獨立的 Bun 相容性檢查。

```bash
# 安裝依賴
pnpm install --frozen-lockfile

# 開發模式
pnpm run dev

# 型別檢查
pnpm run typecheck

# 程式碼檢查
pnpm run lint

# 執行測試
pnpm run test:run

# 建置專案
pnpm run build
pnpm run preview
```

使用麥克風與變聲器需在 localhost、127.0.0.1 或 HTTPS 下操作。按下播放或 On 才會要求權限，按暫停、關閉、切換音源或離開頁面就會停止收音。聲音在本機處理。監聽時請先戴耳機，避免回授。

## 專案結構

```
src/
├── components/     # 共用元件
├── composables/   # 麥克風、AudioContext 與主題
├── lib/           # 音高偵測、變聲、音訊工具與 GA4
├── stores/        # Pinia store
├── views/         # 頁面元件
│   ├── Analyser.vue
│   ├── GuitarTuner.vue
│   ├── GuitarTuner_2.vue
│   ├── PannerNode.vue
│   ├── Sequencer.vue
│   ├── Source.vue
│   ├── StereoPannerNode.vue
│   ├── Tone.vue
│   ├── VoiceChanger.vue
│   ├── WaveSurfer.vue
│   └── WebAudioApi.vue
├── main.ts
├── router.ts
└── store.ts
```

## 範例說明

首頁可直達[音序器](https://webaudio.garyc.fyi/sequencer/)、[麥克風吉他調音器](https://webaudio.garyc.fyi/guitar-tuner-2.0/)與[變聲器](https://webaudio.garyc.fyi/voice-changer/)。各範例有操作提示和相關文章，連結的數字沿用文章標題編號（從 00 起算）。音序器的教學放在選單裡，手機橫放時保留完整編曲區。

點選滑桿旁的數字可直接輸入，按 Enter 或移開焦點套用。播放或收音時若往下捲，選單旁會出現暫停或停止鍵。

| 頁面 | 說明 |
|------|------|
| Web Audio API | 基礎 Web Audio API 操作：振盪器、濾波器 |
| Guitar Tuner | 播放各弦的參考音，調整基準音與調弦法 |
| Guitar Tuner 2.0 | 用麥克風偵測音高及音分偏差 |
| Stereo Panner | 立體聲左右聲道控制 |
| 2D Panner | 拖動或以方向鍵移動聽者與音源 |
| Source | 音源播放與視覺化 |
| Analyser | 頻譜分析器 |
| Voice Changer | 變聲器效果 |
| Tone.js | Tone.js 合成器範例 |
| Sequencer | 鼓組與旋律各有七列，每列 16 格，鼓組最下方為 Clap |
| WaveSurfer | 波形視覺化播放器 |

### 分享音序器編曲

從空格起筆會連續填入，從亮格起筆則連續擦除，同一筆折返不會重複切換。清除或隨機編排後，8 秒內可復原該音軌。再次編輯、切換音軌或離開頁面會結束這次復原機會。

編輯格子或調整 BPM 後，直接複製網址即可分享。拖曳會在放開時更新網址。每列 16 格用四位十六進位數字表示，從左至右對應最高位到最低位。`d` 表示鼓組，`l` 表示旋律。空白音軌省略，Clap 有啟用的格子時才會在 `d` 末尾加上第七段。[第 23 天的舊連結](iron-man-30-days/23-sequencer-2.md) 仍沿用前六列，Clap 預設靜音。

## 網站部署

Cloudflare Workers Static Assets 發布 `dist/`。[範例清單](src/lib/demos.ts) 同時提供路由、目錄和教學連結。[建置外掛](build/pages.ts) 為首頁和 11 個範例產生獨立 HTML、分享資訊、[網站地圖](https://webaudio.garyc.fyi/sitemap.xml) 和 robots.txt。舊的 `/#/sequencer?bpm=95` 會轉到 `/sequencer/?bpm=95`。GitHub Pages 目前只發布轉址頁，`dist-pages/` 保留作為備援。[網域切換、GA4 與回復步驟](DEPLOY.md)。

## License

MIT
