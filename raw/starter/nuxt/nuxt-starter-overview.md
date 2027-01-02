---
title: Nuxt Starter 與 storycode-frontend 工作流全貌
tags:
  - starter
  - nuxt
  - frontend
  - storycode
created: 2027-01-02
source: storycode-claude-plugins/nuxt-starter & plugins/storycode-frontend
---

# Nuxt Starter 與 storycode-frontend 工作流全貌

> 本文件整理自 `storycode-claude-plugins`（`nuxt-starter/`、`plugins/storycode-frontend/`、`workflow/`），作為 STORYCODE 前端形象站（storycode CMS 後端、SSR + PM2）起案與工程治理的完整參考。

---

## A. 定位與核心設計哲學

> [!info] Starter 與 Plugin 的邊界
> - **`nuxt-starter/` 只負責專案的起點**（2026-11-16 由獨立 repo 併入 `storycode-claude-plugins`）：**不是 layer、不被 extends**；新專案整份複製後照 `starter/manifest.json` 替換，從此程式碼屬於專案自己，後續不對齊、不回灌。
> - **開工後的流程由 `storycode-frontend` plugin 接手**：六支 skill 負責階段推進、設計移植、對稿量測、取證稽核、套件升級與已部署環境的情境測試。
> - **流程單一真相**：跨部門工作流程正本在 `workflow/workflow.data.js`，由 `workflow/scripts/gen.mjs` 自動產生 plugin 的 `stages.md`、`stages.json`、`SKILL.md` 標記段與新人導覽頁（`workflow/index.html`）。
> - **嚴格去識別化**：全 repo 禁止出現客戶名、專案名、真實網域與本機絕對路徑，由 `scripts/check-plugins.mjs` 與 commit hook 掃描阻擋。

---

## B. 技術棧、套件分級與版本釘住規則

### 1. 核心技術棧（版號真相只在 `package.json`、`.nvmrc`、`.nuxtrc`）

| 層級 | 選型 | 說明 |
| --- | --- | --- |
| 框架與 UI | Nuxt 4 + Nuxt UI 4 + Tailwind CSS 4 | SSR + PM2 部署；`@nuxt/fonts` self-host 字體、`@nuxt/icon`、`@nuxt/image` |
| 工具與動效 | VueUse + Lenis + GSAP（依案型） | 自寫慣性換 Lenis；捲動驅動用 GSAP ScrollTrigger；有頁碼輪播用 `UCarousel` |
| 語言與套件管理 | TypeScript 6.x + pnpm 11（精確版本） | `pnpm-workspace.yaml` 管理 `allowBuilds` 與 `minimumReleaseAge` 供應鏈門檻 |
| 格式與靜態檢查 | `oxfmt` + `oxlint` + `eslint`（`eslint-plugin-oxlint`） | 唯一格式化器為 `oxfmt`，禁止引入 Prettier |
| 測試與守門 | Vitest（`happy-dom` / `@nuxt/test-utils`）+ Playwright + `@axe-core/playwright` | `test:unit`、`test:related`、`test:e2e`（smoke）、`test:e2e:full`、`audit:a11y` |
| 本地 Git Hook | `lefthook.yml` | `pre-commit` 秒級檢查；`pre-push` 跑全套靜態檢查與單元測試；e2e 與 build 永不進 hook |

### 2. 套件分級（`CLAUDE.md`）

| 級別 | 包含套件 | 規則 |
| --- | --- | --- |
| **A 標配（已裝）** | Nuxt UI（含 `@nuxt/fonts`、`@nuxt/icon`）、`@nuxt/image`、VueUse、Lenis | Starter 內建 |
| **B 依型態** | GSAP | 有捲動驅動動效時加裝 |
| **C 自由加裝** | 一年內有 release、SSR 安全或可 client-only、Context7 查得到 | 加裝須登記至專案 `README.md` |

### 3. `VERSIONS.md` 關鍵釘版規則

- `reka-ui`：直接依賴須寫**精確版本**，且等於 `@nuxt/ui` 內部依賴的版本（避免 lockfile 出現兩份 Reka）。
- `@vueuse/core` / `@vueuse/nuxt`：主版號須與 `@nuxt/ui` 內部的 `@vueuse/core` 相同。
- `vue` / `vue-router`：根目錄範圍下限須跟上 `nuxt` 依賴下限，由 `dependency-dedupe.test.ts` 守門（禁止用 overrides 遮蓋）。
- `typescript`：留在 **6.x**（TS 7 移除 compiler JS API 會破壞 `vue-tsc`）。
- `h3`：直接依賴須宣告，主版號對齊 Nitro 使用的 h3。
- `oxlint` 與 `eslint-plugin-oxlint`：同版號一起升；`@playwright/test` 升版後必跑 `playwright install`。
- 供應鏈防呆：`pre-commit` 的 `release-age-guard` 阻擋 pnpm 11 自動寫入 `minimumReleaseAgeExclude`。

---

## C. 架構分層與目錄結構

