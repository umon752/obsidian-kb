---
type: guide
author: ai
tags: ["domain/ai", "topic/global-config", "status/stable"]
summary: "整理 ~/.agents 共用 AI 設定、Skills、Rules、非機密 Config 與同步腳本總覽"
sources: ["~/.agents/SETUP.md", "~/.agents/SKILLS.md", "~/.agents/DOCS.md"]
created: "2026-12-26"
updated: "2027-01-02"
agents_commit: "5e37e78"
agents_commit_date: "2027-01-02"
skills_total: 84
skills_shared: 82
skills_claude_synced: 67
skills_codex_only: 2
---

# Global AI 設定總覽

> 自動從 `~/.agents/` 同步產生（來源 commit：`5e37e78`／`2027-01-02`）。此頁為給人查閱的清單總覽，豁免 `schema.md` 單頁 1000 字拆頁限制。
> 要手動重新同步，執行：`python3 ~/.agents/scripts/sync_kb_overview.py`

## 總覽統計

| 項目 | 數量 | 說明 |
| --- | ---: | --- |
| Skills 總數 | 84 | 共用 82 個、Codex 專用 2 個 |
| Claude 白名單同步 | 67 | 依 `claude-skills.json` 連結至 `~/.claude/skills/` |
| 共用文件 (`docs/`) | 6 | 登錄於 `~/.agents/DOCS.md` |
| 流程與說明 (`intruction/`) | 7 | HTML 流程圖與 SOP 說明文件 |
| Codex Profiles / Rules | 3 / 1 | 位於 `codex/profiles/` 與 `codex/rules/` |
| Claude Hooks / Mods / Rules | 2 / 1 / 1 | 位於 `claude/` |
| Herdr 範本與客製化 | 10 | Templates 2 個與 App Layouts／Mods |
| 專案沙盒範本 (`sandbox-template/`) | 7 | 強化版 Docker Dev Container 與 CLI 腳本 |

## 整體架構與同步機制

- **單一來源**：`~/.agents/` 作為 Codex、Claude Code、Herdr 與 Antigravity 的跨電腦共用來源。
- **Git 自動同步**：`git -C ~/.agents pull`（merge / rebase）完成後，由 `.githooks/` 觸發 `scripts/sync_after_git.py`，依序執行 `setup_shared.py` 與 `sync_kb_overview.py`。
- **安全邊界**：登入憑證、Token、MCP 機密環境變數、專案信任、個人核准、對話紀錄、快取與完整掃描暫存一律留在本機，不進入此總覽頁。
- **不自動 commit 知識庫**：同步腳本只更新本檔案，不會自動對 `obsidian-kb` 執行 commit 或 push。

### 目錄全貌與責任分工

| 目錄 / 檔案 | 責任與用途 | 部署 / 使用方式 |
| --- | --- | --- |
| `AGENTS.md`、`docs/` | 跨工具共用行為規範、Git Commit、設計與交付標準文件 | 連結至各工具設定目錄 |
| `skills/`、`SKILLS.md`、`claude-skills.json`、`.skill-lock.json` | 跨工具共用 Skills 來源、清單索引、Claude 白名單與第三方 lock 檔 | Codex／Antigravity 原生讀取；Claude 依白名單 symlink |
| `claude/` | Claude Code 專屬 `CLAUDE.md`、受管設定、Rules、Hooks 與 Mods | 由 `setup_shared.py` 三方合併設定與建立連結 |
| `codex/` | Codex 專屬設定片段、執行規則、角色 Profiles 與專用 Skills | 由 `setup_shared.py` 合併設定與逐項連結 |
| `herdr/` | Herdr Core 圖片專員範本（`templates/`）與 Herdr App Layouts／Mods | 連結至 `~/.config/herdr-core/` 與 `~/.config/herdr-app/` |
| `sandbox-template/` | 單一專案強化版 Docker Dev Container 範本（出口防火牆白名單與 CLI） | `~/.zshrc` 引入 `sandbox-cli.zsh`，進專案執行 `ai-sandbox-init` |
| `intruction/` | 各類 Skill 工作流 HTML 流程圖、互補建議與 SOP 說明文件 | 供人查閱與團隊對齊流程 |
| `scripts/`、`.githooks/` | 共用設定部署、Skill 掃描入口、圖片委派、自動同步與資料 CLI | 本機直接執行或由 Git hook 自動觸發 |
| `risky-skills.md` | 曾有 `LOW` 以上掃描 findings 的 Skill 風險登錄（含 manifest SHA-256） | 跨電腦版控；完整掃描報告留在本機 `~/.local/state/` |

