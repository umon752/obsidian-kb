---
title: Android Starter 全貌設計藍圖（建置依據）
tags:
  - starter
  - android
  - blueprint
  - storycode
created: 2027-01-02
source: android-starter-full-20270102-174121.html
---

# Android Starter 全貌設計藍圖（建置依據）

> 本文件為建立 `android-starter` 的唯一依據。工程治理承襲 `storycode-claude-plugins`（Copy & Own、契約文件、OpenSpec、分層守門）；建置、測試、發版與生命週期全面採用 Android 原生規則。全流程直接整合本機既有 Skill 與「AI 主動引導＋Git 守底線」防呆，讓新手免背指令也能走完標準流程。

---

## A. 已拍板決策與治理原則

> [!tip] 已確認的 4 項起步決策
> - **Repo 定位**：獨立 repo 起步，預留 `starter/manifest.json` 介面；實案驗證後再評估併入 plugins。
> - **技術棧與結構**：Kotlin + Compose + M3 + Hilt(KSP) + Retrofit + 單模組分包（`core/` + `feature/`）。
> - **案型與 Mock**：通用業務 App（Auth + 列表/詳情 + 表單 + 推播骨架）；Mock 依案型決定去留。
> - **規格工作流**：導入輕量預建版 OpenSpec（`config.yaml` + 3 份核心平台 spec），未裝 CLI 不影響建置。

> [!info] 承襲 storycode-claude-plugins 五項哲學
> - **Starter 只負責起點**：新專案整份複製並擁有程式碼，後續不回灌、不強制對齊。
> - **單一真相原則**：版號只寫在 `libs.versions.toml`；`VERSIONS.md` 只記釘版規則與相容理由。
> - **契約與替換點明確化**：用 `starter/manifest.json` 對應程式碼內 `🔧` 註解與驗收測試。
> - **分層守門防呆**：`pre-commit` 跑秒級格式與機密檢查；`pre-push` 跑靜態分析與單元測試。
> - **嚴格去識別化**：Starter 不含客戶包名、簽章金鑰、Firebase 設定或網域。

---

## B. 基本設定預設值總表（出廠規格）

本表為 `docs/project-profile.md`（Android 版 PP 題庫）預設值，開案時只須針對與預設不同處修改。

### 1. 顯示、字級與主題

| 設定項目 | Starter 預設值 | 原因與注意事項 | 異動位置 |
| --- | --- | --- | --- |
| 隨系統字級縮放 | **開啟（跟隨系統）** | 符合無障礙與 `storycode-app-qa` 字級測試；Compose 用 `sp` 自動生效，不全局鎖死 `fontScale` | 局部爆版僅在該元件限制 `maxLines` |
| 動態顏色（Material You） | **關閉（`false`）** | 避免手機桌布色覆蓋客戶品牌主色；純工具型 App 才開啟 | `Theme.kt` 的 `dynamicColor` 參數 |
| 深色模式（Dark Mode） | **鎖定淺色（Light Only）** | 多數接案僅出淺色稿，防系統深色導致反白；保留 `darkColorScheme` 結構供日後開啟 | `Theme.kt` + `themes.xml` |
| 螢幕方向鎖定 | **手機鎖直式、平板不鎖** | 手機符合多數設計稿；平板與摺疊機（`sw600dp+`）不鎖定以符 Play 大螢幕政策 | `MainActivity.kt` 寬度判斷 |
| Edge-to-Edge 全螢幕 | **開啟（`enableEdgeToEdge`）** | Android 15 已強制啟用；統一用 `WindowInsets.safeDrawing` 避免按鈕被系統列遮住 | `MainActivity.kt` + `AppScaffold` |

### 2. SDK、語系與系統行為

