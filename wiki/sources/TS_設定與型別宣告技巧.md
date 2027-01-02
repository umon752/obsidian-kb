---
type: source
author: ai
tags: ["domain/前端", "topic/TypeScript", "status/stable"]
summary: "整理 tsconfig 的 lib/allowJs 設定、安裝 @types/node 與宣告全域型別的三種方式"
sources: ["raw/ts/ts-設定與型別宣告技巧.md"]
created: "2027-01-02"
updated: "2027-01-02"
---

# TS 設定與型別宣告技巧

## 來源資訊
- 來源檔案：`raw/ts/ts-設定與型別宣告技巧.md`（由原 4 份 TS 設定與型別宣告筆記合併）

## 核心要點
- **瀏覽器 API 型別支援**：在 `tsconfig.json` 的 `compilerOptions.lib` 加入 `"DOM"`、`"DOM.Iterable"`，避免使用 `window`、`document` 時報型別錯誤。
- **允許匯入純 JS 套件**：設定 `"allowJs": true` 與 `"checkJs": false`，讓 TypeScript 識別 JS 檔案但不強制對 JS 執行型別檢查。
- **Node.js 型別定義**：安裝 `pnpm add -D @types/node` 即可消除 Node.js 內建模組與全域物件的型別紅字。
- **全域型別宣告（建議謹慎使用）**：可透過 `.d.ts` 檔案、在 `tsconfig.json` 設定 `"include": ["src/**/*"]` 或使用 `declare global { type ... }` 宣告全域型別，但過度使用會增加問題追蹤難度。

## 關聯頁面
- [[sources/TS_基礎]]
- [[sources/TS_JS升級TS方法]]
