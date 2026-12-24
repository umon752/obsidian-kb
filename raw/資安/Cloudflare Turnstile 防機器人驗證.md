## 用途

Cloudflare 的「我不是機器人」驗證，用來擋程式自動大量送出表單（留言、祝福、聯絡表單等）。一般使用者通常不用點任何東西，驗證元件在背景檢查瀏覽器後就發 token。

案例：中保科 50 周年典藏站的線上祝福送出（2026-12-24）。

## 名詞

| 名詞 | 意思 |
| --- | --- |
| 驗證元件（widget） | 放在頁面上的 Turnstile 元件，負責檢查瀏覽器 |
| token | 驗證元件檢查通過後發的一次性憑證，跟著表單送出 |
| site key | 公開金鑰，前端顯示驗證元件用 |
| secret key | 私密金鑰，後端驗證 token 用 |
| Siteverify | Cloudflare 的驗證 API，後端用它確認 token 是真的 |

## 流程

1. 頁面上的驗證元件在背景檢查瀏覽器，判定是真人就發一個 token
2. 使用者送出表單時，把 token 一起送出
3. 後端用 secret key 呼叫 Cloudflare 的 Siteverify API，確認 token 是真的
4. 通過才存資料；不通過回錯誤（例：400 `CAPTCHA_FAILED`）

```
瀏覽器 ──(1) 檢查瀏覽器──→ Cloudflare
瀏覽器 ←── 發 token ────── Cloudflare
瀏覽器 ──(2) 表單 + token──→ 後端
                            後端 ──(3) token + secret key──→ Cloudflare Siteverify
                            後端 ←── success: true / false ── Cloudflare Siteverify
瀏覽器 ←──(4) 201 或 400 ── 後端
```

**一定要做第 3 步**：只放前端元件沒有防護效果，任何人都能送一個假 token 給後端。

## 兩把金鑰

| 金鑰 | 放哪裡 | 用途 |
| --- | --- | --- |
| site key | 前端，公開沒關係 | 在頁面顯示驗證元件、取得 token |
| secret key | 只放後端環境變數 | 後端向 Cloudflare 驗證 token |

- 兩把必須是同一組，只換其中一把，驗證一定失敗
- Cloudflare 建議測試站、正式站各用一組

### 金鑰放在 .env

兩把金鑰都放在各自專案的 `.env`，`.env` 不進版控，也不寫進程式碼。

| 金鑰 | 放哪個 `.env` | 範例變數名稱 |
| --- | --- | --- |
| site key | 前端專案 | Nuxt：`NUXT_PUBLIC_TURNSTILE_SITE_KEY` |
| secret key | 後端專案 | 由後端決定 |

- 前端專案只放 site key，secret key 不能出現在前端
- `.env.example` 列出變數名稱、值留空，提醒部署的人要設定
- 測試站、正式站在伺服器上設環境變數，或在伺服器的 `.env` 填值
- Nuxt 的 `NUXT_PUBLIC_*` 在伺服器啟動時讀取，換金鑰後重啟（例：PM2）即可，不必重新建置。純靜態輸出（`nuxt generate`）例外：值在建置時就寫進檔案，要重新建置
- 沒設 site key，驗證元件出不來，表單送不出去

案例：中保科 50 周年典藏站的後端表示，金鑰由後端自己放到 `.env`，`.env` 不進版控（2026-12-24）。

### site key 為什麼可以公開

- 驗證元件在使用者的瀏覽器裡跑，site key 一定寫在網頁裡，本來就看得到；Cloudflare 文件把它定義為公開識別碼
- 它只能顯示驗證元件，拿到的人還是要通過 Cloudflare 的檢查才有 token
- 判定 token 真假靠 secret key，site key 不參與
- 每組金鑰可以限定允許的網域，別人把 site key 放到自己的網站上，元件不能用

**真正要保護的是 secret key**：外流的話別人可以冒充你的後端去驗證 token。不能寫進前端或程式碼。

