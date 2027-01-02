---
type: source
author: ai
tags: ["domain/ai", "topic/OpenSpec", "status/stable"]
summary: "整理 OpenSpec 規格驅動開發六階段流程，以及 Claude Code 與 Codex 對應觸發指令速查"
sources: ["raw/ai/openspec-指令快速使用.md"]
created: "2027-01-02"
updated: "2027-01-02"
---

# OpenSpec 指令快速使用

## 來源資訊
- 來源檔案：`raw/ai/openspec-指令快速使用.md`

## 核心要點
- **六階段流程**：`explore`（討論探索）→ `propose`（建立規格與 tasks）→ `update`（修改規格）→ `apply`（實作）→ `verify`（驗收規格）→ `archive`（結案封存）。
- **常見精簡路徑**：需求明確時直接走 `propose → apply → verify → archive`；需求模糊才在最前面加 `explore`，變更時加 `update`。
- **工具指令對照**：Claude Code 使用 `/opsx:<階段>`（如 `/opsx:propose`）；Codex 使用 `$openspec-<階段>`（如 `$openspec-propose`、`$openspec-apply-change`）。

## 關聯頁面
- [[sources/快捷鍵_AI工具]]
- [[sources/AI_pstack精選Skills使用指南]]