### 核心安全、審查與自動化機制

| 機制 | 觸發時機 | 運作方式與把關規則 |
| --- | --- | --- |
| Skill 安裝安全審查（`skill-install-guard`） | 下載、安裝、匯入或更新任何 Agent Skill 前 | 一律經 `sh ~/.agents/scripts/skill-install-guard` 放入隔離暫存區，以 Cisco Skill Scanner 靜態掃描並計算 manifest SHA-256；無高風險須 `APPROVE <id>`，有 `HIGH`/`CRITICAL` findings 預設 `blocked` 須逐項揭露並 `OVERRIDE <id>`，有 `LOW` 以上 findings 必登錄於 `risky-skills.md`。 |
| 專案下載與套件隔離（`sandbox-template/`） | 在專案執行 `npm`、`pip`、`curl`、`git clone` 等外部下載／安裝時 | 專案含 `.devcontainer/` 時一律於 Docker 沙盒執行（只掛載單一 `/workspace`、不掛宿主憑證、root 唯讀出口防火牆白名單與預設 `NPM_CONFIG_IGNORE_SCRIPTS=true`）；專案無 `.devcontainer/` 時下載或安裝套件前先向使用者確認。 |
| Claude Code 即時品質 Hooks | Claude 執行 `git commit` 前／寫入 Skill 檔案後 | `PreToolUse` 的 `check-commit-msg.py` 驗證 commit 訊息格式（不合格擋下）；`PostToolUse` 的 `check-skill-files.py` 檢查自訂 Skill 繁體中文、禁簡體與 `STORYCODE` 品牌命名；`skill-sync-guard` mod 提醒同步連結。 |
| 跨電腦設定同步（`.githooks/` + `setup_shared.py`） | `git -C ~/.agents pull` 整合新提交後 | 自動執行 `--dry-run`、三方合併受管設定、symlink 部署與 `--check`，寫入前先備份至 `~/.local/state/shared-agents/backups/`，並同步更新本總覽頁；衝突或需撤下連結時停止等待人工處理。 |
| 圖片任務委派（Herdr Core + `image-task`） | 無內建生圖工具的 Agent（如 Claude Code）需生圖／改圖時 | 透過 `scripts/image-task`（`start` / `wait` / `clean`）委派給 `herdr/templates/` 的圖片專員，在獨立 job 目錄產圖，不直接修改專案；涉及客戶未公開素材前先確認。 |
| 機密與本機狀態邊界 | 任何跨電腦同步、部署或對外傳送前 | 登入憑證、API Token、MCP 機密環境變數、專案信任、個人核准、對話紀錄、快取與完整掃描暫存一律留在本機，不進入 `~/.agents` Git 與此總覽頁。 |

## Rules 與共用文件

### 共用規範與文件 (`~/.agents/docs/`)

| 文件 | 用途 |
| --- | --- |
| `git-commit-guideline.md` | 說明 commit 訊息格式、類型、撰寫原則、AI 署名與還原方式。 |
| `interactive-question-guide.md` | 整理 Codex 與 Claude Code 的互動式提問規則、範本及常見檢查。 |
| `storycode-design-base.md` | 定義 STORYCODE 的品牌視覺、Logo、色彩、字體、版面與動態原則。 |
| `storycode-fix-standards.md` | 工程師用 AI 修正測試報告問題時的修正範圍、修正標準、交回前驗收與回報方式。 |
| `storycode-cli.md` | STORYCODE 固定資料合併、回填、覆蓋及交付檢查命令與限制。 |
| `storycode-documents.md` | STORYCODE 來源文件另存 Markdown、版本索引、分段與快取重用流程。 |

### 工具專屬 Rules / Profiles / Hooks / Mods

| 類別 | 項目 |
| --- | --- |
| Claude Rules | `context7.md` |
| Claude Hooks | `check-commit-msg.py`, `check-skill-files.py` |
| Claude Mods | `skill-sync-guard` |
| Codex Rules | `00-team-baseline.rules` |
| Codex Profiles | `edit-with-network.config.toml`, `edit.config.toml`, `image-creator.config.toml` |
| Herdr Templates | `image-creator-gemini.md`, `image-creator.md` |
| Herdr App 目錄 | `layouts`, `mods` |

