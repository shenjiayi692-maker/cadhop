# CadHop（cadhop.com）— 交接

## 是什么
纯前端 3D/CAD 格式转换 + 查看站。STEP/STP/IGES/BREP/STL/3MF/OBJ/GLB 读入，导出 STL/3MF/OBJ/GLB/STEP。文件不上传。
选词依据：`~/Projects/哥飞知识库/第三轮选词-新词与查看器-2026-11-26.md`（样板站 convert3d.org，美国自然流量约 23.5K/月，"每对格式一页"）。

## 结构（仿 geounpack2）
- `src/pages.json`：每页一条（slug、标题、说明、可接受格式、默认输出、FAQ）。加页=加一条。
- `src/app.js`：读文件、three.js 预览、导出；STEP/IGES 用 occt-import-js（wasm 7.3MB，首次加载）。
- `src/exporters.js`：3MF 与 STEP 写出器（STEP 为 AP214 平面三角面实体，封闭网格→MANIFOLD_SOLID_BREP）。
- `scripts/build.mjs`：生成 `dist/`。环境变量：`SITE_URL`（正式域名）、`BRAND`（品牌名）、`NOINDEX=1`（预览不收录）、`OUT`（输出目录）。
- 测试：`node scripts/test-writers.mjs`（STEP 写出后用 OCCT 读回核尺寸）；`node scripts/smoke-browser.cjs`（需 playwright，无头浏览器端到端：STEP→STL/3MF/OBJ/GLB、装配体、IGES、STL→3MF→STL→STEP、GLB 缩放×1000），均要求 failures: 0。

## 状态（2026-11-26）
- 9 页首版完成，两套测试全过。截图核过预览与尺寸显示。
- 未做：域名、品牌名、Cloudflare 部署、GA/统计、Search Console、隐私页、反馈入口。
- 已知限制：STL→STEP 为三角面片（页面已说明）；.gltf 外挂 .bin 不支持（等数据看失败量再定）。~~大 STEP 在主线程网格化会卡几秒~~ 已于 11-28 移到 Web Worker。

### 2026-11-28 15:10 上线后优化（提交 452399f，已自动部署）
- ✅ STEP/IGES/BREP 网格化移到 Web Worker（`src/cad-worker.js`，build 复制到 dist 根目录）。实测 CAx-IF 装配体 Fine 质量：页面最长卡顿 1679 ms → 280 ms（剩余为 three.js 首次渲染），总耗时基本不变。线上 cadhop.com 实测转换正常。
- ✅ 分享标签：每页 og:title/description/url/image + twitter:card=summary_large_image；预览图 `public/og.png`（1200×630，测试装配体的真实渲染 + 站名与卖点）。
- 本文件夹已同步为仓库最新版（含 Jiayi Mac 上推的 e9d51df：glTF 输入说明与 STL 缩放示例）。
- ✅ Bing Webmaster Tools：Jiayi 登录（Google 账号）；Claude 手动添加 https://cadhop.com/，用 XML 文件验证（`public/BingSiteAuth.xml`，提交 e399894），未授权 Bing 读取 Search Console；已提交 sitemap（状态 Submitted / Processing）。

### 2026-11-28 15:40 采纳选词线《页面路线图-CadHop-2026-11-28》
- ✅ 第 1 条（现有页补 STP 写法）已做，提交 66e7e06：step-to-stl、stl-to-step、step-file-viewer 的标题/描述/首段覆盖 STP；新增 FAQ "What is a STP file?"、"How do I open a STP file without CAD software?"、"How do I convert STP to STL?"、"Is a .stp file the same as a .step file?"（自动进 FAQPage 结构化数据）。两套测试 failures 0。
- 首页承接通用词（3d viewer / 3d file viewer）：首页标题已是 "Free 3D File Converter & Viewer"，暂不新开 /3d-viewer、/stl-converter，等 Search Console 有曝光数据再看是否要拆页。
- **第二批新页顺序（Claude 定，按"竞品流量 × 实现成本"）**。每页先写清独立解决什么问题（手册扩页条件），一批 2–3 页上线，看一周数据再做下一批：
  1. ✅ glb-to-obj、stl-to-obj（11-28 上线，提交 61c2f0c）— 用户要 OBJ 给 Blender/游戏引擎/材质流程（glb→obj 竞品 ~1K/月，stl→obj ~620）。
  2. ✅ image-to-stl、png-to-stl、jpg-to-stl（11-28 上线，提交 4d0776a）— 用户有一张图片想打印成浮雕/透光灯片；竞品流量最大（~6.9K/月）。lithophane-maker 独立页可后续用同一引擎加。
  3. compress / simplify mesh（obj file shrinker）— 用户模型太大传不上去或切片卡；KD 6 最低；需 meshoptimizer wasm。
  4. gcode-to-stl — 用户只有切片后的 G-code、丢了原模型；中等难度。
  5. png/jpg-to-dxf、svg-to-stl、svg-to-dxf — 激光切割/CNC 用户；需 potrace（GPL，先查许可）。
  6. FBX 相关（glb-to-fbx、fbx-to-stl/obj）— 需 assimpjs（Assimp BSD，wasm 体积大），放最后。
