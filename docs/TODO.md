# CadHop 待办

## 2026-12-02 批量上页面风险自评（只评估，未改代码）

依据：哥飞的经验（新站批量上页面必死；2026-03 谷歌核心更新把只换关键词、结构雷同的模板页当规模化内容滥用；每页满足一个真实需求，一页一个关键词，每批最多 10 页，GSC 看到收录和点击再上下一批）。

### 1. 是不是新站：是

| 项目 | 情况 |
|---|---|
| 域名注册 | 2026-11-27（Jiayi 当天买的） |
| 上线 | 2026-11-28，到评估日 5 天 |
| 引荐域名 | 未知，基本为 0。GSC「链接」报告还在处理数据；目录提交（AlternativeTo、10015.io、SourceForge）都还在审核 |
| DR | 未知（新域名，按 0 看） |

### 2. 全部可被收录的页面（网站地图 25 个 + 规则）

不收录：/licenses/、/impressum/（noindex）。/privacy/ 可收录，影响很小。

| 组 | 页面 | 数量 | 上线 | 页面之间的真实差异 |
|---|---|---|---|---|
| G1 首页 | / | 1 | 11-27 | 通用入口，接受所有格式 |
| G2 CAD 转网格 | /step-to-stl/、/step-file-viewer/ | 2 | 11-27 | 同一个 STEP 引擎。前者是"转换"（可选网格精度），后者是"查看"（默认不导出）。两页文字重合度 9%，是全站第二高 |
| G3 网格格式互转 | /3mf-to-stl/、/stl-to-step/、/stl-viewer/、/obj-to-stl/、/glb-to-stl/、/stl-to-3mf/（11-27）；/glb-to-obj/、/stl-to-obj/（11-28） | 8 | 11-27/28 | 同一个转换器，区别是接受的格式和默认输出。有独立功能的：stl-to-step（自写 STEP 输出）、glb-to-obj（带贴图的 OBJ+MTL）、3mf-to-stl（多物体打印盘）、stl-viewer（查看意图）。另外 4 个（obj-to-stl、glb-to-stl、stl-to-3mf、stl-to-obj）基本只是换了格式组合，obj-to-stl 和 stl-to-3mf 正文只有约 105 词，偏薄 |
| G4 图片转 STL | /image-to-stl/、/png-to-stl/、/jpg-to-stl/（11-28）；/lithophane-maker/（12-01） | 4 | 11-28 / 12-01 | **前 3 页的工具配置完全相同**（接受同样的文件、同样的默认值），只有文字不同，是全站最像"只换关键词"的一组。lithophane-maker 有独有功能（弧形、圆筒、边框） |
| G5 生成器和计算器 | /3d-print-cost-calculator/、/3d-qr-code-generator/、/3d-text-generator/、/3d-name-plate-generator/ | 4 | 12-01 | 各自是不同的工具。立体字和名字立牌共用字体程序，但产出不同（文字 vs 立牌、挂牌） |
| G6 德语 | /de/、/de/stl-viewer/、/de/3mf-to-stl/、/de/stl-to-step/、/de/step-to-stl/ | 5 | 12-01 | 5 个英文工具的德语版 |

文字重复度（4 词短语重合率，英文页两两对比）最高 10%（立体字 vs 名字立牌），其余都在 9% 以下：正文不是复制的。风险在于"工具相同、只换格式名"，以及上线节奏。

上线节奏：11-27 9 页 → 11-28 加 5 页 → 12-01 一天加 11 页（德语 5 + 第三批 6）。12-01 那一批超过了"每批最多 10 页"，而且是在前两批还没在 GSC 看到点击时上的（当时是 Claude 建议提前做德语和第三批，没按这个节奏卡住）。

### 3. 德语版

- 需求：有真实搜索量（选词线 11-30 数据：stl viewer 1.9K、3mf to stl 1.3K、stl to step 720、online stl viewer 590，KD 都低于美国）。/de/ 首页用的"3d datei konvertieren"、/de/step-to-stl/ 的量没查过。
- 内容：不是逐句机器翻译，是 Claude 按德语搜索词重写的，部分 FAQ 和英文不同（例如 STL 编辑的说明）；界面、按钮、提示也完整德语化。但**没有德语母语者审过**，本质上仍是 5 个英文工具的语言版本。
- 结论：可以保留，不扩展；请母语者看一遍；4～6 周看 GSC 有无德语查询的展示。

### 4. GSC 数据（12-02 在 Jiayi 的 Chrome 里直接看的）

- 「页面」报告（数据还停在第一、二批，德语和第三批还没出现）：已编入索引 8 个：/、/step-to-stl/、/stl-to-step/、/3mf-to-stl/、/obj-to-stl/、/glb-to-stl/、/stl-to-3mf/，以及 http://cadhop.com/（http 版首页被单独收录，见待办 6）。**已抓取 - 尚未编入索引 2 个：/image-to-stl/、/glb-to-obj/**（都是第二批，11-29 抓取）。已发现 - 尚未编入索引：报告里 0 个，但网址检查显示 /3d-qr-code-generator/、/3d-name-plate-generator/、/lithophane-maker/ 是"已发现"。
- 「效果」报告：最近 28 天和最近 3 个月相同（网站只有 5 天）。点击 0，展示 55。按网页：stl-to-step 29、step-to-stl 8、首页 5、image-to-stl 4、obj-to-stl 4、glb-to-stl 3、glb-to-obj 1（平均排名 8）、stl-to-3mf 1。展示主要来自"stl to step / stl to step converter"。

### 5. 分组结论（A 保留 / B 改进 / C 合并或 noindex）

C 的标准是"上线 4～6 周仍零展示的纯模板页"，网站才 5 天，**现在没有页面够得上 C**。下面的 C 候选是到期后要重点看的。

| 页面 | 分类 | 理由 |
|---|---|---|
| /、/stl-to-step/、/step-to-stl/、/3mf-to-stl/ | A | 已收录、有展示，或有独立功能 |
| /stl-viewer/、/glb-to-obj/、/lithophane-maker/、4 个生成器和计算器 | A | 独立功能。glb-to-obj 虽然"已抓取未收录"，但已经在排名第 8 出现过一次 |
| /step-file-viewer/ | B | 和 /step-to-stl/ 同引擎、意图相近；要么补查看器独有的东西，要么到期后考虑合并 |
| /obj-to-stl/、/stl-to-3mf/、/glb-to-stl/、/stl-to-obj/ | B | 需求真实（有展示），但只是格式组合页，正文偏薄 |
| /image-to-stl/ | B | 已抓取未收录。和 png、jpg 两页工具完全相同 |
| /png-to-stl/、/jpg-to-stl/ | B，C 候选 | 和 /image-to-stl/ 工具完全相同，只换了文件名关键词；jpg 还和 lithophane-maker 意图重叠。4～6 周仍零展示就合并（301 到 image-to-stl 或 lithophane-maker） |
| 德语 5 页 | B | 需求真实，但只是语言版本、没有母语审核 |
| /privacy/ | 保持 | 不影响 |

### 6. 结论

**风险等级：中。**

- 偏低的一面：每页都是真能用的工具，正文各自不同（重合度不超过 10%），没有"每个城市一页""Best X for Y"那种页面；第三批的工具都是独立功能。
- 偏高的一面：新站（5 天、几乎没有外链），5 天里上了 24 个页面，其中一天就上了 11 个；有一组 8 个格式互转页共用一个转换器；有 3 个图片页工具完全一样；第二批已经有 2 页"已抓取未收录"，是 Google 对价值或重复度打问号的早期信号。

### 待办（按先后顺序；标了[待确认]的都等 Jiayi 确认后再做）

1. **[已确认 12-02，执行中] 暂停上新页面**，直到第一到第三批在 GSC 收录并出现展示，至少到 2026-12-29（第三批满 4 周）。选词线的新词先记下，不建页。
2. **[✅ 12-02 上线] 把 /png-to-stl/ 做成真正不同的工具**：PNG 用户大多想把 logo 或剪影直接挤出成实体，不是做浮雕。给它加"按轮廓挤出"模式作为默认，和 /image-to-stl/ 的浮雕区分开。/jpg-to-stl/ 先不动，到期看数据。
3. **[✅ 12-02 上线] 给 4 个偏薄的格式页补格式特有的内容**（不加新页面）：obj-to-stl（单位猜测、MTL 和多物体的处理）、stl-to-3mf（多部件和打印盘、Bambu/Prusa 的用法）、glb-to-stl（贴图丢失、单位从米换成毫米）、stl-to-obj。每页只写这个格式真实会碰到的问题，不写套话。
4. **[✅ 12-02 上线] /step-file-viewer/ 和 /step-to-stl/ 拉开**：查看器补零件列表、单个零件显示和隐藏这类查看专用功能；做不了就到期后考虑合并。
5. **[✅ 12-02 已完成] 德语 5 页请母语者审一遍**；不再扩展其他语言或更多德语页。
6. **[✅ 12-02 已修] 查 http://cadhop.com/ 被单独收录的原因**：确认 Cloudflare 打开了"始终使用 HTTPS"、http 会 301 跳到 https（页面本身的 canonical 是对的，属于小问题）。
7. **复查节点**：
   - 12-15（2 周）：看各页收录状态，"已抓取未收录"有没有增加。
   - 12-29（4 周）：按页面看展示和点击，标出零展示的模板页。
   - 2027-01-12（6 周）：对仍然零展示的 C 候选（先看 png、jpg、glb-to-stl、stl-to-obj、step-file-viewer）做合并（301）或 noindex，每次只动 1～3 页。

### 12-02 执行记录
- 2：/png-to-stl/ 默认改成"按轮廓挤出"（logo/剪影 → 实体，透明 PNG 按透明度、普通图片按自动阈值；可反选做镂空模板；可加底板连成一件；宽度默认 80 mm），仍可切回浮雕。/image-to-stl/、/jpg-to-stl/ 不变（测试确认）。页面文字围绕钥匙扣、标牌、印章、饼干模具重写。png 不再是 C 候选；/jpg-to-stl/ 仍按 12-29 / 01-12 的数据决定。
- 3：obj-to-stl、glb-to-stl、stl-to-3mf、stl-to-obj 补了这个格式真实会遇到的问题（单位、Y 轴朝上导致模型"躺倒"、贴图丢失、AI 生成模型、装配体分件、文件变小多少），没加新页面，标题没改。
- 4：/step-file-viewer/ 加了"零件"面板：零件列表（名称、颜色、尺寸、三角形数）、显示/隐藏、点名高亮、单独显示、搜索；下载只包含显示中的零件。/step-to-stl/ 不变。
- 5：已生成 docs/de-review.md（5 个德语页的全部文字 + 64 条界面文字，德英对照，附审稿说明；以后改了德语可运行 node scripts/de-review.mjs 重新生成）。需要 Jiayi 找一位德语母语者看。12-02 母语审稿已回来并全部采纳：5 个页面的标题、说明、步骤、FAQ 和界面文字（按钮、提示、错误信息、页脚）都按审稿改了。核对代码后，STEP 导入确实统一换算成毫米（app.js 里 linearUnit: 'millimeter'），所以「STL 单位」那条 FAQ 改成明确说毫米；英文 /step-to-stl/ 原来那条说法也不准，一并改了。
- 6：原因是 Cloudflare 的"始终使用 HTTPS"没开；12-02 已打开，线上 http 已 301 到 https，每日检查里加了这一项。旧的 http 首页会随 Google 重新抓取自然消失。

