# 森隙遠征 — 手機 ARPG RC 1.0

這是獨立試作品；九尾狐與《瓶中微森》進行角色美術聯動，兩遊戲存檔與原始碼仍各自獨立。

## 目前進度
戰鬥 2.0 第二階段： [數值底座與版本相容](docs/combat-balance-v2.md)，保留原存檔、等級及既有技能配置。
戰鬥 2.0 第一階段：[數值基準報告](docs/balance-baseline.md)；開發測試使用 `npm run balance -- --out balance-results.json --seeds 123,456`，僅執行引擎模擬，不修改遊戲數值或玩家存檔。
15 座地牢專屬秘寶、五組跨關套裝、首領碎片與四片保底。詳見 [地牢專屬戰利品](docs/dungeon-treasures.md)。
新增 [裝備流派、混搭套裝與傳說武器](docs/gear-depth.md)（6 種特殊詞綴、3 種通用套裝、21 件專屬傳說），以及 [區網坦補打合作](docs/party-coop.md)（七職業、集結、仇恨、嘲諷與救援）。
七職業技能圖鑑：角色選擇及出發前整備皆可查看 35 種技能（含普攻）、基礎消耗與冷卻、當前強化、56 種進化及獨立引擎演示。詳見 [技能圖鑑](docs/skill-guide.md)。
地牢新增四類戰術魔物與五種可選奇遇，詳見 [戰術魔物與地牢奇遇](docs/tactical-dungeon-events.md)。
第三章完整第 11–15 關「花境復甦」、治癒職業森羅花神，七職業、41 張卡、147 個天賦。第 12–15 關詳見 [第三章終章](docs/chapter-three-finale.md)，第 15 關通關解鎖 [御靈召喚師](docs/dream-summoner.md)。詳見 [第三章花神救援](docs/chapter-three-flower.md)、[四級難易度](docs/story-difficulties.md)、[連通地牢](docs/connected-dungeons.md)。以下 RC 1.0 與各版說明保留歷史紀錄。

## RC 1.0 新內容
詳細內容與發布驗收限制請見 [RELEASE_NOTES.md](RELEASE_NOTES.md)。

## 試玩
- 職業：劍士／法師／弓箭手，以及戰勝狐火神社首領後解鎖的九尾狐、鎖月幽牢救援後解鎖的月影貓靈。不同普攻距離、每職業 4 招技能、閃避；法師冰凍接雷擊可連攜。
- 鍵盤 WASD／方向鍵；Space 普攻，Q/E/R/F 技能，Shift 閃避。手機使用放大搖桿與四個技能按鈕；可按住普攻或於設定／戰鬥 HUD 開啟自動普攻，短按技能自動瞄準，拖動技能鍵放開指定方向；手機直向鏡頭跟隨角色。
- 八張地圖（森林、沼澤、遺跡、月蝕神殿、狐火神社、赤焰熔窟、幻影古城、鎖月幽牢），每張普通三間、深層五間戰鬥房與獨特首領；靠近地圖第二波出現的秘藏可獲鍛造石及藥水。每次遠征有兩瓶補血藥，H 或手機藥水鍵使用。地面預警出現時離開範圍。使用最近目標自動瞄準或點擊目標。
- 單人及多人共用同一戰鬥模擬。MVP5 新增怪物卡片（現有 20 張）、保底掉落、重複卡升至 3★、可鑲至裝備欄位，各職業專屬 2/3 件套裝效果。首領保證套裝裝備掉落並優先缺少部位。月蝕神殿需通關星霜遺跡，其環刃須避開紅色環形區域。MVP6 單人每清除前兩波隨機生成入口：60% 單門（首個過場會通往回廊）、25% 雙門、15% 三門，位置與特殊房間每次變化。療癒泉／古森祭壇等須走到中央物件，秘藏石室須打開寶箱、機關藏寶室須躲避週期性機關，完成後才開下一間入口。紅門進入菁英守衛廳（更強且額外一隻怪，保證史詩裝備）或詛咒首領殿（首領波生命 +30%，勝利額外史詩裝備與鍛造石）。首領擊退後走入結算出口；祝福只在本次遠征有效。Lv.4 解鎖每職業兩種專精，可在出發前更換。稀有以上新掉落附帶五種實際影響戰鬥的詞綴，背包可比較、篩選裝備。擊殺升級、技能點可強化技能，掉落裝備分武器、防具、飾品和四級稀有度。較強裝備自動裝備，亦可手動更換。單人分職業進度儲存在瀏覽器；LAN 依本機瀏覽器識別碼與職業由伺服器儲存於 lan-profiles.json。清除瀏覽器資料會失去本機識別碼。新增裝備分解及鍛造（+5），已裝備不能分解；保存每職業地圖通關、最佳時間與材料，MVP2/MVP3 存檔可直接沿用。區網維持原森林關卡，新地圖選擇優先提供單人。此版未提供帳號登入、雲端跨裝置同步或轉職。