- 不做（同意路线图）：sldprt/blend/max/skp 专有格式、与 3D 打印无关的图片小工具、Roblox 模型。多语言与 DWG 远期。

### 2026-11-28 23:45 第二批 · 第 1 组上线（提交 61c2f0c）
- ✅ 新页 /glb-to-obj/（"Textures Kept"）、/stl-to-obj/，已进 sitemap（共 12 个 URL）和各页"Other free tools"内链。
- ✅ OBJ 导出升级（所有页面的 OBJ 选项都受益）：只有几何的模型（STL 或单一颜色）→ 单个 .obj；有贴图或多种颜色 → .zip（.obj + .mtl + 基础色贴图 PNG），Blender/Maya/游戏引擎可带贴图导入。glTF 贴图 V 方向已翻转成 OBJ 约定。法线/粗糙度等贴图、动画骨骼不在 OBJ 格式内，页面 FAQ 已写明。
- ✅ 验证：Khronos 官方示例 Duck.glb、BoxTextured.glb 导出后用 OBJLoader+MTLLoader 重新导入，与原 GLB 渲染对比一致（贴图方向正确）；STL → 单个 .obj 无材质引用；test-writers、smoke-browser 均 failures 0；线上 cadhop.com/glb-to-obj/ 实测 Duck.glb → Duck.zip。
- 待观察：一周后看 glb-to-obj / stl-to-obj 的 open 与 export_ok 数。

### 2026-11-29 00:20 第二批 · 第 2 组上线（提交 4d0776a、20215eb）
- ✅ 新页 /image-to-stl/（通用浮雕）、/png-to-stl/（logo/图标，透明=底板）、/jpg-to-stl/（照片→透光灯片 lithophane，附打印参数）。sitemap 共 15 个 URL。三页 FAQ 各不相同，避免重复内容。
- ✅ `src/relief.js`：图片→封闭实体（顶面高度图 + 四周侧壁 + 平底），单位 mm；对比度拉伸使最高点 = 底厚 + 浮雕高度；透明像素 = 底板。控件：宽度、底厚、浮雕高度、凸起部分（深色/浅色）、细节（150/300/500 px），改参数即时重建。导出 STL/3MF/OBJ/GLB（不提供 STEP，高度图转 STEP 过大）。
- ✅ 测试：`scripts/test-relief.mjs`（边检查=封闭且朝外、体积与理论值一致、图片方向、明暗映射、对比度拉伸）failures 0；浏览器端到端（PNG logo、JPG 照片、改参数、四种格式导出、STL 逐边检查封闭）failures 0；原有三套测试 failures 0。线上 cadhop.com/png-to-stl/ 实测 PNG → STL 100 × 66.6 × 3 mm。
- 🐞 修复（所有页面）：样式 `.controls{display:flex}` 盖过了 `hidden` 属性，导致**未放文件时**每页都显示空的格式下拉框和下载按钮，STEP 专用的 "Mesh quality" 也出现在 STL 等页面。加 `[hidden]{display:none!important}`，线上已确认。
- 🐞 修复（缓存）：Cloudflare 默认给脚本/样式 4 小时浏览器缓存，部署后老访客会拿到"新页面 + 旧脚本"（实际发生：png-to-stl 报"不支持 .png"）。两层修复：① 构建时自有脚本和样式加 `?v=内容哈希`；② cadhop.com → Caching → Browser Cache TTL 改为 "Respect Existing Headers"（页面与脚本 `max-age=0, must-revalidate`，/vendor 仍一年 immutable）。线上已核对响应头。
  - 同样的 4 小时缓存问题可能也存在于 geounpack / openolder / findshuttercount（未检查，本线不碰）。

### 2026-11-29 自动检查与数据监控
- ✅ 每日线上检查（GitHub Actions `.github/workflows/live-check.yml` + `scripts/live-check.cjs`，提交 a108b7f）：每天北京时间 09:37 用无头 Chrome 访问 https://cadhop.com，电脑与手机尺寸各一遍：15 页 200、未知页 404、sitemap、www 301（保留路径和 utm）、脚本带版本号且不长缓存、未放文件时不显示下载/质量/浮雕控件、PNG/JPG→STL（封闭实体+尺寸）、改宽度、STEP→STL（CAx-IF 装配体 18 件 200×150×84）、GLB→OBJ（zip 含 obj/mtl/png）、无横向溢出。检查时屏蔽 /api/e，不污染统计。失败时 GitHub 发邮件给 Jiayi。手动运行：GitHub → cadhop → Actions → Live check → Run workflow。
  - 首次手动运行（run 46222730121，2026-11-29 11:59）：19 项全部 PASS。
  - 云端 Claude 会话的网络白名单不含 cadhop.com（访问被拒 403），所以线上检查放在 GitHub Actions；如需让 Claude 定时任务也能直接访问网站，Jiayi 可在 claude.ai → Settings → Capabilities 加 cadhop.com。