| 設定項目 | Starter 預設值 | 原因與注意事項 | 異動位置 |
| --- | --- | --- | --- |
| SDK 版本 | `minSdk 26` / `targetSdk 35` | API 26 涵蓋逾 97% 裝置且免舊版相容包袱；`targetSdk` 對齊 Play 年度門檻 | `gradle/libs.versions.toml` |
| 語系與字串 | **僅繁中（`zh-TW`），全抽資源檔** | 禁止在 Composable 硬寫中文；預留 Android 13+ App 內切換語系能力 | `res/values/strings.xml` |
| 預覽返回手勢 | **開啟（Predictive Back）** | 符合 Android 14+ 系統手勢規範，統一由 Navigation Compose 與 `BackHandler` 管理 | `AndroidManifest.xml` |
| 系統權限 | **零敏感權限** | 預設僅 `INTERNET` 與網路狀態；通知、相機、定位用到才加並附拒絕導引頁 | `AndroidManifest.xml` + `PermissionHelper` |
| 背景殺程序處理 | **不攔截 `configChanges`** | 讓系統正常重建 Activity，開發期即以 `SavedStateHandle` 確保抗 Process Death | `AndroidManifest.xml` + ViewModel |

### 3. 資安、網路與發版

| 設定項目 | Starter 預設值 | 原因與注意事項 | 異動位置 |
| --- | --- | --- | --- |
| 明文連線（HTTP） | **`prod`/`staging` 禁止** | 僅 `dev`/`mock` 於 `network_security_config.xml` 放行本機測試 IP | `res/xml/network_security_config.xml` |
| 自動雲端備份（`allowBackup`） | **關閉（`false`）** | 防止未加密本地資料或登入狀態換機還原，造成帳號異常或資安稽核失敗 | `AndroidManifest.xml` |
| 截圖防護（`FLAG_SECURE`） | **關閉** | 避免阻擋 QA 截圖與系統預覽；金融或敏感頁再針對單一畫面開啟 | 該畫面 `DisposableEffect` |
| SSL Pinning | **關閉** | 憑證到期易致舊版集體斷網；高資安需求專案再開啟並配換證流程 | `NetworkModule.kt` |
| Release Log | **完全移除 Debug Log** | Timber 僅 Debug 植入 Tree，並用 R8 規則移除 `Log.d/v/i` | `Application.kt` + `proguard-rules.pro` |
| 多環境同機並存 | **開啟（`applicationIdSuffix`）** | `.mock`、`.dev`、`.staging` 搭配不同 App 名稱前綴，同一支手機可並存多環境 | `app/build.gradle.kts` |
| R8 混淆與資源縮減 | **`stagingRelease`、`prodRelease` 開啟** | 確保上線前即驗證序列化與反射規則，並保留 mapping 檔上傳 Crashlytics | `app/build.gradle.kts` |
| 強制更新 / Firebase | **預留介面、Mock 期 No-op** | 不綁定特定 `google-services.json`；接後端與開案後填入設定即啟用 | `core/update/`、`core/analytics/` |

---

## C. 技術棧、套件分級與 AI 紅線

### 1. 7 層技術棧選型

| 層級 | 推薦選型 | 選用理由 | `VERSIONS.md` 釘版與守門 |
| --- | --- | --- | --- |
| 建置與語言 | Kotlin 2.x + Gradle `.kts` + `libs.versions.toml` + JDK 17 Toolchain | 統一版號管理，Toolchain 鎖定本機與 CI 編譯環境 | 釘住 JDK、Gradle、AGP、Kotlin、KSP 相容組 |
| UI 與主題 | Jetpack Compose + Material 3 + Compose BOM | 宣告式 UI 易於元件化，BOM 自動對齊 Compose 版號 | `Theme.kt` 與 `BrandTokens.kt` 分離 |
| 架構與狀態 | MVVM + UDF（`StateFlow` 狀態 + `Channel` 事件）+ 單模組分包 | 兼顧接案速度與可測性，區分畫面狀態與一次性事件 | 狀態走 `SavedStateHandle` 防殺程序 |
| DI 與非同步 | Hilt（走 KSP，不用 kapt）+ Coroutines / Flow | Android 官方標準 DI，KSP 編譯速度遠快於 kapt | Hilt 與 KSP 版號須對齊 Kotlin |
| 網路與圖片 | Retrofit + OkHttp + Kotlinx Serialization + Coil 3 | 無反射序列化對 R8 友善，Coil 3 原生支援 Compose | 統一 `ApiResult<T>` 與 Token 續簽鎖 |
| 導航與儲存 | Navigation Compose（Type-safe Route）+ DataStore + EncryptedSharedPreferences | 編譯期檢查路由參數，Token 走系統 Keystore 加密 | Deep Link 集中於 `NavRoutes.kt` |
| 品質與測試 | CLI `ktlint` + `detekt` + JUnit 5 + Turbine + MockK + Robolectric + Roborazzi + `lefthook` | Robolectric 與 Roborazzi 皆跑於 JVM，免開模擬器 | `pre-commit` 秒級擋格式與機密 |

