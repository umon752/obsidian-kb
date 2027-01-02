---
type: source
author: ai
tags: ["domain/SEO", "topic/結構化資料", "status/stable"]
summary: "整理 Google Schema 結構化資料標記與 JSON-LD 格式、常見頁面類型及 Nuxt useSchemaOrg 全站設定"
sources: ["raw/seo/結構化資料-schema-與-json-ld.md"]
created: "2027-01-02"
updated: "2027-01-02"
---

# 結構化資料：Schema 與 JSON-LD

## 來源資訊
- 來源檔案：`raw/seo/結構化資料-schema-與-json-ld.md`（由原 Schema 與 JSON-LD 兩份筆記合併）

## 核心要點
- **JSON-LD 定位**：提供給 Google、AI 與搜尋引擎閱讀的 JSON 格式結構化資料，明確告知頁面實體類型（公司、商品、文章、FAQ 等），不再僅靠 HTML 標籤猜測。
- **頁面類型對應**：首頁（`WebPage`）、關於我們（`AboutPage`/`WebPage`）、最新消息（`Article`）、商品（`Product`）、FAQ（`FAQPage`）、活動（`Event`）、麵包屑（`BreadcrumbList`）。
- **Nuxt 全站設定**：透過 `useSchemaOrg([defineOrganization(...), defineWebSite(...)])` 定義全站基礎身分。
- **`defineOrganization` vs `defineWebSite`**：前者描述擁有網站的組織／公司（名稱、Logo、社群 `sameAs`、聯絡方式）；後者描述網站本身（名稱、網址與可選 `SearchAction`）。

## 關聯頁面
- [[sources/SEO_重複網址]]
- [[concepts/概念_Nuxt_SEO_Meta]]
