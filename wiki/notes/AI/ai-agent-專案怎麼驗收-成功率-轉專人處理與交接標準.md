---
type: note
author: ai
tags: ['domain/ai', 'topic/AI驗收', 'status/draft']
summary: '整理 AI Agent 專案驗收六步驟：完成標準、Golden Dataset、3 次重跑評測、Shadow Mode 與 RUNBOOK 交接'
sources: ['raw/00-study-sources/ai/ai-agent-專案怎麼驗收-成功率-轉專人處理與交接標準.md']
created: '2027-01-02'
updated: '2027-01-02'
---

# AI Agent 專案驗收與落地執行指南

## 摘要

> 把主觀的人工驗收轉化為可重複驗證的 Golden Dataset、自動化評測腳本與 Feature Flag 階段上線機制。

> [!abstract] TL;DR
> AI Agent 驗收不能只看對話回覆，必須驗證系統副作用、建立真實案例測試集、每題跑 3 次測穩定度，並歷經 Shadow Mode 與 RUNBOOK 交接測試。

## 🎯 關鍵觀念

- **驗副作用而非對話文字**：檢查 DB 寫入、API payload 與狀態旗標，區分錯一個即 `FAIL` 的關鍵欄位與可容忍微調的一般欄位。
- **明確定義「轉專人」邊界**：資訊矛盾、缺關鍵欄位、客訴或高風險操作必須停下轉派，並獨立計分。
- **自管 Golden Dataset（20–50 題）**：以 JSON/CSV 放進 Git repo（脫敏後），依「60% 一般／20% 缺漏／10% 邊界／10% 必轉專人＋5 題陷阱題」抽樣。
- **每題連跑 3 次抓不穩定**：`1/3` 或 `2/3` 通過的題目優先修復；關鍵欄位與工具呼叫用確定性程式檢查，草稿品質可用人工校準過的 LLM-as-a-Judge。
- **Feature Flag 三階段上線**：依序走 `shadow`（至少 2 週只寫 log）→ `draft_only`（人工確認才送出）→ `auto`（穩定後自動執行）。
- **四類變更強制回歸**：模型升級、System Prompt 修改、Tool 增改、流程異動時皆須重跑全套測試集。

## 🛠 實作步驟

### Step 1 — 定義評分規則與建立 Golden Dataset

- 列出關鍵欄位、必呼叫工具與必須轉專人的條件。
- 從歷史真實案件抽樣 20–50 題，存成 `evals/dataset.json`（移除個資）。

### Step 2 — 撰寫自動化 Eval Runner

- 開啟完整 Trace Logging（記錄 `tool_calls`、參數、回傳值與最終系統狀態）。
- 每題連跑 3 次並將失敗歸類為：讀錯資料、漏掉步驟、工具呼叫失敗、越權操作。

### Step 3 — 以 Shadow Mode 驗證並補齊 RUNBOOK

- 用 `shadow` 模式跑至少 2 週含業務尖峰期，每日比對人工結果並將新型態補進測試集。
- 撰寫含 7 大區塊的 `RUNBOOK.md`，找未參與開發同事實測是否能獨立查處理量、查錯與立刻暫停 Agent。

> [!warning] 上線前不可跳過 Shadow Mode
> 測試集過關仍不等於能直接自動寫入正式資料，須設定回歸低於門檻即退回 `draft_only` 的降級規則。

## 💡 實務提醒

> [!tip] 每週必看 3 個漂移指標
> 追蹤「轉專人件數」、「確認點攔下件數」與「人工修改草稿幅度」，任一項暴增皆代表上游格式或 Prompt 開始漂移。

> [!warning] 避免「猜對答案卻沒叫工具」
> 務必檢查 Trace Log 裡的 `tool_calls` 與參數，不能只看最終輸出文字。

## ❓ 自我檢核

- [ ] 我的 Golden Dataset 是否涵蓋缺漏資料、邊界案例與 5 題陷阱題？
- [ ] 回歸測試是否綁定在模型、Prompt、Tool 或流程變更時自動重跑？
- [ ] 未參與開發的同事單看 `RUNBOOK.md` 能否獨立完成暫停 Agent？

## 🔗 延伸閱讀

- [[sources/AI_GitLabCI與DeepEval評測]]
- [[sources/AI_pstack精選Skills使用指南]]
