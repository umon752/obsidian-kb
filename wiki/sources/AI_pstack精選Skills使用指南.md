---
type: source
author: ai
tags: ["domain/ai", "topic/Skills設計", "status/stable"]
summary: "整理 cursor/plugins（pstack）中 4 個手動觸發 Skills 的用途、流程與日常搭配節奏"
sources: ["raw/ai/skill/pstack-skills-使用指南.md"]
created: "2027-01-02"
updated: "2027-01-02"
---

# pstack 精選 Skills 使用指南

## 來源資訊
- 來源檔案：`raw/ai/skill/pstack-skills-使用指南.md`（來源 repo：`cursor/plugins`）

## 核心要點
- **手動觸發特性**：4 個 Skill 皆設 `disable-model-invocation: true`，僅在明確輸入 `/<skill-name>` 時啟動。
- **`/in-your-own-words`**：開工前請 AI 用自己的話重述目標與待解問題，防止誤解方向。
- **`/correct`**：針對重複犯錯 2 次以上的問題，依「架構消除 → 型別／Lint／CI → 行為測試 → 文字規則」由高到低根治，並驗證新檢查能攔下真實舊錯。
- **`/principle-encode-lessons-in-structure`**：核心原則——第二次寫同一條規則時，改用結構性檢查而非堆疊文字。
- **`/no-prose`**：稽核 `AGENTS.md`／`CLAUDE.md` 與 Skill，將可機械檢查規則轉成程式後刪除死文字；因未裝 `poteto-mode`，日常建議執行 Step 1–2 即可。

## 關聯頁面
- [[sources/AI_LaurenTan三個核心Skill]]
- [[guides/設定_Global_AI設定總覽]]