- ✅ 每日数据检查（Claude 定时任务「CadHop 数据检查（每天，周一附周报）」trig_01F1ZdVbCvz5doBdrhr1E6WG，北京时间每天 11:41，云端运行、不需开电脑、推送通知）：查 Cloudflare 部署状态、GitHub 每日检查结果、D1 里 cadhop.com 的新增失败（同一页同一格式新增 ≥3、失败占比 >30%、新失败类型、某个不支持的格式被尝试 ≥3 次=可能的新页需求）；正常只推一句，周一附 7 天汇总。仿照已有的「网站异常报警（每 6 小时）」任务，共用 alert_seen 表（只读写 site='cadhop.com' 的行）。11-28 的上线测试数据已在任务里排除。

### 2026-11-30 多语言：采纳德语 /de/ 作为第二语种（来自选词线；原定暂不开工，12-01 Jiayi 决定提前做，见下）
- 依据（Semrush 德国库）：stl viewer 1.9K/KD13、online stl viewer 590/KD8、3mf to stl 1.3K/KD18、stl to step 720/KD16，KD 普遍低于美国。日语量小，后放。按哥飞建议用子目录 /de/，不用子域名。
- **开工条件（英文首版"稳定"的定义，全部满足才做）**：
  1. Search Console 里英文 15 页中 ≥10 页已编入索引，且开始有展示；
  2. 每日线上检查连续 7 天通过；
  3. 每日数据检查没有未处理的失败集中（同一页同一格式反复失败）；
  4. 第二批第 1、2 组（OBJ、图片转 STL）各至少一周数据，确认英文页本身能用。
  预计最早 12 月中旬，以数据检查周报为准。
- 做法（开工时）：首批只做德语需求最大的 4–5 页——/de/（首页）、/de/stl-viewer/、/de/3mf-to-stl/、/de/stl-to-step/、/de/step-to-stl/；德语页与英文页互设 hreflang（参考 findshuttercount 的 /ja/ 做法：pages.json 里 lang + pair）；页面文案由母语习惯写法（stl datei öffnen / stl in step umwandeln 等），不机翻；工具界面（按钮、状态提示）同步翻译。
- 新需求记录："STL 编辑"（stl datei bearbeiten 1.3K/KD19，美国没有对应需求）是新功能而非翻译，范围大（需要网格编辑器），列为远期，先不做。

### 2026-12-01 德语版上线（Jiayi 决定现在做，上面的开工条件作废）
- ✅ 界面可切换语言：新文件 `src/i18n.js`（en/de 两套界面文字：按钮、选项、状态提示、错误提示、页脚）；`template.html` 不再写死英文；`app.js` 按 `<html lang>` 取文字，数字按当地格式（德语 1.234,5）。
- ✅ 5 个德语页（`src/pages.json`，`lang:"de"` + `pair` 对应英文页）：/de/、/de/stl-viewer/、/de/3mf-to-stl/、/de/stl-to-step/、/de/step-to-stl/。文案用 Sie 体，按德语搜索词写（stl datei öffnen、3mf in stl umwandeln、stl in step / stp in stl umwandeln），FAQ 只写代码真实能做的事（例：STL 编辑明说做不了）。~~还没有德语母语者审过~~ → 12-02 母语审稿已全部采纳（见下）。
- ✅ 德语页与英文页互设 hreflang（en/de/x-default）；页头有 Deutsch / English 切换；德语页的导航和"其他工具"只链德语页；JSON-LD 带 inLanguage；sitemap 20 个网址（英文 14 + 隐私页 + 德语 5）。
- ✅ 测试：英文页构建前后对比只多了 hreflang、og:locale、inLanguage，无回归；test-writers / test-relief / smoke-browser / 图片 / OBJ 测试 failures 0；每日线上检查加了德语步骤（德语界面与提示、hreflang 双向、STEP 转换、语言切换、手机不横向溢出），本地 19/19 通过。
- Impressum：12-01 已加（见下一步第 5 条），暂缺地址。
- "STL 编辑"（stl datei bearbeiten）仍是远期新功能，不在本次范围。

