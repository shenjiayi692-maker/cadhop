外链总表见 docs/LINKS.md

# CadHop 推广材料（2026-12-01）

用法：这里的英文都可以直接复制粘贴。每个链接都带了来源标记（`?utm_source=...`），以后在每日数据里能看到是哪条渠道带来的访问。

先说一个实际情况：搜索时发现，"在浏览器里转换、不上传文件"已经不是 CadHop 独有的卖点了。3daistudio.com、wavespeed.ai、stepstl.com、meshanalyzer.app 等网站最近都在这么说。所以下面的文字不说"唯一"、"最好"，而是讲具体能做什么：不用注册、可以打开装配体、能导出 STEP、能把图片变成 STL、有德语版。

---

## 一、Reddit（等你的账号能登录再做）

我这边搜索不到 Reddit，用浏览器打开也被拦截了，所以没法替你挑具体的帖子。等账号恢复后，按下面的方法做：

**1. 先查账号为什么登不上。** 如果是忘了密码，直接重置。如果提示账号被封或被限制，先别注册新号去发链接：新号发链接很容易被当成广告，整号被封。

**2. 每周花 10 分钟找帖子。** 打开下面的搜索链接（已经按"最新"排序），挑最近 1–2 周、还没有好答案的提问：
- https://www.reddit.com/r/3Dprinting/search/?q=step+to+stl&sort=new&restrict_sr=1
- https://www.reddit.com/r/3Dprinting/search/?q=3mf+to+stl&sort=new&restrict_sr=1
- https://www.reddit.com/r/FreeCAD/search/?q=stl+to+step&sort=new&restrict_sr=1
- https://www.reddit.com/r/fusion360/search/?q=stl+to+step&sort=new&restrict_sr=1
- https://www.reddit.com/r/BambuLab/search/?q=3mf+stl&sort=new&restrict_sr=1

**3. 几条规矩（来自知识库里的 Reddit 经验文章）。**
- 先正常回答问题，链接放在最后，当作"顺便一提"。
- 一天最多回 2–3 帖。
- 先用这个号在这些版块里正常评论几次，攒一点积分（karma），再开始带链接。
- 不要每条都复制同一段话，按对方的问题改几个词。
- 说明这是你自己做的工具（例如 "I made this"）。Reddit 用户反感隐瞒身份的推广。

**4. 回复模板**（按对方问题挑一个，改一两句）：

**A. "STEP/STP 怎么转 STL？"**
> If you don't have CAD installed: Bambu Studio and PrusaSlicer can import STEP directly, so you may not need to convert at all. If you do need an STL (older slicer, print service), I made a free browser tool for this: https://cadhop.com/step-to-stl/?utm_source=reddit — the file is converted on your computer, nothing is uploaded. Pick "Fine" mesh quality for small round parts. Assemblies keep every part in place.

**B. "3MF 怎么转 STL？"**
> Easiest if you have the slicer: open the 3MF in Bambu Studio / OrcaSlicer and use File → Export → Export as STL. If you don't have it installed (or you're on a work PC), https://cadhop.com/3mf-to-stl/?utm_source=reddit does it in the browser without uploading the file. Note STL drops colours and slicer settings — export GLB if you want to keep colours.

**C. "STL 怎么转 STEP，好在 Fusion/SolidWorks 里改？"**（这条一定要讲清楚局限）
> Honest answer: no converter can turn an STL back into smooth editable CAD — the curves are gone, it's only triangles. What you can get is a faceted STEP: it opens in Fusion/SolidWorks/Onshape, you can measure it, cut it and use it as reference. For that I made https://cadhop.com/stl-to-step/?utm_source=reddit (free, runs in the browser). Keep the mesh under ~300k triangles. For real editable geometry you'll have to remodel the feature you want to change.

**D. "没有 CAD 软件，怎么打开/看 STEP 文件？"**
> https://cadhop.com/step-file-viewer/?utm_source=reddit opens .step/.stp/.iges in the browser, shows the size in mm and lets you export STL/3MF if you want to print it. Nothing is uploaded, so it's fine for supplier or client parts. FreeCAD is the free desktop option if you need to edit.

