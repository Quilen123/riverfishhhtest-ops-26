川魚堂 藥膳火鍋｜AI 行銷與進貨工作台
====================================

使用方式
1. 直接雙擊 index.html，或將這個檔案部署到 GitHub Pages / Cloudflare Pages。
2. Tailwind CSS CDN 需要網路連線；其餘工作台邏輯與 Canvas 製圖在瀏覽器本機執行。
3. 動態紀錄預設為空白；可從「設定與同步」明確載入測試範例。
4. 資料存於目前瀏覽器的 localStorage，不同網址會有不同資料。定期匯出 JSON 備份。
5. 匯出的 JSON 與雲端 push 整包都不含 GAS 網址與同步密語。這兩項只保存於各裝置的 localStorage。

雲端同步（選填）
1. 在 Google 試算表開啟「擴充功能 → Apps Script」，將設定頁內的 Code.gs 範本貼上並取代原程式。
2. 執行 setup() 建立「Riverfish 備份」工作表。
3. 在「專案設定 → 腳本屬性」新增 PASSCODE，值填你的長密語；不要把密語寫死在程式碼或本工具中。
4. 部署為 Web App，執行身分選「我」，存取權限依自己的安全需求選擇；取得 /exec 網址後填回本工具。
5. 先按「測試連線（ping）」，再按「上傳整包備份（push）」。另一台裝置填入相同網址與密語後，可按「從雲端拉回（pull）」。
6. 拉回前會顯示雲端更新時間與本機修改時間；取消不會覆蓋本機，確認後才取代動態紀錄。拉回會保留該裝置本機的 GAS 網址與密語。
7. 未填網址時不發送任何同步請求，本機 localStorage 正常運作。
8. action 固定為 ping／push／pull。pushdata 包含 settings、priceLogs、posts、reviews、competitors、dailyChecks、updatedAt，以及既有 costs、quotes、observations、bookmarks、checklist 等欄位；拉回也支援上述別名。

手機與電腦版
- 768px 以上使用頂部分頁；低於 768px 使用固定底部五格圖示＋短字導覽。
- 手機輸入框、下拉選單與文字區字級為 16px；主內容有 pb-24 與 iPhone safe-area 留白。
- 資料表格包在 max-width:100% 的水平捲動容器；其餘排程與競品內容原本就是卡片。
- Canvas 預覽等比例縮放、最大 360px；下載仍為 1080×1350 或 1080×1920 PNG。
- 按鈕最小高度 44px；拉回確認 Modal 限高 90dvh 且可向下捲動。
- 「設定與同步」會自動執行六項 RWD 自檢，也可按「重新執行六項自檢」。自檢檢查實際生成的 HTML/CSS 與目前視窗；真實 iPhone 仍需實機確認。

功能邊界
- 不自動爬蟲、不自動呼叫 AI、不自動發文。
- Claude：手動貼上素材與指令，產生整週文案。
- Gemini：手動上傳送貨單照片或貼上同業文字，進行 OCR／長篇摘要；寫入前核對。
- GPT：僅可用於特殊氛圍底圖的手動生圖流程；本工具不呼叫 GPT。
- Threads 按鈕只開啟官方意圖網址並預填文字，不會自動發文。
- ICS 只產生行事曆提醒，不會自動排程或發文。

自動驗證狀態
- index.html 已通過 JavaScript 語法檢查並重新建置。
- 原有 19 項 DOM 工作流程測試全部通過，無執行期錯誤。
- 新增 9 項硬性規格測試全部通過，涵蓋固定 POST 協定、三個 action、完整 push 欄位、憑證排除、未填網址本機運作、pull 取消／確認、相容欄位、持久錯誤原因與六項 RWD 自檢。
- 這些測試使用模擬 fetch，不是真實 GAS 連線測試。

需要你手動測試
1. 把設定頁內的 Code.gs 範本貼到你自己的 Google Apps Script，設定 PASSCODE 並重新部署 Web App。
2. 用自己的 GAS /exec 網址與密語，依序測試 ping、push、pull；確認試算表備份與另一台裝置拉回內容。
3. 在真實 iPhone Safari 測試 390px 左右版面、底部五格導覽、safe-area、輸入框不強制放大、表格容器與 Canvas 預覽。
4. 在小螢幕手機開啟拉回確認 Modal，確認底部按鈕可捲動並操作。
5. 外社群平台、LINE、Meta 與 iCHEF 的登入／發文流程需由你本人在對應平台操作。

維護檔案
- index.html：可直接使用的單檔成果。
- shell.html：HTML、CSS、底部導覽與 Modal。
- app.js：五個分頁、本機功能、同步協定與 RWD 自檢。
- build.cjs：建置腳本；修改 shell.html 或 app.js 後執行 node build.cjs 重新產生 index.html。
- fix.cjs：舊修補腳本，不再使用，不要執行。
