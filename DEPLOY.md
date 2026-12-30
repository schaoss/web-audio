# Web Audio 網域遷移

目標為 `https://webaudio.garyc.fyi/`。主站的設定見 [cloudflare.config.ts](cloudflare.config.ts)。本機演練不會建立 Worker、綁定網域、設定 GitHub 變數或修改線上網站。

## 本機驗證

使用 Node.js 24 和 pnpm 10.28.2。

```sh
pnpm install --frozen-lockfile
pnpm run lint
pnpm run test:run
pnpm run deploy:check
pnpm run build:pages
```

`deploy:check` 先做型別檢查和正式建置，再以 Cloudflare CLI 1.4.0 的 `--dry-run` 檢查靜態資產。執行 `pnpm run preview` 預覽主站。要驗證舊站，另開終端機執行 `pnpm exec vite preview --host 127.0.0.1 --port 4190 --base /web-audio/ --outDir dist-pages`，開啟 `http://127.0.0.1:4190/web-audio/`。

## 日常發布

`master` 通過合併後，Cloudflare Workers Builds 自動建置並部署。GitHub Actions 的 `WEB_AUDIO_REDIRECT=true` 只會在舊網域發布轉址頁。下列切換步驟供重建環境時參考。

驗收時開啟 [sitemap.xml](https://webaudio.garyc.fyi/sitemap.xml) 的 12 個網址，檢查每個頁面的標題、描述、canonical、分享圖及教學連結。請同時測試 `/sequencer/` 和舊的 `/#/sequencer`，兩種入口都要能直接開啟並重新整理。分享網址的查詢參數不列入網站地圖。

## 首次切換

1. 確認目前的 GitHub Pages 仍能開啟，記錄 `gh-pages` 的提交。確認 Cloudflare 中的 `web-audio` Worker 和目標子網域沒有被其他服務使用。先保持 GitHub 的 `WEB_AUDIO_REDIRECT` 未設定。
2. 核准上線後，將通過檢查的版本推送至 `schaoss/web-audio` 的 `master`。依其他專案的做法，在 Cloudflare Workers Builds 連接該分支，根目錄為 repo 根目錄，Worker 名稱為 `web-audio`。設定 Node.js 24 和 pnpm 10.28.2。在 [Workers Builds 的建置變數](https://developers.cloudflare.com/workers/ci-cd/builds/build-image/) 設定 `SKIP_DEPENDENCY_INSTALL=1`，避免兩種鎖檔影響安裝。建置指令為 `pnpm install --frozen-lockfile && pnpm run lint && pnpm run test:run && pnpm run build`。部署指令為 `npx --yes cf@1.4.0 deploy ./dist`。只發布正式分支，確認網域與 HTTPS 憑證生效。
3. 驗證新站首頁、選單、`/#/sequencer?bpm=95`、`/#/wave-surfer`、`/#/source`、`/#/voice-changer`。確認音檔及工作執行緒都能載入。用耳機測試拒絕授權、重試、停止及切頁後釋放麥克風。
4. 新站驗收後，在 GitHub Actions 的 repository variables 設定 `WEB_AUDIO_REDIRECT=true`，手動執行 `master` 的 Web Audio CI。此時 GitHub Pages 會改為發布 [轉址頁](legacy-pages/index.html)。確認 `https://schaoss.github.io/web-audio/#/sequencer?bpm=95` 抵達同一個範例且速度維持 95。README 的 Live Demo 直接指向新站，鐵人賽原文連結可保持不變。

用[第 23 天文章](iron-man-30-days/23-sequencer-2.md)的 Live Demo 驗證轉址。確認 100 BPM、六列原始鼓組與七列旋律都已還原，最下方 Clap 列空白。點亮一個 Clap 格子後重新整理，確認新舊格子都保留。

若要撤回轉址，清除 `WEB_AUDIO_REDIRECT` 並重跑 `master` 的 Web Audio CI，驗證舊站恢復獨立運作。若新站需回復，先停用有問題的自動建置，回復上一個健康的 Worker 版本。首次部署沒有前一版時，先恢復舊站，再處理新站的網域綁定。

## GA4

舊版 Universal Analytics 已移除。若不啟用分析，保持 `VITE_GA_MEASUREMENT_ID` 空白，網站不載入 Google 代碼。

1. 在 [Google Analytics 管理](https://support.google.com/analytics/answer/12270356?hl=zh-Hant) 選取 GA4 資源的網站資料串流，確認網址為 `https://webaudio.garyc.fyi`。建議為本站單獨建立串流，以免影響其他網站。
2. 網站以 Vue Router 手動記錄每個範例的 `page_view`。在這個串流的「加強型評估」中，展開網頁瀏覽的進階設定，關閉依瀏覽器記錄事件追蹤網頁變更的選項，避免重複計算。詳見 [Google 官方說明](https://developers.google.com/analytics/devguides/collection/ga4/views)。
3. 把 `G-` 開頭的評估 ID 設為 Cloudflare Workers Builds 的**建置變數** `VITE_GA_MEASUREMENT_ID`，重新建置。這是公開 ID，不要填入 API 密鑰。只有正式網域啟用追蹤，localhost 和 GitHub Pages 不載入 GA。
4. 在 GA4 即時報表確認首頁與各範例各計一次。網址以 `/sequencer/` 等正式路徑記錄，手動頁面事件不包含 BPM 等查詢參數。試著編輯格子或變更 BPM，確認不會額外增加瀏覽次數。修改或移除 ID 後都需重新建置。