| 層 | 路徑 | 說明 |
| --- | --- | --- |
| 工具鏈 | `.nvmrc`、`.nuxtrc`、`pnpm-workspace.yaml`、`lefthook.yml`、`.oxlintrc.json`、`.oxfmtrc.json`、`eslint.config.mjs`、`vitest.config.ts`、`playwright.config.ts` | 完整靜態檢查、格式化、單元與 E2E 測試設定 |
| 主題骨架 | `app/assets/css/{main,theme,prose}.css`、`app/app.config.ts` | `main.css` 是 token 契約；`theme.css` 唯一樣式 entry（只加不換）；`prose.css` 處理 CMS 富文本 |
| 平台層 | `server/**`、`shared/internal/**`、`app/plugins/**`、`app/internal/**` | CSP 與安全標頭（經 `sc:csp` hook 附加）、request-id、尾斜線、sitemap/robots、server log、client 錯誤回報、upstream 狀態碼、payload 去敏 |
| CMS 契約 | `useSc*`、`app/utils/sc*`、`shared/types/**` | storycode CMS 傳輸契約，名稱 MUST NOT 改（未用到但規格有的也不當死碼刪） |
| Mock 層 | `server/mock/**`、`server/api/**`（檔頭標 `MOCK`） | CMS 形狀最小假資料；`server/mock/source/` 原樣放設計 demo 資料原檔（只加 `// @ts-nocheck`） |
| 佔位頁 | `app/pages/**`、`app/components/{SiteHeader,SiteFooter,BlockContent}.vue` | 帶 `🔧` 標記，供關卡驗證，移植設計時整批換掉 |
| 規格與文件 | `openspec/`、`docs/{project-profile,pre-launch-checklist,spec-feedback,design-feedback,backend-data-todo}.md`、`starter/manifest.json` | 專案共通決策、五份營運登記檔、OpenSpec 起始規格與替換點清單 |

### 富文本（TinyMCE HTML）治理重點

- 所有 `v-html` 容器 MUST 掛 `.prose-editorial` 並經 `useScBlockHtml().renderHtml` 輸出（由 `prose-vhtml-scan.test.ts` 守門）。
- 優先順序：後台資料 inline style ＞ 專案 `theme.css` 自訂屬性覆蓋 ＞ `prose.css` 預設；禁止使用 `!important`。
- 表格自動包進可鍵盤捲動容器 `.prose-table-scroll`；淨化（`sanitize-html`）採 opt-in，預設關閉並記錄於 `project-profile.md` PP-50。

---

## D. `docs/project-profile.md` 共通規格題庫

開新專案時逐項填寫「本案」值，與預設相同就不需改設定；規格沒寫的標註 `待問：〈角色〉`，不可猜測。

| 節次 | 題號範圍 | 涵蓋項目 |
| --- | --- | --- |
| 1. 站台與部署 | PP-1～4 | 渲染與部署（SSR + PM2）、語系（繁中）、後端（storycode CMS）、搜尋引擎索引（僅正式站） |
| 2. CSP 與第三方 | PP-10～19 | GA4/GTM、GTM 預覽、Google Ads、Meta Pixel、LINE Tag、Google 國別網域、YouTube/Vimeo/地圖嵌入與其他第三方 |
| 3. 追蹤與轉換 | PP-20～23 | 後台貼碼、測試站不載正式碼、廣告轉換事件（須後端成功回應後才推）、Cookie 同意橫幅 |
| 4. 表單 | PP-30～33 | 收件信箱、後端 rate limit、驗證碼服務、個資同意文案（禁止機器人假裝成功） |
| 5. 品質檔位 | PP-40～42 | 無障礙檔位（預設 `advisory`，可選 `hard`/`min`）、瀏覽器支援、系統減少動態（`prefers-reduced-motion`） |
| 6. 後台富文本 | PP-50～51 | 是否淨化（預設不淨化，信任後台）、富文本樣式覆蓋規則 |

---

## E. 開新專案契約（`starter/manifest.json`）

1. 複製整份 `nuxt-starter/`，排除 `copy.exclude`（`.git`、`node_modules`、`.nuxt`、`.output`、`test-results`、`playwright-report`、`starter`、`STARTER_SOURCE.md`、`openspec/specs`）。
2. 照 `manifest.json` 逐項替換（對應程式碼內 `🔧` 註解）：`site-identity`、`head`、`fonts`、`colors`、`type-scale`、`project-profile`、`csp`、`routes`、`forms`、`design-demo`、`mock`、`lenis`、`e2e-baselines`。
3. 專案 `CLAUDE.md` 記錄 `storycode-claude-plugins/nuxt-starter@<sha>`（以 `git log -1 --format=%H -- .` 取得）。
4. 建立 `main`（正式站）／`release`（測試站）／`dev`（本地開發）分支。
5. 跑完 `pnpm install` + 四關（`lint` / `format:check` / `typecheck` / `test:unit`）+ `test:e2e:full`。
6. 將 starter 的 `openspec/specs/*`（`site-platform`、`api-transport`、`mock-api`）轉成首個 change（`bootstrap-platform` 與 `mock-api`）並 archive。

---

