# Android vs 前端自動化測試工具對照與推薦順序指南

> 整理自 Android（Kotlin / Jetpack Compose）自動化測試學習筆記，提供四類測試的常見工具、推薦導入順序與網頁前端工具對照。

---

## 快速對應總覽

| 測試類型 | Android 執行位置／方式 | Android 工具推薦順序 | 對應前端常見工具 |
| :--- | :--- | :--- | :--- |
| **單元測試** | `test`（本機 JVM） | **1. JUnit** → **2. MockK** → **3. Turbine** → **4. Google Truth（選配）** | Vitest / Jest、`async/await` + Fake Timers |
| **元件／整合測試** | `androidTest`（模擬器／實機）或 JVM | **1. Compose Testing API** → **2. Robolectric** → **3. Espresso（視專案）** | Testing Library、Vitest Browser / Playwright CT / Cypress CT、jsdom / happy-dom |
| **端對端測試（E2E）** | 啟動真實 App／裝置 | **1. `createAndroidComposeRule`（單 App 起點）** → **2. Maestro** → **3. UI Automator** → **4. Appium** | Playwright / Cypress、Selenium |
| **檢查視覺畫面測試** | Layoutlib / Robolectric 截圖比對 | **1. Compose Preview Screenshot Testing** / **Roborazzi**（依互動需求擇一）→ **3. Paparazzi** | Chromatic（Storybook）、Playwright Screenshot |

### 整體建議導入階段（跨類型順序）

1. **先打底：單元測試**（最快、成本最低，先保護核心邏輯與 ViewModel）
2. **補互動：元件／整合測試**（驗證 Compose 畫面互動與狀態變化）
3. **跑關鍵流程：端對端測試（E2E）**（挑選註冊、登入、結帳等核心路徑即可，不宜太多）
4. **守外觀：視覺畫面測試**（設計系統或元件穩定後導入，避免前期頻繁改 UI 導致一直更新基準圖）

---

## 1. 單元測試（Unit Testing）

主要放在 `test` 目錄，直接在本機 JVM 執行，**不啟動裝置模擬器或 UI 畫面**，專門測純邏輯、計算函式、ViewModel 與 Repository。

### Android 工具推薦順序

1. **第 1 順位｜JUnit 4 / JUnit 5（必備基底）**
   - **定位**：Android 專案最基礎的測試執行框架，負責管理 `@Test`、初始化與基礎斷言。
   - **建議**：官方教學與既有專案範本仍以 **JUnit 4** 為主，新學習或既有專案直接沿用即可；若團隊有特殊需求再評估 JUnit 5。