### 今后上新页面的节奏

- 每批最多 5 页（哥飞说的上限是 10，新站从严）。上一批在 GSC 里大部分收录、开始有展示之后，才上下一批。
- 一页一个关键词，而且必须有这一页独有的功能。不再做"同一个工具只换文件格式名"的页面。
- 先做好、做厚现有页面，再加新页面；不一次性大量删除或改动页面。

---

## 2026-12-06 按哥飞《我在深圳讲的19个SEO实战技巧》（2026-12-03）评估现有页面（只评估，未改代码）

对应的条目：第 10 条（用关键词密度检查跑题）、第 11 条（On Page SEO：Title、H1、首屏说明、关键 H2 都要有核心词；字数服从完整度，1200–1800 词只是常见经验，不必硬凑）、第 12 条（反复出现的装饰性文字用 CSS content 移出正文）、第 15 条（拆竞品）、第 16 条（多语言要本地化）。还要守 2026-04 那条：只换关键词、结构雷同的模板页会被当成规模化内容滥用。所以每页的新内容必须手写、确实不同，不能一个模板换词。

### 1. 数据核对

**线上实测**（12-06 抓取 cadhop.com 网站地图里全部 25 个网址的 HTML）

| 体检说法（12-05） | 实测 | 是否属实 |
|---|---|---|
| 多数页正文 290–440 词 | 整页 304–703 词；去掉导航、页脚和“其他工具”后，主体 197–600 词。转换页主体 197–455 词，/stl-viewer/ 最少（197） | 基本属实 |
| 工具选项文字在 19 页重复，占正文 44–64%，/stl-viewer/ 64% | 选项文字（拖放框、比例、网格精度、浮雕选项）每页 89–104 词，占主体 16–48%。最高 /stl-viewer/ 48%，首页和 /3mf-to-stl/ 39%。数字比体检低，应该是算法不同；“/stl-viewer/ 最严重”这个结论一致 | 方向属实，比例偏高 |
| 每页 3 个 H2 都不含目标词 | 英文页都是 How to use it / Questions / Other free tools，德语页都是 So funktioniert es / Häufige Fragen / Weitere kostenlose Tools | 属实 |
| 目标词在正文出现 0–2 次 | 主体里 0–2 次。首页 “3d file converter”、/step-file-viewer/、/glb-to-stl/、/glb-to-obj/ 都是 0 次；所有页的开头说明（lead）都没有原样出现目标词 | 属实 |

补充一个事实：选项面板在用户选文件之前本来就是隐藏的（`hidden`），用户看不到；但这些文字写死在 HTML 里，所以搜索引擎和体检工具都会把它算进正文。

**GSC**（近 28 天，数据截至 12-04）

- 总计：2 次点击，488 次展示，平均排名 66，共 227 个查询词。
- 按页面（展示 / 平均排名）：/step-to-stl/ 123 / 74；/stl-to-step/ 108 / 58（1 次点击）；/obj-to-stl/ 48 / 76；/stl-to-obj/ 36 / 74；/image-to-stl/ 27 / 70；/3d-qr-code-generator/ 24 / 69；/stl-to-3mf/ 21 / 68；/glb-to-stl/ 19 / 49；/glb-to-obj/ 16 / **34**；首页 14 / 43；/de/step-to-stl/ 9 / 72；/stl-viewer/、/de/stl-viewer/ 各 7；/de/stl-to-step/ 5（1 次点击）；其余是个位数或 0。
- 主要查询词（展示 / 排名）：stl to step 26 / 58；stl to step converter 11 / 45；step to stl 10 / 69；stl to obj 8；stp to stl 8 / 73；step to stl converter 7；convert stl to step 6；jpg to stl 6；convert glb to stl 5 / 39；stl viewer 5；stl to 3mf 5；step in stl 5 / 66（德语）。**排名最好的两个是 gltf to stl（4 次展示，第 14 名）和 glb to obj converter（2 次展示，第 11 名）。**
- 收录：16 个已收录。/step-file-viewer/、/stl-viewer/ 是“已发现，尚未编入索引”；/3d-text-generator/、/3d-print-cost-calculator/ 是“已抓取，尚未编入索引”；另有 2 个是 http 跳转，属正常。之前没收录的 /image-to-stl/、/glb-to-obj/ 现在已经收录了。
- 解读：几乎所有页都排在 50–80 名（第 5–8 页），属于手册判断表里“有曝光、点击少”那一档，做法是按查询词改标题和首屏。改页面能做到的，是让 Google 确认“这一页就是讲这个词的”；要排到第一页，主要还得靠外链（已经在做）。

### 2. 四个问题的评估

**① 选项文字能不能不进正文（第 12 条）：能，但建议用 `<template>`，不用 CSS content。**
- CSS content 只能放在 `::before` / `::after` 里，而这些选项大多是 `<select>` 里的 `<option>`，option 不支持伪元素；读屏软件也不一定读得到，会伤到可用性。
- 更合适的做法：把选项面板（比例、网格精度、浮雕选项）放进 `<template>`，用户选了文件以后再由脚本放到页面上。用户看到的界面完全不变，因为这些面板本来就要选了文件才出现；`<template>` 里的文字不属于页面正文。这不是“对用户可见、对搜索引擎隐藏”的作弊：两边看到的都一样，都是选文件前不显示。
- 只改模板和 app.js 一处，所有页同时生效。副作用是每页正文会再少约 90 词，所以要和 ② 一起上，否则页面会更薄。

**② 每个转换页补这一对格式特有的内容（第 10、11 条）：要做，手写，分批。**
- 目标词原样进三个位置：开头说明的第一句（转换页同时写 STP 变体）；H2（例如 “How to convert STEP to STL”、“What STEP to STL keeps and what it loses”、“STEP to STL FAQ”）；FAQ 问题。“Other free tools”保持通用即可。
- 每页加一段这一对格式特有的说明，再加一张“保留 / 丢失”对照表（学 FurniMesh 的 GLB→STL 页）。内容例如：
  - STEP→STL：网格精度怎么选、单位统一换成毫米、装配体合成一个网格、曲面变成三角面；
  - STL→STEP：输出的是由三角面拼成的 STEP，不能当光滑曲面编辑，上限 30 万个三角面；
  - 3MF→STL：颜色、多零件、切片设置会丢；
  - GLB→STL：贴图、材质、动画、骨骼会丢，也支持 glTF；
  - OBJ→STL：mtl 和贴图会丢，多对象会合并。
  
  Meshy 的 STEP→STL 页在这里写错了（说 STL 会保留材质），我们写对就是优势。
- FAQ 换成这一对格式特有的问题，点名 Cura、PrusaSlicer、Bambu Studio。
- 字数：每页主体做到约 600–900 词，讲清楚就停，不凑 1200–1800。
- 每批不超过 5 页，上线 2 周后看 GSC 里这些页的查询词和排名，再做下一批。

**③ 首页前 3 名竞品（第 15 条）。** "3d file converter"、"online 3d file converter"、"3d model converter" 三个词的前 3 名都是 Convert3D、FurniMesh、Meshy，CadHop 不在第一页。

| | Convert3D | FurniMesh | Meshy |
|---|---|---|---|
| 格式对页面数 | 约 1,558 个，每页约 200 词，很薄 | 93 个；GLB→STL 页约 920 词，有“保留/丢失”表 | 约 237 个；STEP→STL 页约 1,400 词，写了三角化原理、公差和单位，但有模板错误 |
| 交互 | 上传前没有选项；有“示例模型一键试用”；高级选项有上轴、单位、缩放、放到打印床中心 | 上传前没有选项；FBX/SKP/BLEND 要注册并上传到服务器 | 上传前就有 From/To 下拉框；写明文件大小上限 |
| 收费 | 免费版每日限次；3 次 18 美元，Pro 29 美元/月 | 不注册每天 20 次；19.99 美元/月起 | 前 3 次免登录；20 美元/月起 |
| 外链 | DR 40，约 2.6K 引用域名（教程文章、psu.edu 创客空间页、工具目录） | DR 31，953 个（家居博客、SelfCAD 博客，直接链到格式对页面） | 大品牌（a16z、YouTube 等），学不来 |

CadHop 的空档：Convert3D 没有 STL→STEP，FurniMesh 完全没有 STEP/IGES；三家都有次数限制或要注册，CadHop 没有。**不跟进几百上千个格式对页面**（新站做批量页面风险大）。

**④ /de/ 是不是按德语本地搜索词做的（第 16 条）：大方向对，有 3 处要改。**
- 用对了的：动词用 umwandeln（Trends 德国近 12 个月：stl umwandeln 65，stl konvertieren 约 0）；保留了 STP 写法；/de/stl-viewer/ 和 /de/3mf-to-stl/ 的 title 和本地第一名的写法几乎一样，不用改。
- 要改的：
  1. 两个 STEP 页的 title 缺 “online”（自动补全第二条就是 “… umwandeln online”）；
  2. 德国 “step viewer” 热度 44，比 “stl viewer” 38 还高，但我们没有德语 STEP 查看器页，建议把 /de/ 首页的 title 和 H1 对准 “STEP- & STL-Viewer online”；
  3. 5 页的 H2 都太泛，应该换成带本地词的写法，例如 “So wandeln Sie eine STEP-Datei in STL um”、“Unterschied zwischen STEP und STL”、“Kann man 3MF in STL umwandeln?”。
- 新的德语文字上线前，最好再请母语审稿人看一遍。

### 3. 改动清单（按优先级；都只改现有页面，不加页；等 Jiayi 确认后再改代码）

**第 1 批（P1）：模板一处 + 首页 + 展示最多的 5 个转换页**
1. [✅ 12-06 已上线] 模板：选项面板放进 `<template>`，选了文件再显示（①）。所有页生效，用户看到的界面不变。
2. [✅ 12-06 已上线] 模板：H2 改成每页可配置（pages.json 增加 h2 字段），没配的页暂时保持原样。另加 "sections" 字段（在“怎么用”和 FAQ 之间加带 H2 的说明段和表格），构建时检查只用允许的标签、链接只能站内。
3. [✅ 12-06 已上线] /step-to-stl/、/stl-to-step/：目标词（含 STP）进开头第一句和 H2；加“转换原理和精度”段、“保留/丢失”表、格式专属 FAQ。这两页的展示占全站一半。
4. [✅ 12-06 已上线] /obj-to-stl/、/stl-to-obj/、/glb-to-stl/：同上。/glb-to-stl/ 在开头和 H2 里写明 glTF（“gltf to stl” 已排第 14 名）。
5. [✅ 12-06 已上线] 首页：H1 和开头第一句放入 “3D file converter” 原词；把“无次数限制、不用注册、文件不上传”写成和竞品的具体对比（③）；H2 改成带核心词的写法。

