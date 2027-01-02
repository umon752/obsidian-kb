---
type: source
author: ai
tags: ["domain/前端", "topic/Nuxt-Starter", "status/stable"]
summary: "整理 Nuxt Starter（Nuxt 4/UI 4/Tailwind 4）與 storycode-frontend 六支 Skill、auto 模式 Hooks、釘版與 CMS 契約全貌"
sources: ["raw/starter/nuxt/nuxt-starter-overview.md"]
created: "2027-01-02"
updated: "2027-01-02"
---

# Nuxt Starter 與 storycode-frontend 工作流全貌

## 來源資訊
- 來源檔案：`raw/starter/nuxt/nuxt-starter-overview.md`（建立日期：2027-01-02；整理自 `storycode-claude-plugins`）

## 核心要點
- **Starter 與 Plugin 邊界**：`nuxt-starter/` 只負責起點（Copy & Own，不當 layer、不 extends）；開工後由 `storycode-frontend` 六支 Skill（`frontend-workflow`、`port-design-handoff`、`port-compare`、`fe-audit`、`dependency-upgrade`、`site-qa`）接手推進。
- **技術棧與釘版**：Nuxt 4 + Nuxt UI 4 + Tailwind CSS 4 + TS 6.x + pnpm 11 + `oxfmt`/`oxlint` + Vitest/Playwright；`reka-ui`、`@vueuse`、`h3`、`oxlint` 等採嚴格釘版，並以 `release-age-guard` 守供應鏈防呆。
- **架構契約與富文本**：`useSc*` 與 `shared/types/**` 為 CMS 契約不可改名；`v-html` 必掛 `.prose-editorial` 經 `renderHtml` 輸出；`docs/project-profile.md`（PP-1～PP-51）集中管理全案決策。
- **`auto` 模式自動化閉環**：由 `workflow.data.js` 單一真相產生階段定義，搭配 `SessionStart`、`PreToolUse`（硬擋 push／未核可併 dev／自核可）與 `Stop`（驗 git 指紋與關卡證據）Hooks 鎖住流程品質。

## 關聯頁面
- [[sources/Starter_Android設計藍圖]]
- [[sources/Nuxt_template-base]]
- [[sources/Nuxt_前後端同網域路由撞名]]