### 2. 套件分級（寫入 `CLAUDE.md`）

| 級別 | 包含套件 | 管理規則 |
| --- | --- | --- |
| **A 標配（已裝）** | Compose BOM + M3、Hilt (KSP)、Retrofit + OkHttp + Kotlinx Serialization、Navigation Compose、Coil 3、DataStore + EncryptedSharedPreferences、Timber | Starter 出廠內建，不可隨意替換同性質框架 |
| **B 依案型選配** | Room（離線資料庫）、Firebase（Crashlytics / Analytics / FCM）、Biometric（生物辨識）、Paging 3、Google / LINE Sign-In | 規格書有需求才加裝，不預設塞進 Starter |
| **C 自由加裝** | 第三方工具套件（須一年內有 release、相容 Kotlin 2 與 R8） | 加裝後須登記於專案 `README.md` 與 `VERSIONS.md` |

### 3. `CLAUDE.md` 硬性禁止紅線

- **禁止硬編碼 UI**：Composable 內不可寫死 `Color(0x...)`、未經 Token 字級，或直接寫死中文 UI 字串（一律走 `strings.xml`）。
- **禁止跨層呼叫**：Composable 不可直接呼叫 Repository、網路或 IO，所有副作用集中於 ViewModel。
- **禁止機密進版控**：`*.jks`、`*.keystore`、`keystore.properties`、`local.properties`、`google-services.json` 一律進 `.gitignore` 並由 `lefthook` 硬擋。
- **禁止高風險寫法**：禁止使用 `kapt`、`GlobalScope`、正式碼非空斷言 `!!`，收尾前不可殘留未解釋的 `🔧` 或 `〈` 佔位字。
- **唯一格式器**：全面採用 `ktlint` + `detekt`，不引入其他互相衝突的格式化工具。
- **禁止誤用 Web 專用 Skill**：明確排除 `design-taste-frontend`、`high-end-visual-design`、`modern-web-guidance`、`scrollytelling` 與 `storycode-site-qa`。

---

## D. Build Variants 矩陣與簽章管理

| Variant | Flavor × BuildType | `applicationIdSuffix` | App 名稱前綴 | 簽章與 R8 | 主要用途 |
| --- | --- | --- | --- | --- | --- |
| `mockDebug` | `mock` × `debug` | `.mock` | `[Mock]` | Debug 簽章 / 關 R8 | 日常離線開發、假資料、極端錯誤態重現 |
| `devDebug` | `dev` × `debug` | `.dev` | `[Dev]` | Debug 簽章 / 關 R8 | 接本機或 dev API（允許明文 HTTP） |
| `stagingDebug` | `staging` × `debug` | `.staging` | `[Stg]` | Debug 簽章 / 關 R8 | 測試站聯調除錯 |
| `stagingRelease` | `staging` × `release` | `.staging` | `[Stg]` | **Debug 簽章 / 開 R8** | 免正式金鑰即可本機與 CI 驗證 R8 混淆、分發測試包 |
| `prodRelease` | `prod` × `release` | 無 | 正式名稱 | **正式簽章 / 開 R8** | 上架 Google Play 的正式 AAB（零 Mock、零 Debug Log） |

- **簽章管理**：Starter 僅提供 `keystore.properties.example`；正式金鑰由主機／負責人保管，絕不入庫。

---

## E. 目錄結構、出廠佔位頁與守門測試

### 1. 建議目錄結構