**第 2 批（P2）：第 1 批上线 2 周、看过 GSC 之后**
6. [✅ 12-06 已上线（Jiayi 决定和第 1 批一起做）] /glb-to-obj/（第 34 名，最接近第一页）、/stl-to-3mf/、/3mf-to-stl/、/image-to-stl/、/jpg-to-stl/：同样处理。3MF→STL 写清颜色和多零件。
7. [✅ 12-06 已上线（Jiayi 决定和第 1 批一起做）] /stl-viewer/、/step-file-viewer/（还没被收录）：补“能看什么（尺寸、三角面数、零件列表）、不能做什么”。去掉选项文字后 /stl-viewer/ 会很薄，所以必须补内容；补完在 GSC 请求编入索引。
8. [✅ 12-06 已上线；12-06 晚母语复核已回来并全部采纳（标题改成“online und kostenlos”、Fusion 360→Autodesk Fusion、SolidWorks→SOLIDWORKS、3MF 页对比表拆成 STL/OBJ/GLB 三列）。复核还指出两处事实问题，核对代码后属实，已改：① BREP 文件不会换算成毫米（occt 的 linearUnit 对 BREP 不生效），德语首页改成“BREP 请导出前检查尺寸”；② 网格精度的公差按模型三边平均尺寸算，例子改成 100×100×100 mm。拖放框那句德语这次没被提意见。] 德语 5 页按 ④ 改：两个 STEP 页的 title 加 online；/de/ 首页对准 STEP-Viewer；H2 换成本地词写法。改完请母语审稿人再看一遍。
9. [✅ 12-06 已上线：示例按钮 + 拖放框写明支持的格式和文件大小（没有固定上限；STL→STEP 页加“最多 30 万个三角面”）] 拖放框下加“没有文件？试一个示例”（学 Convert3D；示例文件由 scripts/make-samples.mjs 自己生成，放在 public/samples/），并写明支持的格式和大小。对应第 17 条：先看工具页的关键动作完成率，这个按钮能让没带文件的人也走到“导出”。

**暂不动（P3）**
10. 生成器页（3D 二维码、3D 文字、名字立牌、成本计算器）：只有个位数展示，其中 2 页还没收录，先等。
11. 路线图备选，**先不做**：“image to dwg” 搜索在上升；“dwg viewer” 美国约 1.7K/月。两者都是新页面，而且要先查 DWG 解析库的授权（例如 LibreDWG 是 GPL）和浏览器里能不能跑。按 12-02 定的节奏，12-29 复查之后再评估。

### 12-06 执行记录

- Jiayi 12-06 决定第 1、2 批一起做（“能做的全部开并行 agent 做”）。代价：两周后看 GSC，分不清是哪一项改动起的作用。只改了现有页面，没有加页。
- 改了 18 个现有页面：英文 13 页（首页、7 个转换页、2 个图片页、2 个查看器页、stl-to-3mf）和德语 5 页。每页都有自己的 lead 第一句（含目标词）、带目标词的 H2、1–2 段格式专属说明加“保留/丢失”表、格式专属 FAQ。英文页主体约 690–960 词，德语页约 495–530 词。内容由 5 个 agent 按 CONTENT-BRIEF 起草，每条功能说法都对应到代码行号；Claude 合并前抽查过。
- 顺带改正了两处原来就错的说法：STL→OBJ 页原来说输出更小、带平滑法线（实测输出更大，也没有平滑法线）；OBJ→STL 页原来说“要颜色就导出 GLB”（工具不读 .mtl，任何格式都带不上 MTL 里的颜色）。
- 选项面板（比例、网格精度、浮雕选项、格式、下载）放进 `<template>`，选了文件才加载；静态 HTML 里不再有这些控件。用户看到的界面不变。
- 示例文件按钮的统计单独记为 sample / sample_ok / sample_fail，导出明细前面加 sample:，不会混进真实的打开数（functions/api/e.js 已允许这 3 个事件）。
- 检查：scripts/test-*.mjs 全过；本地完整线上检查电脑和手机 0 失败；新插件 scripts/checks/onpage.cjs 检查静态页面里没有选项控件、选文件后控件出现、STEP 和 3MF 的示例按钮能加载并导出。
- 下一步：12-08 前后在 GSC 对改过的页请求重新抓取（每天限额 3–4 个，先做 /step-to-stl/、/stl-to-step/、/stl-viewer/、/step-file-viewer/）；12-20 前后看这些页的展示、查询词和排名；新的德语句子请母语审稿人看 docs/de-review-2026-12-06.md。

**怎么判断有没有用**：每批上线后 2 周，回 GSC 看这些页的展示、查询词和平均排名（哥飞原文：改完回 GSC 看，不能把一次用户行为的变化直接当成排名原因），同时看网站自己记录的打开、导出数据。


## 12-07 巡检跟进

- GSC 邮件“有页面因 noindex 被排除”（12-03、12-07 各一封）：已在 Search Console 核对，被排除的只有 https://cadhop.com/impressum/（德语法律信息页，故意不进搜索结果），不用处理。同一报告里另两项也正常：“网页会自动重定向” 2 个是 http://www.cadhop.com/ 和 https://www.cadhop.com/（跳到主域名）；“已发现 - 尚未编入索引” 1 个是 /step-file-viewer/（已在 12-07 请求收录名单里）。已编入索引现在 23 个（12-04 时 16 个）。
- SaaSHub 12-05 收录；SourceForge 可能没提交成功，见 PROMO.md 记录表。

---

## 2026-12-08 按「不晚」老词实战（哥飞公众号 2026-12-07，龙门客栈 S01E05 上篇）补评估（只评估，未改代码）

> 这篇是群友「不晚」的个人经验，不是哥飞原话。下面凡和哥飞知识库冲突的地方，以哥飞为准，并在「冲突」一栏标出。冻结期（不上新页面，至少到 12-29）继续遵守。

### 0. 和哥飞冲突的地方（按哥飞来）

| 不晚的做法 | 哥飞 / 本站规则 | 本站怎么做 |
|---|---|---|
| 不用 intitle、KGR 筛词，只看 SERP | 哥飞 2026-12-03《19 个技巧》判断竞争时要看 intitle 页面数量 | 继续看 intitle（和首页、内页占比一起看） |
| 买 PR 外链（单条 100–200 美元起）、付费导航站 | 哥飞 2026-03：不要买链接；2026-12-03：别迷信高价外链、别买垃圾外链。本站规则：不付费、不买链接 | 不买 PR、不进付费导航站 |
| 主词起来后每周加 1 个精品内页 | 哥飞 2025-03：新站先上 10 页，GSC 有收录和点击再逐步放量；本站更严：每批最多 5 页、上一批大部分收录且有展示才上下一批，冻结到 12-29 | 按本站规则；冻结期后也一次 1 页 |
| 冷启动投广告验证 | 哥飞不反对 | 做不了：Google Ads 账号目前开不了（手机验证问题） |

### 1. 竞品深拆：看站表

挑了首页前 3 名（Convert3D、FurniMesh、Meshy，12-06 已拆过关键词、交互、内容、外链，这次补渠道、历史、新用户体验）和一年内上线、已排上来的 2 个：**vextrude.com**（2025-12-27 注册）、**forgent3d.com**（2026-04-20 注册）。注册时间来自 RDAP；流量和渠道来自 Similarweb 免费版（10 月估算，只是线索），外链来自 Ahrefs 免费版。

| 字段 | Convert3D | vextrude（新） | forgent3d（新） | FurniMesh / Meshy |
|---|---|---|---|---|
| 基本资料 | 2023 年上线；83 种输入格式、约 1,558 个格式对页面 | 14 个免费 3D 小工具（SVG 转 3D、文字、3D 二维码、钥匙扣、饼干模具、浮雕、图片转 STL、转换器、查看器）——**和 CadHop 几乎同一套** | 中国团队（V2EX 有帖）；「AI CAD」：导入 STL/STEP 让 AI 改、STL 转真曲面 STEP、OpenSCAD 转 STEP；中英双语 | 都是 AI 生成 3D / 家具渲染的大站，转换器只是引流工具 |
| 获客渠道 | 自然搜索 83%（月访问约 64 万），无广告；社媒流量主要来自 Reddit、Pinterest | 自然搜索约 61%，社媒主要来自 YouTube；251 个排名词 | Similarweb 没有数据（太小） | 未取到（Similarweb 免费版查了几次就锁了）；Meshy 主要靠品牌 |
| 核心词和落地页 | 前 5 大流量词：glb to fbx、glb to obj、**stl to step**（落地页是 /stl-to-stp）、fbx to obj、glb to stl——全是**内页**，首页只吃品牌和大词 | 「stl viewer」排第一页的是 /3d-viewer 内页；「3d file converter」第一页也有它 | 「stl to step」第一页有它的**博客文章**（不上传、在浏览器里转的原理），另有按软件分的场景页：STL 转 SolidWorks / Fusion 360 / Onshape / FreeCAD | Meshy：/3d-tools/file-converter/step/to/stl 等格式对内页 |
| 外链 | DR 40，约 2,600 个引用域名：教程文章顺手链、psu.edu 创客空间页、工具目录 | DR 2.8；927 个引用域名但大多是垃圾站自动生成；真正有用的：skipthecad.com 的 3D 打印指南、**Printables 模型描述里作者写「用 Vextrude 做的」** | DR 2.3；**德国 3D 打印新闻站 3druck.com（DR 67）报道了它的开源工具 openscad-to-step**；V2EX 帖子；其余是垃圾站 | 见 12-06 记录 |
| 产品体验（电脑，新用户） | 首页 3 个示例模型；点「CAD Motor」→ 选 STEP → 「Done!」，**3 步、不用登录**；付费点在下载（定价页写免费版每日限次，我没点下载） | 转换器页顶部显示 **「5/5 free today」**，首页却写「100% 免费、无付费墙」 | STL 转 STEP 页首屏是一张对比图：STL 9,744 个三角面 → STEP 307 个真曲面（孔是真圆柱）；用开源 Voron 零件实测，并附文件和报告 | 见 12-06 记录 |
| 产品体验（手机，12-09 用内置浏览器模拟 375×812 补测） | **上传按钮在约 2,988px 处，要往下翻约 3.7 屏才看到**；第一屏只有标题和一张被截断的兼容性表；示例模型按钮只在首页有 | 一打开就有一层半透明的设置面板盖住页面；没有示例模型；顶部显示「5/5」每日次数 | **做得最好**：落地页第一屏就有「Convert an STL」，点进 app 页后第一屏是「选择文件 / 试试示例」；示例转完后，结果、识别出的面数（146 平面、95 圆柱、66 圆锥）和「Download STEP」都在第一屏；只有保存、合并面时才要登录（共 2 次点击 + 1 次跳页） | — |
| 商业化 | 按次：3 次 18 美元；Pro 29 美元/月；另卖 API、MCP、桌面版 | 目前不收费 | **STL/3MF 导出免费；收费的正是 STEP 导出**：工具导 STEP 每 30 天免费 3 个，之后每个 1,000 积分（约 1 美元，积分包 5 美元起、永不过期），Pro 10 美元/月不限 STEP | FurniMesh 19.99 美元/月；Meshy 20 美元/月 |
| 历史变化（Wayback） | 首页快照 2023-08 起几乎每月都有；存档的首页体积在 2025-12 从约 18KB 涨到约 22KB（首页有改动，具体改了什么没逐版比对）；拿不到它的流量曲线，所以**起量拐点前 30–90 天改了什么，记为未知** | 首个快照 2026-04（注册后约 4 个月），8 月还在更新 | 首个快照 2026-05 | — |
| 我们的下一步 | 学它首页的「示例模型一键试用」（我们已有示例按钮）；**它靠的是成百上千个格式对内页，我们不跟**（模板页风险） | 和我们同一人群、同一套工具、同样免费。它的 Printables 外链路子我们可以正当地走（发真模型、描述里写用什么工具做的） | **对我们最重要的一条**：「stl to step」这个词有人做得比我们强——我们只能输出三角面拼成的 STEP，它能识别平面和圆柱输出真曲面，而且就靠这一步收钱。我们的 /stl-to-step/ 要么老实说明局限并把重点放在「免费、不限次、不上传、大文件」，要么将来做真曲面（难，先研究） | — |