### 2026-12-01 第三批工具（来自选词线，竞品 printpal.io 月访问 2.62 万）
- 采纳并开工（Jiayi：全都做，并行）：3D 打印成本计算器（3d print cost calculator，2.4K/KD19/$2.66）、3D 二维码、3D 文字生成器 + 名字立牌生成器、lithophane maker（3.6K/KD40/$3.63，复用现有图片转浮雕代码，加弧形和边框）。
- 不放进 CadHop：minecraft sphere / pixel art generator。查了搜索结果，搜的人要的是游戏里的分层建造图纸（每层摆哪些方块、方块数、存档文件），不是 3D 打印模型；用户群和 CadHop 不同。建议选词线按"一个词一个域名"另行评估。
- ✅ 12-01 全部上线（b5d582c），线上每日检查 0 失败，新页面都加进了每日检查：
  - /3d-print-cost-calculator/：拖进模型自动算体积和耗材克数（按外壳 + 填充率估算），或手填克数；算材料、电费、损耗、失败率、人工、利润，设置存在浏览器里。默认利润 0%。
  - /3d-qr-code-generator/：底板 + 码块两个封闭部件（3MF 可分两种耗材），可选圆角、挂孔；128 种组合扫码回读全部成功。新依赖 qrcode-generator 2.0.4（MIT）。
  - /3d-text-generator/、/3d-name-plate-generator/：5 种免费字体（Roboto、Archivo Black、Roboto Slab、Fredoka、Pacifico；OFL/Apache），文字和底板分两个部件；立牌有桌面楔形（65° 斜面，免支撑）和扁平挂牌。新依赖 opentype.js 1.3.4 和 5 个 @fontsource 字体包。2,306 项测试 0 失败。
  - /lithophane-maker/：平面 / 弧形 / 圆筒三种形状，带边框；默认 0.8–3.0 mm、宽 100 mm、站立打印。现有 /image-to-stl/ 等页面不受影响（测试确认旧输出逐字节相同）。
  - 12-01 晚：成本计算器加"Add a profit to the price"勾选框（Jiayi 要求），勾上后选按成本百分比（默认 30%）或每件固定金额；不勾时价格 = 成本，标明"no profit added"。
  - 已知取舍：成本计算器里装配体重叠部分的体积会重复计算；立体字"只要字"时普通字体会是分开的字母（FAQ 已写明，可选横杠连接）。
- 做法：先加了通用框架（commit 4dd056b，说明见 docs/TOOLS.md）：生成器页面（无上传框）、文件页附加面板、每页默认值、每日检查插件。四个工具各自只改自己的文件，在 /home/claude/wt-cost、wt-qr、wt-text、wt-litho 四个工作副本里由四个 agent 并行开发，完成后由协调者合并、整体测试、上线。

### 2026-12-02 德语母语审稿已采纳
- ✅ 5 个德语页的 title/description/h1/lead/steps/FAQ 按审稿重写（更自然的 Sie 体；不做过头承诺，如 Bambu 3MF、文件大小上限、.stp 后缀说明）。
- ✅ 德语界面文字（src/i18n.js）按审稿改：拖放框、提示、Grundstärke/Detailgrad/Biegewinkel/Rahmenbreite/Zielformat、读取/转换/下载状态、错误信息、页脚、OG 图说明。
- ✅ 核对代码：STEP 导入统一换算为毫米（app.js linearUnit:'millimeter'），德语和英文 step-to-stl 的单位 FAQ 都改为明确说毫米（英文原说法「按 STEP 文件单位」不准确）。
- ✅ 每日线上检查的德语步骤随新文字更新；docs/de-review.md 已重新生成；本地检查 0 失败。

### 2026-12-12 落实《CadHop 网站审查》里能直接改的项（分支 review-fixes → main）
来源：12-12 的网站审查文档（Claude Doc「CadHop 网站审查」）。Jiayi 12-12 说「能改的全部执行，不能做的列清单」。
- 🐞 **浏览器没有 WebGL 时不能转换**：以前创建 3D 预览失败会被当成「读不了文件」。现在 `src/app.js` 的 `show()` 里预览创建失败只影响预览：原位置显示一句说明（`T.noPreview`），尺寸行、格式和下载照常。统计单独记 `nogl` 事件（每次页面访问一次，detail = 文件类型），不再混进 `open_fail` 的 parse。
- 🐞 **下载按钮在屏幕外**：`revealPreview()` 以前只在预览顶部超过窗口 60% 时滚动；窗口高约 810–1045 px 时预览在屏内、按钮在屏外、页面不动。现在按钮不在屏内也会把预览滚到顶部。
- 🐞 首页拖放框标题从「STEP / IGES / BREP」改为通用写法（`dropTitleAny`，英德各一条）；其它页不变。
- 🐞 文案：1 个三角形显示「1 triangle」；「Could not read this file: ….. If」的双句号去掉（`errMsg()`）；截断或损坏的文件、解码失败的图片、内存不足这三类浏览器原始报错换成人话（`ERR.broken / badImage / memory`）。其它没见过的报错仍原样显示，方便用户来信时贴给我们。
- ✅ 图片类 4 页（image-to-stl、png-to-stl、jpg-to-stl、lithophane-maker）加了示例图按钮：`public/samples/medal.png`（灰度浮雕）、`gear.png`（透明底齿轮，png-to-stl 用，pages.json 里 `"sample": "gear.png"`）、`landscape.jpg`（手绘风景，透光片用）。三张图都是用脚本自己画的，没有第三方素材。
- ✅ 手机顶部菜单不再折成 2–3 行：一行横向滑动，语言切换固定在右边（`src/styles.css` 末尾）。
- ✅ 页脚加一句「STL 转 STEP 的写出器是开源的」，链到 github.com/shenjiayi692-maker/stl-to-step（英德各一条）。
- ✅ 需求测试：第一次下载成功后，在下载按钮下面出现一行「Missing something?」＋按钮（批量转换；导出 STEP 时多一个「要可编辑曲面的 STEP」）。点一下只记一条匿名 `want` 事件（detail = `batch:<格式>` / `surfaces:<格式>`），没有表单、邮箱、弹窗。隐私页同步加了一句。**看数**：`SELECT day, page, detail, n FROM counts WHERE site='cadhop.com' AND event IN ('want','nogl') ORDER BY day DESC`。
- ✅ 每日线上检查：新增 `scripts/checks/review-fixes.cjs`（1280×900 下载按钮在屏内、关掉 WebGL 仍能转换、首页标题 / 1 triangle / 截断 STL 的提示、手机菜单一行）；`onpage.cjs` 改为检查图片页示例。`live-check.yml` 手动运行时可以填 `base`（比如 Cloudflare 预览地址），上线前先验分支。
- ✅ sitemap 加了 `<lastmod>`：`src/updated.json` 记每页正文（pages.json / pages.d 里那一条）最后改动的日期和内容哈希，初始日期取自 git 历史。**以后改了某页的文字，跑一次 `node scripts/stamp-updated.mjs` 再提交**；忘了也不会写出过旧的日期（哈希对不上时构建用当天日期并打一条 warning）。隐私页不带日期。
- 没做：Title / H1 没动；没加新页面（冻结到 12-29）。
- **等 Jiayi 决定**：已排名页面正文里的 5 处小改（4 个页面各加一句指向 GLB 两页的内链、/stl-to-step/ 正文加一句开源说明）按「一次只改一处、观察 1–2 周」的规则先不上线，改好放在分支 `review-content`。
- 德语新增的界面文字待母语审稿，见 `docs/de-review-2026-12-06.md` 末尾「Nachtrag 2026-12-12」。