---

## 二、工具目录 / 资源清单（加外链）

做法：注册账号，填好表，点提交。每个目录都可以用下面"通用介绍"里的文字。

| 优先级 | 去哪里 | 怎么做 | 说明 |
|---|---|---|---|
| 1 | **AlternativeTo**（alternativeto.net） | 登录 → Suggest new application。提交后，在 Online 3D Viewer、3D Viewer Online、STP Viewer、CAD-Viewer.com 这几个页面点 "Suggest alternative"，把 CadHop 加进去 | 找"某某工具的替代品"的人会看到。它的同类列表里已经有好几个在线 3D 查看器，说明会收录这类工具 |
| 2 | **GitHub 资源清单**（暂不行，见下方进度） | 给 ad-si/awesome-fabrication 的 Viewer 或 Converter 部分、ad-si/awesome-3d-printing 的 Online Tools 部分各提一个修改请求，只加一行 | 有 500 多个 star 的老清单，但最近两年更新少，可能很久没人合并。**要用你的 GitHub 账号提交**，你同意的话我来起草这一行和说明 |
| 3 | **10015.io** | 填表提交 | 综合在线工具目录，免费提交（toools.design 不对口，已划掉） |
| 4 | **SourceForge / Slashdot 软件目录** | 作为软件开发者免费建一个产品页 | 这两家的"Online 3D Viewer 的替代品"页面里有同类工具 |
| 5 | **Product Hunt** | 发布一次 | 当天能来一波访问，之后会回落。等首页文字和截图都满意了再发 |

### 提交进度（2026-12-01）

| 目录 | 状态 |
|---|---|
| AlternativeTo | ✅ 已提交（用 Jiayi 已登录的 shen-jiayi 账号）。资料全部填好：介绍、英语和德语、免费、网页版、6 个标签、图标、截图、给审核员的说明；并添加了 5 个对标工具（Online 3D Viewer、3D Viewer Online、CAD-Viewer.com、STP Viewer、A360 Viewer）。在免费队列里排队，网站说明队列有几千个、不保证什么时候审（geounpack 等已等 17 天）。付费加速（$19/$39）没有买。 |
| SourceForge（同一个产品页也会出现在 Slashdot） | ✅/? 12-01 表已填完、同意框已勾、已点提交；随后出现图片人机验证，由 Jiayi 完成。是否提交成功以 hello@cadhop.com（转发到 Gmail）收到的 SourceForge 邮件为准。介绍、名字、邮箱、分类 3D Viewers、免费、网页版、图标都已填。 |
| 10015.io（不是 10015.tools） | ✅ 12-01 已提交（Jiayi 登录后由 Claude 填完）：分类 Design + Productivity，标签 3D 及 3D Printing、File Converter、CAD、STL，免费；删掉了网站自动抓错的 GitHub 链接（指向别人的 occt-import-js 项目）。免费队列排第 7,866 位，网站说可能要几个月。付费加速（$9.99 / $29.99 带外链）没买。 |
| toools.design | ✗ 不提交：这是给网页和 UI 设计师的工具目录，CadHop 不对口（原清单列错了）。 |
| GitHub awesome-fabrication / awesome-3d-printing | ✗ 暂不提交：两个清单都要求项目至少 4 个月大，而且有别人写过的文章或讨论帖。最早 2027 年 4 月再看。 |
| Product Hunt | 暂不做：等首页文字和截图更完善再发。 |

**不建议做**：花钱买"一次提交 50 个目录"的服务，或者提交到 AI 工具目录。CadHop 不是 AI 工具，会被拒，也带不来对口的人。

### 通用介绍（复制用）

**名称**：CadHop
**网址**：https://cadhop.com/?utm_source=directory
**一句话**：Free online 3D file converter and viewer — STEP, STP, IGES, STL, 3MF, OBJ, GLB. Runs in your browser; files are never uploaded.

