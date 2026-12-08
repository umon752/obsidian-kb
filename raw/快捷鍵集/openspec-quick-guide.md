# OpenSpec 指令快速使用

## 最常用流程

```text
explore → propose → update → apply → verify → archive
```

| 指令 | 什麼時候用 |
|---|---|
| `explore` | 還在想怎麼做、先討論 |
| `propose` | 需求確定，建立規格與 tasks |
| `update` | 規格建立後，又有修改 |
| `apply` | 開始真正寫程式 |
| `verify` | 實作完，檢查是否符合規格 |
| `archive` | 功能完成，結案封存 |

快速記法：

```text
想 → 規劃 → 修改規劃 → 實作 → 檢查 → 結案
```

## Claude Code

```text
/opsx:explore
/opsx:propose
/opsx:update
/opsx:apply
/opsx:verify
/opsx:archive
```

## Codex

```text
$openspec-explore
$openspec-propose
$openspec-update-change
$openspec-apply-change
$openspec-verify-change
$openspec-archive-change
```

## 實務上最常見

```text
propose
↓
apply
↓
verify
↓
archive
```

有需求變更時，在 `propose` 和 `apply` 中間加 `update`。

需求還很模糊時，最前面先加 `explore`。
