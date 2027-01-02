---
type: source
author: ai
tags: ["domain/App", "topic/Android-Starter", "status/stable"]
summary: "整理 Android Starter 設計藍圖：Kotlin/Compose/Hilt 技術棧、Build Variants、JVM 守門測試、OpenSpec 與既有 Skill 整合"
sources: ["raw/starter/android/android-starter-blueprint.md"]
created: "2027-01-02"
updated: "2027-01-02"
---

# Android Starter 全貌設計藍圖

## 來源資訊
- 來源檔案：`raw/starter/android/android-starter-blueprint.md`（建立日期：2027-01-02）

## 核心要點
- **定位與哲學**：承襲 Copy & Own（只負責起點不回灌）、單一版號真相（`libs.versions.toml`）、契約替換點（`starter/manifest.json`＋`🔧`）、分層守門與嚴格去識別化；獨立 repo 起步，實案後再評估抽 plugin。
- **7 層技術棧**：Kotlin 2.x + Compose + M3 + MVVM/UDF（`StateFlow` + `Channel` + `SavedStateHandle`）+ Hilt(KSP) + Retrofit/Kotlinx Serialization/Coil 3 + Navigation Compose + DataStore/EncryptedSharedPreferences + `ktlint`/`detekt`/Robolectric/Roborazzi/`lefthook`。
- **出廠預設與 Variants**：`minSdk 26`/`targetSdk 35`、鎖淺色與手機直式、開 Edge-to-Edge 與系統字級、關 `allowBackup`；5 種 Variants 支援 `applicationIdSuffix` 同機並存，`stagingRelease` 開 R8＋Debug 簽章先驗混淆。
- **新手防呆與 Skill 整合**：以 `CLAUDE.md` 頂部強制路由表、收尾翻譯與 `lefthook` 硬擋防呆；直接串接 12 支既有 Skill（`grilling`、`find-docs`、`tdd`、`storycode-diff-verify`、`storycode-app-qa` 等），不重複造輪子。

## 關聯頁面
- [[sources/App_Android自動化測試工具指南]]
- [[sources/Starter_Nuxt與frontend工作流全貌]]
- [[sources/AI_OpenSpec指令快速使用]]