**简短介绍（约 50 词）**：
> CadHop opens and converts 3D files in the browser: STEP/STP, IGES, BREP, STL, 3MF, OBJ and GLB, plus PNG/JPG to a printable STL relief. See the model in 3D with its size in mm, then download STL, 3MF, OBJ, GLB or STEP. No signup, no file limit, and files never leave your computer.

**详细介绍（约 100 词）**：
> CadHop is a free set of 3D file tools for people who need a quick conversion without installing CAD software. Drop a STEP or STP file from a supplier and get an STL for your slicer, with a choice of mesh quality; turn a Bambu Studio or PrusaSlicer 3MF into STL; save an STL as a faceted STEP that opens in Fusion, SolidWorks or FreeCAD; or turn a logo or photo into a relief or lithophane STL. Assemblies keep every part in place. Everything runs locally with WebAssembly (Open CASCADE), so client and unreleased parts stay on your machine. Available in English and German.

**分类 / 标签**：3D viewer, CAD file converter, 3D printing, STEP, STL, 3MF, file converter, web app
**价格**：Free
**平台**：Web（电脑和手机都能用）

---

## 三、3D 打印论坛（Bambu Lab、Prusa、Printables）

这次搜到的相关帖子大多已经是一两年前的。回复旧帖在论坛里叫"挖坟"，带链接的话很容易被当成广告，所以**不建议回旧帖**。只有下面一个比较新，可以考虑：

- **Bambu Lab 论坛 "Best way to convert a .stl file into a .step file?"**
  - 链接：https://forum.bambulab.com/t/best-way-to-convert-a-stl-fileinto-a-step-file/75293
  - 最近一条回复是 2026 年 3 月，有人在里面推了自己的转换工具，帖子还算活跃。
  - 可以用上面的模板 C 回复，但要先讲清楚局限（STL 变不回可编辑的曲面），再放链接。
  - 优先级低：已经有人在帖子里推过类似工具了。

**更有效的做法**：在 Bambu Lab 论坛（forum.bambulab.com）和 Prusa 论坛（forum.prusa3d.com）右上角搜 "3mf to stl"、"step to stl"、"open step"，按最新排序，每周看一次。遇到最近几天的新问题就用上面的模板回答，链接改成 `utm_source=bambuforum` 或 `utm_source=prusaforum`，方便在数据里区分。两个论坛都需要注册账号，新账号刚开始发链接可能要等管理员审核。

---

## 四、为什么值得做、什么时候看效果

- 按《出海网站实操手册》路线一第 5 步：找到原来提问的人，用他自己的场景演示一次，再把工具提交给相关的资源清单。上面三部分对应的就是这两件事。
- 效果看每日数据里 view 事件的来源一栏：出现 reddit、directory、bambuforum 之类，就说明那条渠道带来了访问。两到三周后对比一次，哪条带来的人会真的打开文件，就多做哪条。

---

## 五、推广与外链执行计划（2026-12-02 起，约 4 个月）

### 依据（哥飞知识库，按日期）

- **时间分配**（2024-08）：挖需求 40%、开发 20%、推广 40%。产品上线后最常见的问题是只开发不推广。
- **外链要持续做**（2025-12）：多数关键词持续加外链三四个月才开始见效。新词可以快一些，"step to stl" 这类老词要接受平台期。
- **nofollow 外链也有用**（2024-08）：论坛、Reddit 的链接多是 nofollow，也值得做。
- **内页也要外链**（2025-04「链接分布多样性」、2025-12）：外链尽量指向具体工具页（/step-to-stl/、/stl-to-step/ 等），不要都指向首页。
- **2026-03 谷歌更新**先清操纵性外链：不买外链，不用"一次提交 50 个目录"的服务。
- **Reddit**（2024-07、2024-09）：多数大版块禁止营销；新号先靠普通评论和发帖攒积分（karma），再带链接。r/SideProject、r/IMadeThis 这类版块允许展示自己做的东西。
- **Product Hunt**（2024-09）：等产品已经有人在用、宣传图和介绍都做好了再发；周末容易拿名次，周二到周四看的人多。
- **手册路线一第 5 步**：找到原来提问的人，用他自己的场景演示一次，链接直接落到对应工具页。

