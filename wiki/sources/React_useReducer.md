---
type: source
author: ai
tags: ["domain/前端", "topic/React", "status/stable"]
summary: "整理 React useReducer 使用時機、純函式 reducer 規範，以及 dispatch 中介者派發模式"
sources: ["raw/react/usereducer.md"]
created: "2026-08-13"
updated: "2027-01-02"
---

# React useReducer 與 dispatch

## 來源資訊
- 來源檔案：`raw/react/usereducer.md`（已併入原 `dispatch-派發.md`）

## 核心要點
- **使用時機**：狀態間有複雜邏輯或流程關聯、單一動作同時影響多個 state（`useState` 超過 3 個且互相影響）、想集中維護邏輯或為 Redux 鋪路。
- **`reducer` 純函式原則**：相同 `(state, action)` 必回傳相同新狀態；不可直接修改原 `state`，且不可含 `fetch`、`setTimeout`、`console.log` 等副作用。
- **`dispatch` 派發角色**：作為 `useReducer` 的觸發器，只負責送出 `action`（如 `dispatch({ type: 'increment' })`）給 reducer 處理。
- **中介者模式思維**：`dispatch` 採「只送出任務、不管如何處理」的鬆耦合設計，讓狀態更新流程更清晰好維護。

## 關聯頁面
- [[sources/React_useState]]
- [[sources/React_useContext]]