### 允許的網域（Hostname）

在 Cloudflare 後台建立金鑰時，至少要填一個允許的網域。

- 只填網域：`example.com`。不能帶 `https://`、port 或路徑，也不支援 `*`
- 子網域自動包含：填 `example.com`，`www.example.com` 也能用
- 反過來不行：只填 `www.example.com`，`example.com` 不能用
- 正式站的金鑰不建議允許 `localhost`，本機開發用測試金鑰

## 前端

### 驗證元件的模式

在 Cloudflare 後台建立金鑰時選。

| 模式 | 使用者看到什麼 |
| --- | --- |
| Managed（建議） | 由 Cloudflare 依風險決定，有疑慮時才要勾選方塊 |
| Non-Interactive | 看得到載入中的元件，不用操作 |
| Invisible | 完全看不到。隱私權政策必須附上 Cloudflare 的 Turnstile 隱私權說明 |

想讓多數人看不到、必要時才出現：用 Managed，前端再設 `appearance: 'interaction-only'`。

### 載入與取得 token

```html
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" async></script>
```

```js
let token = ''
const id = turnstile.render('#captcha', {
  sitekey: '<site key>',
  appearance: 'interaction-only',        // 需要使用者操作時才顯示
  callback: (t) => (token = t),          // 通過，拿到 token
  'expired-callback': () => (token = ''), // 過期，舊的不能再用
  'error-callback': () => true,          // 自己處理錯誤
})

turnstile.reset(id) // 重新取 token
```

- token 過期後預設會自動換新的（`refresh-expired: 'auto'`）
- 失敗後預設會自動重試（`retry: 'auto'`，間隔 8 秒）
- 要處理載入失敗：網路不通或被擋時，`api.js` 可能一直沒有回應，要自己設等待上限並提示使用者，否則按鈕會一直停在「送出中」

### CSP 要放行

網站有設 CSP（內容安全政策）時，沒放行就載入不了。

| 指令 | 加入的值 |
| --- | --- |
| `script-src` | `https://challenges.cloudflare.com` |
| `frame-src` | `https://challenges.cloudflare.com` |

## 後端：呼叫 Siteverify

`POST https://challenges.cloudflare.com/turnstile/v0/siteverify`

| 參數 | 必填 | 說明 |
| --- | --- | --- |
| `secret` | 是 | secret key |
| `response` | 是 | 前端送來的 token |
| `remoteip` | 否 | 使用者的 IP |
| `idempotency_key` | 否 | 自己產生的 UUID。連線失敗要重試同一個 token 時帶同一個值，才不會被當成重複使用 |

- 看回應的 `success`：`true` 才存資料
- 失敗原因在 `error-codes`。過期或已用過都是 `timeout-or-duplicate`
- 一定從後端呼叫，不能從瀏覽器呼叫，否則 secret key 會外流

## token 規則

- 只能驗證一次，用過就失效
- 產生後 5 分鐘（300 秒）內有效
- 最長 2048 字元
- 驗證失敗、過期或已用過，都要重新取 token（`turnstile.reset()`）

補充：Cloudflare 各地節點同步需要時間，剛用過的 token 在幾秒內可能還驗得過（官方目標是 5 秒後擋下至少 99%）。所以不能只靠 token 防止重複送出，前端送出時仍要鎖住按鈕。

### 哪些錯誤會用掉 token

取決於後端的檢查順序。token 要送到 Cloudflare 驗證才算用掉，在那之前就擋下的錯誤不影響。

案例：中保科 50 周年典藏站的後端順序（後端 2026-12-24 確認）：

```
頻率限制（429）→ 欄位檢查（422）→ Turnstile 驗證（400）→ 寫入（201）
```

