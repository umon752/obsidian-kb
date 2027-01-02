---
type: source
author: ai
tags: ["domain/App", "topic/Android測試", "status/stable"]
summary: "整理 Android（Kotlin/Compose）四類自動化測試工具推薦順序、導入階段與前端測試工具對照表"
sources: ["raw/app/android/android-自動化測試工具指南.md"]
created: "2027-01-02"
updated: "2027-01-02"
---

# Android vs 前端自動化測試工具指南

## 來源資訊
- 來源檔案：`raw/app/android/android-自動化測試工具指南.md`

## 核心要點
- **四階段導入順序**：單元測試（打底）→ 元件／整合測試（補互動）→ 端對端 E2E（關鍵流程）→ 視覺截圖測試（元件穩定後守外觀）。
- **單元測試**：`JUnit 4/5` → `MockK` → `Turbine`（測 Flow）→ `Google Truth`（對應前端 Vitest／Jest + Fake Timers）。
- **元件／整合測試**：`Compose Testing API` → `Robolectric`（JVM 模擬加速）→ `Espresso`（舊 View 專案）（對應前端 Testing Library + jsdom）。
- **E2E 與視覺測試**：E2E 依序 `createAndroidComposeRule` → `Maestro`（YAML 免編譯）→ `UI Automator` → `Appium`；視覺截圖依靜態或互動需求選 `Compose Preview Screenshot Testing`、`Roborazzi` 或 `Paparazzi`。

## 關聯頁面
- [[sources/AI_GitLabCI與DeepEval評測]]
