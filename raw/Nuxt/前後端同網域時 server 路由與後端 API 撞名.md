
## 狀況

Nuxt 專案用 `server/api/*.ts` 做一層轉發（BFF）：瀏覽器打 Nuxt 自己的 `/api/xxx`，Nuxt 伺服器再去向後端 API 要資料、整理格式後回傳。

本機開發一切正常，部署到測試站後：

- 年代頁沒有資料：`/api/eras` 回 404
- 相簿頁壞掉：`/api/albums` 拿到的是後端的原始格式，不是前端整理過的格式

案例：中保科 50 周年典藏站（2026-12-04，後端回報）。

## 原因

測試站和正式站的前台與後端放在**同一個網域**，Apache／nginx 把 `/api` 開頭的請求**全部轉給後端**（CI4、Laravel 等）。

Nuxt 的 `server/api/` 會自動掛在 `/api/` 底下，前台自己的路由剛好跟後端撞名：

| 前台路由（瀏覽器打這裡） | 後端 API | 結果 |
| --- | --- | --- |
| `/api/eras` | 只有 `/api/eras/{id}` | 後端沒有這支，404 |
| `/api/albums` | `/api/albums` | 拿到後端原始格式 |
| `/api/home` | `/api/home` | 同上（只在 SSR 呼叫，症狀不明顯） |
| `/api/site-settings` | `/api/site-settings` | 同上 |

前台的請求永遠到不了 Nuxt 伺服器。

**本機沒發現的原因**：本機前台（`localhost:3000`）和後端不同網域，`/api` 由 Nuxt 自己處理，不會撞。

## 解法

把前台的轉發路由搬離 `/api`，例如改成 `/bff/...`：

1. `server/api/home.get.ts` 搬到 `server/routes/bff/home.get.ts`，網址會變成 `/bff/home`
   - `server/routes/` 底下的路徑就是網址，不會自動加 `/api` 前綴
2. 呼叫的地方跟著改：`useFetch('/api/home')` 改成 `useFetch('/bff/home')`
3. 轉發路由**裡面**向後端要資料的路徑（`$fetch('/api/home', { baseURL: apiBase })`）**不用動**，那是後端的網址

## 要避開的前綴

同網域部署時，下列前綴通常保留給後端（實際以後端提供的清單為準）：

- `/api`
- `/manager`（後台管理）
- `/uploads`（上傳檔案）
- `/assets`
- `/index.php`
- `/.well-known`

前台的 `public/` 第一層資料夾名稱也一樣：`public/uploads/` 會掛在 `/uploads/`，同樣會被轉給後端。

## 預防

- **開案時就問後端**：前後端同不同網域？哪些前綴保留給後端？
- 前台轉發路由一律放 `server/routes/bff/`，不用 `server/api/`
- 寫一支 e2e 檢查檔案結構，本機測不出撞名，只能靠測試擋：

```ts
import { existsSync, readdirSync } from 'node:fs'

const BACKEND_PREFIXES = ['api', 'manager', 'uploads', 'assets', 'index.php', '.well-known']

test('前台路由與 public/ 不使用後台保留的網址前綴', () => {
  // server/api 會掛在 /api 底下，整個目錄都不能有
  expect(existsSync('server/api')).toBe(false)
  const roots = [
    ...readdirSync('server/routes').map(name => name.replace(/(\.(get|post|put|patch|delete))?\.ts$/, '')),
    ...readdirSync('public'),
  ].map(name => name.toLowerCase())
  expect(roots.filter(name => BACKEND_PREFIXES.includes(name))).toEqual([])
})
```

## 另外兩種解法（較不建議）

| 做法 | 缺點 |
| --- | --- |
| 前後端改用不同網域（例：前台 `www`、後端 `api` 子網域） | 要後端改 Apache／nginx 設定 |
| 瀏覽器直接打後端 API | 後端要開 CORS；資料整理要搬到瀏覽器，改動大 |