### 分工

| 谁 | 做什么 |
|---|---|
| **你** | 账号相关：登录、注册、找回密码、人机验证、同意条款；最终决定发不发某条回复（或者在聊天里让 Claude 代发，每条确认一次） |
| **Claude（聊天里）** | 填目录表单、写回复草稿、改模板、整理数据、更新本文件 |
| **定时任务「CadHop 推广待回复巡检」（每周一、周四北京时间 20:23，推送到手机）** | 只看不发：检查已发帖子和目录有没有新回复、新状态，扫描论坛新提问，起草回复交给你 |

### 时间表

**第 0 周（12-03 ～ 12-07）：账号和排队**
- 你：
  1. 处理 Reddit 账号：先确认是忘了密码还是被封。被封的话先别注册新号去发链接。
  2. 注册 Bambu Lab 论坛（forum.bambulab.com）和 Prusa 论坛（forum.prusa3d.com）账号，用户名可以是 cadhop 或你的名字。
- Claude（你登录后在 Chrome 里做）：
  - **SaaSHub**：免费收录，做的是"某某软件的替代品"类搜索流量，长期有效。
  - **Uneed**：免费排队，发布日在 1～5 个月后。
  - **Fazier**：免费排队，发布当天要拿到 10 个赞才能留在榜上；免费版要求我们网站放它的回链徽章，**放不放由你决定**，不放就不提交。 → 12-11：Jiayi 定为「放对方徽章换收录 = 交换链接」，**不做**。
- 因为免费队列很长，**现在排队，发布日正好落在 1～3 月**，和下面的节奏对上。

**第 1～4 周（12-08 ～ 1-04）：答题为主**
- 论坛答题：每周 2～3 条，只回最近 1～2 周的新提问，不挖旧帖。按第一、三部分的模板，按对方的问题改写。链接用 `utm_source=bambuforum` / `prusaforum` / `reddit`。
- Reddit（账号恢复后）：前两周只做普通评论（3D 打印、CAD 相关问题），不带链接，每天 2～3 条，攒到约 100 karma。
- 每条发出去的帖子都记到下面的「发帖记录」表里，定时任务会逐条回去看有没有人回复。

**第 5～8 周（1-05 ～ 2-01）：展示**
- Reddit：在 r/SideProject 或 r/IMadeThis 发一次"我做了这个"，讲清楚是谁做的、能做什么、不上传文件。r/3Dprinting 里继续答题，可以带链接。
- **Printables**（可选，你同意再做）：上传 2～3 个用 CadHop 生成的模型（光透浮雕灯片、3D 二维码、名字立牌），说明里写"用 CadHop 免费生成"并附对应工具页链接。**MakerWorld 不做**：它的社区规则禁止外部链接。
- **Show HN**（可选，需要你的 Hacker News 账号）：发一次。同类"浏览器里转 STEP"的工具已经不少，可以突出 STL→STEP、光透浮雕灯片这些不常见的功能。美国工作日上午发，即北京时间晚上 21～23 点。**帖子和之后的回复都要用你自己的话写**：Hacker News 不允许 AI 写的内容，Claude 只给要点。

**第 9～16 周（2-02 ～ 3-29）：发布和复盘**
- Uneed / Fazier 的发布日陆续到：当天在发帖记录里标出来，定时任务会盯评论。不刷票。
- **Product Hunt**：满足两个条件再发：① GSC 每周有稳定点击；② 准备好 4～5 张宣传图和一段 30 秒演示录屏。选周二到周四发。
- 3 月底复盘：在 GSC「链接」报告看引荐域名数量，看每日数据里各 utm 来源带来了多少人真的打开文件。哪条渠道有效就多做哪条，没效果的停掉。