## F. 硬性紅線、分支與測試分層

### 1. 硬性禁止（`CLAUDE.md`）

- 不可 inline style（資料驅動座標例外）、不可 `any`、不可 desktop-first。
- 顏色／間距／字級一律走 Nuxt UI 語意 class 或 `@theme` token，不寫魔術數字。
- 機密走 `runtimeConfig` 不進版控；不 extends 外部 layer、不得有 `file:`/`link:` 依賴。
- 功能型 UI 一律用 Nuxt UI，不自刻同功能元件；唯一格式器 `oxfmt`。

### 2. 分支規則

| 分支 | 環境 | 規則 |
| --- | --- | --- |
| `main` | 正式站 | 只收 `release` 驗收過的 `--no-ff` 合併，禁止直接 commit |
| `release` | 測試站 | 從 `dev` 併上來部署測試站；測試站問題開 `fix/` 修，**併回 `release` 後也同步併回 `dev`** |
| `dev` | 本地開發 | 每個 change 開一條 `feat/<change>`（`fix/`、`chore/`），關卡全綠後 `--no-ff` 併回 `dev` |

### 3. 測試與 Hook 分層

- **`pre-commit`（秒級）**：`oxfmt` + `oxlint`（staged 檔）+ `lockfile-sync` + `release-age-guard`。
- **`pre-push`**：`pnpm lint` + `format:check` + `typecheck` + `test:unit`（e2e 與 build 永不進 hook）。
- **開發高頻**：`lint && format:check && typecheck && test:related <改到的檔>`。
- **區塊收尾**：`pnpm test:e2e`（smoke）。
- **Change 收尾 / 升級依賴**：改到 layout、app/error、站殼、`theme.css`、`nuxt.config.ts`、`server/**`、頁面增刪時，跑 `pnpm test:e2e:full`（14 寬度溢出、SSR 骨架、headers、hydration、bundle budget）。

---

## G. `storycode-frontend` Plugin 與自動化流程循環

### 1. 六支 Skill 分工

| Skill | 職責 | 口訣 |
| --- | --- | --- |
| `frontend-workflow` | 階段入口（階段 0–7）、10 步 change 迴圈、`auto` 模式引擎與登記檔分流 | 現在該做什麼 |
| `port-design-handoff` | 交付物盤點（軌 A Nuxt demo / 軌 B Figma / HTML）、Day-1 提問、設計改版 | 怎麼搬、先問什麼 |
| `port-compare` | 先量幾何指紋與動效進度，再看並排截圖與 console CSP/hydration | 跟 demo 一不一樣 |
| `fe-audit` | 拿得出證據的稽核（`ux`/`api`/`rwd`/`a11y`/`security`/`perf`/`tests`/`dup`/`converge`） | 有沒有壞、證據在哪 |
| `dependency-upgrade` | Context7 查證 → 破壞性變更 → 分批升級 → 必跑 `e2e:full` | 套件怎麼安全升版 |
| `site-qa` | 已部署環境情境測試（`staging` / `retest` / `production` 唯讀） | 部署上去對不對 |

### 2. `auto` 模式自動化閉環與 Hooks（`status.mjs` / `gate.mjs` / `run.mjs` / `hook.mjs`）

```mermaid
flowchart LR
    A(["workflow.data.js"]) --> B["gen.mjs 產生 stages.json"]
    B --> C["status.mjs 判斷階段與下一包"]
    C --> D["run.mjs start 鎖定 auto 模式"]
    D --> E["實作 + 逐項勾 tasks.md"]
    E --> F["gate.mjs 跑關卡寫 evidence.json（含 git 指紋）"]
    F --> G{"Stop Hook 查驗"}
    G -- "缺關卡或指紋過期" --> E
    G -- "全綠" --> H["run.mjs wait 交收尾報告"]
    H --> I(["使用者於提示列下 ! approve"])
    I --> J["commit → archive → --no-ff 併回 dev"]
```

- **`SessionStart` Hook**：開啟 session 時顯示 `[storycode-frontend <版號>]` 與目前專案階段。
- **`PreToolUse` Hook**（僅 `auto` 模式生效）：攔截 Bash/Write/Edit，硬擋 `git push`、動 `main`/`release`、核可前併 `dev`，以及擋 AI 自行執行 `approve` 或偷改 `.claude/workflow-run.json`。
- **`Stop` Hook**（僅 `auto` 模式生效）：關卡未齊或改過程式導致 git 指紋過期，直接退回 AI 結束回合。
- **OpenSpec 整合**：單用 `nuxt-starter` 不會自動推進 OpenSpec；進入 `frontend-workflow` 後由 `status.mjs` 呼叫 `openspec list --json` 自動決定 `resume` 或開新 change，並於迴圈第 2 步（`new-change` + `validate`）、第 8 步（`verify-change` + `code-review`）與第 9 步（核可後 `archive`）自動串接。
- **注意盲區**：若未啟動 `auto` 模式、開發者直接用白話下單，Hook 不會攔截，需主動呼叫 `/storycode-frontend:frontend-workflow` 進入流程。
