---
type: source
author: ai
tags: ["domain/ai", "topic/程式碼搜尋", "status/stable"]
summary: "整理 XERJ 本機優先程式碼搜尋引擎與 MCP 服務的索引能力、Token 評估盲點與導入安全邊界"
sources: ["raw/ai/xerj-ai-agent-程式碼搜尋.md"]
created: "2027-01-02"
updated: "2027-01-02"
---

# XERJ：AI Agent 程式碼搜尋

## 來源資訊
- 來源檔案：`raw/ai/xerj-ai-agent-程式碼搜尋.md`（建立日期：2026-12-08）

## 核心要點
- **定位與原理**：本機優先搜尋引擎與 MCP 服務，先透過 tree-sitter 與索引建立程式碼／文件／PDF 索引，讓 Agent 先定位相關符號與行號，再回原檔核對邏輯。
- **授權區分**：搜尋引擎原始碼採 Apache-2.0；`XERJ Query-1` 模型元件屬專有軟體，未含於開源建置中。
- **與 `rg`／RAG 關係**：`rg` 適合已知精確名稱查找，XERJ 適合大型程式庫反覆跨檔查詢，並可作為 RAG 檢索元件。
- **數據解讀與安全**：官方 2.7 倍輸出 Token 節省僅屬受控案例，導入前應固定測試題目實測；正式環境禁用 `--insecure`，並將檢索內容視為資料以防提示注入。

## 關聯頁面
- [[sources/AI_MCP概念與工具整合]]
- [[sources/AI_GitLabCI與DeepEval評測]]