**2027-04 以后**
- GitHub awesome 清单（awesome-fabrication、awesome-3d-printing）：项目满 4 个月、有别人写的文章或讨论帖后再提。

### 不做的事

- 买外链、买"群发 50 个目录"的服务、提交 AI 工具目录。
- 回一两年前的旧帖（挖坟）。
- 同一段话复制到处贴。
- 刷票、找互赞群。
- 在 MakerWorld 模型说明里挂链接（违反它的规则）。

### 发帖记录（定时任务会逐条检查）

| 日期 | 渠道 | 链接 | 内容 / 目标页 | 状态 |
|---|---|---|---|---|
| 12-01 | AlternativeTo | https://alternativeto.net/（在 shen-jiayi 账号的提交记录里） | 产品收录 | 免费队列审核中 |
| 12-01 | SourceForge / Slashdot | （产品页上线后补网址） | 产品页 | **提交成功**：12-01 14:33（北京时间）noreply@sourceforge.net 发到 hello@cadhop.com「Software Page Request Received – We'll be in touch soon」（12-10 在 Gmail 查到；之前巡检漏看了这封）。12-10 产品页还不存在，仍在人工审核，**不要重复提交**。他们建议注册 SourceForge 商家账号来管理页面（注册由 Jiayi 决定、自己做） |
| 12-01 | 10015.io | https://10015.io/ | 产品收录 | 队列第 7,866 位 |
| 12-02 | Uneed | https://www.uneed.best/edit/waiting-line/84485 | 产品页已建（标签、介绍、图标都已补齐） | ✗ 跳过：CadHop 不符合免费排队条件，只能付费（$19.99/$39.99），按计划不付费 |
| 12-02 | SaaSHub | https://www.saashub.com/cadhop （管理页 /manage/cadhop） | Jiayi 本人提交；资料全部补齐（名字、介绍、免费、平台 Web、3 条功能、图标、截图），已验证（Verification ACTIVE，每季度要重新验证一次，下次约 2027-03 初） | **已收录 12-05**（分类 CAD Tools、File Converter；12-07 巡检确认） |
| 12-02 | Fazier | https://fazier.com/launch | 免费档要求：① Jiayi 在别人产品下留 3 条有内容的评论；② 网站放 Fazier 徽章（Jiayi 已同意放）；③ 网站 DR > 0 | **不做**（12-11：Jiayi 定为「放对方徽章换收录 = 交换链接」，**不做**） |
| 12-02 | 论坛账号 | https://forum.prusa3d.com/ | Prusa 账号已注册登录（用户名 shen），同一账号可用于 Printables | 可以开始答题。12-07：Prusa 论坛宣布要搬到 community.prusa3d.com，搬完后巡检改看新地址 |
| 12-02 | 论坛账号 | https://forum.bambulab.com/ | 在 Jiayi 的 Chrome 里按地区封锁；12-10 改用 Claude 桌面应用的内置浏览器能打开，Jiayi 已登录（显示名 user_4229480568） | 可以答题（用内置浏览器） |
| 12-10 | Bambu 论坛回复 | https://forum.bambulab.com/t/makerworld-stl-download-ignores-3mf-scale-scaled-models-download-at-wrong-size/263878/3 | 回 Keno1：MakerWorld 下载 STL 忽略 3MF 缩放 → 先推荐 Bambu Studio「Export as one STL」，再给 /3mf-to-stl/?utm_source=bambuforum（发前已用 50% 缩放的 Bambu 结构 3MF 实测，尺寸正确） | 已发（#3，账号 user_4229480568，Jiayi 本人发）；巡检跟进回复 |

---

## 六、竞品外链拆解（2026-12-06）

方法：按哥飞 2025-01 拆 Mapify 外链的做法，挑 6 个在核心词上排名靠前、体量和 CadHop 接近的工具站，用 Ahrefs 免费外链查询加逐页核实。原始报告存放在 Claude 的工作目录（research/backlinks-A/B/C.md），结论整理如下。