```text
android-starter/
├── CLAUDE.md                        # 頂部任務路由表（新手防呆）、Skill 串接、紅線、分支與測試分層
├── VERSIONS.md                      # JDK、AGP、Kotlin、KSP 與 SDK 釘版規則
├── lefthook.yml                     # pre-commit（秒級）與 pre-push 關卡
├── keystore.properties.example      # 正式簽章設定範本（實際檔不進版控）
├── gradle/
│   └── libs.versions.toml           # 唯一版號真相來源
├── starter/
│   ├── manifest.json                # 複製排除清單與替換點契約
│   └── init-project.mjs             # 自動替換 applicationId、package 與佔位字
├── openspec/
│   ├── config.yaml                  # OpenSpec 專案規則（spec 只寫行為）
│   └── specs/                       # 3 份核心平台規格（app-platform、api-transport、mock-flavor）
├── docs/
│   ├── project-profile.md           # 專案共通規格速查（含 B 節預設與 Mock 策略）
│   ├── pre-launch-checklist.md      # Play Console 上架前檢查（Data Safety、審核帳號）
│   ├── spec-feedback.md             # 規格衝突與待確認紀錄
│   ├── design-feedback.md           # 設計修正登記
│   └── backend-data-todo.md         # 前端推測欄位登記
└── app/src/
    ├── main/                        # core（Network、Auth、VersionGate、Theme、UI）+ feature（5 支佔位頁）
    ├── mock/                        # 離線開發假資料與 MockInterceptor（僅 mock Flavor 編譯）
    ├── staging/                     # 測試環境設定
    ├── prod/                        # 正式環境設定（零 Mock 程式碼）
    ├── test/                        # JVM 單元測試、Robolectric UI、Roborazzi 截圖與契約守門
    └── androidTest/                 # 少量真機整合測試（主力交給階段 6 storycode-app-qa）
```

### 2. 出廠佔位頁與共用元件（帶 `🔧` 標記，開案時替換）

| 模組 | 內容 | 示範與驗證重點 |
| --- | --- | --- |
| `Splash / VersionGate` | 啟動檢查頁 | 驗證強制更新／軟更新攔截與導向邏輯 |
| `Login` | 登入表單頁 | 驗證表單欄位檢查、送出防連點、錯誤提示與 Token 儲存 |
| `Home / List` | 列表主頁 | 驗證 Loading、Empty、Error 重試、下拉更新四態 |
| `Detail` | 詳情內頁 | 驗證 Type-safe 路由參數傳遞與 Deep Link 進入 |
| `Settings / Profile` | 設定頁 | 驗證清除 Token、權限拒絕導引、目前版本與 Flavor 顯示 |
| `core/ui/` 共用元件 | `AppScaffold`、`StateLayout`、`AppButton`、`PermissionRationaleDialog` | 內建 Edge-to-Edge Insets、防連點與統一四態殼 |

### 3. 出廠內建守門測試（全跑於 JVM，免開模擬器）

| 測試檔 | 驗證項目 | 防堵風險 |
| --- | --- | --- |
| `PlaceholderScanTest` | 掃描正式碼與設定檔殘留 `🔧` 或 `〈` 佔位字 | 避免新專案漏換範例文字或包名 |
| `HardcodedResourceScanTest` | 掃描 Composable 寫死 `Color(0x...)` 或中文硬字串 | 守住 Design Token 與多語系契約 |
| `ApiResultAndAuthTest` | 測錯誤碼轉換與 Token 過期併發續簽鎖 | 防止多支 API 同時 401 重複打 Refresh |
| `NavRoutesTest` | 測 Type-safe 路由序列化與 Deep Link 解析 | 避免推播或外部連結跳轉失敗 |
| `VersionGateTest` | 測版號比對、強制更新與軟更新分支 | 確保舊版 App 能正確引導更新 |
| `ScreenRobolectricTest` | 用 Robolectric 跑 Login / List / Error 互動態 | 無模擬器也能驗核心 UI 流程 |
| `ThemeRoborazziTest` | 產出核心畫面在字級 1.0x / 1.5x 的截圖基準 | 防止改版破版或系統大字體裁切 |

---

## F. OpenSpec、新手免背指令防呆與分支規範

### 1. 輕量預建版 OpenSpec（與觸發定位）