**我们比它们多给了什么（信息增量）**：不限次、不注册（Convert3D 每日限次、vextrude 每天 5 次、Meshy 3 次后要注册、forgent3d 的 STEP 每 30 天 3 个）；文件不上传；转换页写了这一对格式「保留 / 丢失」的真实说明（Meshy 的 STEP→STL 页写错成会保留材质）；STEP 查看器有零件列表和单独显示；德语版。
**哪一项体验能做得更好**：①「真曲面 STEP」我们做不了，至少在 /stl-to-step/ 写清楚，别让用户下载后才发现；② 尺寸、单位检查（见第 3 节）可以做成比现在更完整的功能；③ 手机体验待实测。

每 1–2 个月回看一次（下次 2027-01-下旬）：比 sitemap 新增页面、定价有没有变、有没有开始做社媒或广告。

### 2. 外链：跳出 AI 圈

12-06 的外链调研（research/backlinks-A/B/C）看的已经是传统转换器站，不是 AI 站。这次再看两个老牌、非 AI、靠自然搜索长大的查看器，以及传统资料站：

- **3dviewer.net**（开源项目 Online 3D Viewer，DR 61，约 2,500 个引用域名）：链接来自基于它开发的工具（注明「基于开源项目」）、日本的 3D 查看器比较文章、维基百科词条、**工业零件经销商的产品页（零件旁边放「查看 3D 文件」链接）**、结构工程教程。
- **viewstl.com**（DR 48，约 2,600 个）：维基百科几何词条（外部链接「查看 STL」）、韩国 Naver 博客、SelfCAD 的「10 大 STL 查看器」、**免费 STL 模型下载站**（教下载者怎么先看文件）、软件的「导出 STL」帮助文档。
- **大学图书馆 / 创客空间指南**（libguides）：几乎都要求「交 .stl、单位用毫米」，列了模型库和切片软件，**很少列检查或转换工具**。Reddit 上还有老师抱怨「学生交来的 STL 是英寸」。CadHop 正好能检查尺寸、把英寸换成毫米。

**按内容资产拆，哪种值得别人引用：**

| 资产 | 我们有没有 | 谁会引用 | 判断 |
|---|---|---|---|
| 开源代码 | 有可以拆出来的：STEP 写出器（STL→STEP，纯 JS，无依赖） | GitHub、npm、3D 打印新闻站（forgent3d 就是靠开源工具上了 3druck.com） | **最值得做**，和 findshuttercount 开源解析器同一思路 |
| 示例文件 | public/samples（bracket.stl 等） | 教程作者、老师 | 可以附说明，供教程直接引用 |
| 对照表 | 每个转换页的「保留 / 丢失」表 | 教程、论坛回答 | 已有，回答时可以引用 |
| 真模型 | 用 3D 二维码、铭牌生成器做的可打印模型 | Printables / Thingiverse 用户 | 发真能打印的模型，描述里写用什么做的（vextrude 的做法）；不发假模型 |
| 教程 / 视频 | 没有 | — | 不做文字博客（冻结期不加页）；视频可以以后再说 |

**外链资源库**：字段按文章建议（来源网址、主题、页面类型、能否提交、成本、有没有真实访问、对应落地页、发布日期、是否收录）。现有记录分散在 PROMO.md 和 OUTREACH.md。**建议新建 docs/LINKS.md 一张表统一记，等你确认**；先放进去的候选：
1. 大学图书馆 / 创客空间 libguides：给负责人发邮件，卖点是「交作业前检查尺寸、把英寸换成毫米」→ /stl-viewer/。免费；有真实学生用户。
2. 开源 STEP 写出器 → GitHub + npm，README 注明来源 → /stl-to-step/。
3. Printables 发真模型（3D 二维码、铭牌）→ 对应生成器页。
4. 免费 STL 模型站的「怎么先查看文件」页（例如 alveo3d）→ /stl-viewer/。
5. 3druck.com 这类 3D 打印新闻站：等有开源项目或真实新功能再投稿，正好用上德语版。

### 3. 找词：拆解法补候选（只列候选，不建页）

拆解：**动作**（open / view / convert / measure / scale / reduce）× **输入**（STEP、STP、IGES、STL、3MF、OBJ、GLB）× **输出**（STL、STEP、3MF、OBJ、GLB）× **人群**（3D 打印玩家、工程师、学生和创客空间、供应商）× **场景**（交作业、给切片软件、给 CAD、给打印服务）× **约束**（online、free、without CAD、no upload、in mm）。反向操作：STL→STEP（已有）。

美国近 12 个月 Trends 相对热度（以 step to stl = 100 换算）和 Google 首页核对（12-08）：

| 候选词 | 相对热度 | 首页意图 | 结论 |
|---|---|---|---|
| stl dimensions（measure stl 很小） | 约 77 | 全是测量工具页，几个都是小站、新站（athenacraftworks、the3dai、grandpacad、cadprops、printnexus） | **候选内页 1**：独立功能「量 STL 尺寸」。我们现在只显示外框尺寸，要补体积、表面积、能不能放进常见打印机，才有信息增量 |
| stl inches to mm（scale stl） | 约 31 | 工具页 + 论坛；Reddit 上有老师说学生交来的是英寸 | **候选内页 2**：独立功能「修正单位」。我们已有缩放；页面要围绕「交作业 / 交打印服务前把单位改对」 |
| iges to stl | 约 0 | 格式对工具页 | 只是换说法 → 并入 /step-to-stl/（已支持 IGES） |
| step to 3mf | 约 0 | 格式对工具页 | 并入 /step-to-stl/（已能导出 3MF） |
| stl to step fusion 360 / solidworks | 约 0 | Autodesk 官方教程 + 论坛 | 并入 /stl-to-step/ 的 FAQ（已点名这些软件）；**不学 forgent3d 按软件各做一页** |
| reduce stl file size | 约 0（首页全是工具） | 工具页 | 暂不做页。如果以后做网格简化功能，可以顺带解决 STL→STEP 30 万面的上限 → 放进功能路线图 |
| dwg viewer / image to dwg | （12-06 已记） | — | 维持：路线图备选，先不做 |

结构：首页做主词「3d file converter」，内页承接具体场景，内页和首页互相链接（现在已经是这样）。上内页的条件：主词已收录、有排名、展示在涨，并且过了冻结期。**冻结期后第一个考虑「stl dimensions」，一次 1 页，看 2 周再决定下一页。**

### 4. 冷启动：选 2 种

八种里，投广告做不了（Ads 账号开不了），付费导航站违反规则，老站导流没有同一人群的站（findshuttercount 是摄影、printcolortools 是印刷配色），分享送积分需要账号和积分体系（本站没有），免费额度对我们不适用（本来就免费不限次）。**选这两种：**

**A. 精准社媒（拆到具体人群和地方）**
- 人群 1：大学创客空间的学生和老师（交 STL 作业、英寸毫米搞错）。地方：各校 libguides 负责人邮箱、r/3Dprinting、r/FlashForge 这类「学生交错文件」的帖子。动作：每周找 2–3 个学校的 3D 打印指南页，给负责人发一封短邮件（草稿写在 OUTREACH.md，你确认后再发）。
- 人群 2：拿到供应商 STEP 文件、自己没有 CAD 的创客和工程师。地方：r/FreeCAD、r/Fusion360、Prusa 论坛（要搬到 community.prusa3d.com）、Printables 评论区。动作：只回最近 1–2 周的新提问，用自己的话写，表明是自己做的工具，讲清局限。每天最多 2–3 条。
- 人群 3：德语 3D 打印用户。地方：3druck.com（投稿）、德语论坛。等开源项目出来再做。

**B. 小词带大词 + 开源资产（同一人群的免费小工具）**
- 冻结期内：把 STEP 写出器拆成开源项目（GitHub + npm），README 链回 /stl-to-step/。这是给同一人群（CAD、3D 打印开发者）的免费东西，也是第 2 节说的外链资产。
- 冻结期后：按第 3 节一次上 1 个场景内页（先 stl dimensions），内页和首页互链。

### 5. 商业化（本站还没收款）

**GSC 工作日 / 周末规律**：GSC 只有 9 天数据（11-27 到 12-05），而且展示主要随新页面被收录在涨，**现在看不出规律**；1 月中旬有 6 周数据时再看。先用 Google Trends 全球近 90 天的每日数据代替（美国这几个词量太小，每天大多是 0）：

| 词 | 周末 ÷ 工作日 |
|---|---|
| step to stl | 0.48 |
| step file | 0.71 |
| 3mf to stl | 0.82 |
| stl viewer | 0.89 |
| stl file | 1.03 |

→ **STEP 相关（工程、上班的事）周末掉一半；STL / 3MF（打印玩家）周末不掉。** 按「不晚」的经验，STEP 这一侧更适合一次性积分包或单次付费，而不是月付订阅。forgent3d 和 Convert3D 也都卖一次性的（1 美元一次 STEP 导出；3 次 18 美元）。

**生意账：**
- 谁会付钱：要把 STL 变成能在 CAD 里改的 STEP 的工程师和创客（forgent3d 就靠这一步收钱）；一次要转很多文件的人（批量）。打印玩家多数只要免费转换。
- 多久用一次：低频，按项目用，工作日多。
- 免费竞品能交付什么：格式转换、查看、尺寸，大家都免费（有次数限制）。真曲面 STEP 只有 forgent3d 能做，每 30 天免费 3 个。
- 剩下哪一步值钱：①真曲面 STEP（难，要先研究能不能做到）；②批量（多个 STEP 一次转成 STL，打包下载），我们在浏览器里就能做；③超过 30 万面的大文件、网格简化。
- 每次服务成本：几乎为 0（都在用户浏览器里算，Cloudflare 免费额度）。所以**免费、不限次可以一直给，这是我们相对竞品的卖点，不要给现有功能加限制。**
- 粗算（哥飞 2026-12-03 给的初筛经验值）：广告站每 1000 次访问约 5 美元，付费工具站约 100 美元。现在两周只有 2 次点击，**先不做收款**。

**初步方案：** 现有功能全部免费、不限次、不注册。将来只对**新加的高级能力**收费，按一次性积分包卖（不卖订阅），可以复用 homealoneai.app 已开通的 Creem。触发条件：月访问超过 5,000，或每月 export_ok 超过 500 次，再开始做第一个付费功能（先做批量，真曲面 STEP 先研究可行性）。

### 6. 数据埋点和 90 天节奏

文章列的事件和本站现状（functions/api/e.js 白名单：view、open、open_ok、open_fail、export_ok、export_fail、sample、sample_ok、sample_fail）：