## 下一步
1. Jiayi 定品牌名并买域名 → `SITE_URL=https://域名 BRAND=名字 npm run build` → 建 GitHub 仓库，Cloudflare Pages 从仓库部署（构建命令 `npm run build`，输出目录 `dist`）。
2. 上线后提交 sitemap 到 Search Console；按《出海网站实操手册》发布检查走一遍。
3. 第二批页面（按 Semrush 量×KD）：stl-to-obj、glb-to-obj、gcode-to-stl、sldprt-to-stl（需确认可行）、dxf viewer、gerber viewer、iges-to-stl、step-to-obj。

## 进度日志
### 2026-11-26 第 1 步：品牌名与域名（候选已出；Jiayi 要求先补立项复核，见下节）
- 查询方式：Verisign RDAP（`rdap.verisign.com/com/v1/domain/<名>.com`，404=未注册）。查询时间 2026-11-26。
- 5 个候选（.com 当时均未注册）：
  1. **CadHop** — cadhop.com（推荐：6 字母、好拼好记，"在格式间跳转"，不局限网格或 STEP）
  2. Meshverter — meshverter.com（mesh+converter，含义直白，但偏网格，STEP 用户感知弱）
  3. CadMorph — cadmorph.com
  4. Partverter — partverter.com（part 贴合机械零件用户）
  5. CadVerto — cadverto.com
- 被排除：meshport/stepshift/modelswap/cadport 等 30 个 .com 已被注册；避开与样板站 convert3d.org 相近的名字（防混淆）。
- 注意：RDAP 只说明未注册，不排除注册局溢价价；结账时核对首年和续费价格。
- 待办：Jiayi 选名 → 自行在注册商购买（建议直接在 Cloudflare Registrar 买，DNS 省一步）→ 告知后进入第 2 步部署。

### 2026-11-26 立项复核（按《出海网站实操手册》选题卡第 3–5 步补做）
**第 3 步 竞品实测**（同一测试件：CAx-IF 标准装配体 as1-oc-214.stp，434KB；内置浏览器，美国英文页）
| 竞品 | 处理方式 | 结果 | 可复现缺陷 / 变现方式 |
|---|---|---|---|
| convert3d.org/step-to-stl | 浏览器本地（网络只见统计请求） | 约 3 秒转完，装配体完整，可选源单位、旋转 | **免费版每天限 1 次转换下载**（定价页 Free=Daily limit 1 credit/file）；之后 $18/3 次或 Pro $29/月。→ 证明有人为此付费；它的付费墙就是我们的切入口 |
| imagetostl.com/convert/file/step/to/stl | **上传到服务器**（页面自述），单文件 ≤500MB，批量 200 | 转换正确，有预览 | AdSense 一页 14 个广告位；**第一次点"Convert"先弹全屏插页广告**并尝试开第三方广告标签页，转换没有开始，要关广告再点一次；底部常驻广告 |
| 3dviewer.net | 浏览器本地，开源 | 查看效果最好，显示尺寸/单位 | 是查看器不是转换页：导出藏在工具栏；没有 STL→STEP；没有"每对格式一页"的落地页 |

**差异定位（据实测修正）：** "文件不上传"不能当主卖点（convert3d.org 也是本地）。主卖点改为：**免费不限次数 + 本地处理不上传 + 无插页广告**。分别对应 convert3d 的每日 1 次、imagetostl 的上传和插页。
→ 待改：首页与各页标题/首屏文案把"Unlimited, free"放到"No upload"前面（部署前改）。

