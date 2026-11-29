# BirdScope｜AI 全球鳥類智慧探索平台 V2.0

本專案依照《里山里海校園生態智慧探險家》及《系統介面設計說明圖》整合，淡江大學是可選調查場域之一，圖鑑與公開資料搜尋不受地點限制。

## 功能
- 台灣優先鳥類圖鑑：Cloudflare Worker 代理 TBN API v2.6，載入台灣鳥類物種清單與分類、學名、特有性、保育類及紅皮書資訊；支援搜尋、特有種／保育類／猛禽／水鳥／鳴禽／貓頭鷹分類篩選與物種資料卡。\n- 全球鳥類探索：iNaturalist 提供全球熱門鳥種、照片、學名及物種頁面；搜尋時與 TBN 結果並列顯示。照片來源資訊會盡可能一併呈現。
- AI 照片辨識：Cloudflare Workers AI Moondream 3.1；描述可見特徵並列出可能候選，不將 AI 猜測當正式鑑定。
- 生態觀察地圖：Leaflet + OpenStreetMap；顯示本機 GPS 紀錄，可載入地圖中心附近 iNaturalist 公開鳥類觀察。
- 數位調查表：日期、時間、數量、Point Count、行為、天氣、棲地、GPS、CSV 匯出。
- 鳥鳴聲景：瀏覽器麥克風錄音、下載與本機管理（需 HTTPS / localhost）。
- 互動教材：知識卡入口、探索任務、三題測驗、QR Code 產生。
- 生態分析：物種個體數、調查方法分布與場域統計。
- 個人紀錄預設使用 LocalStorage；聲音檔使用瀏覽器暫存 URL，請下載備份。

## 目錄
- `index.html`, `styles.css`, `app.js`：靜態網站前端。
- `worker/index.js`：Cloudflare Worker API。
- `worker/wrangler.jsonc`：Workers AI Binding 設定。

## A. 部署 AI Worker（必要，AI 辨識才會啟用）
1. 安裝 Node.js LTS。
2. 開啟終端機，進入 `worker` 資料夾。
3. 執行：
   ```bash
   npx wrangler login
   npx wrangler deploy
   ```
4. Cloudflare 帳號需啟用 Workers AI。設定檔已建立 `AI` Binding；不需要把 Cloudflare API Token 寫進前端或程式碼。
5. 部署成功會得到 `https://birdscope-ai-worker.<你的子網域>.workers.dev`。
6. 瀏覽器開啟該網址加 `/api/health`，確認回傳 `ok: true` 與 `aiBinding: true`。

## B. 部署網站
### 選項 1：GitHub Pages（靜態網站）
1. 將 `index.html`、`styles.css`、`app.js` 上傳到 GitHub Repository 根目錄。
2. Repository → Settings → Pages → Deploy from a branch → 選 `main` / `/root`。
3. 等待 Pages 發布後開啟網址。地圖、圖鑑與本機紀錄可使用；AI 辨識第一次使用時會要求輸入 Worker 網址。

### 選項 2：Cloudflare Pages
1. 將整個專案推送至 GitHub，Cloudflare Pages 連接該 Repository。
2. Framework preset 選 None；Build command 留空；Build output directory 設 `/`（或依專案根目錄設定）。
3. Worker 可獨立部署，不必把 AI 金鑰放到 Pages。

## C. 前端連接 Worker
1. 開啟網站 → AI 照片辨識 → 選擇圖片 → 開始 AI 辨識。
2. 第一次會出現 Worker URL 設定框，貼上部署成功的 `workers.dev` HTTPS 網址。
3. 前端已固定連接專案的 Cloudflare Worker URL；若自行部署不同 Worker，請同步修改 `app.js` 的 `WORKER` 常數。

## API
- `GET /api/health`：檢查 Worker 與 AI Binding。\n- `GET /api/taiwan/birds`：載入 TBN 台灣鳥類物種索引（最多 1000 筆 API 回傳上限）。\n- `GET /api/taiwan/species?q=鳥名`：依名稱搜尋 TBN 鳥類物種。
- `POST /api/identify`：JSON `{ "image": "data:image/jpeg;base64,...", "location": "淡江大學" }`。
- `POST /api/chat`：JSON `{ "message": "請解釋鳥類 Point Count 方法" }`。