單用 Starter 時不依賴外掛 plugin，第一階段由 `CLAUDE.md` 規定 4 步規則（`propose` → `validate` → `verify` → `archive`）。目錄結構先對齊 `status.mjs`，未來抽成 `storycode-android` plugin 即可接管全自動循環。

| `openspec/` 檔案 | 用途 | 備註 |
| --- | --- | --- |
| `openspec/config.yaml` | 記錄 Android 技術棧與規則：spec 只寫行為，純視覺不寫進 spec | 未裝 `openspec` CLI 仍可直接讀寫 Markdown |
| `specs/app-platform/` | 釘死 Flavor 並存、Edge-to-Edge、字級、方向、強制更新、殺程序恢復 | 開案時依 `manifest.json` 轉為 `bootstrap-platform` |
| `specs/api-transport/` | 釘死 `ApiResult` 錯誤封裝、Token 續簽鎖、離線態、明文限制 | 同上 |
| `specs/mock-flavor/` | 釘死 `src/mock/` 編譯期隔離與接後端去留規則 | 開案時轉為 `mock-flavor` change |

### 2. 讓新手「免背指令」的三道防呆機制

避免不熟悉架構的開發者直接講白話需求時，AI 繞過開分支、OpenSpec 與關卡直接改碼：

```mermaid
flowchart LR
    A(["新手直接講白話需求"]) --> B["第一道：CLAUDE.md 頂部強制路由表"]
    B --> C{"改到行為 / 頁面 / API?"}
    C -- "否（純微調）" --> D["AI 直接改碼 + ktlint"]
    C -- "是" --> E["AI 主動提議開 feat/ 與 OpenSpec"]
    E --> F["第二道：AI 帶跑 storycode-diff-verify 與關卡"]
    F --> G["第三道：lefthook Git 硬擋"]
    D --> G
```

- **第一道（`CLAUDE.md` 頂部強制路由）**：AI 動手前先分類任務；涉及行為變更一律主動提案開分支與 OpenSpec，新手只需講白話需求。
- **第二道（收尾指令翻譯）**：新手收尾時只需請 AI「跑收尾關卡」，由 AI 依修改範圍執行測試與 `storycode-diff-verify`。
- **第三道（`lefthook` Git 硬擋）**：不靠 AI 自覺；commit 硬擋格式與機密檔，push 硬擋 `detekt` 與單元測試。

### 3. 分支、Commit 與 App 版號規則

| 項目 | 規範 |
| --- | --- |
| `main` 分支 | 正式發版（Play Production），僅收 `release` 的 `--no-ff` 合併，禁止直接 commit |
| `release` 分支 | 測試發版（Staging APK / Play Internal）；測試問題開 `fix/` 修，併回 `release` 再併回 `dev` |
| `dev` 分支 | 本地開發主線；每個 change 開 `feat/<change>`、`fix/`、`chore/`，收尾 `--no-ff` 併回 `dev` |
| Commit 訊息 | 英文 `type` + 繁體中文說明（例：`feat: 新增登入表單驗證`） |
| `versionName` / `versionCode` | `versionName` 採 SemVer（`1.0.0`）；`versionCode` 採嚴格遞增整數（如 `YYMMDDXX`）；發版打 tag `v1.0.0+27010201` |

---

## G. Mock 保留 vs 上線前刪除取捨

Android 用 Gradle `productFlavors` 在**編譯期**實體切開原始碼樹，`prodRelease` 零打包 `src/mock/`，無資安洩漏風險。是否刪除由 `docs/project-profile.md` 依案型決定：

| 策略 | 優點 | 真實成本（缺點） | 適用案型 |
| --- | --- | --- | --- |
| **保留 `mock` Flavor** | 後端掛掉也能修 UI；易重現空值、超長字、500 錯；UI 測試不依賴外網 | 後端改欄位時須同步更新 `src/mock/`，否則編譯失敗或行為漂移 | 長期維運、多期改版、重度依賴 UI 回歸測試的 App |
| **上線前刪掉 `mock` Flavor** | 零維護漂移；程式碼庫最乾淨；單元測試靠 `test/` 的 Fake 即可 | 後續改版或除錯時，無離線假資料環境可用 | 一次性接案、結案即交接、後續少改動的專案 |

