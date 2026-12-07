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