**第 4 步 收入账（粗算，RPM 为假设值，未核实）**
- 广告：假设工具页 RPM $2–8/千次访问。新站 6 个月内做到 5K–10K 访问/月 → 约 $10–80/月；做到 convert3d 的量级（约 23.5K/月）→ 约 $50–190/月。
- 付费：convert3d 的 $18/3 次、$29/月 定价说明有付费意愿；我们首版不收费，等出现重复大量使用再测批量付费。
- 成本：纯前端，Cloudflare Pages 免费额度；域名约 $10/年。交付边际成本≈0。
- 结论：慢慢养的小收入站，成本极低，可接受。

**第 5 步 立项一行**
用户为什么点我：搜 step to stl / 3mf to stl 的 3D 打印和机械用户，嫌 convert3d 每天只能免费下 1 次、imagetostl 要上传还弹插页；我们免费不限次、本地处理、无插页。
第一批用户：Reddit r/3Dprinting、r/cad、r/fusion360 里"怎么把 STEP 转 STL"的提问帖，用真实场景演示一次。
每次交付成本：≈0（浏览器本地计算）。
**放弃条件：** 上线 8 周核心页（step-to-stl、3mf-to-stl、stl-to-step）在 Search Console 仍无曝光 → 先查抓取/收录；12 周后每周总展示仍 <1000 且无点击 → 停止扩页，只保留不维护。预期按"1–3 个月看到稳定展示"，不按新词站 3–5 天判断。

**Trends（Jiayi 2026-11-26 手动查看）：** 美国近 5 年 step to stl / 3mf to stl / stl to step 曲线呈波动状态，未见持续下滑。

**复核结论：** 需求、差异、变现三项都有实测证据，可以进入买域名。Trends 已确认无持续下滑。→ 立项通过，进入选名买域名。

### 2026-11-26 域名策略（按哥飞知识库）
- 知识库两种做法：①关键词域名（《一个关键词一个域名》《养网站防老第7步》，顺序 关键词.com → 加横杠.com → .net），适合单一关键词站；②品牌词域名（《Fast3D.io 为什么用小词做域名》），站内覆盖多个大词、短期拿不到大词时，起一个独一无二、有意义的品牌名，各页用标题/描述/H1 覆盖关键词。
- 本站是"每对格式一页"（首版 9 页、计划 20+），属②。可注册的关键词域名 stl-to-step.com 只对应一对格式；3d-file-converter.com 是泛词，像 convert3d 的同义词，无法形成品牌搜索。手册复核也指出"精确匹配域名有固定权重"缺官方依据。→ 用品牌词。
- **推荐 CadHop（cadhop.com）**：网上没有同名网站/产品；6 字母；含 CAD，"hop"=在格式间跳。小缺点：CAD 也是加元缩写，搜带空格的 "cad hop" 会出汇率页，品牌词以一个词 "cadhop" 传播即可。
- 备选 Meshverter。**剔除 CadVerto**：与 Theorem Solutions 的 CAD 转换产品商标 CADverter 过近。
- ✅ 2026-11-27 Jiayi 已购买 cadhop.com。

### 第二批页面（来自选词线 2026-11-26，首版上线后再做）
按量×KD 与实现难度排序：image-to-stl 4.4K/20 · png-to-stl 2.4K/28 → lithophane-maker 3.6K/40（CPC $3.6）→ svg-to-stl 1.9K/24 → svg-to-dxf 1.9K/17 · dxf-to-svg 880/12（与 dxf viewer 同做）→ stl-to-obj、glb-to-obj → gcode-viewer 1.0K/18。均可纯前端实现，受众相同。原"下一步 3"中的列表合并到这里，逐页先写清独立解决什么问题再生成。

### 2026-11-27 第 2 步：部署准备（进行中）
- ✅ 首屏文案按复核改：各转换页标题 "Free & Unlimited, No Upload"，转换页描述加 "No daily limits."，上传框加 "free, no limits"。首页标题 "Free 3D File Converter & Viewer — Unlimited, No Upload"。
- ✅ build.mjs 默认 SITE_URL=https://cadhop.com、BRAND=CadHop（防止漏配环境变量时 canonical 指向 example.com）；package.json name=cadhop。
- ✅ 正式构建检查：9 页 canonical 均为 https://cadhop.com/…，无 noindex，robots.txt 指向 sitemap，sitemap 不含 /licenses/。
- ✅ 测试：test-writers failures: 0；smoke-browser（无头 Chrome 端到端）failures: 0（本机无 playwright，在云端工作区跑）。
- ✅ 本地 git 首个提交 4995e73（在云端工作区，源码不含 node_modules/dist/samples）。
- ✅ GitHub 私有仓库 shenjiayi692-maker/cadhop（Jiayi 2026-11-27 建），已推送 main = 4995e73。此后以仓库为源码准，本文件夹同步保留。
- ✅ Cloudflare Pages 项目 cadhop 已建成（2026-11-27），首个提交 4995e73 部署成功：https://cadhop.pages.dev 。线上核查：9 页 + sitemap + robots + wasm 均 200；canonical 指向 https://cadhop.com/…；无 noindex；STEP→STL 实测（CAx-IF as1-oc-214.stp）18 个零件、200×150×84 mm，与 3dviewer.net 一致。
- ✅ 404 修复已推送（5e10e43 + 95e913d：build.mjs 生成 dist/404.html，未知路径返回真 404；本文件夹 build.mjs 已同步）。**但尚未上线**——见下条。
- ⚠️ 自动部署失效：Cloudflare 显示 "This project is disconnected from your Git account"，推送 5e10e43、95e913d 后都没有触发构建。官方排查文档对此的办法是在 GitHub 上卸载再重装 Cloudflare Pages 应用（需 Jiayi 本人操作）。可能原因：创建项目时浏览器面板隐藏，请求被挂起又重放，一次提交建出了 4 个重复部署。
- ✅ 自定义域名 cadhop.com：Active、SSL 已开，https://cadhop.com 9 页均 200（16:45 核查）。www.cadhop.com 点了 Activate 但没加上（面板隐藏时请求失败），待重试；之后加 www → 裸域 301 跳转规则。
- 操作注意：内置浏览器面板隐藏时，Cloudflare 后台的提交请求会被挂起（ERR_NETWORK_IO_SUSPENDED）。在后台做写操作前，先让面板保持显示。
- 诊断（16:45）：openolder、geounpack 同日推送后都正常自动部署 → GitHub 授权没问题，只有 cadhop 项目自身的 Git 连接坏了。方案：删除 cadhop Pages 项目后从同一仓库重建（Jiayi 16:47 同意）。第一次删除在面板隐藏时操作，未生效，待面板显示后重做。