| 回應 | token 用掉了嗎 | 前端怎麼做 |
| --- | --- | --- |
| 429 送太頻繁 | 沒有 | 沿用同一個 token，等 `Retry-After` 的秒數再送 |
| 422 欄位錯誤 | 沒有 | 沿用同一個 token，改完欄位再送 |
| 400 `CAPTCHA_FAILED` | 用掉了 | 重新取 token 再送 |
| 201 成功 | 用掉了 | 下一次送出要新的 token |
| 5xx、連線逾時 | 不確定 | 當作用掉，重新取 token |

要注意：`Retry-After` 比 5 分鐘久時，等完 token 也過期了，要換新的。

建議後端都照這個順序：便宜的檢查放前面，也不會浪費使用者的 token。

## 測試用金鑰

Cloudflare 提供固定的公開測試金鑰，任何網域都能用，包括 `localhost`。

| site key | 結果 |
| --- | --- |
| `1x00000000000000000000AA` | 一定通過 |
| `2x00000000000000000000AB` | 一定失敗 |
| `3x00000000000000000000FF` | 一定要使用者操作 |

| secret key | 結果 |
| --- | --- |
| `1x0000000000000000000000000000000AA` | 一定通過 |
| `2x0000000000000000000000000000000AA` | 一定失敗 |
| `3x0000000000000000000000000000000AA` | 回「token 已用過」 |

- 前後端要一起用測試金鑰：測試 site key 發的是假 token，正式 secret key 會拒絕
- 自動化測試（例：Playwright）會被 Turnstile 當成機器人，也要用測試金鑰
- 測試金鑰等於沒擋機器人，**上線前一定要換成正式金鑰**

## 換成正式金鑰

1. 在 Cloudflare 建立金鑰，允許的網域填正式站網域
2. site key 給前端、secret key 給後端，secret key 不要用聊天軟體或 email 明文傳
3. 前後端**同時**更換，前台重啟
4. 實際送出一筆，確認回 201 且後台收得到

案例：中保科 50 周年典藏站的正式金鑰要等客戶的主機商開通 Turnstile，預計部署正式站前拿到；在那之前，測試站前後端都用測試金鑰（2026-12-24）。

## 和次數限制的分工

| 防護 | 擋什麼 |
| --- | --- |
| Turnstile | 程式自動送出 |
| 依 IP 的次數限制（超過回 429） | 同一個人短時間大量送，包括真人手動 |

兩者都擋不了真人寫的不當內容，公開顯示的留言仍需要人工審核。

次數限制要靠可信的使用者 IP，見 [[X-Forwarded-For 與依 IP 的次數限制]]。

## 常見問題

| 狀況 | 先檢查 |
| --- | --- |
| 驗證元件沒出現 | site key 有沒有設、CSP 有沒有放行、網域有沒有在允許清單。`interaction-only` 平常就看不到，屬正常 |
| 每次都 `CAPTCHA_FAILED` | 兩把金鑰是不是同一組、有沒有一邊是測試金鑰 |
| 第一次成功，第二次失敗 | 送出後有沒有重新取 token |
| 頁面放很久才送出就失敗 | token 過期後有沒有換新的 |
| 展場或公司網路才失敗 | 該網路有沒有擋 `challenges.cloudflare.com` |

完全離線的展示機無法使用 Turnstile，要另外規劃送出方式。

## 上線前檢查

- [ ] 前後端都換成正式金鑰，而且是同一組
- [ ] 正式網域在允許清單裡
- [ ] secret key 沒有出現在前端程式碼、打包檔或版控裡
- [ ] 後端有呼叫 Siteverify，直接用假 token 打 API 會被退回
- [ ] CSP 已放行
- [ ] 在正式站實際送出一筆成功

## 參考

- [Turnstile 文件](https://developers.cloudflare.com/turnstile/)
- [Server-side validation（Siteverify）](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- [測試用金鑰](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)
- [驗證元件模式](https://developers.cloudflare.com/turnstile/concepts/widget/)
- [前端設定](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/widget-configurations/)
- [允許的網域](https://developers.cloudflare.com/turnstile/additional-configuration/hostname-management/)
- [CSP 設定](https://developers.cloudflare.com/turnstile/reference/content-security-policy/)
