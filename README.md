# BirdScope｜AI 全球鳥類智慧探索平台

BirdScope 提供台灣鳥類圖鑑、全球鳥類探索、AI 照片分析、鳥種候選分類、生態觀察紀錄與研究助理。

## 主要功能
- 台灣鳥類資料：透過 TBN API v2.6 查詢台灣鳥類物種、學名、分類與保育資訊。
- 全球鳥類探索：整合 iNaturalist 公開物種與觀察資料。
- AI 照片辨識：Nyckel 專用鳥類分類器提供鳥種候選；Cloudflare Workers AI Moondream 描述照片可見特徵。
- AI 研究助理：Cloudflare Workers AI Gemma，以繁體中文回答鳥類生態問題。
- 生態觀察地圖、數位調查表、鳥鳴錄音、互動教材與統計分析。
- 個人觀察紀錄預設儲存在瀏覽器本機。

## 專案目錄
- `index.html`, `styles.css`, `app.js`：網站前端。
- `worker/index.js`：Cloudflare Worker API。
- `worker/wrangler.jsonc`：Worker 名稱與 Workers AI Binding 設定。

## Cloudflare Worker 部署

目前 Wrangler Worker 名稱為 `bird`。在 `worker` 資料夾執行：

```bash
npx wrangler login
npx wrangler deploy
```

Cloudflare Worker 需要啟用 Workers AI，並在設定中提供 `AI` binding。

### Nyckel 分類器設定

在 Cloudflare Dashboard 的 Worker `bird` → Settings → Variables and Secrets，新增以下 **Secrets**：

- `NYCKEL_CLIENT_ID`：Nyckel OAuth Client ID。
- `NYCKEL_CLIENT_SECRET`：Nyckel OAuth Client Secret。
- `NYCKEL_FUNCTION_ID`：選填；未設定時使用程式內預設 Function ID。

也可以在 `worker` 目錄使用 Wrangler 設定：

```bash
npx wrangler secret put NYCKEL_CLIENT_ID
npx wrangler secret put NYCKEL_CLIENT_SECRET
npx wrangler secret put NYCKEL_FUNCTION_ID
```

請勿將 Client Secret、存取 Token 或其他機密提交到 GitHub，也不要放進前端程式碼。設定完成後才需要重新部署 Worker，讓新的程式版本生效。

### 健康檢查

開啟：

```
https://bird.yiwen951127.workers.dev/api/health
```

確認回傳 `ok: true`、`aiBinding: true`，以及分類器狀態 `configured`。分類器狀態會檢查必要的 Nyckel Secrets 是否存在，不代表已實際完成一次辨識測試。

## API 路由
- `GET /api/health`：Worker、AI Binding 與 Nyckel 設定狀態。
- `GET /api/taiwan/birds`：取得 TBN 台灣鳥類物種清單。
- `GET /api/taiwan/species?q=鳥名`：依名稱搜尋 TBN 鳥類。
- `POST /api/identify`：照片辨識。JSON 欄位包含 `image`（data URL Base64）及選填 `location`。
- `POST /api/chat`：鳥類研究助理。JSON 欄位包含 `message`，可選擇傳入 `history` 與 `context`。

## 前端部署
可使用 GitHub Pages 或 Cloudflare Pages 部署靜態前端。若 Worker 網址有變更，請確認 `app.js` 中的 Worker API 網址與實際部署網址一致。

## 重要提醒
- Nyckel 分類結果是 AI 候選判斷，Moondream 是照片特徵分析；兩者都不能取代專家鑑定。
- Workers AI 與 Nyckel 可能有使用額度、速率限制或計費規則，請查看各服務帳戶目前方案。
- TBN、iNaturalist 與照片資料請遵守各來源授權及敏感物種資料規範。
- GPS 與觀察紀錄目前以瀏覽器本機保存為主，請定期匯出備份。
