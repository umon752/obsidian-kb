---
title: pstack 精選 Skills 使用指南
tags:
  - ai/skills
  - workflow
  - pstack
source: https://github.com/cursor/plugins/tree/main/pstack
updated: 2027-01-02
---

# pstack 精選 Skills 使用指南

本筆記整理從 [cursor/plugins (`pstack`)](https://github.com/cursor/plugins/tree/main/pstack) 挑選出、安裝於共用 `~/.agents/skills/`（跨 Claude Code、Codex、Antigravity 共用）的 4 個獨立 Skills。

> [!NOTE]
> 這 4 個 Skill 的 frontmatter 皆設為 `disable-model-invocation: true`，**不會自動觸發**，只有在你明確輸入 `/<skill-name>`（或在對話中指定名稱）時才會啟動。

---

## 一覽表：什麼時候叫哪一個？

| Skill | 觸發指令 | 一句話用途 | 適用時機 |
| --- | --- | --- | --- |
| `in-your-own-words` | `/in-your-own-words` | 讓 AI 用自己的話重述你的目標與問題 | 開始大任務前、需求複雜或擔心 AI 誤解時 |
| `correct` | `/correct` | 把 AI 在這個專案反覆踩的雷改成「不可能再犯」 | 發現自己第二次糾正同一個錯、做完一段開發要固化規範時 |
| `principle-encode-lessons-in-structure` | `/principle-encode-lessons-in-structure` | 原則：第二次寫規則時改用程式／檢查而非文字 | 配合 `/no-prose` 或寫完規則覺得「又在加文字」時 |
| `no-prose` | `/no-prose` | 瘦身 `AGENTS.md`、`CLAUDE.md` 與 Skill 文件 | 覺得指令檔越來越長、AI 常常忽略規則或花太多 token 時 |

---

## 1. `in-your-own-words`

- **安裝路徑**：`~/.agents/skills/in-your-own-words/SKILL.md`
- **核心作用**：要求 AI 在動手寫程式或改設定前，先用自己的話重述「它認為你的目標是什麼」以及「你想解決什麼問題」。

### 使用情境
- 你剛丟了一段比較長或跨多模組的需求，想先確認 AI 有沒有抓到真正的問題，避免它直接埋頭寫錯方向。
- 討論到一半覺得 AI 好像開始偏題，想先停下來對齊共識。

### 怎麼用（範例）
```text
/in-your-own-words 我想把現有的商品上架流程改成支援多語系，但不要動到既有資料表結構，先別改程式。
```
```text
先停一下，/in-your-own-words
```

### 原文核心內容
> Restate in your own words what you think the user's goals are and what problem they're trying to solve.

---

## 2. `correct`

- **安裝路徑**：`~/.agents/skills/correct/SKILL.md`
- **核心作用**：把「你反覆糾正 AI 的同類錯誤」轉成**結構性防呆**，讓下一個新開的 agent 即使只看了一個檔案也無法再犯。

### 核心流程（由高到低防堵）
1. **找出重複錯誤類型**：讀取近期 commits、reverts、review 留言、agent 指令檔、workaround 註解；同一類錯誤出現 2 次以上就算一類。
2. **用最高層級根治**：
   1. **架構消除**：單一真相來源（single source of truth）、隱藏內部實作讓錯誤 import 編譯不過、刪掉容易被複製的舊寫法。
   2. **型別／Lint／CI 擋下**：讓錯誤狀態無法通過編譯；否則加 lint 或 CI 檢查，且錯誤訊息直接寫出該改用哪個檔案／型別／函式。
   3. **測試行為**：補上針對可觀察行為的測試（修掉「功能壞了還會過」的假測試）。
   4. **文字規則放最後**：只有無法程式化的判斷準則才寫進文件。
3. **驗證防呆真的有效**：每個新檢查都必須**用過去真實犯過的錯誤證明它會失敗**，且本機與 CI 跑同一條指令。
4. **維護規則對照表**：在指令檔裡記錄「規則 ↔ 強制機制」，一旦某錯誤已不可能發生，就刪掉對應的文字規則。

### 使用情境
- 你在某個專案裡已經連續兩次提醒 AI「不要直接 import 這個內部模組」或「改 API 要同步更新 schema」。
- 一個功能或 sprint 結束後，想從 git 歷史回顧 AI 常犯的錯並一次補上防呆。

### 怎麼用（範例）
```text
/correct 我剛剛又糾正你不要在 component 裡直接呼叫 fetch，請幫我把這類錯誤在這個 repo 裡做成不可能再犯。
```
```text
/correct 掃描最近 30 個 commit 跟 revert，找出重複發生的錯誤類型並逐一補上檢查。
```

---

## 3. `principle-encode-lessons-in-structure`

- **安裝路徑**：`~/.agents/skills/principle-encode-lessons-in-structure/SKILL.md`
- **核心作用**：一條極短的核心工程原則——**當你發現自己在寫同一條規則第二次，或反覆做同樣的糾正時，不要再堆文字，改成 lint、metadata flag、執行期檢查或腳本**。

### 使用情境
- 作為 `/no-prose` Step 2 的前置依賴（`no-prose` 會自動參照它）。
- 當你準備往 `AGENTS.md` 或 `CLAUDE.md` 新增一條新規則時，先呼叫它提醒 AI 思考「這能不能改成腳本或檢查？」。

### 怎麼用（範例）
```text
/principle-encode-lessons-in-structure 我每次都要提醒你更新 SKILLS.md 後跑驗證，這條不要只寫在文件裡，幫我做成檢查。
```

### 原文核心內容
- 若該教訓屬於判斷準則、無法程式化，則提高該指令的可見度並補上一個失敗案例。
- **推論**：只要存在結構性解法，就**只留結構性解法**；文字指令本身只是症狀。

---

## 4. `no-prose`

- **安裝路徑**：`~/.agents/skills/no-prose/SKILL.md`
- **核心作用**：稽核專案中給 AI 看的非結構化 Markdown（`AGENTS.md`、`CLAUDE.md`、rules、skills、架構文件），把能用程式檢查的規則轉成程式碼／型別／lint／測試，刪掉冗餘廢話，讓常駐 root 文件維持精簡。

### 核心步驟與注意事項
1. **Step 1：盤點與分類** — 列出範圍內所有給 AI 看的文件，逐條分類為：「只是複述程式碼／型別」、「可機械檢查」、「無法程式化的判斷準則」。
2. **Step 2：先強制化再刪死文字**（搭配 `principle-encode-lessons-in-structure`）
   - 刪掉複述程式碼、型別、package scripts 或現有 linter 已檢查的條目。
   - 將可機械檢查的規則轉成型別、lint 或測試，確認能抓到真實違規後**徹底刪掉原文字**（不留重複）。
   - **安全護欄**：在實際檢查程式完成並通過驗證前，絕不刪除維運、執行期或安全規範。
   - 縮小常駐 root 檔（`AGENTS.md`／`CLAUDE.md`），將特定任務的判斷準則移到按需載入的 skill。
3. **Step 3–4：盲測消融評測（條件式）**
   - 若你只要求稽核與精簡，或 Step 2 後只剩必要護欄，**流程會直接停在 Step 2**。
   - ⚠️ Step 3 原文有引用 `../poteto-mode/playbooks/eval.md`；因未安裝 `poteto-mode`，日常使用建議**只跑 Step 1–2**，若真的要做盲測消融再依 Step 3 內文 5 點自行執行即可。

### 使用情境
- 專案的 `AGENTS.md` 或 `CLAUDE.md` 越寫越長，想幫它減肥、清掉過時或跟程式碼重複的說明。
- 寫完或改完一批專案規則／Skills，想確認有沒有能改成 linter 或測試的條文。

### 怎麼用（範例）
```text
/no-prose 幫我稽核這個 repo 的 AGENTS.md 與 CLAUDE.md，只執行 Step 1–2，列出可以刪除或改寫成 lint/test 的條目。
```
```text
/no-prose 針對 docs/ai-rules.md 做一次精簡稽核，保留安全與維運護欄。
```

---

## 推薦日常搭配節奏

1. **開工前（防誤解）**：需求複雜時先用 `/in-your-own-words` 對齊目標。
2. **踩雷後（防再犯）**：發現 AI 第二次犯同樣的錯，立刻用 `/correct` 把規則升級成架構／型別／lint／測試。
3. **定期整理（防膨脹）**：隔一陣子用 `/no-prose`（Step 1–2）幫專案的 `AGENTS.md`、`CLAUDE.md` 瘦身，避免規則越積越長反而被模型忽略。