- **長期維運案**：保留 `src/mock/`，並將 `compileMockDebugKotlin` 加入 CI / `pre-push` 防腐爛。
- **一次性結案**：接完後端即移除 `src/mock/`，只保留 `test/` 單元測試 Fake。

---

## H. 12 個 Android 不適用 Web 流程點與修正

### 1. 工具與建置層（7 項）

| # | 原 Web 流程 | Android 痛點 | 修正作法 |
| --- | --- | --- | --- |
| 1 | 每次改檔跑高頻關卡 | Gradle 編譯需 15–60 秒，頻繁觸發拖垮節奏 | `pre-commit` 用 CLI `ktlint`；測試改小任務收尾跑 |
| 2 | `port-compare` 雙軌對稿 | Android 99% 只有 Figma，無可跑 demo | 改單一 Figma + Token 契約；Roborazzi 做多字級回歸 |
| 3 | 收尾必跑實機 E2E 與 Release | 模擬器不穩；開發機無正式 Keystore | UI 互動留 JVM（Robolectric）；R8 用 `stagingRelease` 驗 |
| 4 | 接後端一律刪除 Mock | 刪掉後失去離線修 UI 能力 | 改用 Flavor 隔離，依案型在 `project-profile.md` 決定去留 |
| 5 | 每個 change 跑 `mutate.py` | 每次突變重編 Kotlin，耗時逾 10 分鐘 | 移除自動突變，改用 `tdd` 與 `storycode-diff-verify` 防假通過 |
| 6 | 推 `release` 覆蓋測試站 | Android 發佈 APK/AAB，`versionCode` 遞增 | Flavor 加 `applicationIdSuffix` 支援同機並存 |
| 7 | 初期就做完整 Plugin 與 Hook | 尚無實案驗證，易與 Android Studio 打架 | 先做 Starter + `CLAUDE.md` + `lefthook`，實戰後再抽 Plugin |

### 2. Android 平台本質差異（5 項）

| # | Web 思維 | Android 真實情況 | 補進 Starter 與流程項目 |
| --- | --- | --- | --- |
| 8 | 推 `main` 數分鐘上線且可秒退版 | Play 審查需數小時至數天，無法直接退版 | 階段 6 留送審緩衝；用分階段發佈；補 Data Safety 與審核帳號 |
| 9 | 分頁開著記憶體就在 | 背景殺程序（Process Death）與旋轉會重建 Activity | 狀態走 `SavedStateHandle`；QA 必測殺程序與深淺色切換 |
| 10 | 部署後所有用戶重整即最新版 | 舊版 APK 長期殘留用戶手機 | Starter 內建強制更新（Version Gate）；API 守向後相容 |
| 11 | 瀏覽器沙盒一致，無權限狀態機 | OS 執行期權限、Android 15 強制 Edge-to-Edge | Starter 預建 Insets 安全區與權限拒絕導引；PP 題庫列管權限 |
| 12 | 預設有網、無狀態頁面跳轉 | 電梯斷網、推播冷啟動 Deep Link、Token 併發續簽 | 網路層內建續簽鎖與離線態；階段 6 實測推播冷啟動跳頁 |

---

## I. 已安裝 Skill 整合與流程瘦身

不重複造輪子：直接整合本機既有的 12 支高契合 Skill，並移除 5 塊原本需自行維護的流程。

### 1. 12 支可直接串接的已安裝 Skill