2. **第 2 順位｜[MockK](https://notwoods.github.io/mockk-guidebook/docs/quick/android/)（Kotlin 專案首選 Mocking）**
   - **定位**：專為 Kotlin 打造的 Mocking 套件（相對於偏 Java 生態的 Mockito）。
   - **建議**：只要開始測 ViewModel / Repository、需要替身化 Android `Context`、靜態函式或 Kotlin 協程依賴時優先導入。
3. **第 3 順位｜[Turbine](https://github.com/cashapp/turbine)（非同步 Flow 測試必收）**
   - **定位**：專為測試 `kotlinx.coroutines` 的 `Flow` 設計的輕量工具，常搭配 `runTest`。
   - **建議**：用 `awaitItem()`、`awaitComplete()` 驗證非同步資料流的輸出順序與終止狀態；專案使用 `StateFlow` / `Flow` 後再加入即可。
4. **第 4 順位｜Google Truth（選配）**
   - **定位**：可讀性更高的斷言庫，習慣自然語意寫法（如 `assertThat(actual).isEqualTo(expected)`）的團隊常搭配 JUnit 使用。
   - **建議**：並非必要，若 JUnit 內建斷言已夠用，可以先略過以減少學習與依賴負擔。

### 對應前端常見工具

- **Vitest / Jest**：對應 **JUnit + MockK** 的組合（內建 Test Runner、`describe`/`it`/`expect`，以及 `vi.mock()` / `jest.mock()` 模擬函式與模組）。
- **`async/await` 與 Fake Timers（如 `vi.useFakeTimers()`）**：對應 **`runTest` + Turbine**，用來控制與斷言非同步 Promise 或事件流。

---

## 2. 元件／整合測試（Component / Integration Testing）

測單一頁面、元件互動與 UI 狀態變化（例如 Google Codelab〈編寫自動化測試〉中單獨掛載 `TipTimeLayout()` 的 `TipUITests`）。測的是**功能與文字結果**，不檢查字體大小、顏色或排版跑版。

### Android 工具推薦順序

1. **第 1 順位｜[Jetpack Compose Testing API](https://developer.android.com/develop/ui/compose/testing)（Compose 專案必備首選）**
   - **定位**：官方標準套件（`ui-test-junit4`），透過 `createComposeRule()` 渲染畫面，用文字或語意標籤查找節點、模擬點擊輸入，並自動等待 UI 閒置與控制動畫時間。
   - **建議**：現代 Compose 專案直接從這個開始，寫法與前端 Testing Library 觀念最相近。
2. **第 2 順位｜[Robolectric](https://github.com/robolectric/robolectric)（加速回饋的進階選項）**
   - **定位**：在電腦 JVM 上模擬 Android 系統環境，不必開啟慢速模擬器（速度通常比冷啟動模擬器快 10 倍以上），並能直接搭配 Compose Testing 或 Espresso 跑互動測試。
   - **建議**：當測試數量變多、覺得開模擬器太慢或 CI 成本太高時導入。
3. **第 3 順位｜[Espresso](https://developer.android.com/training/testing/espresso)（僅視舊專案需求導入）**
   - **定位**：傳統 XML View 時代的標準框架，在單一 App 內操作 `TextView`、`RecyclerView` 等元件，同樣會自動等待主執行緒閒置。
   - **建議**：純 Compose 新專案**不需要**優先學；若公司專案混用 View 與 Compose，再依需要並用。

### 對應前端常見工具

- **Testing Library（Vue / React Testing Library）**：寫法理念與 **Compose Testing API** 最接近，皆從使用者看得到的文字或語意標籤找元素並模擬互動。
- **Vitest Browser Mode / Playwright CT / Cypress CT**：對應在真實模擬器／實機上單獨掛載 Composable 測互動。
- **jsdom / happy-dom**：對應 **Robolectric**——兩者都是不啟動真實瀏覽器或模擬器，改在執行期模擬環境以換取極快的測試速度。

---

## 3. 端對端測試（E2E Testing）

從啟動真實 App 開始，走完跨頁面導覽、權限彈窗、背景狀態或串接 API 的完整使用者流程。

### Android 工具推薦順序

1. **第 1 順位｜Compose Testing + `createAndroidComposeRule`（單一 App 流程的輕量起點）**
   - **定位**：同樣放在 `androidTest` 目錄，改從 `MainActivity` 啟動整支 App 跑跨頁面流程。
   - **建議**：若流程都在**單一 App 內**、且不想多學一套工具，直接從這裡升級最省力。
2. **第 2 順位｜[Maestro](https://github.com/mobile-dev-inc/maestro)（多數團隊 E2E 首選）**
   - **定位**：近年非常熱門的開源框架，改用 **YAML** 描述流程、免編譯即改即跑，內建智慧等待與抗不穩定（Flakiness）機制，並支援 Android、iOS 與 Web（另提供 Maestro Studio 與 AI Agent 用的 MCP）。
   - **建議**：需要建立好維護、跨角色容易上手（甚至非原生工程師也能讀寫）的 E2E 流程時優先選用。
3. **第 3 順位｜[UI Automator](https://developer.android.com/training/testing/other-components/ui-automator)（需要系統層操作時導入）**
   - **定位**：Google 官方跨 App 測試框架，可在 App 行程外部操作系統設定、權限對話框、子母畫面與多視窗，也適合測混淆後的正式版 Release 包（2.4+ 提供更精簡的 `uiAutomator` Kotlin DSL）。
   - **建議**：當 Maestro 不足以覆蓋深度 Android 系統互動或 Release 混淆測試時搭配使用。
4. **第 4 順位｜Appium（特定跨平台／既有 QA 架構才考慮）**
   - **定位**：老牌跨平台自動化框架，支援原生、混合與 WebView 應用且不限測試語言，生態龐大但驅動與環境設定較繁重。
   - **建議**：新專案通常不建議作為首選，除非團隊已有一套共用的 Appium 測試基礎設施。

### 對應前端常見工具

- **Playwright / Cypress**：對應 **Maestro**、**UI Automator** 與完整 App 流程測試（皆控制真實環境、處理跨頁與彈窗，並內建自動等待減少 Flakiness）。
- **Selenium**：對應 **Appium**（同樣為老牌、跨平台、多語言支援，但設定與維護較重的自動化標準）。

---

## 4. 檢查視覺畫面測試（Visual / Screenshot Testing）

專門截圖比對基準圖（Reference / Golden Image），用來抓顏色、字體、間距、深淺色模式、字體縮放與跑版問題，而非只檢查文字存不存在。

### Android 工具推薦順序

> 註：這類的「第 1 順位」取決於你只需要**靜態外觀截圖**，還是**互動後截圖**。

1. **第 1 順位（靜態元件首選）｜[Compose Preview Screenshot Testing](https://developer.android.com/studio/preview/compose-screenshot-testing)**
   - **定位**：Google 官方工具，直接把既有的 `@Preview` 加上 `@PreviewTest`，透過 Layoutlib 在本機渲染比對。
   - **建議**：適合已經有寫 `@Preview`、想最快檢查深淺色模式與字體縮放的新專案；**需留意**目前仍在實驗性階段，並正從舊有獨立外掛轉向整合至 [AGP test suites](https://developer.android.com/studio/preview/compose-screenshot-testing-with-testsuites)。
2. **第 1 順位（互動截圖首選）｜[Roborazzi](https://github.com/takahirom/roborazzi)**
   - **定位**：基於 Robolectric Native Graphics 在 JVM 本機截圖，最大特色是**能跟互動測試結合**（先點擊或輸入文字，再截圖確認畫面狀態）。
   - **建議**：如果你希望像 Playwright 一樣「操作完再截圖」，或專案已經導入 Robolectric，直接把 Roborazzi 排第一。
3. **第 3 順位｜[Paparazzi](https://github.com/cashapp/paparazzi)**
   - **定位**：由 Cash App 開發的老牌截圖庫，同樣用 Layoutlib 在 JVM 渲染、免開模擬器且速度快，穩定度成熟。
   - **建議**：適合不想依賴實驗性工具、需要純靜態元件大量變體截圖的團隊；**限制**是無法與 Robolectric 並用（兩者都會模擬 Android 框架）。

### 對應前端常見工具

- **Chromatic（搭配 Storybook）**：對應 **Compose Preview Screenshot Testing** 與 **Paparazzi**——前端批次截圖 Storybook 的每個 Story，Android 批次渲染每個 `@Preview` 或靜態元件變體。
- **Playwright Screenshot（`toHaveScreenshot()`）**：對應 **Roborazzi**——皆在執行點擊、輸入或狀態切換腳本的當下截圖，比對操作後的畫面外觀。

---

## 附錄：Compose UI 測試 vs Testing Library 語法速查

| 操作意圖 | Jetpack Compose Testing | 前端 Testing Library |
| :--- | :--- | :--- |
| 透過文字找元素 | `onNodeWithText("Bill Amount")` | `getByText` / `getByLabelText` |
| 模擬使用者輸入 | `performTextInput("10")` | `userEvent.type("10")` |
| 驗證元素存在畫面 | `assertExists(...)` | `expect(...).toBeInTheDocument()` |

---

## 新專案／個人側邊專案精簡起手 Checklist

- [ ] **Phase 1（單元）**：JUnit 4 + MockK（開始寫 Flow 再加 Turbine）
- [ ] **Phase 2（元件）**：Jetpack Compose Testing API（覺得模擬器太慢再加 Robolectric）
- [ ] **Phase 3（E2E）**：先用 `createAndroidComposeRule` 測 1～2 條核心流程，規模變大再換 Maestro
- [ ] **Phase 4（視覺）**：靜態元件用 Compose Preview Screenshot Testing；需互動後截圖用 Roborazzi
