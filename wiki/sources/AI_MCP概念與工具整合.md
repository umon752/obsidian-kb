---
type: source
author: ai
tags: ["domain/ai", "topic/MCP", "status/stable"]
summary: "整理 MCP 協定角色架構（Market/Host/Client）、設定範例，以及 Figma 與 Chrome DevTools MCP 整合資源"
sources: ["raw/ai/mcp-概念與工具整合.md"]
created: "2027-01-02"
updated: "2027-01-02"
---

# MCP 概念與工具整合

## 來源資訊
- 來源檔案：`raw/ai/mcp-概念與工具整合.md`（由原 MCP、Figma MCP 與 Chrome DevTools MCP 合併）

## 核心要點
- **MCP（Model Context Protocol）**：統一 AI 與外部應用程式之間的溝通語言標準，包含三個角色：
  - **MCP Market**：套件集結平台（如官方 `servers`、Smithery、mcp.so、mcpmarket）。
  - **MCP Host**：執行 MCP Server 的載體環境（`uvx`、`python`、`docker`、`node`、`npx`、`sh/bash`）。
  - **MCP Client**：呼叫 MCP Host 的平台工具（Cline、Cursor、VS Code、Claude Desktop，需切到 Agent 模式）。
- **Workspace 設定**：Cursor 可在專案根目錄建立 `.cursor/mcp.json`；設定結構以 `mcp.servers.<name>` 指定 `command`、`args` 與 `env`。
- **Figma Dev Mode MCP**：支援於 VS Code（輸入 `@mcp` 檢視可用工具）與 Cursor 進行設計稿轉程式碼整合。
- **Chrome DevTools MCP**：官方開源儲存庫 `ChromeDevTools/chrome-devtools-mcp`，讓 AI 代理直接操作與檢查瀏覽器開發者工具。

## 關聯頁面
- [[entities/工具_Figma]]
- [[sources/Cursor Memory Bank]]