| 竞品 | DR | 引用域名 | 外链主要来自 | 能学的 |
|---|---|---|---|---|
| imagetostl.com | 未取到（Ahrefs 出现人机验证） | — | 「在线转换器推荐」文章（Tom's Hardware OBJ→STL 教程，dofollow）、小型 3D 打印博客、33d.ch 工具评测 | 联系盘点文章作者 |
| stl2stp.com | — | 很少 | 2020 年自己发的 GrabCAD 教程（nofollow）和 Thingiverse「假模型」推广 | 基本不学；GrabCAD 要写真教程才行 |
| 3dvieweronline.com | 55 | 2.1K | 大部分是工业品厂商在产品页嵌入它的 3D 查看器；编辑类来自 All3DP、SelfCAD、FacFox、ilovefreesoftware 等榜单 | 联系榜单作者；「嵌入/分享」功能是产品决策，暂不做 |
| 3mftostl.online | 0 | 780（全是垃圾群发站） | 正规渠道只有 Product Hunt（0 票）和 dev.to（nofollow）；还去无关论坛发软文，被版主标为 spam | 反面教材 |
| meshinspector.com | 14 | 1.1K | STL 修复和工具对比文章、trellis2.app 的「最佳免费 OBJ 查看器」列表、3dprinterworld 评测 | 联系 trellis2、3dprinterworld |
| 3daistudio.com | 58 | 5.1K | AI 工具目录和联盟链接，和转换器页面基本无关 | 学不来；靠整站权重 |

**共同结论**
1. 转换器和查看器页面几乎都没有专门的外链。小站能拿到的高质量外链，主要来自「最佳免费 STL/STEP 查看器/转换器」盘点文章，所以**联系盘点文章作者**是第一优先。All3DP 的文章还会被泰国、俄罗斯的站改写转载，进一篇等于多拿几个。
2. Prusa 论坛的 STL→STEP 帖子（2026-07 还有人回复）里，已经有好几个转换站在推荐自己。可以做，但必须表明是自己做的工具，并讲清局限。有一个站新号自荐，被人质疑是钓鱼站。
3. 我们已经做的 AlternativeTo、SourceForge/Slashdot，正是竞品拿到外链的地方，方向对。
4. 不要学：在无关论坛发软文；多个账号发重复教程；把推广内容伪装成模型发到 Thingiverse。
5. 大学图书馆的 3D 打印指南（libguides）都没收录这些竞品，是空白机会。

**联系清单**：已整理成 docs/OUTREACH.md（按优先级排好、附邮件草稿和进度表）。Claude 起草，Jiayi 确认后发出。
- 英文盘点文章：Tom's Hardware（OBJ→STL 教程）、All3DP（STL 查看器、STEP 查看器、3MF 转 STL 三篇）、SelfCAD 博客、FacFox 知识库、ilovefreesoftware、3dinsider、top3dshop、trellis2.app、3dprinterworld.com
- 德语等其他语言：33d.ch（瑞士工具评测）、3Druck.com（德语 3D 打印媒体）、teil3.ch、3d.edu.pl（波兰语）、MBx-IF 的 STEP 查看器清单
- 大学图书馆 3D 打印指南：先找 5 家
- 以后再做：GrabCAD 写一篇真正讲 CAD 流程的教程；dev.to 写技术文章（nofollow，只为曝光）；Printables 和 Thingiverse 上传真正能打印的模型并注明生成工具；Product Hunt 等有一定使用量后再发

**12-06 已核对：Prusa 论坛 STL→STEP 旧帖不回。** 提问是 2025-01 的，最后回复在 2026-07。楼主要的是能在 Fusion 里继续编辑的模型，CadHop 只能生成由三角面拼成的 STEP（faceted），满足不了。帖子里已经有 cncdrop、converterflow 两个转换站在自荐，我们再加进去就是第三个推销的。论坛还是只回最近 1～2 周的新提问。

### 待发回复

（暂无）
