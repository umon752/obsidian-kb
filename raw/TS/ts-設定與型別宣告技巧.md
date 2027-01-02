# TS 設定與型別宣告技巧

## TS 設定   
設定 `"lib": ["DOM"]`  可讓 TS 輸入瀏覽器相關 API 內容時 (ex: window、document) 不會出現型別檢查的錯誤   
```
{
  "compilerOptions": {
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
  }
}
```

---

## 讓 TS 可以 import JS   
當要使用的套件只有 js 版本時   
在 `tsconfig.json` 設定   
```
{
  "compilerOptions": {
    // 識別 js 檔案
    "allowJs": true,
    // 不進行 js 檔案的型別檢查
    "checkJs": false
  }
}
```

---

## 在 TS 中使用 Node.js 的類型定義   
安裝 `pnpm add -D @types/node`，解決下方紅字的部份   
![截圖 2025-11-09 晚上10.01.39](assets/jie-tu-2025-11-09-wan-shang-10-01-39.png)

---

## 將 type 變成 global   
就可以不用用 export、import 的方式引入   
  盡量不要做這個事情，查找問題會較困難   
```
輸入就會有全域設定 type 的提示 
const user: T
```
   
方法一：   
將要全域使用的 TS 檔名改成  `TXxxType.d.ts
`建議放在 `/src`   
   
方法二：   
在 `tsconfig.json` 設定 `"include": ["src/\*\*/\*"]`   
   
方法三：   
declare global 聲明    
```
declare global {
	type TUser = {
		...
	}
}
```