| 階段 | 已安裝 Skill | 在 Android Starter 中的具體用法 |
| --- | --- | --- |
| **開案規劃**（階段 0–1） | `grilling` | 開案填 `project-profile.md` 前壓力測試規格（離線、權限、強更、Mock 去留） |
| **開案規劃**（階段 0–1） | `convert-documents-to-markdown` | 把客戶／PM 交來的 `.docx` / `.pdf` / `.xlsx` 規格書轉成 Markdown 給 AI 精讀 |
| **架構建模**（階段 1–2） | `domain-modeling` | 業務複雜時建立 `GLOSSARY.md` 與 `ADR`，對齊 Kotlin Model 與後端欄位命名 |
| **架構建模**（階段 2–3） | `codebase-design` | 單模組分包長大時，規劃 `core/` 與 `feature/` 深模組邊界與可測試介面 |
| **日常實作**（階段 2–4） | `find-docs`（`ctx7`） | 寫 Compose、Navigation、Hilt、Coil 3、Roborazzi 前強制查最新版官方文件 |
| **日常實作**（階段 2–4） | `tdd` | 寫商業邏輯與修 QA Bug 時走標準紅綠重構，取代高成本自動突變測試 |
| **無稿補圖**（階段 2–3） | `imagegen-frontend-mobile` | 客戶漏畫空態、錯誤態、權限導引頁或強制更新彈窗時，快速產原生畫面概念圖 |
| **資源壓縮**（階段 2–3） | `image-optimizer` | 把 Splash、空態插畫批次轉成 Android 原生 WebP，直接縮減 APK/AAB 體積 |
| **收尾驗收**（Change 收尾） | `storycode-diff-verify` | 併回 `dev` 前執行純 Diff 範圍審計、反例防假通過檢查與獨立雙軸 Review |
| **收尾驗收**（Change 收尾） | `code-review` | 針對分支差異並行審查 Standards（`CLAUDE.md` 紅線）與 Spec（`openspec/`） |
| **跨對話交接**（全程） | `handoff` | 任務跨 session 或換人接手時，一鍵濃縮成 `.handoffs/` 交接檔 |
| **QA 與結案**（階段 6–7） | `storycode-app-qa`、`storycode-test-report`、`storycode-tech-inventory` | Appium 實機與系統字級測試、產 HTML/docx SIT 報告、結案盤點未使用套件與檔案 |

### 2. 移除並改用現成 Skill 取代的 5 項流程

| # | 原擬定自建機制 | 調整方式 | 改用現成 Skill |
| --- | --- | --- | --- |
| 1 | 自訂收尾審查強度與反假通過規則 | **移除自訂規則** | **`storycode-diff-verify`** + **`code-review`** |
| 2 | 手寫「修 Bug 先寫重現測試」細節規範 | **簡化為引用** | **`tdd`** + 全域 `storycode-fix-standards.md` |
| 3 | 未來 Plugin 規劃「Android 實機 QA」skill | **永久移除** | **`storycode-app-qa`** + **`storycode-test-report`** |
| 4 | 在 `CLAUDE.md` 自訂交接格式與盤點清單 | **移除自訂格式** | **`handoff`** + **`storycode-tech-inventory`** |
| 5 | 自行設計開案需求拷問表與 ADR 範本 | **改為選用串接** | **`grilling`** + **`domain-modeling`** |

```mermaid
flowchart LR
    A["開案：grilling + project-profile"] --> B["實作：find-docs + tdd + image-optimizer"]
    B --> C["收尾：storycode-diff-verify / code-review"]
    C --> D["併回 dev：lefthook 守門"]
    D --> E["上架前：storycode-app-qa + test-report"]
    E --> F["結案：storycode-tech-inventory"]
```

---

## J. 實戰使用情境指南（6 大情境流程）

以下示範拿到 `android-starter` 後，6 種最常見開發情境的實際走法：