## 共用 Config 摘要（僅非機密受管項目）

### Claude Code (`claude/settings.shared.json`)

| 區塊 | 鍵 | 值 / 摘要 |
| --- | --- | --- |
| `env` | `CLAUDE_CODE_PLUGIN_DIRS` | `~/.claude/mods/skill-sync-guard` |
| `env` | `SKILL_INSTALL_GUARD_STATE` | `~/.local/state/skill-install-guard` |
| `env` | `CLAUDE_CODE_SILENT_TURN_REMINDER_TEXT` | `使用者一段時間沒收到你的訊息了。用繁體中文簡短說明你正在做什麼，然後繼續。` |
| `hooks.PreToolUse` | `Bash` | `python3 ~/.claude/hooks/check-commit-msg.py` |
| `hooks.PostToolUse` | `Write\|Edit\|MultiEdit` | `python3 ~/.claude/hooks/check-skill-files.py` |

### Codex (`codex/settings.shared.json`)

| 區塊 | 鍵 | 值 |
| --- | --- | --- |
| `root` | `model` | `gpt-6.3-astra` |
| `root` | `model_reasoning_effort` | `medium` |
| `root` | `personality` | `pragmatic` |
| `root` | `approval_policy` | `on-request` |
| `root` | `sandbox_mode` | `workspace-write` |
| `root` | `file_opener` | `vscode` |
| `root` | `hide_agent_reasoning` | `true` |
| `root` | `web_search` | `disabled` |
| `sandbox_workspace_write` | `network_access` | `false` |
| `sandbox_workspace_write` | `exclude_slash_tmp` | `true` |
| `sandbox_workspace_write` | `exclude_tmpdir_env_var` | `true` |
| `features` | `js_repl` | `false` |
| `shell_environment_policy.set` | `SKILL_INSTALL_GUARD_STATE` | `~/.local/state/skill-install-guard` |

## Skills 清單

