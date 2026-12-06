# Cinematic UI Kits · 私人双版本微交互 UI 组件套装库

本仓库收录成套设计的高质感微交互前端 UI 组件套装（每套均提供 **纯原生 HTML/CSS/JS + React TypeScript 双版本源码** 与标准 `meta.json` 索引），既可直接反哺电商/宣传 SaaS 生成器后端按风格自动装配，也自带一个**带密码加密保护的在线私人预览馆（`showcase/`）**，支持随时打开浏览器试玩并一键复制源码。

## 目录结构

```text
├── kits/
│   ├── group-a-tech/          # 科技暗夜 / 赛博流光 / 精密仪表派
│   ├── group-b-editorial/     # 瑞士画廊 / 黑金高奢 / 杂志衬线派
│   ├── group-c-playful/       # 多巴胺新粗野 / 液态玻璃 / 治愈软泥 3D 派
│   └── group-d-heritage/      # 东方宣纸水墨 / 复古胶片 / 工业蓝图派
├── showcase/                  # 私人在线组件预览与一键复制站（含 AES-GCM 密码门）
├── scripts/verify-kits.mjs    # 零 Token 自动化组件完整度与构建校验脚本
├── .github/workflows/deploy-pages.yml
├── AGENTS.md
└── .agents/skills/ui-kits-craft/SKILL.md
```

## 私人在线访问与密码保护部署

1. **方案 A · Cloudflare Pages（免费支持私有 GitHub 仓库，推荐）**：
   - 在 Cloudflare Pages 连接本私有仓库，根目录设为 `showcase`，构建命令 `npm run build`，输出目录 `dist`，环境变量设置 `VITE_SITE_PASSCODE=<你的私人密码>`；
   - 可选再开启 Cloudflare Zero Trust Access（免费 50 人内邮箱验证码），实现服务端级别强拦截。
2. **方案 B · GitHub Pages（需 GitHub Pro 私有仓 Pages 权限，或公开仓库 + 构建期 AES-GCM 真加密）**：
   - 在仓库 `Settings → Secrets and variables → Actions` 新增 Secret：`UI_KITS_PASSCODE`（填写你的私人密码）；
   - 在 `Settings → Pages` 将 Source 设为 `GitHub Actions`，推送 `main` 后即自动打包加密并上线。

## 套件总览表

> 随开发推进由总管在此自动维护已上线套装清单：

| 编号 | 套装名称 | 所属派系 | 明暗调 | 适用场景 | 组件数 |
| --- | --- | --- | --- | --- | --- |
| — | *待第一轮交付填充* | — | — | — | — |
