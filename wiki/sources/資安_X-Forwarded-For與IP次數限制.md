---
type: source
author: ai
tags: ["domain/資安", "topic/IP次數限制", "status/stable"]
summary: "整理反向代理與 BFF 架構下 X-Forwarded-For 取得真實 IP、可信來源設定與防偽造測試要點"
sources: ["raw/資安/x-forwarded-for-與依-ip-的次數限制.md"]
created: "2027-01-02"
updated: "2027-01-02"
---

# X-Forwarded-For 與依 IP 的次數限制

## 來源資訊
- 來源檔案：`raw/資安/x-forwarded-for-與依-ip-的次數限制.md`（案例：2026-12-24 中保科 50 周年典藏站）

## 核心要點
- **標頭偽造風險**：`X-Forwarded-For` 為純文字標頭，越左邊越可能是偽造值、越右邊是自有代理附加的可信連線 IP。
- **前台 BFF 取 IP 規則**：若前面僅一層代理（如 Apache），取最後一段 IP（`split(',').at(-1)`）；轉發給後端時**重新覆寫標頭只帶單一 IP**，不沿用瀏覽器原始值。若有 CDN 多層代理須依層數倒數或跳過可信代理名單。
- **後端可信來源**：僅當直接連線 IP 屬於可信前台伺服器時才採信 `X-Forwarded-For`，否則一律改用連線 IP，防止繞過前台直接打 `/api` 偽造 IP。
- **限流與驗證**：超限回 `429` 並附 `Retry-After`；留意展場／公司共用 Wi-Fi 同 IP 問題，上線前實測偽造標頭直打後端是否被擋。

## 關聯頁面
- [[sources/資安_CloudflareTurnstile防機器人驗證]]
- [[sources/Nuxt_前後端同網域路由撞名]]