| 文章的事件 | 本站 | 缺什么 |
|---|---|---|
| landing_view | view（带来源：utm、引荐站、站内、直接） | 有 |
| 上传成功 / 失败 | open_ok / open_fail（带文件类型） | 失败只记文件类型，**不记失败原因**（读不出、太大、内存不够） |
| 转换成功 / 失败 | export_ok / export_fail（带输入:输出格式） | 有 |
| 下载结果 | export_ok（导出就是下载） | 有 |
| pricing_view、checkout_started、payment_succeeded | 没有收款 | 等有付费功能再加 |
| （本站特有） | **cost_edit、parts_edit 被白名单挡掉了**：成本计算器和 STEP 查看器的零件面板一直在发，但服务器直接丢弃，**这两个功能的使用从来没被记下来** | **是个 bug，要修**（只改白名单一行） |

**会话录屏**：不建议现在加。本站卖点是「文件不上传、只发匿名计数」，加 Clarity 这类录屏会把操作数据发给第三方，隐私页也要改。等有流量、真需要找卡点时再决定，要加的话得你同意。现阶段用「失败原因」埋点 + 你自己在手机上实测代替。

**每周记录**（建议加进周一、周四的巡检，写到 docs/WEEKLY.md，等你确认）：核心查询（step to stl、stl to step、stl viewer、3mf to stl 等）的展示和点击、真实访客（D1 的 view）、任务完成数（export_ok）、引荐渠道、本周改了什么。

**改已排名页面**：从现在起一次只改一处（Title 或 H1 或一个区块），观察 1–2 周再改下一处。12-06 那次 18 页大改已经上线，接下来两周不再动这些页的 Title 和 H1。

**3 个月判断点：2027-02-27**（11-27 上线满 3 个月）。看 GSC 曲线，把本站归到「重点发展 / 低成本维护 / 停止投入」三类之一，写清理由。初步标准：
- 重点发展：核心词进前 20 名、月点击超过 300，或有引荐渠道持续带来使用 → 开始做第一个付费功能；
- 低成本维护：有展示和零星点击、在涨但慢 → 只做外链和回帖，不加功能；
- 停止投入：展示不涨、export_ok 几乎没有 → 不再花时间，网站保留。

### 7. 待办（按优先级；标了[待确认]的等 Jiayi 确认后再做）

1. **[✅ 12-11 已上线] 修埋点白名单**：把 cost_edit、parts_edit 加进 functions/api/e.js；open_fail 加上失败原因（解析失败、内存不足、超时）。只改代码里的统计，不改页面。
   - 12-10：cost_edit、parts_edit 已加进白名单。open_fail / sample_fail 的 detail 改成「原因:扩展名」，原因只有 parse（读不出）、memory（内存不足）、empty（读到了但没有三角面/实体）、engine（CAD 模块加载失败）四种；不支持的格式仍是 unsupported:扩展名，生成器页仍是 gen:名称。**没有「超时」**：CAD 模块本来就没有超时机制，所以不记。
2. **[✅ 12-11 已上线] /stl-to-step/ 写清楚局限**：输出的是三角面拼成的 STEP，不识别平面和圆柱，孔不能直接改直径；需要真曲面时有其他工具可选（是否点名 forgent3d，你来定）。改动只在现有页面加一句话和一条 FAQ，按「一次只改一处」做。
   - 12-10：英文和德语页各加了一条 FAQ（「Can I change hole diameters or fillets in the STEP file?」），没点名任何竞品，Title/H1/描述/开头没动；德语句子已追加到 docs/de-review-2026-12-06.md「Nachtrag 2026-12-10」等母语者复核。12-11 合并时：英文页原有「Will I get smooth editable surfaces?」已经讲了孔不能改直径，为避免重复，英文新条目去掉，只在原答案末尾补一句「需要可编辑曲面时，用带曲面/特征识别的转换器，或在 CAD 里以这个 STEP 为参照重建」；德语页原来没有这一条，保留新条目。
3. **[✅ 12-11 已公开] 开源 STEP 写出器**：从 src/exporters.js 拆出 writeStep，建公开 GitHub 仓库（MIT 许可，README 链回 cadhop.com/stl-to-step/），可选发到 npm。和 findshuttercount 开源解析器同一思路。
   - 12-10：包已做好，名字 stl-to-step（npm 上还没人用），MIT，零依赖，浏览器和 Node 都能用，带命令行（npx stl-to-step input.stl），7 个测试全过，输出和网站完全一致；README 写清局限并链回 cadhop.com/stl-to-step/。代码在云端工作区 /home/claude/step-writer（本地提交，未公开）。**卡在一步**：自动创建公开 GitHub 仓库被安全检查拦下，要 Jiayi 自己在 GitHub 新建一个空的公开仓库 stl-to-step（不勾 README），建好后告诉 Claude 推送。发 npm 需要她的 npm 账号，可以以后再说。
   - 12-11：Jiayi 同意后，Claude 用她的 Chrome 在 GitHub 新建公开仓库并推送：https://github.com/shenjiayi692-maker/stl-to-step （Website 填 cadhop.com/stl-to-step/，8 个主题标签）。npm 还没发。
4. **[✅ 12-10] 新建 docs/LINKS.md 外链资源库**：把 PROMO.md、OUTREACH.md 里的记录和第 2 节的新候选并成一张表，按文章字段记。**12-10 已建**：docs/LINKS.md（77 行，按 6 类分组）。Fazier 免费档要求在 CadHop 上放它的徽章，12-11 Jiayi 定为算交换链接，**不做**；巡检也不再查 Fazier。
5. **[✅ 12-11 已发 7 封] 创客空间外联**：每周 2–3 封，邮件草稿先写进 OUTREACH.md，你确认后再发。**12-10 已起草 8 封**（OUTREACH.md 末尾「创客空间 / 高校图书馆外联」），一封未发，等你确认。其中 Western Michigan 的 3D 打印服务停到 1 月 4 日，那封 1 月 5 日以后再发。12-11 Jiayi 确认全部可发：7 封已从她 Gmail 发出，WMU 存为草稿，已设 1-05 提醒。回信由周一、周四巡检盯（按 OUTREACH.md 里「已发」的域名搜）。
6. **[✅ 12-11 已设定时] 每周记录**：新建定时任务「CadHop 每周记录（周一）」，每周一 21:13 取 GSC 核心查询、D1 访客和完成数、本周改动，追加到 docs/WEEKLY.md 并推送、同步到电脑。巡检任务也补进了已查清的事（SourceForge 在审核、noindex 只是 /impressum/、Bambu 论坛用内置浏览器、Fazier 每次看 DR、SaaSHub 3 月重新验证）。
7. 冻结期后（12-29 复查通过）的第一个内页候选：**stl dimensions**（要先补体积、表面积、打印机尺寸检查，才算有独立功能）；第二个：**stl inches to mm**。一次 1 页。
8. **[候选，冻结期后再议] 日文 JWW 一组词**（12-10 选词线转来）：jww 与 dxf / dwg 互转、jww 转 pdf，共 6 个词，各 >100 次/月、难度 0，单页流量不大。选词线建议冻结期后加 1–2 页。**做之前要先回答**：① 能不能在浏览器里读 JWW（Jw_cad 的二进制格式）——要找现成的开源解析库，或者自己按格式说明写；② 输出方面，DXF、PDF 自己写得出来，**DWG 写出一般要用商业库（ODA）或现成开源实现，未必可行**，做不了就只做 jww→dxf、jww→pdf、dxf→jww 里可行的几个；③ 这是 2D 图纸，现在站上都是 3D，页面和预览要另做；④ 要新开 /ja/ 日文页面，像德语一样找母语者复核；⑤ 「tested」只写真实 JWW 文件测过的。按本站规则一次 1 页，先挑能做到的那一个词。
9. **[候选，冻结期后再议] 选词线 12-11 转来的 3 个新候选**（同时确认：CadHop 现在全是 3D 和 3D 打印工具，**没有任何 dwg/dxf 页**；DWG 查看器和 JWW 一组一直只是路线图候选，从没做过）。12-11 初查（美国 Google Trends 近 12 个月，相对 step to stl = 100；首页 gl=us）：
   - **gcode viewer**：热度约 2（精确词很小，选词线如有其他量级数据以那个为准）。首页：老牌 ncviewer.com、gcode.ws、cutviewer，加上几个新小站（grandpacad、printpal）。**能做**：three.js 自带 G-code 读取器，在浏览器里本地预览就行；人群和本站 3D 打印用户一致。信息增量可以是：逐层滑块 + 打印时间和耗材估算，再接到现有的成本计算器。候选。
   - **cookie cutter generator**：热度约 0（精确词），而且强季节性（圣诞前最高，今年来不及）。首页全是小工具和 App（cookiecad、bakepress、doughforge、meshcast），vextrude 也有。**能做**：和铭牌、3D 文字一样的生成器（图片或 SVG 外轮廓 → 刀刃 + 手柄边）。候选，适合明年 10 月前上线。
   - **skp to stl**：热度约 0。首页是 Convert3D、imagetostl 等大转换站。**本站做不了**：SKP 是 SketchUp 的私有格式，没有能在浏览器里本地读的开源库（竞品都是上传到服务器转换），和「文件不上传」的原则冲突。**不做**。
   - 排序建议：冻结期后先 stl dimensions（已有功能延伸），再 gcode viewer；cookie cutter 留到明年旺季前。一次 1 页，按批次规则。
   - 12-11 Jiayi 同意这个顺序，已设定时任务：12-29 冻结期复查（定 stl dimensions 方案）→ 2027-01-20 评估 gcode viewer（stl dimensions 上线不满 2 周就顺延）→ 2027-08-03 出 cookie cutter 方案（目标 9 月底前上线，赶 11–12 月旺季）。三个任务都只出方案，等 Jiayi 确认再动手。
10. 功能路线图备选（不建页）：批量转换（第一个付费候选）、网格简化（顺带解决 STL→STEP 30 万面上限）、真曲面 STEP（先研究可行性）、DWG 查看器。
11. ✅ 12-09 手机体验已用内置浏览器模拟补测（结果见看站表「产品体验（手机）」一行）。**CadHop 自己的手机结果**：/stl-to-step/ 没有横向滚动；拖放框和示例按钮在第一屏；点示例后只要 2 次点击（示例 → Download STEP），不用登录。**问题**：加载完以后预览从约 775px 开始、下载按钮在约 1,234px，都在第一屏（812px）以下，页面不会自动滚过去，用户可能以为没反应；顶部导航在手机上折成 3 行。
   - **[✅ 12-11 已上线] 小改动候选**：手机上加载成功后自动滚到预览（只改脚本，不改页面文字）。12-10：选文件或点示例加载成功后，如果预览在屏幕 60% 以下，就平滑滚到预览（系统设了「减少动态效果」时直接跳过去）；生成器页不滚。新检查 scripts/checks/mobile-reveal.cjs 在 375×812 上验证。forgent3d 的做法是把结果和下载按钮直接放进第一屏。
   - 你有空时仍建议在真手机上点一次，确认模拟和真机一致（尤其 iPhone 选文件）。
   - Similarweb 补查 FurniMesh、Meshy 时弹出人机验证（12-09），我没有替你点，这两个站的获客渠道仍是未知。
