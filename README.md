# 工匠的 GitHub 工坊

人工智能专业大一学生的公开静态作品集。主项目是 **JJH Builds 平台**——我搭建的本地 AI 工作平台，用来在本机统一管理模型选路、任务审批、执行检查点、用量回执与能力雷达。

- **公开作品集：** [https://jjh-python667.github.io/](https://jjh-python667.github.io/)
- **主项目案例页：** [projects/jjh-builds-platform.html](https://jjh-python667.github.io/projects/jjh-builds-platform.html)（含[五个算法算例](https://jjh-python667.github.io/projects/jjh-builds-platform.html#algorithms)、429 冷却恢复走读与开发记录）
- **合成工作回放：** [https://jjh-python667.github.io/jjh-builds-platform-public/](https://jjh-python667.github.io/jjh-builds-platform-public/)
- **独立交互页：** [JJH Builds 平台书](https://jjh-python667.github.io/projects/platform-folio.html)（本地 MIT Three.js 0.149.0 UMD 三维书页 / 平面章节清单降级） · [项目网络](https://jjh-python667.github.io/projects/network.html)（3d-force-graph 阻尼慢转关系图 / 2D 与文字列表降级） · [平台结构树](https://jjh-python667.github.io/projects/platform-tree.html)（SVG + GSAP 3.15.1 真实从属层级树 / 完整文字层级列表降级）
- **主项目脱敏公开仓：** [jjh-builds-platform-public](https://github.com/jjh-python667/jjh-builds-platform-public)（配套独立证据仓：[platform-module-examples](https://github.com/jjh-python667/platform-module-examples)）
- **作者 GitHub 主页：** [@jjh-python667](https://github.com/jjh-python667) · **本仓库：** [jjh-python667.github.io](https://github.com/jjh-python667/jjh-python667.github.io)

本仓库（版本 `1.3.0`）只负责作品集静态页面、构建脚本与站点巡检。JJH Builds 的脱敏公开快照、合成回放与独立模块示例位于各自的公开仓库，在本站只作为公开证据链接引用；案头、学习搭子、资讯台与优惠情报站的后端或 Cloudflare Worker 代码也不在本仓库内。

Public static portfolio for a first-year AI undergraduate. The lead project is **JJH Builds**, a local AI workspace and control plane connecting Studio task dispatch, independent approvals, channel routing, usage receipts, and an evidence-based capability radar. Live portfolio: [https://jjh-python667.github.io/](https://jjh-python667.github.io/) · Case study: [jjh-builds-platform.html](https://jjh-python667.github.io/projects/jjh-builds-platform.html) · Synthetic replay: [jjh-builds-platform-public](https://jjh-python667.github.io/jjh-builds-platform-public/) · Desensitized public source: [jjh-builds-platform-public](https://github.com/jjh-python667/jjh-builds-platform-public) (with standalone runnable examples in [platform-module-examples](https://github.com/jjh-python667/platform-module-examples) linked as external evidence). This repository (`1.3.0`) contains only the static portfolio source, zero-npm-dependency build scripts, and the site patrol workflow.

## 页面上有什么

首页导航：作品、动态、成长记录、学习空间、GitHub。

| 位置 | 内容 |
| --- | --- |
| 首屏 | 主项目 **JJH Builds 平台**、带克制流光的一键回放按钮与案例页入口、最新公开交付提示、CSS 设备框内的 429 限流换路静音短视频（减少动态时停在封面图） |
| `#works` 精选作品 | 搜索、按技术筛选，按真实关系分为**旗舰平台**（JJH Builds 旗舰卡 + 回放、模块示例、平台书、项目网络、平台结构树入口）、**线上产品**（Deal Hunter、Newsdesk）、**本地工具**（案头、学习搭子含 `v0.4.0` 截图与键盘流程示意）与**练习与笔记**（星球大战 mini、工作流笔记、克制收录的雨酱部署记录）四组 |
| `#updates` 近期交付 | 由 `site/data/milestones.json` 在构建时写入，汇总平台回放与各项目公开进展 |
| `#growth` 成长记录 | 「我正在做」和「已完成」，由 `site/data/growth.json` 在构建时写入并链向站内项目页 |
| `#about` 简介与工程说明 | 人工智能专业大一与 JJH Builds 主项目自我介绍，以及无额外 npm 依赖静态构建、每日链接与无障碍巡检说明 |
| `projects/jjh-builds-platform.html` | 页内目录与编号节眉直达 429 合成回放设备框视频、五段算法算例（含第 2 篇 429 冷却恢复三步「数据走一遍」）、沿用作品集主题的[工作原理](https://jjh-python667.github.io/jjh-builds-platform-public/platform-principles.html?from=portfolio)与[数据架构](https://jjh-python667.github.io/jjh-builds-platform-public/data-architecture.html?from=portfolio)、独立模块示例、公开源码和开发记录 |
| `projects/platform-folio.html` | 独立 JJH Builds 平台书页：仅在本页按需加载本地 MIT UMD `three@0.149.0`，实现沿书脊翻开硬壳封面、带内容弯曲翻页与接触阴影、可拖动水平拉页签与镜头推入 429 短视频/算法走读深层场景；手机、减少动态或无 WebGL 自动降级为五章平面清单（不加载 Three.js） |
| `projects/network.html` | 独立「项目网络」关系图页：数据与渲染分离（`site/data/project-network.json`），默认 14 节点 10 边；桌面 3D 按需加载 `3d-force-graph@1.80.3`，一次力导向排布后定格节点并开启阻尼慢速公转，常驻显示中文名称与枢纽发光，悬停/点击点亮邻居；降级走 `force-graph@1.52.1` 或静止图与键盘文字列表 |
| `projects/platform-tree.html` | 独立「JJH Builds 平台结构树」页：由 `site/data/platform-tree.json` 驱动，使用 SVG + GSAP 3.15.1 实现自根向下生长、悬停/聚焦点亮根到节点完整路径与沿 lit 路径慢速光点；默认树仅含平台真实从属（不含练习项目），另提供作品集兄弟分组树与完整嵌套文字层级列表 |
| `agent.html` | 学习空间：固定讲解 / 答题示例；邀请试用写明准备中 |
| `404.html` | 未找到页面 |

精选作品，按首页顺序（共 7 项）：

| 顺序 | 项目 | 站内页面 | 公开源码 / 证据 |
| --- | --- | --- | --- |
| 1 | **JJH Builds 平台**（主项目） | [案例页](https://jjh-python667.github.io/projects/jjh-builds-platform.html) · [工作回放](https://jjh-python667.github.io/jjh-builds-platform-public/) | [jjh-builds-platform-public](https://github.com/jjh-python667/jjh-builds-platform-public) · [platform-module-examples](https://github.com/jjh-python667/platform-module-examples) |
| 2 | 全球羊毛情报中心 | [介绍](https://jjh-python667.github.io/projects/dealhunter.html) | [dealhunter](https://github.com/jjh-python667/dealhunter) |
| 3 | 资讯台 Newsdesk | [介绍](https://jjh-python667.github.io/projects/newsdesk.html) | [newsdesk](https://github.com/jjh-python667/newsdesk) |
| 4 | 案头 ANTOU | [介绍](https://jjh-python667.github.io/projects/antou-office-agent.html) | [antou-office-agent](https://github.com/jjh-python667/antou-office-agent) |
| 5 | 学习搭子 | [介绍](https://jjh-python667.github.io/projects/personal-learning-agent.html) | [personal-learning-agent](https://github.com/jjh-python667/personal-learning-agent) |
| 6 | 星球大战 mini | [介绍](https://jjh-python667.github.io/projects/star-wars-mini.html) | [star-wars-mini](https://github.com/jjh-python667/star-wars-mini) |
| 7 | AI 工具工作流笔记 | [介绍](https://jjh-python667.github.io/projects/grokbot-workflow-notes.html) | [grokbot-workflow-notes](https://github.com/jjh-python667/grokbot-workflow-notes) |

此外，`site/projects/yujiang-deepseek.html` 作为个人部署文档说明页，克制收录在首页 `#works` 的「练习与笔记」分组末位，并保留成长记录链入与 `sitemap.xml` 收录。

站点地图包含首页、学习空间、上表 7 个精选项目页、`projects/platform-folio.html`、`projects/network.html`、`projects/platform-tree.html` 及 `yujiang-deepseek.html`。全站保留跳到主要内容、浅色/深色主题切换、无动画即时响应的命令板（`⌘K` / `Ctrl+K`）、系统「减少动态效果」适配及本地打包的 GSAP 3.15.1（许可见 `site/assets/vendor/gsap/`）。

Featured work on `#works` groups the portfolio cleanly into **Flagship Platform**, **Online Products**, **Local Tools**, and **Practice & Notes** — led by **JJH Builds**, alongside standalone links to `/projects/platform-folio.html`, `/projects/network.html`, and `/projects/platform-tree.html`. `#updates` and `#growth` are rendered at build time from `site/data/milestones.json` and `site/data/growth.json`. `yujiang-deepseek.html` sits restrainedly at the end of Practice & Notes and remains in the growth log and `sitemap.xml`.

## 本地构建和预览

需要 Node.js 20 或更新版本。站点构建没有额外 npm 依赖。

```sh
npm run build
npm run preview
```

浏览器打开 http://127.0.0.1:4176/ 。换端口：`node scripts/preview.mjs --port 4178`。

`npm run prepare:pages` 会先运行构建，再把 `dist/` 同步到 `docs/` 并保留 `.nojekyll`。它不会自动提交、推送或部署。构建阶段同时校验页面引用的本地预览视频文件存在且不超过体积上限，缺失时非零退出。

`npm run sync` 会读取公开 GitHub 仓库元数据并更新 `site/data/updates.json` 快照；失败时保留上一次成功的快照。日常改文案或样式不必运行。

缩略图维护脚本是 `node scripts/optimize-featured.mjs`，需要本机 Pillow 并可用 `FEATURED_PYTHON` 指定解释器，日常构建不依赖它。

Node.js 20 or newer. The site build has zero npm dependencies. `npm run build` writes `dist/` and checks referenced local preview videos. `npm run preview` serves `dist/` at http://127.0.0.1:4176/ . `npm run prepare:pages` rebuilds and mirrors `dist/` into `docs/` without deploying.

## 目录

```text
site/          页面源文件：HTML、CSS、JS、data、图片、视频、vendor UMD、robots.txt、sitemap.xml
scripts/       build、render、preview、prepare-pages、sync、optimize、patrol
docs/          GitHub Pages 发布目录，只放构建产物
.github/       巡检 workflow、首页哈希基线和样例报告 .github/patrol/sample.md
```

GitHub Pages 从 `docs/` 发布。不要在本仓库里存放私有凭据或其他项目的后端代码。

## 巡检

`npm run patrol` 是本地 dry-run：请求线上地址，生成报告，不打开 issue，也不读取令牌。
在 Windows 上可通过 `CHROME_PATH` 指定用于 Lighthouse 的 Chromium 浏览器。

GitHub Actions 工作流 `.github/workflows/site-patrol.yml`：

- 每天 02:00 UTC 运行，也支持手动 `workflow_dispatch`；这两种模式会检查线上站点
- 指向 `main` 的 pull request 只运行离线静态检查（`node --check` 与 `node scripts/patrol.mjs --self-check`），不请求线上站点，也不创建或修改 issue
- 定时和手动巡检必须检查 [https://jjh-python667.github.io/](https://jjh-python667.github.io/)；[https://dealhunter.gongjiang667.workers.dev/](https://dealhunter.gongjiang667.workers.dev/) 作为可选目标，异常只记警告
- 限速检查站内与站外链接（并发 2，相邻请求至少间隔 400 ms）；Cloudflare Access 登录页只记为「受 Access 保护，只检查可达」
- 使用免费开源的 Lighthouse CLI（`lighthouse@13.6.0`，需 Node.js 22.19+）审计性能与无障碍阈值，并将首页 HTML 的 SHA-256 与 `.github/patrol/baseline.json` 对照
- 中文规则报告写入 job summary 并上传 artifact `site-patrol-report`；仅当结论为「未通过」时创建或更新带 `site-patrol` 标签的跟踪 issue，恢复通过后自动关闭

`npm run patrol` runs a local dry-run. Pull requests run the offline self-check only. Scheduled and manual runs check internal and external links with rate limiting, run Lighthouse performance and accessibility threshold checks, and compare the homepage SHA-256 against `.github/patrol/baseline.json`.

## 第三方素材与许可

- GSAP 3.15.1 与 ScrollTrigger 的来源和许可见 `site/assets/vendor/gsap/`。
- 项目网络页按需加载的官方 UMD 单文件 `3d-force-graph@1.80.3` 与 `force-graph@1.52.1`（均为 MIT 许可）位于 `site/assets/vendor/`，来源 URL、版本号、SHA-256 与许可全文见 `site/assets/vendor/force-graph-provenance.json`、`3d-force-graph-LICENSE` 与 `force-graph-LICENSE`。二者仅在 `projects/network.html` 按需加载，不在首页预加载，也没有新增 `package.json` 运行时依赖。
- 平台书页（`projects/platform-folio.html`）仅在桌面端且非减少动态时按需加载本地官方 MIT UMD 单文件 `three@0.149.0`（`site/assets/vendor/three-0.149.0.min.js`，来源与 SHA-256 见 `site/assets/vendor/three-provenance.json`，MIT 许可全文见 `site/assets/vendor/three-LICENSE`）。首页、项目网络页、平台结构树页及移动端/减少动态模式均不加载 Three.js，也未新增 `package.json` 依赖。
- 星球大战 mini 的素材说明见对应项目页。

本仓库使用 [MIT License](LICENSE)。
