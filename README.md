# 工匠的 GitHub 工坊

人工智能专业大一学生的公开静态作品集。主项目是 **JJH Builds 平台**——我搭建的本地 AI 工作平台，用来在本机统一管理模型选路、任务审批、执行检查点、用量回执与能力雷达。

- **公开作品集：** [https://jjh-python667.github.io/](https://jjh-python667.github.io/)
- **主项目案例页：** [projects/jjh-builds-platform.html](https://jjh-python667.github.io/projects/jjh-builds-platform.html)（含[五个算法算例](https://jjh-python667.github.io/projects/jjh-builds-platform.html#algorithms)、429 冷却恢复走读与开发记录）
- **合成工作回放：** [https://jjh-python667.github.io/jjh-builds-platform-public/](https://jjh-python667.github.io/jjh-builds-platform-public/)
- **独立交互页：** [JJH Builds 平台案例册](https://jjh-python667.github.io/projects/platform-folio.html)（三维书页与平面章节清单） · [项目网络](https://jjh-python667.github.io/projects/network.html)（默认 SVG，按需进入 3D） · [平台结构树](https://jjh-python667.github.io/projects/platform-tree.html) · [多环境隔离架构](https://jjh-python667.github.io/projects/isolation-architecture.html)（合成沙盘）
- **主项目脱敏公开仓：** [jjh-builds-platform-public](https://github.com/jjh-python667/jjh-builds-platform-public)（配套独立证据仓：[platform-module-examples](https://github.com/jjh-python667/platform-module-examples)）
- **作者 GitHub 主页：** [@jjh-python667](https://github.com/jjh-python667) · **本仓库：** [jjh-python667.github.io](https://github.com/jjh-python667/jjh-python667.github.io)

本仓库（版本 `1.3.0`）只负责作品集静态页面、构建脚本与站点巡检。JJH Builds 的脱敏公开快照、合成回放与独立模块示例位于各自的公开仓库，在本站只作为公开证据链接引用；案头、学习搭子、资讯台与优惠情报站的后端或 Cloudflare Worker 代码也不在本仓库内。

Public static portfolio for a first-year AI undergraduate. The lead project is **JJH Builds**, a local AI workspace and control plane connecting Studio task dispatch, independent approvals, channel routing, usage receipts, and an evidence-based capability radar. Live portfolio: [https://jjh-python667.github.io/](https://jjh-python667.github.io/) · Case study: [jjh-builds-platform.html](https://jjh-python667.github.io/projects/jjh-builds-platform.html) · Synthetic replay: [jjh-builds-platform-public](https://jjh-python667.github.io/jjh-builds-platform-public/) · Desensitized public source: [jjh-builds-platform-public](https://github.com/jjh-python667/jjh-builds-platform-public) (with standalone runnable examples in [platform-module-examples](https://github.com/jjh-python667/platform-module-examples) linked as external evidence). This repository (`1.3.0`) contains the static portfolio source, build scripts, and the site patrol workflow.

## 页面上有什么

首页导航：作品、动态、成长记录、学习空间、GitHub。

| 位置 | 内容 |
| --- | --- |
| 首屏 | 主项目 **JJH Builds 平台**、带克制流光的一键回放按钮与案例页入口、最新公开交付提示、CSS 设备框内的 429 限流换路静音短视频（减少动态时停在封面图） |
| `#works` 精选作品 | 支持搜索和技术筛选。四组分别是**旗舰平台**、**线上产品**、**本地工具**、**练习与笔记**，由 `site/data/portfolio.config.json` 配置。 |
| `#updates` 近期交付 | 由 `site/data/milestones.json` 在构建时写入，汇总平台回放与各项目公开进展 |
| `#growth` 成长记录 | 「我正在做」和「已完成」，由 `site/data/growth.json` 在构建时写入并链向站内项目页 |
| `#about` 简介与工程说明 | 人工智能专业大一与 JJH Builds 主项目自我介绍，以及无额外 npm 依赖静态构建、每日链接与无障碍巡检说明 |
| `projects/jjh-builds-platform.html` | 页内目录与编号节眉直达 429 合成回放设备框视频、五段算法算例（含第 2 篇 429 冷却恢复三步「数据走一遍」）、沿用作品集主题的[工作原理](https://jjh-python667.github.io/jjh-builds-platform-public/platform-principles.html?from=portfolio)与[数据架构](https://jjh-python667.github.io/jjh-builds-platform-public/data-architecture.html?from=portfolio)、独立模块示例、公开源码和开发记录 |
| `projects/platform-folio.html` | 独立 JJH Builds 平台案例册。桌面 WebGL 可按需打开三维书与 429 合成回放，平面章节清单适用于所有访客。 |
| `projects/network.html` | 项目关系来自 `site/data/project-network.json`。默认展示轻量 SVG 与键盘可用的文字列表，兼容设备可主动开启 3D。 |
| `projects/platform-tree.html` | 独立「JJH Builds 平台结构树」页：由 `site/data/platform-tree.json` 驱动，使用 SVG + GSAP 3.15.1 实现自根向下生长、悬停/聚焦点亮根到节点完整路径与沿 lit 路径慢速光点；默认树仅含平台真实从属（不含练习项目），另提供作品集兄弟分组树与完整嵌套文字层级列表 |
| `projects/isolation-architecture.html` | 介绍 Rust 进程隔离、虚拟机快照与生命周期调度。沙盘用合成数据演示单舱异常和恢复。 |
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

站点地图收录首页、学习空间及各项目和专题页。全站支持跳到主要内容、主题切换、命令板搜索（`⌘K` / `Ctrl+K`）、快捷键帮助（`?`）和系统「减少动态效果」。

Featured work on `#works` groups the portfolio cleanly into **Flagship Platform**, **Online Products**, **Local Tools**, and **Practice & Notes** — led by **JJH Builds**, alongside standalone links to `/projects/platform-folio.html`, `/projects/network.html`, and `/projects/platform-tree.html`. `#updates` and `#growth` are rendered at build time from `site/data/milestones.json` and `site/data/growth.json`. `yujiang-deepseek.html` sits restrainedly at the end of Practice & Notes and remains in the growth log and `sitemap.xml`.

## 本地构建和预览

需要 Node.js 20 或更新版本。首次构建和更新锁文件后运行 `npm ci` 安装 CSS 构建工具。

在 `site/data/portfolio.config.json` 修改站点地址、作者、主题强调色、作品分组、命令板和五章书页文案。构建会用该配置生成导航、页脚、结构化数据和首页开场。

```sh
npm ci
npm run build
npm run preview
```

浏览器打开 http://127.0.0.1:4176/ 。换端口：`node scripts/preview.mjs --port 4178`。

`npm run prepare:pages` 会先运行构建，再把 `dist/` 同步到 `docs/` 并保留 `.nojekyll`。它不会自动提交、推送或部署。构建阶段同时校验页面引用的本地预览视频文件存在且不超过体积上限，缺失时非零退出。

`npm run sync` 会读取公开 GitHub 仓库元数据并更新 `site/data/updates.json` 快照；失败时保留上一次成功的快照。日常改文案或样式不必运行。

缩略图维护脚本是 `node scripts/optimize-featured.mjs`，需要本机 Pillow 并可用 `FEATURED_PYTHON` 指定解释器，日常构建不依赖它。

CSS 源码依次为 `tokens.css`、`base.css`、`components.css`、`sections.css` 和 `archive-stage.css`。构建按页面生成压缩后的样式包，动态插入的类名应在页面或 JavaScript 中写全。首页在符合桌面条件时才加载档案书的入口脚本和舞台样式。

Node.js 20 or newer. Run `npm ci` to install the build tools. `npm run build` writes `dist/` and checks referenced local preview videos. `npm run preview` serves `dist/` at http://127.0.0.1:4176/ . `npm run prepare:pages` rebuilds and mirrors `dist/` into `docs/` without deploying.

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

- GSAP 3.15.1 的来源和许可见 `site/assets/vendor/gsap/`。
- 项目网络页按需加载的官方 UMD 单文件 `3d-force-graph@1.80.3` 与 `force-graph@1.52.1`（均为 MIT 许可）位于 `site/assets/vendor/`，来源 URL、版本号、SHA-256 与许可全文见 `site/assets/vendor/force-graph-provenance.json`、`3d-force-graph-LICENSE` 与 `force-graph-LICENSE`。二者仅在 `projects/network.html` 按需加载，不在首页预加载，也没有新增 `package.json` 运行时依赖。
- 首页档案书和平台案例册仅在启用动效且支持 WebGL 的桌面端按需加载本地 MIT UMD `three@0.149.0`。来源、SHA-256 与许可见 `site/assets/vendor/three-provenance.json` 和 `site/assets/vendor/three-LICENSE`。
- 星球大战 mini 的素材说明见对应项目页。

本仓库使用 [MIT License](LICENSE)。