### 2026-11-28 第 2 步完成：上线 + 收录提交
- ✅ 删旧项目（先移除 cadhop.com 绑定，再删；Jiayi 11-27 同意）→ 从同一仓库重建 Pages 项目 cadhop（构建 `npm run build`、输出 `dist`），一次部署 95e913d 成功，含 404 修复。
- ✅ 域名：cadhop.com、www.cadhop.com 均 Active + SSL；DNS 两条 CNAME（@、www → cadhop.pages.dev）均已代理。
- ✅ www → 裸域 301：cadhop.com 域名下的 Redirect Rule（模板 "Redirect from WWW to root"，`https://www.*` → `https://${1}`，301，保留查询参数）。实测 www.cadhop.com/step-to-stl/?utm_source=test → https://cadhop.com/step-to-stl/?utm_source=test。
- ✅ 发布检查 · 搜索可见性：9 页 200；/nope/ 真 404；无斜杠自动补斜杠；canonical 指向 https://cadhop.com/…；无 noindex；sitemap 200、application/xml、9 个 URL。
- ✅ 发布检查 · 手机：375px 视口，从首页点导航普通链接进 /step-to-stl/，STEP 装配体转换成功（18 件、200×150×84 mm），下载按钮可见，无横向溢出。
- ✅ Search Console：网域资源 sc-domain:cadhop.com，用 DNS TXT 验证（Cloudflare 手动加 google-site-verification 记录，未授权 Google 访问 Cloudflare）。已提交 https://cadhop.com/sitemap.xml（刚提交显示 Couldn't fetch，属排队状态，待复查）；/step-to-stl/ 已请求编入索引（Indexing requested）。
- ⚠️ 自动部署仍未修好：重建后的新项目同样显示 "disconnected from your Git account"。openolder/geounpack 自动部署正常 → 判断是 GitHub 上 Cloudflare 应用的仓库访问范围没包含 cadhop。待 Jiayi：GitHub → Settings → Applications → Installed GitHub Apps → Cloudflare Workers and Pages → Configure → Repository access 里加上 cadhop → 保存。之后 Claude 推一个提交验证。
- ✅ 统计与反馈方案：Jiayi 11-28 定为沿用 findshuttercount 做法（见下节）。
- 复查（建议 11-30 前后）：Search Console 里 sitemap 状态变 Success、发现 9 页；网址检查 /step-to-stl/ 是否已抓取。

### 2026-11-28 统计与反馈（沿用 findshuttercount 做法）
- ✅ 代码（提交 47bf371，已推送；本文件夹已同步为仓库最新版，含 Jiayi Mac 上推的 aa56bcf、8cd7712 GLB 尺寸修复）：
  - `functions/api/e.js`：Pages Function，写共享 D1 `site-events` 的 counts 表（与其他站同表，site 列区分）。只收本站页面发来的请求；只存每日总数（日期、站点、页面、事件、简短分类），不存 IP/文件名/cookie。
  - 事件：view（分类=来源：utm_source、来源站域名、internal 或 direct）、open（格式）、open_ok、open_fail（格式或 unsupported:扩展名）、export_ok / export_fail（"step:stl" 这类 源:目标）。对应手册的「来源 → 落地页 → 开始 → 成功/失败」。
  - `/privacy/` 隐私页（已进 sitemap）；页脚加 Privacy 链接和反馈邮箱 hello@cadhop.com；读文件失败提示里也给邮箱。
  - 测试：e.js 单测（mock D1，合法/非法事件、他站来源、无 DB）failures 0；smoke-browser 模拟 /api/e 并检查事件不带文件名，failures 0。
