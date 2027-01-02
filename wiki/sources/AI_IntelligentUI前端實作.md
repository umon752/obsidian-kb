---
type: source
author: ai
tags: ["domain/ai", "topic/Intelligent-UI", "status/stable"]
summary: "整理 Intelligent UI 概念、A2UI/MCP Apps/OpenAI Apps SDK 三種技術方向與前端 Vue/Nuxt 實作學習路線"
sources: ["raw/ai/ui/intelligent-ui-前端可以做什麼.md"]
created: "2027-01-02"
updated: "2027-01-02"
---

# Intelligent UI：前端可以做什麼？

## 來源資訊
- 來源檔案：`raw/ai/ui/intelligent-ui-前端可以做什麼.md`

## 核心要點
- **核心轉變**：從「設計師定版 → 前端刻頁」轉向「使用者提需求 → AI 決定 UI → 前端 Renderer 動態組合元件庫（Chart、DataTable、Filter 等）」。
- **三大實現技術**：
  - **A2UI（Agent-to-UI）**：AI 回傳宣告式 UI 結構，由前端解析並渲染自有元件庫。
  - **MCP Apps**：透過 MCP Server 提供工具與資料，讓 AI Host 在對話中呈現互動 HTML/JS 介面。
  - **OpenAI Apps SDK**：以 React 等前端技術串接 MCP Server，打造整合於 ChatGPT 對話內的互動 App。
- **前端實作路線**：建立元件庫 → 設計 JSON Schema → 以 Vue `component :is` 實作 Renderer → 串接 AI 輸出 Schema → 延伸 A2UI 與 MCP Apps。

## 關聯頁面
- [[concepts/概念_A2UI宣告式介面]]
- [[concepts/概念_A2A代理互通]]
- [[sources/AI_MCP概念與工具整合]]
