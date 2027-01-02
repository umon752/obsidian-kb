---
type: source
author: ai
tags: ["domain/資安", "topic/防機器人驗證", "status/stable"]
summary: "整理 Cloudflare Turnstile 前後端驗證流程、雙金鑰邊界、CSP 放行、token 消耗順序與上線前檢核"
sources: ["raw/資安/cloudflare-turnstile-防機器人驗證.md"]
created: "2027-01-02"
updated: "2027-01-02"
---

# Cloudflare Turnstile 防機器人驗證

## 來源資訊
- 來源檔案：`raw/資安/cloudflare-turnstile-防機器人驗證.md`（案例：2026-12-24 中保科 50 周年典藏站）

## 核心要點
- **完整四步流程**：前端元件檢查瀏覽器並取一次性 `token` → 表單夾帶送至後端 → **後端必以 `secret key` 呼叫 Cloudflare Siteverify API** → 通過才寫入。
- **雙金鑰邊界**：`site key` 放前端 `.env`（如 `NUXT_PUBLIC_TURNSTILE_SITE_KEY`）且限定允許網域；`secret key` 嚴禁外流或寫入前端／版控，測試站與正式站各用一組。
- **前端與 CSP**：建議 Managed 模式搭 `appearance: 'interaction-only'`；CSP 須在 `script-src` 與 `frame-src` 放行 `https://challenges.cloudflare.com`。
- **token 規則與後端順序**：單次使用、5 分鐘有效；後端建議順序「頻率限制（429）→ 欄位檢查（422）→ Turnstile（400）→ 寫入（201）」，避免便宜錯誤白耗 token。

## 關聯頁面
- [[sources/資安_X-Forwarded-For與IP次數限制]]
- [[guides/弱點掃描前端規範]]