| Skill | 分類 | 範圍 | Claude 同步 | 來源 | 用途 |
| --- | --- | --- | :---: | --- | --- |
| `modern-web-guidance` | 外部來源：GoogleChrome | 共用 | 是 | GoogleChrome/modern-web-guidance | 查詢現代網頁平台的 HTML、CSS、瀏覽器 API、效能與無障礙實作指引。 |
| `code-mentor` | 從 `.codex/skills` 移入的本機 Skills | 共用 | 是 | 從 `.codex/skills` 移入的本機 Skills | 透過實作與除錯陪使用者學習程式開發、需求拆解與資料流程。 |
| `explain` | 從 `.codex/skills` 移入的本機 Skills | 共用 | 是 | 從 `.codex/skills` 移入的本機 Skills | 以唯讀方式解釋程式碼、架構、行為、錯誤與技術決策。 |
| `image-optimizer` | 從 `.codex/skills` 移入的本機 Skills | 共用 | 是 | 從 `.codex/skills` 移入的本機 Skills | 將點陣圖片轉檔、縮放與壓縮為網站可用資產。 |
| `liao-liao` | 從 `.codex/skills` 移入的本機 Skills | 共用 | 是 | 從 `.codex/skills` 移入的本機 Skills | 依個人星盤背景提供自然、溫暖的繁體中文陪伴對話。 |
| `skill-install-guard` | 從 `.codex/skills` 移入的本機 Skills | 共用 | 是 | 從 `.codex/skills` 移入的本機 Skills | 安裝 Agent Skill 前隔離來源並執行 Cisco Skill Scanner；依風險要求一般核准或明確覆核。 |
| `storycode-article` | 從 `.codex/skills` 移入的本機 Skills | 共用 | 是 | 從 `.codex/skills` 移入的本機 Skills | 依官網模組規劃文章欄位、內容 HTML、圖片需求與封面圖。 |
| `storycode-image` | 從 `.codex/skills` 移入的本機 Skills | 共用 | 是 | 從 `.codex/skills` 移入的本機 Skills | 依內容與畫布尺寸製作完成版點陣資訊圖文或無文字圖片。 |
| `sync-skills` | 本機自訂工具 Skills | 共用 | 是 | 本機自訂 | 依 `claude-skills.json` 白名單預覽並同步 Claude Code 的 Skill 連結。 |
| `visual-knowledge` | 本機自訂工具 Skills | 共用 | 是 | 本機自訂；源自 designed-vision-kb 專案 | 將指定觀念做成可逐步操作的繁體中文圖解，產生可收藏到個人知識庫的單檔 HTML。 |
| `storycode-article-publish` | 本機自訂工具 Skills | 共用 | 是 | 本機自訂 | 讀取 storycode-article 產出的 `article.json` 與圖片，以 Playwright 將文章以停用狀態上稿到官網後台。 |
| `storycode-listing-prep` | 本機自訂工具 Skills | 共用 | 是 | 本機自訂 | 把客戶零散資料整理成上架資料填寫表欄位、`listing.json` 與依編號命名的圖片資料夾，並列出待補清單；欄位與資料夾由各專案的 `listing.config.json` 設定。 |
| `storycode-listing-publish` | 本機自訂工具 Skills | 共用 | 是 | 本機自訂 | 讀取 storycode-listing-prep 產出的 `listing.json` 與圖片，以 Playwright 將商品以停用狀態上架到 STORYCODE CMS 後台。 |
| `storycode-diff-verify` | 本機自訂工具 Skills | 共用 | 是 | 本機自訂 | 針對未 commit 工作區、分支或單筆 commit 執行純 Diff 範圍審計、反例防假通過檢查與乾淨 Context／跨模型獨立雙軸 Review。 |
| `storycode-tech-inventory` | 本機自訂工具 Skills | 共用 | 是 | 本機自訂 | 專案完成後逐頁盤點功能、實作方式與程式碼位置，整理機制速查表、可以移除的未使用項目與常見問答，產出 HTML 與 Markdown；掃描、試刪與檢查由內附腳本執行。 |
| `skill-review` | 本機自訂工具 Skills | 共用 | 是 | 本機自訂 | 健檢單一 Skill 的內容，找出可改用程式、模型已不需要、互相矛盾或過長的段落；使用者選擇後才修改，並比較新舊版結果。掃描由內附腳本執行。 |
| `storycode-daily-report` | 本機自訂工具 Skills | 共用 | 是 | 本機自訂 | 從當天的 Claude Code、Codex、Antigravity 對話整理日報草稿，經使用者確認後以瀏覽器操作工具填進 Lark Base「述碼每日進度回報」。 |
| `find-docs` | 來源未記錄 | 共用 | 是 | 原始來源尚未確認 | 使用 Context7 CLI 查詢程式庫、框架、SDK、API、CLI 與雲端服務的最新文件。 |
| `scrollytelling` | 來源未記錄 | 共用 | 是 | 原始來源尚未確認 | 規劃與實作捲動敘事、固定區塊、漸進揭露及捲動連動動畫。 |
| `homepage-proposal-evolve` | 本機自訂首頁提案 Skills | 共用 | 是 | 本機自訂 | 以既有網站為品牌基準，規劃並製作新版首頁提案。 |
| `homepage-proposal-new` | 本機自訂首頁提案 Skills | 共用 | 是 | 本機自訂 | 為全新品牌規劃並製作首頁提案，涵蓋視覺方向、示意圖與靜態頁建置。 |
| `storycode-site-qa` | 本機自訂網站與 App 測試 Skills | 共用 | 是 | 本機自訂 | 以 Playwright 測試網站前後台功能，可選加測 RWD 與無障礙，並交由 storycode-report 產出 HTML 測試報告。 |
| `storycode-app-qa` | 本機自訂網站與 App 測試 Skills | 共用 | 是 | 本機自訂；由 storycode-test-report 拆出 | 以 Appium 測試 iOS／Android 測試版 App 的功能與跑版，可選測系統字級，並交由 storycode-report 產出 HTML 測試報告。 |
| `storycode-report` | 本機自訂網站與 App 測試 Skills | 共用 | 是 | 本機自訂；由 storycode-site-qa 拆出 | 將測試案例、問題與截圖整理成 `findings.json`，產出附「技術線索」的 HTML 測試報告，網站與 App 皆適用；並依負責方發出修正回報檔、合併工程師回報成修正總表。 |
| `storycode-test-report` | 本機自訂網站與 App 測試 Skills | 共用 | 是 | 本機自訂；範本由使用者提供 | 依規格擬定測試案例，確認後自動測試網站前後台與 iOS／Android App，並依「測試案例報告」範本產出 docx，可另產 HTML 報告，也能補測或回歸測試。 |
| `storycode-transcribe` | 本機自訂轉錄與線稿 Skills | 共用 | 是 | 本機自訂；依使用者需求建立 | 直接呼叫本機轉錄工具，保存完整逐字稿、時間碼與待複聽項目。 |
| `storycode-wireframe` | 本機自訂轉錄與線稿 Skills | 共用 | 是 | 本機自訂；模板由使用者提供 | 依固定提示整理完整會議記錄，比對報價與需求，再依原皇模板產出可點擊線稿。 |
| `correct` | cursor/plugins | 共用 | 是 | cursor/plugins | 盤點專案中代理重複犯的錯，依序從架構、型別、lint、測試根治並維護規則對照表，供 `/correct` 觸發。 |
| `in-your-own-words` | cursor/plugins | 共用 | 是 | cursor/plugins | 用自己的話重述對使用者目標與待解決問題的理解，供 `/in-your-own-words` 觸發確認共識。 |
| `no-prose` | cursor/plugins | 共用 | 是 | cursor/plugins | 稽核 `AGENTS.md`、`CLAUDE.md` 與 Skill 文件，刪除重複程式碼的文字並改為可執行檢查，供 `/no-prose` 觸發。 |
| `principle-encode-lessons-in-structure` | cursor/plugins | 共用 | 是 | cursor/plugins | 重複寫第二次規則或反覆糾正時，將教訓編碼成 lint、型別、檢查或腳本而非堆疊文字。 |
| `answer-me-with-html` | doggy8088/answer-me-with-html | 共用 | 是 | doggy8088/answer-me-with-html | 將較複雜的解說整理成單頁 HTML 視覺說明，也提供設定、清理與更新命令。 |
| `machine` | AirsupHQ/machine-skill | 共用 | 是 | AirsupHQ/machine-skill | 依機器描述製作具互動 3D 模型、物理模擬與影片的單頁作品。 |
| `anatomy` | wheresryan22/anatomy | 共用 | 是 | wheresryan22/anatomy | 以精細等角 SVG／WebGL 圖解技術概念，並支援互動、列印與發布。 |
| `ab-testing` | coreyhaines31/marketingskills | 共用 | 是 | coreyhaines31/marketingskills | 規劃 A/B 測試與成長實驗，設計假設、版本及成效衡量方式。 |
| `ai-seo` | coreyhaines31/marketingskills | 共用 | 是 | coreyhaines31/marketingskills | 提升內容被 AI 搜尋與生成式答案引用、提及的機會。 |
| `analytics` | coreyhaines31/marketingskills | 共用 | 是 | coreyhaines31/marketingskills | 規劃或檢查 GA4、事件、轉換與行銷成效追蹤。 |
| `competitor-profiling` | coreyhaines31/marketingskills | 共用 | 是 | coreyhaines31/marketingskills | 依競品網址整理品牌、產品、定位與行銷策略分析。 |
| `competitors` | coreyhaines31/marketingskills | 共用 | 是 | coreyhaines31/marketingskills | 規劃 SEO 競品比較頁、替代方案頁及其內容稽核。 |
| `content-strategy` | coreyhaines31/marketingskills | 共用 | 是 | coreyhaines31/marketingskills | 規劃內容主題、內容支柱、主題群集與編輯日曆。 |
| `copy-editing` | coreyhaines31/marketingskills | 共用 | 是 | coreyhaines31/marketingskills | 校閱、精簡或更新既有行銷文案。 |
| `copywriting` | coreyhaines31/marketingskills | 共用 | 是 | coreyhaines31/marketingskills | 撰寫或重寫首頁、登陸頁、產品頁與 CTA 等行銷文案。 |
| `cro` | coreyhaines31/marketingskills | 共用 | 是 | coreyhaines31/marketingskills | 分析並改善行銷頁面與表單的轉換成效。 |
| `customer-research` | coreyhaines31/marketingskills | 共用 | 是 | coreyhaines31/marketingskills | 分析訪談、問卷、評論等顧客資料，整理需求與受眾輪廓。 |
| `marketing-psychology` | coreyhaines31/marketingskills | 共用 | 是 | coreyhaines31/marketingskills | 將行為科學與心理原則應用於行銷訊息和決策流程。 |
| `product-marketing` | coreyhaines31/marketingskills | 共用 | 是 | coreyhaines31/marketingskills | 建立產品行銷背景，整理定位、目標受眾與核心價值。 |
| `programmatic-seo` | coreyhaines31/marketingskills | 共用 | 是 | coreyhaines31/marketingskills | 以資料與範本規劃可規模化的 SEO 頁面。 |
| `schema` | coreyhaines31/marketingskills | 共用 | 是 | coreyhaines31/marketingskills | 規劃或修正網站結構化資料與 Schema 標記。 |
| `seo-audit` | coreyhaines31/marketingskills | 共用 | 是 | coreyhaines31/marketingskills | 檢查網站技術 SEO、頁面 SEO、索引與排名問題。 |
| `site-architecture` | coreyhaines31/marketingskills | 共用 | 是 | coreyhaines31/marketingskills | 規劃網站頁面層級、導覽、網址結構與站內連結。 |
| `convert-documents-to-markdown` | firecrawl/anydoc | 共用 | 是 | firecrawl/anydoc | 將 Office、OpenDocument、RTF、EPUB、CSV 與 PDF 文件轉為 GitHub Flavored Markdown。 |
| `code-review` | mattpocock/skills | 共用 | 是 | mattpocock/skills | 檢查程式是否符合專案規範與來源 spec／ticket，並列回報結果。 |
| `codebase-design` | mattpocock/skills | 共用 | 是 | mattpocock/skills | 設計或改善模組介面、責任邊界與測試接縫，提升程式可理解性。 |
| `domain-modeling` | mattpocock/skills | 共用 | 是 | mattpocock/skills | 建立專案領域詞彙，整理 `GLOSSARY.md` 與 ADR。 |
| `grill-me` | mattpocock/skills | 共用 | 是 | mattpocock/skills | 明確調用時啟動 `grilling` 訪談，協助釐清計畫或設計。 |
| `grill-with-docs` | mattpocock/skills | 共用 | 是 | mattpocock/skills | 透過深入訪談釐清計畫或設計，並同步整理 ADR 與領域詞彙。 |
| `grilling` | mattpocock/skills | 共用 | 是 | mattpocock/skills | 以分輪提問建立決策樹，逐步壓力測試計畫或想法。 |
| `handoff` | mattpocock/skills | 共用 | 是 | mattpocock/skills | 將目前對話濃縮成交接檔，存到目前工作目錄的 `.handoffs/`（已依 STORYCODE 需求改寫）。 |
| `implement` | mattpocock/skills | 共用 | 是 | mattpocock/skills | 依 ticket 實作變更、執行驗證並完成交付流程。 |
| `implement-spec` | mattpocock/skills | 共用 | 是 | mattpocock/skills | 將 `/to-spec` 與 `/to-tickets` 的產出實作到程式碼中。 |
| `retro` | mattpocock/skills | 共用 | 是 | mattpocock/skills | 回顧一次程式開發協作，整理流程與結果的改善方向。 |
| `setup-matt-pocock-skills` | mattpocock/skills | 共用 | 是 | mattpocock/skills | 設定專案 issue tracker、triage 標籤詞彙與領域文件結構。 |
| `tdd` | mattpocock/skills | 共用 | 是 | mattpocock/skills | 以測試先行方式開發功能或修正問題。 |
| `to-spec` | mattpocock/skills | 共用 | 是 | mattpocock/skills | 將目前對話整理為 spec，並發布至專案 issue tracker。 |
| `to-tickets` | mattpocock/skills | 共用 | 是 | mattpocock/skills | 將計畫或 spec 拆成可追蹤、標示相依關係的 tracer-bullet tickets。 |
| `wait-what` | mattpocock/skills | 共用 | 是 | mattpocock/skills | 請使用者重新說明剛才未能理解的內容。 |
| `writing-for-agents` | mattpocock/skills | 共用 | 是 | mattpocock/skills | 撰寫或修改供 agent 使用的文件、Skills、`AGENTS.md` 與 `CLAUDE.md`。 |
| `brandkit` | 依 `.skill-lock.json` 管理的 GitHub Skills | 共用 | — | Leonxlnx/taste-skill | 製作高質感品牌識別提案、標誌系統與品牌指南視覺板。 |
| `design-taste-frontend` | 依 `.skill-lock.json` 管理的 GitHub Skills | 共用 | — | Leonxlnx/taste-skill | v2：為公開網站規劃視覺方向、搭配授權圖片，並以瀏覽器檢查版面與修正問題。 |
| `design-taste-frontend-v1` | 依 `.skill-lock.json` 管理的 GitHub Skills | 共用 | — | Leonxlnx/taste-skill | 提供舊版前端設計規範，供需要維持 v1 行為的專案使用。 |
| `full-output-enforcement` | 依 `.skill-lock.json` 管理的 GitHub Skills | 共用 | — | Leonxlnx/taste-skill | 要求完整輸出程式碼與交付內容，避免省略、佔位文字或未完成範例。 |
| `gpt-taste` | 依 `.skill-lock.json` 管理的 GitHub Skills | 共用 | — | Leonxlnx/taste-skill | 規劃高辨識度的前端視覺與 GSAP 動態效果。 |
| `high-end-visual-design` | 依 `.skill-lock.json` 管理的 GitHub Skills | 共用 | — | Leonxlnx/taste-skill | 建立高質感 UI/UX 視覺系統、版面層次與動態設計。 |
| `image-to-code` | 依 `.skill-lock.json` 管理的 GitHub Skills | 共用 | — | Leonxlnx/taste-skill | 先產生並分析網站設計參考圖，再據此實作前端頁面。 |
| `imagegen-frontend-mobile` | 依 `.skill-lock.json` 管理的 GitHub Skills | 共用 | — | Leonxlnx/taste-skill | 產生手機 App 畫面與多頁流程的視覺設計圖，不負責撰寫程式碼。 |
| `imagegen-frontend-web` | 依 `.skill-lock.json` 管理的 GitHub Skills | 共用 | — | Leonxlnx/taste-skill | 為網站各區塊分別產生可供實作參考的設計圖。 |
| `industrial-brutalist-ui` | 依 `.skill-lock.json` 管理的 GitHub Skills | 共用 | — | Leonxlnx/taste-skill | 設計工業風、瑞士排版與軍事終端風格的介面。 |
| `minimalist-ui` | 依 `.skill-lock.json` 管理的 GitHub Skills | 共用 | — | Leonxlnx/taste-skill | 設計溫暖、簡約、編輯風格的介面與版面系統。 |
| `redesign-existing-projects` | 依 `.skill-lock.json` 管理的 GitHub Skills | 共用 | — | Leonxlnx/taste-skill | 稽核並改善既有網站或 App 的視覺品質，同時保留原有功能。 |
| `stitch-design-taste` | 依 `.skill-lock.json` 管理的 GitHub Skills | 共用 | — | Leonxlnx/taste-skill | 為 Google Stitch 整理可重複使用的介面設計規範與 `DESIGN.md`。 |
| `find-skills` | 依 `.skill-lock.json` 管理的 GitHub Skills | 共用 | — | vercel-labs/skills | 搜尋並安裝可用的 Agent Skills，協助按需求探索擴充能力。 |
| `socratic-tutor` | 依 `.skill-lock.json` 管理的 GitHub Skills | 共用 | — | janestreet/agent_skills | 依學習者程度，以蘇格拉底式提問、間隔複習與評量引導學習。 |
| `hatch-pet` | Codex 專用 Skills | Codex 專用 | — | 既有 `.codex/skills/hatch-pet`，原始上游未確認；本次保留原內容與授權。 | 建立、修復與驗證 Codex 動畫寵物素材及封裝。 |
| `storycode-slidev` | Codex 專用 Skills | Codex 專用 | — | 既有本機自訂 `.codex/skills/storycode-slidev`。 | 規劃並製作具 STORYCODE 視覺語言的 Slidev 簡報。 |

