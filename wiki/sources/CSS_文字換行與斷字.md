---
type: source
author: ai
tags: ["domain/前端", "topic/CSS", "status/stable"]
summary: "整理 white-space、word-break、hyphens、overflow-wrap 與 text-wrap 等 CSS 文字換行與斷字屬性"
sources: ["raw/css/文字換行與斷字.md"]
created: "2027-01-02"
updated: "2027-01-02"
---

# CSS 文字換行與斷字

## 來源資訊
- 來源檔案：`raw/css/文字換行與斷字.md`（由原 5 份 CSS 文字屬性筆記合併）

## 核心要點
- **`white-space`**：控制元素內空白字元的處理與基本換行行為。
- **`word-break`**：決定如何斷開單字內部的字元，任意情況皆可生效。
- **`overflow-wrap`**（舊名 `word-wrap`）：僅在內容溢出容器時，決定是否允許長單字或長網址強制換行（常用 `overflow-wrap: break-word`）。
- **`hyphens`**：搭配 `overflow-wrap: break-word` 使用 `hyphens: auto`，讓單字換行時能自動加上連字號、更有語意地切斷。
- **`text-wrap`**：提供對區塊內文字 `line-breaking` 更細緻的排版控制（如 `balance`）。

## 關聯頁面
- [[sources/CSS_overflow-behavior]]
