# CadHop 每周记录

每周一自动记录，口径见 docs/TODO.md 2026-12-08 一节第 6 部分。Search Console 取「最近 7 天」（GSC 自己的最新 7 天，通常比今天晚 2 天）；D1 取最近 7 个完整 UTC 日，只算 site = 'cadhop.com'。

## 2026-12-21

**Search Console（12-13 至 12-19）**

| | 本周 | 上一周（12-06 至 12-12） |
|---|---|---|
| 展示 | 166 | 568 |
| 点击 | 0 | 1 |
| 平均排名 | 61.7 | 约 64.4 |

上一周是第一次记录，用 GSC 按天数据算出来的（排名按展示加权，是近似值）。

**最要紧**：12-16、12-17、12-18、12-19 四天展示都是 0（GSC 显示 3.5 小时前刚更新过，不是数据没出来）。本周 166 次展示全部来自 12-13（131）、12-14（14）、12-15（21）。已核对：网站正常打开、没有 noindex、robots.txt 允许抓取、Search Console「人工处置」无问题、「网页索引」里仍有 23 页已收录。新站常见这种忽上忽下，下周一再看是否恢复；如果还是 0，需要细查。

核心查询：

| 查询 | 展示 | 点击 | 排名 |
|---|---|---|---|
| step to stl | 没出现 | | |
| stl to step | 7 | 0 | 77.6 |
| stl viewer | 2 | 0 | 60.5 |
| step file viewer | 1 | 0 | 13.0 |
| 3mf to stl | 没出现 | | |
| stl to 3mf | 没出现 | | |
| stl dimensions | 没出现 | | |
| stl inches to mm | 没出现 | | |

展示最多的 10 个查询（共 58 个）：stl to step 7 / 77.6；stl viewer online 3 / 35.7；stl reader 3 / 63.7；stl file viewer 3 / 65.7；convert stp to stl 3 / 69.7；how to online stl viewer 2 / 5.0；step view online 2 / 10.0；3d viewer step files 2 / 60.0；stl viewer 2 / 60.5；stl to skp 2 / 68.5（格式：展示 / 排名，点击都是 0）。

展示最多的 10 页：首页 106 / 63.0；/stl-viewer/ 13 / 62.9；/step-file-viewer/ 11 / 27.5；/stl-to-step/ 10 / 69.8；/step-to-stl/ 8 / 60.3；/3d-text-generator/ 5 / 78.6；/de/stl-to-step/ 4 / 45.8；/image-to-stl/ 3 / 39.0；/de/ 3 / 76.7；/lithophane-maker/ 2 / 9.5（共 15 页有展示，点击都是 0）。

**访客和使用（D1，12-14 至 12-20）**

| | 本周 | 上一周（12-07 至 12-13） |
|---|---|---|
| 真实访客（view） | 55 | 65 |
| 任务完成（export_ok） | 1 | 10 |
| 打开失败（open_fail） | 0 | 4 |
| 示例按钮（sample / sample_ok） | 0 / 0 | 9 / 8 |
| cost_edit / parts_edit | 0 / 0 | 0 / 0 |

- 来源：直接 49、站内 3、utm:libguide 2、github.com 1。
- 12-17 有 29 次访问，是一次把全站每页各打开一遍（含德语页，3 个生成器页还报了 nogl = 浏览器没有 WebGL），像是巡检或抓取，不是真实用户。去掉后本周真实访客约 26。
- 唯一一次完成：12-19 在 /stl-to-step/ 把 STL 转成 STEP；同一人还点了一次 want（surfaces:step，想要带曲面的 STEP）。
- 上一周的 10 次完成和 8 次示例都在 12-12，多半是那天网站审查时的自测。
- cost_edit、parts_edit 从开始到现在一条都没有。白名单已经放行（functions/api/e.js 里有这两项），所以是成本计算器和 STEP 零件面板还没人真正用过。

**本周改动（main，12-15 至 12-21）**

- 12-18 给 WMU 发了外链邮件（发了两次；发现 Gmail 连接器会把链接改成 google.com 跳转）。
- 12-19 评估 Gridfinity 生成器页：不做。
- 12-20 /obj-to-stl/ 加了一条到 skpolder.com 的链接（给 SketchUp 2021+ 的 .skp 用户）。
- 12-20 三个新页（stl-dimensions、gcode-viewer、cookie-cutter）在分支上做好，定了上线顺序，没上线。
- 12-21 第六轮选题：step to dxf 先不做；3MF 查看/转换已覆盖。
- 12-21 德语母语复核回来，已在 de-text-fixes / de-pages 分支上全部采纳，没上线。
