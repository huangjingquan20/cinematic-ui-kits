# 工作区开发规范（Cinematic UI Kits · 双版本微交互组件套装库）

本仓库沉淀面向高定滚动官网与商业 SaaS 生成器的 **微交互 UI 组件套装库（Theme Kits）**，以及一个**带密码加密保护的私人在线可视化预览馆（`showcase/`）**。

## 1. 目录隔离与协作边界（强制）
- 所有组件套装按 4 大美学派系分区隔离，每个并行开发工人独占 1 个派系目录，互不修改他人目录：
  - `kits/group-a-tech/`：科技暗夜 / 赛博流光 / 精密仪表派
  - `kits/group-b-editorial/`：瑞士画廊 / 黑金高奢 / 杂志衬线派
  - `kits/group-c-playful/`：多巴胺新粗野 / 液态玻璃 / 治愈软泥 3D 派
  - `kits/group-d-heritage/`：东方宣纸水墨 / 复古胶片 / 硬核工业蓝图派
- 展示前端与加密构建逻辑独立存放在 `showcase/`（Vite + React + TypeScript）。
- 全仓库组件注册表由构建/扫描脚本自动从各 Kit 的 `meta.json` 聚合生成，严禁手工冲突修改巨型单文件。

## 2. 每个风格套装（Kit）的硬标准（先读技能）
- 开发前必须读取：`.agents/skills/ui-kits-craft/SKILL.md`。
- 允许同类组件（如按钮、价格卡、导航栏）在不同风格套装中重复出现，但**必须成套设计**：每个 `kit-XX-<slug>/` 包含 **10～12 个统一美学语言的微交互组件**。
- **双版本源码强制齐备**：
  - `vanilla/`：零构建依赖的纯原生 HTML + CSS + JS 片段（可直接无缝注入纯静态 ZIP 网站，禁止依赖 React/Tailwind/外部 CDN）；
  - `react/`：干净的 React + TypeScript 组件源码（可直接用于 Vite/React 工程与一键复制）；
  - `meta.json`：标准化元数据（`id`, `name`, `group`, `styleTags`, `scenes`, `palette`, `components[]`），便于未来 SaaS 后端按风格桶自动抽取装配。
- **严禁直接照搬闭源/收费源码**：可吸收顶级开源设计范式与交互灵感，但代码必须全部原创重写，零多余重依赖、手感丝滑。

## 3. 私人访问密码保护与安全底线（强制）
- `showcase/` 在线预览馆必须具备**构建期真加密密码锁**（使用 Web Crypto API `AES-GCM` + `PBKDF2`）：
  - 构建时从环境变量 `VITE_SITE_PASSCODE` 读取口令（本地开发若未设默认提供开发态提示或本地测试口令，生产构建由 GitHub Actions Secret / Cloudflare 环境变量注入）；
  - **绝不把真实个人密码明文写死提交到 Git 源码中**；
  - 生产打包时将组件源码预览数据加密为密文块，浏览器端输入正确密码解锁后在内存中解密渲染（并支持记住当前会话 `sessionStorage` + 一键锁定退出）。

## 4. 零 Token 自动质检
- 每次提交前在仓库根目录运行：
  ```bash
  node scripts/verify-kits.mjs
  ```
  自动校验全部 Kit 的 `meta.json`、双版本目录完整度与 `showcase/` 生产构建 0 报错。
- 严禁提交 `node_modules/`、`dist/`、`*.tsbuildinfo`、`.env` 与任何临时缓存文件。
