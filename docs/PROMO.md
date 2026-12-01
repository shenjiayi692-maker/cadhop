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
