# 工匠的 GitHub 工坊

**人工智能专业大一学生的三维古籍交互作品集与静态工程框架。**

[![GitHub Pages](https://img.shields.io/badge/Live_Site-jjh--python667.github.io-9A6B1F?style=flat-square)](https://jjh-python667.github.io/)
[![Node >= 20](https://img.shields.io/badge/Node.js-%3E%3D20-339933?style=flat-square)](package.json)
[![Three.js 0.149 UMD](https://img.shields.io/badge/WebGL-Three.js_0.149_UMD-2F4858?style=flat-square)](site/assets/vendor/three-provenance.json)
[![GSAP 3.15.1](https://img.shields.io/badge/Motion-GSAP_3.15.1-374151?style=flat-square)](site/assets/vendor/gsap/)
[![License: MIT](https://img.shields.io/badge/License-MIT-B45309?style=flat-square)](LICENSE)

- **公开作品集：** [https://jjh-python667.github.io/](https://jjh-python667.github.io/)
- **主项目案例页：** [projects/jjh-builds-platform.html](https://jjh-python667.github.io/projects/jjh-builds-platform.html)（含[五个可复算算法算例](https://jjh-python667.github.io/projects/jjh-builds-platform.html#algorithms)、429 冷却恢复走读与开发记录）
- **429 合成工作回放：** [https://jjh-python667.github.io/jjh-builds-platform-public/?scenario=fallback&step=3](https://jjh-python667.github.io/jjh-builds-platform-public/?scenario=fallback&step=3)
- **独立交互专题页：** [多环境隔离架构沙盘（Rust / VM）](https://jjh-python667.github.io/projects/isolation-architecture.html) · [跑团编年史（TRPG Chronicle v2.0.0）](https://jjh-python667.github.io/projects/tavern-chronicle.html) · [JJH Builds 平台案例册](https://jjh-python667.github.io/projects/platform-folio.html) · [项目关系网络（SVG + 按需 3D）](https://jjh-python667.github.io/projects/network.html) · [平台结构树](https://jjh-python667.github.io/projects/platform-tree.html) · [免登录学习空间示例](https://jjh-python667.github.io/agent.html)
- **主项目公开源码：** [jjh-builds-platform-public](https://github.com/jjh-python667/jjh-builds-platform-public) · 配套短示例：[platform-module-examples](https://github.com/jjh-python667/platform-module-examples)
- **作者 GitHub 主页：** [@jjh-python667](https://github.com/jjh-python667)

本仓库（`package.json` 版本 `1.3.0`，配置模板架构 `templateVersion 2.0.0`）负责作品集静态页面、三维典藏书舞台脚本、构建与 QA 门禁，以及 GitHub Actions 每日站点巡检。JJH Builds 的脱敏源码、合成回放与独立模块示例位于各自仓库；跑团编年史（TRPG Chronicle v2.0.0）、案头、学习搭子、资讯台与优惠情报站的源码与后端/Worker 代码也分别位于各自仓库。

> **English Overview.** Static personal portfolio for a first-year AI undergraduate (`@jjh-python667`), featuring an interactive **desktop WebGL 3D five-chapter papercraft archive book** (with automatic zero-WebGL fallback and pocket-book viewer on mobile or `prefers-reduced-motion`), case studies for **JJH Builds**, **TRPG Chronicle v2.0.0**, and the **Rust/VM isolation sandbox**, a single-config static generator (`site/data/portfolio.config.json`), a 7-gate automated QA suite (`npm run qa`), and daily GitHub Actions link/Lighthouse/hash-baseline patrols.

---

## 三维古籍典藏书开场（桌面 WebGL）

在支持 WebGL 且未开启「减少动态效果」的桌面端，首页按需加载本地 MIT UMD `three@0.149.0`，呈现可实时翻页、支持水墨流光背景与多档 GPU 自适应渲染的五章立体典藏书（首屏随时可一键直达正文页面）：

| 章节 | 标题 | 核心工艺与交互机关 |
| :--- | :--- | :--- |
| `00` | 封面 · 工匠 | 精装封壳开合、档案灯斜光与宣纸质感 |
| `01` | 卷首自述 | 四层错位金丝步步锦纸雕窗格与自我介绍 |
| `02` | JJH Builds | 429 限流换路微缩展厅、廿八宿浑天盘与穿窗交互 |
| `03` | 隔离架构 | 三层隔离宝龛（12-Crate Rust 进程沙箱 + VM 快照 + `env-03` 可拖拉单舱熔断红签） |
| `04` | 练习与笔记 | 手账抽卡与 24 瓣莲花藻井光隧 |
| `05` | 成长记录 | 飞檐镂空宝塔日晷与里程碑投影纪事 |

性能优化机制包括：仅预构第 1 章机关（第 2–5 章按翻页需求延迟构建）、双峰阴影着色器与异步着色器预热、按 GPU 能力自动分档像素比与帧率节流，以及移动端/窄屏零 WebGL 加载的纯静态降级。

---

## 站内页面与作品索引

首页导航：作品、动态、成长记录、学习空间（免登录示例）、实习与合作；全站支持主题水墨切换、同源命令板模糊搜索（`⌘K` / `Ctrl+K`）、快捷键帮助（`?`）与系统「减少动态效果」。

| 页面 / 区块 | 内容说明 |
| :--- | :--- |
| 首页开场与正文 | 桌面端三维典藏书 + 一键直达正文；移动端与减少动态直接展示平面首屏与 429 预览 |
| `#works` 精选作品 | 支持搜索与技术筛选，由 `site/data/portfolio.config.json` 单源驱动（四组共 10 项） |
| `#updates` 近期交付 | 构建时从 `site/data/milestones.json` 注入，汇总跑团编年史、三维书、隔离架构与各项目交付 |
| `#growth` 成长记录 | 构建时从 `site/data/growth.json` 注入「正在推进」与「已完成」时间线 |
| `projects/jjh-builds-platform.html` | JJH Builds 案例页：429 回放预览、5 段可复算算法算例、主题化原理/架构文档与开发记录 |
| `projects/tavern-chronicle.html` | 跑团编年史（TRPG Chronicle v2.0.0）：CoC 7e / D&D 5e 确定性桌面与联机跑团端、31 个世界、2 部 AI 旗舰剧场与 12 套交互战图 |
| `projects/isolation-architecture.html` | JJH Browser（Rust 12-Crate）、VM 快照边界与单舱熔断交互沙盘 |
| `projects/platform-folio.html` | 独立平台案例册（桌面按需 3D 翻页 + 平面章节清单） |
| `projects/network.html` | 项目关系网络（`site/data/project-network.json`，默认轻量 SVG，兼容设备按需进入 3D） |
| `projects/platform-tree.html` | 平台结构树（`site/data/platform-tree.json`，SVG + GSAP 路径点亮与完整文字层级） |
| `agent.html` & `404.html` | 免登录学习空间流程示例页；支持任意深层路径安全回跳的 404 页面 |

### `#works` 四组作品清单（与 `site/data/portfolio.config.json` 一致）

| 分组 | 项目 | 站内页面 | 公开源码 / 证据 |
| :--- | :--- | :--- | :--- |
| **旗舰平台** | **JJH Builds 平台**（主项目） | [案例页](https://jjh-python667.github.io/projects/jjh-builds-platform.html) · [429 回放](https://jjh-python667.github.io/jjh-builds-platform-public/?scenario=fallback&step=3) | [jjh-builds-platform-public](https://github.com/jjh-python667/jjh-builds-platform-public) · [platform-module-examples](https://github.com/jjh-python667/platform-module-examples) |
| **线上产品** | 全球羊毛情报中心 · Deal Hunter | [介绍](https://jjh-python667.github.io/projects/dealhunter.html) | [dealhunter](https://github.com/jjh-python667/dealhunter) |
| **线上产品** | 资讯台 · Newsdesk | [介绍](https://jjh-python667.github.io/projects/newsdesk.html) | [newsdesk](https://github.com/jjh-python667/newsdesk) |
| **本地系统与工具** | 跑团编年史 · TRPG Chronicle（v2.0.0） | [介绍](https://jjh-python667.github.io/projects/tavern-chronicle.html) | [tavern-chronicle](https://github.com/jjh-python667/tavern-chronicle) |
| **本地系统与工具** | JJH Browser 与隔离执行流水线 | [架构专题与沙盘](https://jjh-python667.github.io/projects/isolation-architecture.html) | 脱敏架构与合成沙盘展示 |
| **本地系统与工具** | 案头 · ANTOU | [介绍](https://jjh-python667.github.io/projects/antou-office-agent.html) | [antou-office-agent](https://github.com/jjh-python667/antou-office-agent) |
| **本地系统与工具** | 学习搭子 · Personal Learning Agent | [介绍](https://jjh-python667.github.io/projects/personal-learning-agent.html) · [示例](https://jjh-python667.github.io/agent.html) | [personal-learning-agent](https://github.com/jjh-python667/personal-learning-agent) |
| **练习与笔记** | 星球大战 mini | [介绍](https://jjh-python667.github.io/projects/star-wars-mini.html) | [star-wars-mini](https://github.com/jjh-python667/star-wars-mini) |
| **练习与笔记** | AI 工具工作流笔记 | [介绍](https://jjh-python667.github.io/projects/grokbot-workflow-notes.html) | [grokbot-workflow-notes](https://github.com/jjh-python667/grokbot-workflow-notes) |
| **练习与笔记** | 大肥鱼 · 雨酱（部署文档） | [介绍](https://jjh-python667.github.io/projects/yujiang-deepseek.html) | [yujiang-deepseek](https://github.com/jjh-python667/yujiang-deepseek) |

---

## 本地构建、预览与 QA 门禁

需要 **Node.js 20 或更新版本**。首次构建或更新锁文件后运行 `npm ci` 安装 CSS 压缩工具（无运行时 npm 依赖）。

```sh
npm ci
npm run build
npm run preview
```

浏览器打开 `http://127.0.0.1:4176/`（更换端口：`node scripts/preview.mjs --port 4178`）。

常用维护命令：

- **`npm run qa`**（或 `node scripts/qa.mjs --check-docs`）：一键执行 7 项自动化质量门禁——干净构建、孤立资源审计、6 份 JSON 数据结构校验、合规与域名锁检查、全站 HTML 的 JSON-LD / 命令板 / 站内链接与锚点 / `sitemap.xml` / 404 路径检查、6 项锁定三维书工艺常量校验，以及 `dist/` ↔ `docs/` 双向文件与 SHA-256 内容一致性校验。
- **`npm run prepare:pages`**：重新构建并将 `dist/` 同步至 `docs/`（保留 `.nojekyll`），不会自动提交或推送；同时校验页面引用的本地视频存在且未超体积上限。
- **`npm run sync`**：拉取公开 GitHub 仓库元数据更新 `site/data/updates.json` 快照（失败时保留上一次成功快照）。

在 `site/data/portfolio.config.json` 中集中修改站点元信息、作者简介、主题强调色、作品分组、命令板与五章书页文案。CSS 源码依次为 `tokens.css`、`base.css`、`components.css`、`sections.css` 与 `archive-stage.css`，构建按页面生成压缩包；首页仅在符合桌面 WebGL 条件时才加载三维舞台脚本与样式。

---

## 目录结构

```text
site/          页面源文件：HTML、CSS、JS（含 book-core/physics/shaders/mechanisms）、data、图片/视频、vendor UMD、robots.txt、sitemap.xml
scripts/       build、render、preview、prepare-pages、qa、check-assets、sync、patrol
docs/          GitHub Pages 发布目录，只放构建产物
.github/       巡检 workflow、首页哈希基线与样例报告 .github/patrol/sample.md
```

GitHub Pages 从 `docs/` 发布。仓库内不存放私有凭据或其他项目的后端代码。

---

## 每日站点巡检

`npm run patrol` 为本地 dry-run：检查线上地址并输出报告，不创建 Issue、不读取令牌（Windows 下可用 `CHROME_PATH` 指定 Chromium）。

GitHub Actions 工作流 `.github/workflows/site-patrol.yml`：

- 每天 `02:00 UTC` 定时运行，并支持手动 `workflow_dispatch`；PR 仅运行离线静态自检（`node --check` 与 `node scripts/patrol.mjs --self-check`）。
- 必检 [https://jjh-python667.github.io/](https://jjh-python667.github.io/)，可选检查 [https://dealhunter.gongjiang667.workers.dev/](https://dealhunter.gongjiang667.workers.dev/)（异常仅记警告）。
- 限速检查站内外链接（并发 2、间隔 ≥ 400 ms），Cloudflare Access 登录页记为「受 Access 保护，只检查可达」。
- 使用开源 Lighthouse CLI（`lighthouse@13.6.0`，Node.js 22.19+）校验性能与无障碍阈值，并核对首页 HTML SHA-256 基线（`.github/patrol/baseline.json`）。
- 生成中文巡检报告并上传 artifact `site-patrol-report`；仅未通过时创建/更新 `site-patrol` Issue，恢复通过后自动关闭。

---

## 第三方素材与许可

- **GSAP 3.15.1：** 来源与许可见 `site/assets/vendor/gsap/`。
- **Three.js `0.149.0`（MIT）：** 首页典藏书与平台案例册仅在桌面 WebGL 启用时按需加载本地 UMD；来源、SHA-256 与许可见 `site/assets/vendor/three-provenance.json` 与 `site/assets/vendor/three-LICENSE`。
- **`3d-force-graph@1.80.3` & `force-graph@1.52.1`（MIT）：** 仅在 `projects/network.html` 按需加载；来源、SHA-256 与许可见 `site/assets/vendor/force-graph-provenance.json`、`3d-force-graph-LICENSE` 与 `force-graph-LICENSE`。
- 星球大战 mini 素材说明见对应项目页。

本仓库代码与文档采用 [MIT License](LICENSE)。
