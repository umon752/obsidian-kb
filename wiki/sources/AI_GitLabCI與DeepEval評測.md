---
type: source
author: ai
tags: ["domain/ai", "topic/AI評測", "status/stable"]
summary: "整理 GitLab CI、DeepEval 與 LLM Judge 在 AI 應用回歸評測中的分工、指標設計與導入注意事項"
sources: ["raw/ai/gitlab-ci-deepeval-與-llm-judge.md"]
created: "2027-01-02"
updated: "2027-01-02"
---

# GitLab CI、DeepEval 與 LLM Judge

## 來源資訊
- 來源檔案：`raw/ai/gitlab-ci-deepeval-與-llm-judge.md`（建立日期：2026-12-08）

## 核心要點
- **三者分工**：`GitLab CI/CD` 負責排程與執行評測工作、`DeepEval` 定義測試案例／指標與門檻、`LLM Judge` 負責依評分準則做語意判分（屬評測方法之一，非唯一指標）。
- **評測必須跑真實輸出**：不可評測寫死的固定字串，應呼叫待測版本取得實際回答與檢索內容，再交給評測器。
- **多維度指標**：須區分**相關性**、**正確性**與**忠實度**（忠實引用過時文件仍不正確），門檻需以人工判斷校準。
- **CI 導入策略**：MR 跑快速低成本案例、大型案例排程執行；能確定性檢查的格式條件優先用程式斷言，並妥善隔離憑證與測試資料。

## 關聯頁面
- [[sources/AI_MCP概念與工具整合]]