12. 回看节点（12-11 都已设成定时任务：12-29 冻结期复查、2027-01-14 工作日规律和收费判断、2027-01-26 竞品回看、2027-02-27 三个月定性复盘）：2027-01 下旬再看一次看站表里的 5 个站（sitemap 新增、定价）；2027-01 中旬 GSC 满 6 周，再看工作日 / 周末规律；**2027-02-27 做三选一判断**。

---

## 2026-12-12 网站审查（Claude Doc「CadHop 网站审查」）的落实情况

- **代码类问题已在 12-12 由另一个 CadHop 对话改完并上线**（commit b13d317 及之后 3 个，线上检查通过），细节见 docs/HANDOFF.md「2026-12-12 落实《CadHop 网站审查》」：没有 WebGL 也能转换（单独记 `nogl`，不再算打开失败）、窗口 810–1045 px 高时下载按钮也会滚进屏幕、首页拖放框标题改成通用写法、「1 triangle」和双句号、损坏/截断文件等报错换成人话、图片类 4 页加示例图、手机菜单一行横滑、页脚链到开源 stl-to-step、下载后一行「Missing something?」需求测试（匿名 `want` 计数，隐私页已同步）、sitemap 每页最后修改日期。
- 12-12 本对话补的：每日数据检查认识 `nogl`（只是信息，不报警）和 `want`（有人点就当好消息推送）；12-12 审查自己留下的测试失败数据不报警。
- **等 Jiayi 决定**（另一对话已改好、放在分支 `review-content`，按「已排名页面一次只改一处」暂不上线）：4 个页面各加一句指向 GLB 两页的内链；/stl-to-step/ 正文加一句开源说明。审查认为 GLB 两页（glb to obj 排 23、glb to stl 排 39）离首页最近，值得先给内链。
- 记为候选（冻结期后再议）：再做一两个德语页（OBJ 转 STL、STEP 查看器德语版），看一个月数据再决定——依据是仅有的 2 次点击里 1 次来自德国、德语 STL 转 STEP 页 11 次展示 1 次点击，样本很小。
- 记下来的事实：Search Console 外部链接仍是 0（SaaSHub 12-05 通过但 Google 还没算进来）；搜品牌名 CadHop 还找不到本站；Impressum 没有邮寄地址——免费阶段问题不大，**开始收费前要找懂德国规定的人确认经营者信息**（加进 1-14 收费判断时的检查项）。
- 外联跟进：最早一批外联邮件 12-06 发出，按计划 1 月初跟进一次（OUTREACH.md）。

### 12-12 晚：审查里「记下来的几件事」的解决办法和进度

| 问题 | 办法 | 进度 |
|---|---|---|
| **已排名页面的两处正文小改**（GLB 内链 + 开源说明） | Jiayi 12-12 决定一起上 | ✅ 12-12 已上线（merge review-content，线上检查通过） |
| **外部链接 0** | ① 开源仓库进 awesome 清单（**12-12 已提交** awesome-cad PR #51、Delft PR #53，等合并；另 3 个 2–3 周后）；② ~~Printables 发 3 个真模型~~ **暂停（12-13：Jiayi 没有 3D 打印机，不发只有效果图的模型；以后有机会打印再做，方案留在 OUTREACH.md）**；原计划：Printables 发 3 个真模型（Wi-Fi 二维码牌、桌面名牌、透光浮雕），说明里写用 CadHop 做的；③ 1-06 给 12-06 那批 14 封没真人回信的邮件发一次跟进；④ SaaSHub 收录等 Google 算进来 | 草稿全在 OUTREACH.md「2026-12-12 外链第二批准备」，LINKS.md 新增行（状态 草稿）。**清单提交前**：README 已改成从 GitHub 安装（npm 还没发，原来的 npm 命令会失败）；v0.1.0 Release **已由 Jiayi 发布（12-12）**。提 PR 和发 Printables 都要用她的账号，等她确认。r/3Dprinting、FreeCAD 论坛、Thingiverse 的规则这边打不开，要她自己看 |
| **搜品牌名找不到** | 给 Google 和 Bing 更明确的品牌信号 | ✅ 12-12 已上线：每页加 Organization + WebSite 结构化数据（sameAs 链到 GitHub 开源仓库和 SaaSHub）；页脚加「Made by Jiayi Shen · hello@cadhop.com」（德语待母语复核）；12-12 晚 Jiayi 定「就写 Jiayi」，页脚和结构化数据改成 Made by Jiayi / Erstellt von Jiayi（Impressum 按法律要求仍写全名）；用 IndexNow 把 25 个页面报给 Bing 等（返回 200）。品牌搜索一般要等外链和时间，1 月再看。12-13 线上核对：页脚、结构化数据 founder「Jiayi」、Impressum 全名都正确；5 个 12-12 改过的页面补了更新日期（sitemap 用 12-12），线上检查通过 |
| **德语有苗头** | 再做两个德语页，冻结期后先上一个看数据 | ✅ 已做好放在 GitHub 分支 de-pages（/de/obj-to-stl/、/de/step-file-viewer/ 含德语零件面板，26 页构建、线上检查 0 失败），**未上线**；德语句子在 de-review 文档末尾等母语复核；12-29 冻结期复查会决定先上哪一个 |
| **Impressum 没有邮寄地址** | 免费阶段不急；开始收费前要补「可送达的地址」。办法：用德国或欧盟的虚拟办公室/代收地址服务（有月费），或用自己的真实地址；**不能编造地址**。收费前请懂德国规定的人确认 | 等 Jiayi 决定，已加进 1-14 收费判断的检查项 |

## 2026-12-19 评估：要不要加 Gridfinity 生成器页（只评估，未改代码）

起因：哥飞 12-18 文章，第四届上站 Hackathon 第 2 名做的是 gridfinity stl generator（谷歌收录 10 条；作者调研时说排第一的竞品流量不小、DR 接近 0）。

**结论：不做。** 理由三条，见下面数据。

### ① 量级（Google Trends 美国 + Ahrefs 免费难度检查器，12-19 查）
| 词 | Trends 美国近 12 个月平均（同图） | Ahrefs KD | 备注 |
|---|---|---|---|
| gridfinity generator | 34（同图 hex to pantone 61、stl to step 39） | 20（要约 22 个外链域名） | 2026-01 有一个高峰，之后回落，现在和 stl to step 差不多 |
| gridfinity stl generator | 0（太小） | Ahrefs 没有数据 | 实际搜的人用的是上面的词 |
| gridfinity bin generator | 0（太小；12 月底刚冒头） | 24（约 27 个外链域名） | |

- 5 年图（参照 pizza calculator）：gridfinity generator 5 年平均只有 3，主要是近一年才起来的词。
- 用 hex to pantone 当参照粗算，美国每月大约一两千到三千次搜索；这个参照词本身在下降，**可信度一般**。不是季节词，但 2026 年 1 月有个尖峰（圣诞拿到打印机的人多）。

### ② 首页谁在排（Google 美国，三个词首页基本一样，都有 AI 总结）
| 名次 | 页面 | DR / 外链域名 / 估算流量 | 注册时间 | 实际试用 |
|---|---|---|---|---|
| 1 | gridfinitygenerator.com/en | DR 40 / 861 个 / 1.4 万 | 2024-07 | 盒子、底板、按导入的 STL 挖槽、组合；导出 STL / STEP / GLB（没有 3MF）；免费，登录后能存模型，有付费档 |
| 2 | gridfinitylayouttool.com/gridfinity-generator | DR 35 / 4 个 / 846 | **2026-01**（一年内新站） | **浏览器本地生成、离线可用**；参数极全（半格、6 种底座、隔格、挖槽、标签、地板插件、按打印床自动切底板）；导出 **STL / STEP / 3MF**；免费、无广告、无账号；十几种语言；还有抽屉布局规划、AI 助手、社区设计 |
| 3 | gridfinity.perplexinglabs.com | DR 40 / 125 个 / 1,200 | — | 基于 gridfinity-rebuilt，参数全，点「Render」在服务器上生成；Ko-fi 捐助、可下单买成品 |
| 其后 | gridfinity.bouwens.co（Gridfinity Creator，开源，STL/STEP）、gridfinitygen.com（2026-01 新站）、buildcad.ai、tools.creative3dp.com、Google Play 上的 App、reddit、YouTube（CNC Kitchen「免费 AI 工具自动生成 Gridfinity 盒子」）、gridfinity.tools、gridfinity.xyz | | | |

另外：Meshy（meshy.ai，大站）已经做了 /3d-tools/gridfinity-generator/，十几种语言，同样主打「浏览器本地生成、不上传、免费」。

**注意**：文章里说的「排第一的竞品 DR 接近 0」现在不成立——现在排第一的是 DR 40、861 个外链域名的老站。文章说的可能是比赛时期的情况或别的词。小站能排上来的证据倒是有：gridfinitylayouttool.com 和 gridfinitygen.com 都是 2026 年 1 月才注册的。

### ③ 我们能多给什么（信息增量）
原来设想的三个卖点，**首页第 2 名已经全有了**：浏览器本地生成（它还能离线）、参数更全（它比我们能做的多得多）、直接导出 3MF（它有 STL / STEP / 3MF）。Meshy 也在讲「不上传、免费」。剩下能想到的差别（和 CadHop 其他工具互链、页面更轻）都不构成「比首页前几名多给什么」。

按哥飞的规则「写不出比首页前几名多给什么，就不做」：
1. **没有信息增量**：第 2 名是一年内新站，功能、语言、免费程度都超过我们短期能做的。
2. **赛道已经挤满**：首页 10 个结果里有 6～7 个专门的生成器（含开源项目和 Meshy 这样的大站），还有 AI 总结；做一个功能更少的版本，排不上去。
3. **和「一个页面一个词、做精品」冲突**：要做到不比第 2 名差，得做半格、底座、隔格、标签、挖槽、切底板、3MF 多色……是一个独立产品的工作量，不是 CadHop 的一个内页；而且现在还在冻结期，排队的是 stl dimensions 和 gcode viewer。

**什么时候可以重新看**：如果 Gridfinity 出现首页前几名都没覆盖的细分需求（例如某个新标准、某种新的插件格式，搜索量起来、首页只有论坛和视频），再按老词流程查一次。普通的 bin / baseplate 生成器不做。