## Cloudflare Workers 正式網站（單人 PWA）

1. 在 Cloudflare 的 Workers & Pages 選擇 Create application / Import a Git repository（Worker）。
2. 連接此 GitHub 儲存庫，Worker 名稱使用 `forest-expedition`，正式分支為 `main`。
3. 建置指令：`npm run build`；部署指令：`npx wrangler deploy`。
4. 若啟用分支預覽，預覽部署指令：`npx wrangler preview`；已配置空的 `previews` 區塊。
5. Wrangler 將只發佈 `dist/` 靜態資產；不把 Windows 的 Node.js 房間伺服器公開到網際網路。

同一份原始碼亦可從本機執行 `npm ci`、`npm run build`、`npx wrangler deploy`（需要自己的 Cloudflare 授權）。
部署新網址時，先在舊網址匯出 JSON 備份，再到新網址檢查並還原備份；瀏覽器存檔依網域分離。
Cloudflare Workers 設定參考：https://developers.cloudflare.com/workers/static-assets/ 與 https://developers.cloudflare.com/workers/previews/configuration/ 。

## Windows 區網多人
1. 安裝 Node.js 22 或 24 LTS (https://nodejs.org/)。
2. 解壓縮這個專案，PowerShell 進入該資料夾：
   ```powershell
   npm ci
   npm run build
   npm start
   ```
3. Windows 本機開啟 http://localhost:8787 ，選職業、展開區網合作、輸入房間碼。
4. 在 Windows 執行 `ipconfig` 找到 Wi-Fi/LAN IPv4 位址；手機連同一 Wi-Fi，Chrome/Safari 開啟 `http://<電腦的IP>:8787`。輸入相同的房間碼，選職業加入。同房最多 4 人；全員集結後由房主按「房主開始遠征」。
5. 若 Windows 防火牆詢問，只允許私人網路。請勿設定路由器連接埠轉發；這是 LAN 原型，沒有正式帳戶驗證或公網防護。
6. 房主伺服器必須保持執行。離開時 Ctrl+C 結束。

這種 HTTP 區網網址是開發測試用；iPhone 的 PWA 離線快取/安裝需要安全來源 HTTPS，不能把已透過 HTTPS 開啟的正式站直接接到不安全的 ws://。正式部署後改用 HTTPS/WSS 同源或信任的 WSS 主機。公開線上試玩站僅供單人戰鬥，區網多人由上述 Node 主機執行。

## 結構
- `src/engine.mjs`：共享純模擬戰鬥、輸入和判定。
- `src/main.ts`：Phaser 渲染、UI、玩家輸入及 WebSocket 客戶端。
- `server.mjs`：Node HTTP + WebSocket、權威房間模擬。
- `public/manifest.webmanifest`：PWA 設定；建置時生成離線 SW。
- `npm test`：遊戲模擬自動測試。

### v24 地城擴充
赤焰熔窟（Lv18，狐火神社通關後）與幻影古城（Lv22，熔窟通關後）各有兩類新魔物、獨立首領、專屬回廊與地脈機制，新增六張滿星怪物卡；深層模式仍為五座戰鬥廳。

### v25 月影救援
第八地城「鎖月幽牢」，Lv25、幻影古城通關解鎖。月影貓靈由瓶中微森月影貓靈原卡改編為可玩職業；救援完成即可選擇，職業養成獨立，副本回訪避免出現兩個本人。五職業的備份版本 3，可匯入 v1/v2 且保留舊備份未包含角色。

### Independent rice-adventure trial

Run `npm run build:rice-trial` (Python 3 with Pillow required) to build the public trial, including half-resolution mobile texture atlases. Original art and the normal `npm run build` remain unchanged. The independent trial uses a loading gate, limited concurrent downloads, no full offline precache, and supports `?safe=1` to force the low-memory Canvas path. The standard trial selects that path on iPhone/iPad; all animation frame indices and combat geometry remain unchanged.
