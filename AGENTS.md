# AGENTS.md

> See [[schema.md]] for the full schema and operating instructions.

## Git Commit

與全域規範 `~/.agents/docs/git-commit-guideline.md` 一致；全域規範更新時，以全域為準。

```text
<type>: <繁體中文簡短說明>
```

| Type | 用途 |
| --- | --- |
| `feat` | 新增功能 |
| `fix` | 修正錯誤 |
| `docs` | 修改文件，包含新增或更新筆記 |
| `style` | 修改格式或樣式，不影響程式邏輯 |
| `refactor` | 重構程式碼，不新增功能或修正錯誤 |
| `perf` | 效能改善 |
| `test` | 新增或修改測試 |
| `build` | 修改建置流程或依賴設定 |
| `ci` | 修改 CI/CD 設定 |
| `chore` | 其他維護工作 |
| `revert` | 還原先前的 commit |

- `type` 使用小寫英文，不使用 scope；`:` 後空一格。
- 說明使用繁體中文，約 25 字以內，結尾不加句號。
- 直接描述這次變更，避免「更新檔案」這類模糊說明。
- 一個 commit 只處理一個邏輯變更；涵蓋多個 `type` 時拆開。
- body 選填，與 subject 空一行，寫「為什麼這樣改」，不逐條複述改了什麼。
- AI 工具自動加上的 `Co-Authored-By` 保留不刪；人工 commit 不用補。

```text
feat: 設定總覽新增 Skill 健檢按鈕
fix: 修正筆記連結失效
docs: 新增 Turnstile 與 IP 次數限制筆記
chore: 停止追蹤 recent-files 外掛紀錄
```