## 自動化腳本 (`~/.agents/scripts/`)

| 腳本 | 說明 |
| --- | --- |
| `agent-exec` | 解析本機 agent 執行檔路徑 |
| `check-dep-vulns.py` | 檢查相依套件漏洞 |
| `image-task` | 透過 Herdr 委派圖片任務（start / wait / clean） |
| `setup_shared.py` | 部署與驗證跨電腦共用設定（`--dry-run` / `--check`） |
| `skill-install-guard` | Skill 掃描與安裝共用入口（設定狀態目錄） |
| `storycode-data.py` | STORYCODE 固定資料處理 CLI |
| `storycode-documents.py` | STORYCODE 來源文件轉換與快取 CLI |
| `sync_after_git.py` | Git 整合提交後自動同步設定與知識庫總覽 |
| `sync_claude_skills.py` | 依 `claude-skills.json` 同步 Claude Code Skill 連結 |
| `sync_kb_overview.py` | 萃取 `~/.agents/` 狀態並同步本總覽頁 |
| `sync_storycode_package.py` | 同步共用項目至 `storycode-common-settings` 套件 |
| `verify_git_hooks.py` | 驗證或輔助腳本 |
| `verify_shared_setup.py` | 驗證或輔助腳本 |
| `verify_storycode_data.py` | 驗證或輔助腳本 |
| `verify_storycode_documents.py` | 驗證或輔助腳本 |

