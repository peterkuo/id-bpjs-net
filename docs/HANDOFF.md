# id-bpjs-net 接手紀錄

## 專案定位與地區標記
- **產品名稱**：ID BPJS & Net Salary Calc（印尼 BPJS 社保與實領拆算）
- **Slug / Repo**：`id-bpjs-net` / `peterkuo/id-bpjs-net`（預定公開網址 `https://peterkuo.github.io/id-bpjs-net/`）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`ID`**（Indonesia，公開清單 `webApps` 標記 `data-region="ID"`）。
- **語系政策**：產品內文 UI 提供 `id` + `en`（其餘首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並註明適用印尼。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置 `offline.html`。
- `offline.html` 為單檔零 CDN 離線包，僅保留 `#moreApps` 與 `#feedback` 精確白名單連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs id-bpjs-net --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs id-bpjs-net
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：已完成本機 `main` 分支初始提交與全數品質驗收，登記 Local 清單；依「GH 單線發布解耦」原則，**待 GH 發布員統一建倉、推送 `origin/main`、啟用 GitHub Pages 與投遞 `directory-queue`（附 `data-region="ID"` 與 `Beta` 標籤）**。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`app-192.png`、`app-512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` BPJS Kesehatan / JHT / JP / JKK / JKM 五項拆算與上限邊界、`(A)` 類 `id`+`en` 語系回退、18 語 `directory-names.json`、雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs id-bpjs-net --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs id-bpjs-net`（併發槽位保護）：PASS（5/5 gates）
- 無頭 Edge 深度互動實測（`390x844` `?lang=id`、`1280x800` `?lang=en`、`file://offline.html`）：PASS（0 console/runtime errors、0 水平溢位、手機主介面按鈕全數 ≥ 44×44px、`?` 彈窗 `#share`/`#moreApps`/JP 選項/眷屬加減/Reset+Undo 皆正常運作）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據（2025–2026）：
  - **BPJS Kesehatan**（Perpres 64/2020）：員工 `1%`（每增 1 名額外眷屬 `+1%`）／雇主 `4%`，月薪上限 `Rp 12,000,000`。
  - **BPJS Ketenagakerjaan**：
    - **JHT**（PP 46/2015）：員工 `2.0%`／雇主 `3.7%`（無薪資上限）。
    - **JP**（PP 45/2015）：員工 `1.0%`／雇主 `2.0%`，預設 2025–2026 年上限 `Rp 10,547,400`（可於「？」切換 2024 上限 `Rp 10,042,300` 或免繳 `Exempt`）。
    - **JKK**（PP 44/2015）：雇主全額負擔五級風險費率 `0.24%` / `0.54%` / `0.89%` / `1.27%` / `1.74%`（無上限）。
    - **JKM**（PP 44/2015）：雇主全額負擔 `0.30%`（無上限）。
    - **JKP**（PP 37/2021）：由政府補助與 JKK/JKM 費率重組支應，無額外現金扣繳。

## 已知限制與下一步
- 本試算為 **pra-PPh 21（所得稅扣繳前）** BPJS 全項拆算，不含個人 PTKP 級距之 PPh 21 TER 扣繳與各省市 UMP/UMK 最低薪資強制檢核。
- 待 GH 發布員完成建倉、推送與 Pages 上線；日後轉正（移除 `Beta`）前須補足 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T01:25:09.189Z
- **GitHub 儲存庫**：https://github.com/peterkuo/id-bpjs-net（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/id-bpjs-net/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs id-bpjs-net --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