- ✅ Cloudflare：cadhop Pages 项目绑定 D1 `DB` → `site-events`（生产环境）；cadhop.com 邮件路由 DNS 记录（MX/SPF 等）已自动添加。
- ⏳ 待 Jiayi 点确认：邮件转发规则 hello@cadhop.com → shenjiayi692@gmail.com，表单已填好，Claude 的保存被安全策略拦下 → Jiayi 在 Email Routing → Routing rules 页面点 Save。
- ⏳ 待 Jiayi：GitHub → Settings → Applications → Installed GitHub Apps → Cloudflare Workers and Pages → Configure，需先通过 GitHub 邮件验证（sudo 模式）→ Repository access 加 cadhop → Save。
- 之后 Claude：在 Cloudflare 重新触发部署（47bf371 尚未上线，因自动部署未通），线上验证 /api/e 返回 204、D1 里出现 site=cadhop.com 的计数、/privacy/ 200；再推一个提交确认自动部署恢复。

### 2026-11-28 14:30 收尾核查（首版上线完成）
- ✅ 自动部署恢复：Jiayi 在 GitHub 的 Cloudflare Workers and Pages 应用里加了 cadhop 仓库权限；"disconnected" 警告消失；推送 f49504c 后几秒自动构建并上线。以后改代码 push 到 main 即自动部署。
- ✅ 邮件：转发规则 hello@cadhop.com → shenjiayi692@gmail.com，状态 Active（Jiayi 点的 Save）。待 Jiayi：从另一个邮箱发一封测试信确认能收到；可在 Gmail 建过滤器 `[CadHop feedback]`。
- ✅ 线上核查（cadhop.com）：页脚有 Privacy 链接和 hello@cadhop.com；/privacy/ 200 且在 sitemap；/api/e 204；/nope/ 404。
- ✅ 统计写入：D1 site-events 的 counts 表已有 site=cadhop.com 的记录（open/open_ok=stp、view=utm:launchcheck）。**2026-11-28 detail 含 launchcheck 的行和这批 open 行是上线测试数据，复盘时排除。**
- 查数方法：Cloudflare → D1 → site-events → Studio，运行只读查询
  `SELECT day, page, event, detail, n FROM counts WHERE site='cadhop.com' ORDER BY day DESC, n DESC`
- 手册「每条路线都要过的发布检查」四项状态：域名与部署 ✅｜搜索可见性 ✅（sitemap 待 Google 抓取）｜统计与反馈 ✅｜扩页条件：按第二批页面清单逐页说明独立需求后再做。

## 下一步
1. 11-30 前后复查 Search Console：sitemap 状态变 Success、发现 10 个 URL；网址检查 /step-to-stl/ 是否已抓取。
2. 推广（手册路线一第 5 步）：材料已写好，见 `docs/PROMO.md`（12-01）：Reddit 回复模板 4 条＋每周搜帖链接（Claude 的工具搜不到也打不开 Reddit，且 Jiayi 的 Reddit 号暂时登不上，等恢复后由她发）；工具目录清单（AlternativeTo、GitHub awesome 清单、10015.tools、toools.design、SourceForge/Slashdot、Product Hunt）＋通用英文介绍；论坛只找到 1 个较新的帖子，其余是旧帖，不建议回复。目录提交进度（12-01）：AlternativeTo、10015.io 已提交，都在免费队列排队（10015 排第 7,866 位）；SourceForge 已提交，图片验证由 Jiayi 完成，以收到的邮件为准；toools.design 不对口；GitHub 清单要等满 4 个月（2027-04 以后）。详见 PROMO.md 的"提交进度"。另外发现"浏览器内转换、不上传"已有多家竞品在说（3daistudio、wavespeed、stepstl、meshanalyzer），文案不再强调"唯一"。
3. 看数已自动化：每天的数据检查任务有异常会推送；周一推送周报（成功率 open_ok/open、export_ok/open_ok，失败集中在哪种格式就先修）。
4. 第二批页面（见上方清单），先 image-to-stl / png-to-stl。
5. 德语页：✅ 12-01 已在 Search Console 对 5 个德语页逐一请求编入索引（当时都是"Google 尚不知道此网址"，已进优先抓取队列）。两周后（约 12-15）看德语页有无编入索引和展示。Impressum：✅ 12-01 已加 /impressum/（德英双语，noindex，不进 sitemap；所有页页脚有链接），只写了运营者 Jiayi Shen 和 hello@cadhop.com。**按 Jiayi 决定暂不写地址**——德国法律要求可寄信地址，目前不完整，以后有可公开的地址（公司地址或代收地址服务）再补到 scripts/build.mjs 的 Impressum 段。
6. 第三批：12-01 已在 Search Console 为 /3d-print-cost-calculator/ 请求收录；12-02 上午提交了 /3d-qr-code-generator/、/3d-text-generator/、/3d-name-plate-generator/（Google 已通过网站地图发现了其中两页）；/lithophane-maker/ 又碰到每日上限，定时任务 12-02 16:43（北京时间）在 Jiayi 的 Chrome 里单独提交。Google 每天只给几次提交机会（可能和她其他网站共用），以后新页面每天提交 2–3 个即可；两周后看哪个工具有人用（view → open → export_ok），决定下一步。