## 2026-12-20 老站带新站：/obj-to-stl/ 加一条到 skpolder.com 的链接
- /obj-to-stl/ 新增一小段「OBJ files from SketchUp」：本页不读 .skp，先从 SketchUp 导出 OBJ；如果收到 SketchUp 2021 及以后存的 .skp、自己用 SketchUp 2017 打不开，用 [SKP Older](https://skpolder.com/) 在浏览器里转成 2017 格式。全站只有这一处，不放页头页脚（避免像链接网络）。`scripts/build.mjs` 的 OWN_LINKS 白名单加了 https://skpolder.com/。不算新页面，不违反冻结期。

## 2026-12-20 三个新页已做好（都在分支上，没上线）

Jiayi 12-20：建议加的页面先做好；cookie cutter 不等 8 月，提前上线先积累（她的理由：新页要几个月才能被收录、排上来，淡季也有生日、复活节、万圣节的需求）。

| 顺序 | 页面 | 分支 | 主词（Trends 美国 12 个月，同图 stl to step = 66） | 比首页竞品多给什么 | 测试 |
|---|---|---|---|---|---|
| 1 | /stl-dimensions/ | `stl-dimensions`（69990a0） | stl dimensions 54（stl volume 23） | 竞品只给尺寸，或尺寸 + 体积 + 表面积；我们另外有**能不能放进 10 款常见打印机**（放得下 / 要侧放 / 太大，以及缩到多少能放下）、按材料和填充率估克数和米数、模型是否封闭的提示 | test-measure 13 项、checks/measure.cjs 电脑 + 手机通过 |
| 2 | /gcode-viewer/ | `gcode-viewer`（48a97f9） | gcode viewer（首页：NC Viewer、gcode.ws、printpal、imagetostl、Meshy、Tripo…） | **直接打开 Bambu Studio / OrcaSlicer 的 .gcode.3mf**（多盘可切换）；按层看、只看一层、按类型着色和隐藏、空走、显示切片软件写的时间和耗材 | test-gcode 42 项、checks/gcode.cjs 通过 |
| 3 | /cookie-cutter-generator/ | `cookie-cutter`（a647bd3） | cookie cutter generator（首页：cookiecad、bakepress、doughforge、meshcast、vextrude） | 内置 6 种形状或上传自己的图（PNG/JPG/SVG），刀壁、高度、加强边可调，饼干尺寸按你填的数出来；一个封闭实体，STL/3MF/OBJ | test-cookie 17 项、checks/cookie.cjs 通过 |

打印机尺寸（stl-dimensions 用）都对照了厂家参数（Bambu Lab wiki、Prusa FAQ、Creality / Elegoo / Anycubic 商品页），12-20 核对。

**上线规矩不变**：一次一页，上一页被收录、有展示后（约 2 周）再上下一页；德语两页（`de-pages` 分支，等母语复核）也排在这个队里，12-29 冻结期复查决定先上哪个。

**合并每个分支时要做的**：
1. rebase 到最新 main，`npm run build` 没有报错。
2. `node scripts/stamp-updated.mjs`（新页会提示 changed since stamped），提交 src/updated.json。
3. stl-dimensions 分支改了 functions/api/e.js（允许新事件 `measure_edit`）；合并后要在每日数据检查的定时任务里加一句这个事件的含义。
4. gcode-viewer 和 cookie-cutter 是生成器页：打开文件 / 生成会记成 `open gen:gcode`、`open gen:cookie`；G-code 页的「试一个示例」也会记一次 `open gen:gcode`（另有 `sample gcode`），看数据时要减掉。
5. 合并后跑线上检查（GitHub Actions），在发布记录里记一行，提交 IndexNow 和 GSC 的编入索引请求。

## 2026-12-21 第六轮选题筛查的两条线索（只评估，未改代码）

**线索一：step to dxf（STEP 零件导出 2D DXF 轮廓，给激光 / 数控）——现在不做，记为候选。**
- 量太小：同图 hex to pantone 贴近零，估算每月不到 100 次；「涨 40%」是在很小的基数上涨。按「一个页面一个词、做精品」，带不来多少访客，排队也排在已做好的三页和德语页后面。
- 技术上可行，但有一个限制要先说清：CadHop 打开 STEP 后得到的是三角网格。可以在某个高度把零件「切一刀」，导出那一层的轮廓（板件、法兰这类零件正好是激光要的形状），但圆弧会变成很多小直线段，有的 CAM 软件更喜欢真圆弧。真正保留圆弧要直接用 STEP 的曲面算截面，工作量大很多。
- 线索里建议先测免费转换器（拿真实 STEP 在两三个转换器跑一次）：这一步要把文件上传到第三方网站，等 Jiayi 同意再做；而且就算它们出的都是三维线框、没法直接切，量仍然不到每月 100 次，所以现在不值得花这个工夫。
- 什么时候重看：Trends 上 step to dxf 涨到和 stl dimensions 一个量级，或者 /step-file-viewer/ 等页面的「Missing something?」里有人要 DXF（以后可以加一个 DXF 选项来测需求，冻结期后再议）。

**线索二：3MF 文件查看 / 3MF 和 STL 互转——已经有了，不另加页。**
- CadHop 已上线 /3mf-to-stl/（含德语 /de/3mf-to-stl/，会算进 Bambu Studio 的缩放）、/stl-to-3mf/，/stl-viewer/ 也能直接打开 3MF。三个查询上升，正好是这几页的需求，不用新页。
- 唯一没有专门页面的是「3mf file viewer」。现有页面已经能看 3MF，另做一页和 /stl-viewer/、/3mf-to-stl/ 抢同类词，按规矩不做；以后如果 GSC 里这几页大量拿到「3mf viewer」类查询，再考虑在 /3mf-to-stl/ 的标题或说明里补上「查看」。

**12-21 Jiayi 确认的上线顺序（英语优先，德语等复核）**：12-30 前后 /stl-dimensions/（12-29 复查通过才上）→ 1-13 判断 /gcode-viewer/ → 1-27 判断 /cookie-cutter-generator/ → 2 月中 /de/obj-to-stl/（德语复核材料：docs/de-review-2026-12-21.md，已交给 Jiayi）→ 2 月底以后 /de/step-file-viewer/（先看德语首页数据，避免两页抢「STEP-Viewer online」）。对应定时任务已改到 1-13、1-27；上一页不满 2 周或没收录时会自动顺延一周。

## 2026-12-21 德语母语复核回来了，已全部采纳（在分支上，没上线）

原件存在 docs/de-review-2026-12-21-reviewed.md。

| 分支 | 内容 | 什么时候上 |
|---|---|---|
| `de-text-fixes`（f9774f1） | 已上线德语页的文字：WebGL 提示、两个「Fehlt Ihnen etwas?」按钮、点击后的感谢语、三条报错（文件损坏 / 图片打不开 / 内存不够）、/de/stl-to-step/ 关于孔径的那条 FAQ。页脚「Open Source」保留原句（复核的条件是许可证确认开源，stl-to-step 是 MIT） | 冻结期过后（12-29 复查之后）。合并前先 rebase；合并后跑 `node scripts/stamp-updated.mjs`（/de/stl-to-step/ 内容变了）、线上检查 |
| `de-pages`（c75cd9f，已 rebase 到 de-text-fixes 上面） | /de/obj-to-stl/、/de/step-file-viewer/ 两页按复核改完；零件面板 7 条德语文字；标题 48 / 58 字符。唯一一处二选一：查看器「不能两点测距」那句用了复核给的备选「Außenmaße entlang der drei Modellachsen」，和全页「Breite × Tiefe × Höhe」一致 | 按 12-21 上线顺序：2 月中 /de/obj-to-stl/，2 月底以后 /de/step-file-viewer/（de-pages 合并时会带上 de-text-fixes，所以要先合 de-text-fixes） |

测试：单元测试全过；本地全站线上检查 0 失败（零件面板导出提示的检查已跟着新句子改）。

## 2026-12-22 展示 4 天归零（12-16～19）的背景

- 周记（docs/WEEKLY.md 12-21）：12-13～19 展示 166（上周 568），12-16～19 每天 0；网站能打开、没有 noindex、没有人工处罚、仍有 23 页收录。
- 同期 Google 在调排名：12 月核心更新 12-02 开始、12-18 结束（Google 12-17 才公布开始日期）；12-08～09 还有一次反垃圾更新；1 月核心更新已预告。GeoUnpack 12-09～15 也同样掉到每天个位数。
- 结论：先不改页面（冻结期本来就到 12-29）。12-28 周记和 12-29 复查看：核心更新结束后展示有没有回来。仍是 0 → 用 GSC 网址检查看首页和 /step-to-stl/ 的抓取与索引状态，再定。

## 2026-12-26 两条日本线索评估（第七、八轮选题）：现在都不做

**线索一：日语 DXF 查看页。结论：不做，放到 2-27 三个月复盘再议。**
- 前提不成立：线索说“先拿日文 DXF 在现有查看器里打开”，但 CadHop **没有 DXF 查看功能**（12-11 已确认：全站只有 3D 格式，没有 dwg/dxf 页）。要做就是从零做一个 2D 查看器，不是加一页。
- 工作量：2D 图纸渲染（可用 MIT 的 dxf-parser，渲染要自己接）；旧图纸里的日文：R2004 及以前的 DXF 按 $DWGCODEPAGE（日文图一般是 ANSI_932，即 Shift-JIS）存文字，要单独解码；图纸常用的 SHX 字体浏览器里没有，只能用系统字体近似；还要新开 /ja/ 语言区，日语页需要找日语母语者校对（和德语一样）。
- 和本站方向：CadHop 的访客是 3D 打印和 3D CAD 用户，2D 建筑图纸是另一群人。
- 排期：上线队列已经排到 2 月底（stl-dimensions → gcode → cookie → 两个德语页），一次一页。
- 如果 2-27 复盘把本站归为“重点发展”，第一步是半天的技术试验：dxf-parser + 三张带日文标注的真实 DXF（新旧版本各有），能正确显示日文再谈页面。

**线索二：JWW 查看和转 DXF。结论：不做，并入第 8 条（12-10 的 JWW 候选），排在线索一后面。**
- 新查到：有两个 MIT 许可、编译成 WebAssembly 的解析库（npm 的 jww-parser；ezjww，Rust 写的，能读 JWW/JWS、导出 DXF），浏览器里本地跑是可能的。
- 新风险：Jw_cad 2025-06 的 v10.01 为了支持 Unicode（UTF-16）大改了源代码（窓の杜 2025-06-24），新版存的 JWW 这两个库读不读得了要实测。
- 仍未知：JWW 格式本身的使用条件；转 DWG 仍做不到（要商业库）。
- 单个词的量很小（第一名转换页每月约 58 次访问），和线索一一样要新开日语区。

## 2026-12-26 GEO 自查（按大罗 12-24 分享；嘉宾经验，不是哥飞实测）

冻结期到 12-29：下面写法类的改动全部排到冻结期之后，而且按“排名页一次只改一处”的规矩分批。不为 GEO 加页面。

| # | 检查项 | 结果 | 证据 | 建议动作 | 要 Jiayi 操作 |
|---|---|---|---|---|---|
| 1 | robots.txt 和拦截爬虫 | 过（12-26 Jiayi 在 Cloudflare 后台确认：屏蔽 AI 爬虫的开关是关的） | 线上 robots.txt 只有 `User-agent: * / Allow: /` 和 sitemap，没有任何 AI 爬虫被屏蔽，也没有 Cloudflare 托管的 robots 内容；代码里没有按 UA 拦截的逻辑（functions/ 只有统计接口 e.js）；用抓取工具取页面正常返回 | 请在 Cloudflare 后台看 cadhop.com 的「AI 爬虫」相关开关（Security › Bots 里的 Block AI bots / AI Crawl Control），没开就保持；开了就关掉（本站没有保密内容） | ✅ 已看，不用改 |
| 2 | 正文在不执行 JS 的 HTML 里 | 过 | 静态站。抽查首页、/stl-to-step/、/step-file-viewer/、/3d-text-generator/、/3d-print-cost-calculator/、/lithophane-maker/、/de/stl-to-step/：H1、开头说明、全部 FAQ 答案（24 页逐条比对，0 条缺失）、对照表都在 HTML 正文里，FAQ 没有折叠（页面里 0 个 details） | 无 | 不要 |
| 3 | 正文第一句说清做什么 | 大部分过；4 页不过 | 14 个英文转换和查看页都以“This X converter/viewer …”开头并列出格式。不过：/png-to-stl/（“Drop a logo…”，没说是什么工具）、/3d-text-generator/（以问句开头）、/3d-print-cost-calculator/（“Drop your model…”）、/3d-name-plate-generator/（一长串操作）。4 个德语页以问句开头（刚经过母语复核）。12-05 发现的“19 页重复工具选项文字”已在 12-06 解决：选项面板放进了 `<template>`，不再算正文 | 改写建议见下方 | 确认改写文字 |
| 4 | 卖点有数字和适用范围 | 部分不过 | 文案整体很具体，基本没有“快、安全、最好”。问题有两处：① 4 个标题写“Unlimited”（首页、3mf-to-stl、obj-to-stl、stl-to-obj），3 个描述和拖放框写“no limits”，但 STEP 导出上限是 30 万个三角面；② 拖放框写“a few hundred MB usually works in a desktop browser”，仓库里**没有大文件实测记录** | 见下方第 4 项 | 确认措辞；手机实测要她 |
| 5 | 关键事实不只在图片或折叠里 | 过 | 支持格式、STEP 30 万面上限、不上传都是拖放框下的纯文字；“保留/丢失”是 HTML 表格；隐藏的只有选文件后才出现的操作控件 | 无 | 不要 |
| 6 | 结论旁边有出处 | 不过 | 24 页里只有 2 页有站外链接（stl-to-step 链到自己的开源仓库、obj-to-stl 链到 skpolder），都不是出处 | 冻结后挑带硬事实的句子补出处，一次一页：glTF 用米（Khronos glTF 2.0 规范）、3MF 内置毫米（3MF 联盟规范）、STEP 是 ISO 10303、PrusaSlicer/Bambu Studio 能直接打开 STEP/OBJ（官方帮助页，德语复核材料里已有链接） | 不要（上线前给她看） |
| 7 | 自排第一的榜单 / alternative 对比页 | 过（没有） | 24 个页面里没有“best/top/vs/alternative”页 | 无；以后要做对比页时按“分场景、写短板、不给总排名”写 | 不要 |
| 8 | 真实用户问题和 AI 来源访问 | 有问题词；AI 来源 0 | GSC 近 90 天（12-26 在她 Chrome 里只读）问句：how to convert stp to stl（4 次展示，第 81 名）、how to open stl（2）、what do i need to open a step file（1）、how to convert gltf to stl（1）、how to online stl viewer（3，第 5 名）；另有 stl bearbeiten online（4，本站不能编辑 STL，不要去接）。D1 上线以来的来源：utm:libguide 10、bing.com 6、google.com 4、baidu 2 等，**没有 chatgpt.com / perplexity / claude.ai / gemini**（utm:claude-review 是我们自测） | 用上面前 3–4 个问句做第 6 步验证（改完隔一周，无痕窗口每个平台问 5–10 次） | 验证提问最好她在无痕窗口做 |

**第 3 项改写建议（冻结后，一次一页）：**
- /png-to-stl/：This PNG to STL converter turns a logo, icon or silhouette into a solid 3D shape for a keychain, sign or wall art, right in your browser.
- /3d-text-generator/：This 3D text generator turns a word or name into a printable STL: type it, choose a font, letter height and depth, and download.
- /3d-print-cost-calculator/：This 3D print cost calculator estimates filament, electricity and failed-print cost from your model or from the grams your slicer shows.
- /3d-name-plate-generator/：This name plate generator makes a printable STL desk name plate or name tag (with optional key ring hole) from one or two lines of text.
- 德语页暂不动（刚复核过，改了要再复核）。

**第 4 项建议：**
- 先实测，再写数字：在桌面 Chrome 上分别打开约 50 MB、200 MB、500 MB 的 STL 和一个大 STEP，记录能不能打开、用了几秒；手机（iPhone）再试 50 MB 和 200 MB。测完把拖放框那句改成实测值，例如“tested: a 200 MB STL opens in about N s in desktop Chrome”；测不过就删掉“a few hundred MB”。桌面部分我可以在本地用无头浏览器先测，手机要她。
- “no limits” 的真实含义是“不限次数、不用注册、没有每日额度”，拖放框和描述里改成这个说法，并保留“STEP export: up to 300,000 triangles”。4 个标题里的 “Unlimited” 是排名页标题，**先不动**，等 GSC 稳定后再单独评估。
- 各格式现状（只写已确认的）：全部在浏览器本地处理，文件不发到服务器（统计接口只记事件名、来源和页面路径）；STEP/IGES 第一次要下载约 7 MB 的 CAD 模块；STEP 导出上限 30 万个三角面；STL/3MF/OBJ/GLB 没有写死的大小上限，实际受浏览器内存限制（未实测）。

## 2026-12-26 大文件实测 + 两个分支（都没上线）

**实测**（本地无头 Chromium 158，2 核 / 8 GB 的 Linux 容器，没有显卡、软件渲染；真实电脑有显卡会更快。脚本和原始结果在工作区 work/bigfile，不在仓库里）

| 文件 | 大小 | 三角面 | 打开 | 用时 |
|---|---|---|---|---|
| 二进制 STL | 50 MB | 100 万 | 能（3 次） | 1.2–1.6 秒 |
| ASCII STL | 50 MB | 22 万 | 能 | 0.9 秒 |
| 二进制 STL | 200 MB | 400 万 | 能（5 次） | 3.7–4.9 秒 |
| OBJ | 157 MB | 400 万 | 能 | 7.7 秒 |
| 二进制 STL | 500 MB | 1000 万 | 能（2 次） | 9–11 秒 |
| 二进制 STL | 1 GB、2 GB | 2000 万、4000 万 | 各 1 次能打开 | 只测 1 次，不算可靠 |
| 真实 CAD 的 STEP | 0.44 MB（18 个零件） | | 能 | 1.7 秒（手头没有更大的真实 STEP，没下载） |
| 本站自己导出的面片 STEP | 23 MB 能（27 秒）；36 MB **不能** | | | 报「no solids or surfaces found」 |

导出：50 MB STL → 3MF 15.8 秒（7.4 MB）、→ OBJ 14.7 秒（414 MB）；200 MB STL → 3MF 66.6 秒（导出时页面卡住不动）、→ OBJ **失败**（内存不够，提示是我们写的那句大白话）。

没测：手机、Safari、Firefox、真显卡、大的真实 STEP、500 MB 以上的导出。

**结论**：拖放框那句「a few hundred MB usually works in a desktop browser」对**打开** STL/OBJ 成立（500 MB 两次都打开）。可以写成实测数字的：「a 200 MB STL (4 million triangles) opens in about 5 seconds in desktop Chrome」。导出要另说：200 MB 转 OBJ 会失败。手机还要 Jiayi 实测（50 MB、200 MB 各一个）。

**实测发现的线上 bug：STL→STEP 在约 10 万个三角面以上导出失败**
- 现象：7.8 万面以下正常；10.2 万面（5 MB 的 STL）和 22 万面都报「Export failed: Maximum call stack size exceeded」。页面上写的上限是 30 万面，实际到不了。
- 原因：src/app.js 合并零件时用了 `push(...数组)`，数组太大就溢出，而且发生在「超过 30 万面」的友好提示之前。
- 修复已做在分支 `fix-step-export-large`（ea31fa8，只改一行）：10.2 万面导出 96 MB 的 STEP（4.5 秒）、22 万面导出 210 MB（8.9 秒）、100 万面正确提示超过 30 万面；单元测试全过，本地全站检查 0 失败。**✅ 12-26 Jiayi 确认，已上线（main ff0e834）：线上 app.js 已是新代码，线上全站检查通过。**
- 另一个较小的问题（没修，记着）：本站导出的大 STEP（36 MB 以上）自己的 STEP 查看器读不回来。真实 CAD 软件能不能读，要拿 FreeCAD 试。

**分支 `geo-copy`（3a68eb8，12 个提交，一处一个，冻结期后一次上一处）**
- 4 页开头第一句：png-to-stl、3d-text-generator、3d-print-cost-calculator、3d-name-plate-generator。
- 「no limits」→「no sign-up, no daily limit」：拖放框一句 + 3mf-to-stl、glb-to-stl、jpg-to-stl 的描述。标题里的 Unlimited 和德语都没动。
- 出处链接 2 处（已打开核实）：glb-to-stl 的「metres」→ Khronos glTF 2.0 规范；stl-to-3mf 的 unit="millimeter" → 3MF 联盟核心规范。配套改了 build.mjs 的外链白名单（要和这两处一起上）。
- 没做：step-file-viewer 的 ISO 10303 出处（那句在 FAQ 里，FAQ 不支持链接）。lithophane-maker 自己的拖放框提示 12-26 Jiayi 说改，已加一个提交（3a68eb8，分支现在 12 个提交）。
- 单元测试全过，本地全站检查 0 失败。

## 2026-12-26 A 线转来的两个内页线索：都不加新页

GSC 近 90 天（12-26 只读）：
- GLB/glTF 一组一共约 33 次展示、0 点击。排得最好的是 gltf to stl（4 次，第 14 名）、how to convert gltf to stl（第 14 名）、glb to obj converter（5 次，第 23 名）；convert glb to stl 5 次、第 39 名；主词 glb to stl 只有 1 次、第 66 名。
- gridfinity、bin、baseplate 相关查询：0 条。生成器类（3d print text、3d qr code、nameplate）都在 70–94 名。

**1. Gridfinity 生成器：维持 12-19 的结论，不做。** 新线索没有带来新的差异点证据：
- 「和名牌/标签打通」只是在盒子上加字，gridfinitygenerator 等已有标签槽，算不上别人没有的东西。
- 「按工具轮廓挖凹槽」是 tooltrace.ai 的整个产品（拍照识别轮廓），要做好是一个独立项目，不是一个内页。
- 本站自己的生成器页现在都排在 70 名以后，新站再进一个 5 家以上专门站挤着的词，没有胜算。

**2. glb to stl：这页 11-27 就上线了（/glb-to-stl/），不是新页。** 线索里的三个差异点对应的是给现有页加功能：
- 按毫米设定尺寸：部分已有（米自动换算成毫米、比例选项、导出前显示尺寸）；「输入目标长度 X mm」这个没有，工作量小。可以和 stl-dimensions 页的尺寸面板共用。
- 贴图转多色 3MF（给拓竹 AMS）：没有，工作量中等偏大（贴图颜色要量化成几种、按面分配，写进 3MF 的颜色/材料；拓竹和 Prusa 读多色 3MF 的方式不同，要拿真实切片软件验证）。这是三个里唯一别人少有的，值得作为功能候选。
- 自动修成封闭模型：没有，网格修复很难做对，暂不做；页面 FAQ 已经如实写了「AI 生成的模型切不了片怎么办」。
- 建议：不排进新页队列。等 12-29 复查后、展示恢复了，再把「输入目标尺寸」和「多色 3MF」作为这页的功能升级单独评估（先做半天技术试验：一个带贴图的 GLB → 4 色 3MF，在 Bambu Studio 里打开看颜色对不对；这一步需要 Jiayi 或有 Bambu Studio 的人帮看）。这页的描述和出处链接在 geo-copy 分支里已有两处改动，功能升级要排在它们之后，一次只动一处。