## 重要限制與資料治理
- Cloudflare Workers AI 使用帳戶額度／計費規則，免費額度不是無限；部署後請查看 Cloudflare 帳戶當前價格與用量。
- TBN Open API v2.6 採政府資料開放授權條款；敏感物種資料會模糊化，請勿嘗試還原敏感位置。\n- iNaturalist API 有速率限制，請勿大量抓取；本前端為使用者查詢型用途。
- iNaturalist 照片與觀察資料有各自授權與來源條件；展示時保留來源連結，重新散布前先確認授權。
- AI 影像模型是一般視覺理解模型，不是經過本地鳥種資料集驗證的專用分類器；結果只供候選判讀，不應直接成為正式調查鑑定。
- GPS 與觀察紀錄目前存在使用者瀏覽器，不會自動同步到雲端或其他裝置。請定期匯出 CSV。
- 錄音檔案需下載保存；重新整理頁面或清理瀏覽器暫存可能使本機音檔播放連結失效。
- 地圖與圖表依賴第三方 CDN／公開服務，首次載入需網路連線。

## 來源與技術文件
- Cloudflare Workers AI Bindings: https://developers.cloudflare.com/workers-ai/configuration/bindings/
- Moondream 3.1 model: https://developers.cloudflare.com/ai/models/@cf/moondream/moondream3.1-9B-A2B/
- TBN API v2.6: https://www.tbn.org.tw/data/api/v26\n- iNaturalist Developers/API: https://www.inaturalist.org/pages/developers
- iNaturalist API practices: https://www.inaturalist.org/pages/api+recommended+practices
- Leaflet: https://leafletjs.com/


## D. 專用鳥種分類器（第二階段；目前尚未連線）
目前 Worker 的 Moondream 只負責「照片特徵描述」，不應將它的自由文字當成物種分類結果。這次已在 Worker 加入可選的專用分類器介面：
- Worker 變數 `BIRD_CLASSIFIER_URL`：外部分類服務的 HTTPS POST URL。
- Worker Secret `BIRD_CLASSIFIER_TOKEN`：選用的 Bearer Token；不可放在前端。
- 分類服務接收 JSON：`{ "image": "data:image/jpeg;base64,...", "location": "新北市", "topK": 5 }`。
- 分類服務回傳 JSON：`{ "candidates": [{ "scientificName": "Urocissa caerulea", "commonName": "臺灣藍鵲", "score": 0.91, "taxonId": "optional" }] }`。
- Worker 會限制最多五筆候選，檢查分數範圍，並將分類器失敗與未設定狀態分開回傳。前端不會再從 Moondream 的散文答案猜出鳥名。
- 尚未設定分類服務時，網站會清楚顯示「專用鳥類分類器尚未連線」，不會假裝已完成精細物種辨識。

### 模型選型注意
PlumaDINO-vits16plus-r2 的模型卡列出 10,911 種 AviList v2025b 鳥類分類，並要求輸入完整鳥體 crop；其公開測試集 Top-1/Top-5 數字不是台灣場域的實測保證。模型卡亦標示非商業授權及上游 DINOv3 授權條件。正式部署前必須確認專案用途符合授權，並加入鳥體偵測／裁切、台灣鳥種名稱對照及台灣實拍測試集。模型目前沒有現成的 Hugging Face Inference Provider，因此不能只填模型名稱就直接呼叫。
參考：https://huggingface.co/yxsi/PlumaDINO-vits16plus-r2

### 設定方式（等分類服務真正部署完成後才執行）
在 worker 專案目錄：
```powershell
npx.cmd wrangler secret put BIRD_CLASSIFIER_TOKEN
```
依照提示貼上分類服務 Token。再於 `worker/wrangler.jsonc` 的 `vars` 加入分類服務 URL（URL 不是密碼），然後重新部署：
```powershell
npx.cmd wrangler deploy
```
不要在未取得真正可用的分類服務網址前設定假網址。