## 流程與說明文件 (`~/.agents/intruction/`)

| 檔案 | 類型 | 說明 |
| --- | --- | --- |
| `storycode-Wireframe-流程圖.html` | HTML 流程圖 | STORYCODE Wireframe 生成流程圖 |
| `storycode-diff-verify-流程圖.html` | HTML 流程圖 | STORYCODE Diff 交付驗收流程圖 |
| `storycode-frontend-與-qa-skill-互補建議.md` | Markdown 說明 | storycode-frontend 與 storycode-*-qa 互補建議 |
| `storycode-上架資料整理-流程圖.html` | HTML 流程圖 | STORYCODE 上架資料整理流程圖 |
| `storycode-文章skills-流程圖.html` | HTML 流程圖 | STORYCODE 文章產製與上稿流程圖 |
| `storycode-測試skills-流程圖.html` | HTML 流程圖 | STORYCODE 測試 Skills 流程圖 |
| `測試SOP-待決定事項.html` | HTML 流程圖 | 測試 SOP 待決定事項 |

## Herdr 範本與客製化 (`~/.agents/herdr/`)

| 類別 | 項目 | 部署位置 | 說明 |
| --- | --- | --- | --- |
| Templates | `image-creator-gemini.md` | `~/.config/herdr-core/templates` | 透過 Antigravity（Gemini）委派生圖／改圖的圖片專員範本 |
| Templates | `image-creator.md` | `~/.config/herdr-core/templates` | 透過 Codex 委派生圖／改圖的圖片專員範本 |
| App Layouts | `codd.json` | `~/.config/herdr-app/layouts/` | Herdr App 客製化版面配置 |
| App Mods | `codd-diff` | `~/.config/herdr-app/mods/` | Herdr App 客製化功能模組 |
| App Mods | `codd-files` | `~/.config/herdr-app/mods/` | Herdr App 客製化功能模組 |
| App Mods | `codd-git-graph` | `~/.config/herdr-app/mods/` | Herdr App 客製化功能模組 |
| App Mods | `codd-notes` | `~/.config/herdr-app/mods/` | Herdr App 客製化功能模組 |
| App Mods | `codd-side` | `~/.config/herdr-app/mods/` | Herdr App 客製化功能模組 |
| App Mods | `codd-tabs` | `~/.config/herdr-app/mods/` | Herdr App 客製化功能模組 |
| App Mods | `codd-telemetry` | `~/.config/herdr-app/mods/` | Herdr App 客製化功能模組 |

