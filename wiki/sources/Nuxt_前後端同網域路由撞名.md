---
type: source
author: ai
tags: ["domain/前端", "topic/Nuxt", "status/stable"]
summary: "整理前後端同網域部署時 Nuxt server/api 與後端 /api 撞名的成因、改用 server/routes/bff 解法與 e2e 預防測試"
sources: ["raw/nuxt/前後端同網域時-server-路由與後端-api-撞名.md"]
created: "2027-01-02"
updated: "2027-01-02"
---

# Nuxt 前後端同網域路由撞名避坑

## 來源資訊
- 來源檔案：`raw/nuxt/前後端同網域時-server-路由與後端-api-撞名.md`（案例：2026-12-04 中保科 50 周年典藏站）

## 核心要點
- **事故成因**：前後端同網域時，Apache／Nginx 會把 `/api` 全部轉給後端；Nuxt 的 `server/api/` 自動掛在 `/api/` 導致前台 BFF 請求被後端攔截（回 404 或未整理原始格式），本機因不同網域測不出來。
- **標準解法**：前台轉發路由改放 `server/routes/bff/`（網址 `/bff/...`），同步更新 `useFetch('/bff/...')`；伺服器內向後端取資料的 `$fetch('/api/...')` 不動。
- **需避開的前綴**：`/api`、`/manager`、`/uploads`、`/assets`、`/index.php`、`/.well-known`（`public/` 第一層目錄亦同）。
- **自動化預防**：撰寫檔案結構測試，斷言不存在 `server/api` 且 `server/routes/`、`public/` 第一層不含保留前綴。

## 關聯頁面
- [[sources/資安_X-Forwarded-For與IP次數限制]]