| 情境 | 分支來源與開法 | 開 OpenSpec 嗎？ | 執行流程與驗證關卡 | 合併與交付 |
| --- | --- | --- | --- | --- |
| **1. 從 0 開始開新專案** | 建 `main`、`release`、`dev` | **要**（`bootstrap-platform`） | 跑 `init-project.mjs` 換包名 → 可用 `grilling` 拷問規格 → 填 `project-profile.md` → 記 starter SHA → 跑全套 JVM 守門與 `stagingRelease` | 確認無殘留 `🔧`，全綠後開始功能開發 |
| **2. 開發新功能／新頁面** | 從 `dev` 開 `feat/<名>` | **要**（AI 主動提議） | 寫行為 spec → `find-docs` 查新版 API → 實作 ViewModel + UI + Mock → 收尾跑 `detekt` + R8 + Roborazzi + `storycode-diff-verify` | 人工確認後 commit、archive、`--no-ff` 併回 `dev` |
| **3. 很小的調整**（改文案、調間距、換色） | 當前分支或 `chore/<名>` | **不用**（零行為變更） | 直接改 `strings.xml` 或 Token / 參數 → 跑 CLI `ktlint` 與相關局部測試 → `pre-commit` 秒級通過 | 直接 commit（或併回 `dev`），不跑重型全套 |
| **4. 測試回饋調整**（SIT / UIT / QA 報 Bug） | **從 `release` 開 `fix/<編號>`** | 視影響決定（改規格才開） | 依 `storycode-fix-standards.md` 分流 → 用 `tdd` 先寫重現失敗測試 → 修正跑綠＋字級截圖驗證 | **`--no-ff` 併回 `release` 並同步併回 `dev`** → 升 `versionCode` 出新測試包復測 |
| **5. 後端開好，切真 API** | 從 `dev` 開 `feat/integrate-api` | **要** | 逐條核對 `backend-data-todo.md` → 接真實 Retrofit 與 DTO → 依案型決定保留或刪 `src/mock/` → 跑 `stagingRelease` 與 `storycode-diff-verify` | 關閉待辦條目、archive、`--no-ff` 併回 `dev` |
| **6. 準備上架與結案** | `dev` → `release` → `main` | 不用 | 跑 `storycode-app-qa`（含字級、殺程序、冷啟動）與 `storycode-test-report` → 勾完 `pre-launch-checklist.md` → 結案跑 `storycode-tech-inventory` | `release` `--no-ff` 併入 `main`、打 tag、出 `prodRelease` AAB 分階段發佈（5%→100%） |

> [!info] 新手速記口訣
> - **大改（新頁／API／權限／表單）**：講白話需求 → 讓 AI 開 `feat/` 與 OpenSpec → 收尾喊「跑收尾關卡」。
> - **小改（文案／間距／色碼）**：直接講要改哪裡 → AI 改完跑 `ktlint` 就結束，不必走重流程。
> - **測出 Bug**：永遠從 `release` 開 `fix/` → 跑 `tdd` 先紅後綠 → 修完雙併回 `release` 與 `dev`。

---

## K. 起案初始化契約（`manifest.json`）與建置路線

新專案從 `android-starter` 起案時，由 `starter/init-project.mjs` 讀取 `starter/manifest.json` 執行：

1. **排除複製**：自動略過 `.git`、`.gradle`、`build`、`.idea`、`local.properties`、`starter/`、`openspec/specs/`。
2. **自動替換與搬移**：重命名 Kotlin `package` 目錄、更新所有 `.kt` / `.xml` / `.kts` 內部的 `applicationId`、`namespace` 與 `import`。
3. **7 組契約替換點**：`app-identity`（包名與站名）、`sdk-and-version`、`signing-and-flavors`（API Base URL）、`theme-tokens`（主色與字體）、`deep-links`、`project-profile`（PP 題庫）、`openspec-init`（轉成首個 change）。
4. **人工收尾**：在專案 `CLAUDE.md` 填入來源 SHA（`android-starter@<sha>`）、建立 `main`/`release`/`dev` 分支，跑完守門測試全綠即可開工。

### 建置階段路線

| 階段 | 目標 | 交付內容 |
| --- | --- | --- |
| **階段 1** | 建立骨架與平台層 | 完成 Build Variants、Theme 契約、網路續簽鎖、Version Gate、Insets、5 支佔位頁與 Mock Flavor |
| **階段 2** | 工具鏈與守門測試 | 導入 `libs.versions.toml`、CLI `ktlint`、`detekt`、`lefthook` 與 7 支 JVM 守門測試 |
| **階段 3** | 契約文件與起案驗證 | 補齊 `manifest.json`、`init-project.mjs`、`VERSIONS.md`、OpenSpec、Skill 串接規範與 PP 題庫，從零複製實測全綠 |
| **階段 4** | 實案驗證後精簡抽 Plugin | 跑過 1–2 個真實專案，僅將既有 Skill 未涵蓋的流程收斂為輕量 plugin |