## 專案隔離沙盒範本 (`~/.agents/sandbox-template/`)

| 檔案 | 用途 |
| --- | --- |
| `.devcontainer/Dockerfile` | 建置非 root（`node`）執行環境，寫死 root 唯讀白名單並預設 `NPM_CONFIG_IGNORE_SCRIPTS=true` |
| `.devcontainer/allowed-domains.txt` | 允許外連的套件與程式碼來源網域白名單（GitHub、npm、PyPI） |
| `.devcontainer/devcontainer.json` | 容器掛載設定：只掛單一 `/workspace`，拔除多餘 Linux capabilities、不掛載宿主憑證與 Docker socket |
| `.devcontainer/init-firewall.sh` | 容器啟動時以 root 鎖定 IPv4/IPv6 出口防火牆，只放行白名單網域 |
| `README.md` | 強化版 Docker Dev Container 專案沙盒完整使用說明與安全設計 |
| `apply-to-project.sh` | 將 `.devcontainer` 範本複製到單一專案（含防呆拒絕上層或系統目錄） |
| `sandbox-cli.zsh` | 透過 `~/.zshrc` 引入的快捷指令（`ai-sandbox-init`、`ai-sandbox-run`、`--offline`、`--rebuild`） |

## 人工備註

<!-- MANUAL-NOTES-START -->
- （可在此補充個人使用心得、待辦調整或特定電腦的例外設定；每次自動同步會保留此區塊）
<!-- MANUAL-NOTES-END -->
