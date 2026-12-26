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

> Wave 5 累计已交付 **30 套 · 共 300 个双版本组件**。

| 编号 | 套装名称 | 所属派系 | 明暗调 | 适用场景 | 组件数 |
| --- | --- | --- | --- | --- | --- |
| `kit-01-cyber-pulse` | 赛博脉冲流光套装（Cyber Pulse Kit） | `group-a-tech`（科技暗夜派） | 暗夜（`dark`） | 电商 / 宣传（`ecommerce`、`showcase`） | 10 |
| `kit-02-linear-dark` | Linear 极细微边框暗夜套装（Linear Hairline Dark Kit） | `group-a-tech`（科技暗夜派） | 暗夜（`dark`） | 宣传（`showcase`） | 10 |
| `kit-03-sonar-radar` | 雷达声呐精密仪表套装（Sonar Radar Telemetry Kit） | `group-a-tech`（科技暗夜派） | 暗夜（`dark`） | 宣传（`showcase`） | 10 |
| `kit-04-obsidian-carbon` | 黑曜石碳纤维套装（Obsidian Carbon Kit） | `group-a-tech`（科技暗夜派） | 暗夜（`dark`） | 电商 / 宣传（`ecommerce`、`showcase`） | 10 |
| `kit-05-holo-prism` | 全息棱镜折射套装（Holographic Prism Kit） | `group-a-tech`（科技暗夜派） | 暗夜（`dark`） | 电商 / 宣传（`ecommerce`、`showcase`） | 10 |
| `kit-06-retro-terminal` | 复古终端绿光矩阵套装（Retro Terminal Matrix Kit） | `group-a-tech`（科技暗夜派） | 暗夜（`dark`） | 宣传（`showcase`） | 10 |
| `kit-07-swiss-grid` | 瑞士冷白精密刻度套装（Swiss Precision Grid Kit） | `group-b-editorial`（极简高奢派） | 明亮（`light`） | 宣传（`showcase`） | 10 |
| `kit-08-noir-gold` | 黑金高奢微光套装（Noir Gold Atelier Kit） | `group-b-editorial`（极简高奢派） | 暗夜（`dark`） | 电商 / 宣传（`ecommerce`、`showcase`） | 10 |
| `kit-09-editorial-serif` | 时尚衬线杂志套装（Editorial Serif Magazine Kit） | `group-b-editorial`（极简高奢派） | 明亮（`light`） | 宣传（`showcase`） | 10 |
| `kit-10-travertine-gallery` | 米白洞石美术馆套装（Travertine Museum Kit） | `group-b-editorial`（极简高奢派） | 明亮（`light`） | 电商 / 宣传（`ecommerce`、`showcase`） | 10 |
| `kit-11-champagne-velvet` | 香槟丝绒礼盒套装（Champagne Velvet Maison Kit） | `group-b-editorial`（极简高奢派） | 暗夜（`dark`） | 电商 / 宣传（`ecommerce`、`showcase`） | 10 |
| `kit-12-silver-halide` | 银盐黑白高对比套装（Silver Halide Monochrome Kit） | `group-b-editorial`（极简高奢派） | 明亮（`light`） | 宣传（`showcase`） | 10 |
| `kit-13-neo-brutalism` | 新粗野撞色硬描边套装（Neo-Brutalism Clash Kit） | `group-c-playful`（潮酷多巴胺派） | 明亮（`light`） | 电商（`ecommerce`） | 10 |
| `kit-14-liquid-glass` | 苹果液态毛玻璃套装（Liquid Glass Frost Kit） | `group-c-playful`（潮酷多巴胺派） | 明亮（`light`） | 电商 / 宣传（`ecommerce`、`showcase`） | 10 |
| `kit-15-clay-3d` | 治愈奶油 3D 软泥套装（Soft Clay 3D Kit） | `group-c-playful`（潮酷多巴胺派） | 明亮（`light`） | 电商 / 宣传（`ecommerce`、`showcase`） | 10 |
| `kit-16-dopamine-candy` | 多巴胺糖果弹跳套装（Dopamine Candy Bounce Kit） | `group-c-playful`（潮酷多巴胺派） | 明亮（`light`） | 电商（`ecommerce`） | 10 |
| `kit-17-frosted-acrylic` | 磨砂亚克力浮雕套装（Frosted Acrylic Relief Kit） | `group-c-playful`（潮酷多巴胺派） | 明亮（`light`） | 电商 / 宣传（`ecommerce`、`showcase`） | 10 |
| `kit-18-kinetic-orange` | 活力运动能量橙套装（Kinetic Energy Orange Kit） | `group-c-playful`（潮酷多巴胺派） | 暗夜（`dark`） | 电商 / 宣传（`ecommerce`、`showcase`） | 10 |
| `kit-19-rice-paper-ink` | 东方宣纸印章水墨套装（Rice Paper & Seal Ink Kit） | `group-d-heritage`（东方复古工业派） | 明亮（`light`） | 电商 / 宣传（`ecommerce`、`showcase`） | 10 |
| `kit-20-vintage-film-35mm` | 35mm 暖调复古胶片套装（35mm Warm Film Kit） | `group-d-heritage`（东方复古工业派） | 暗夜（`dark`） | 宣传（`showcase`） | 10 |
| `kit-21-industrial-blueprint` | 硬核德系工业蓝图套装（German Industrial Blueprint Kit） | `group-d-heritage`（东方复古工业派） | 暗夜（`dark`） | 宣传（`showcase`） | 10 |
| `kit-22-walnut-brass` | 胡桃木黄铜声学套装（Walnut & Brass Hi-Fi Kit） | `group-d-heritage`（东方复古工业派） | 暗夜（`dark`） | 电商 / 宣传（`ecommerce`、`showcase`） | 10 |
| `kit-23-wabi-terracotta` | 侘寂赤陶自然肌理套装（Wabi-Sabi Terracotta Kit） | `group-d-heritage`（东方复古工业派） | 明亮（`light`） | 电商 / 宣传（`ecommerce`、`showcase`） | 10 |
| `kit-24-medieval-parchment` | 中世纪典藏羊皮卷套装（Illuminated Parchment Kit） | `group-d-heritage`（东方复古工业派） | 明亮（`light`） | 宣传（`showcase`） | 10 |
| `kit-25-aurora-audio` | 极光频谱套装（Aurora Audio Kit） | `group-a-tech` | 暗色（`dark`） | 宣传 / 电商 | 10 |
| `kit-26-botanic-folio` | 植物图鉴套装（Botanic Folio Kit） | `group-b-editorial` | 明亮（`light`） | 宣传 / 电商 | 10 |
| `kit-27-pixel-arcade` | 像素街机套装（Pixel Arcade Kit） | `group-c-playful` | 暗色（`dark`） | 宣传 / 电商 | 10 |
| `kit-28-cobalt-porcelain` | 青花瓷套装（Cobalt Porcelain Kit） | `group-d-heritage` | 明亮（`light`） | 宣传 / 电商 | 10 |
| `kit-29-abyss-atlas` | 深海等高线套装（Abyss Atlas Kit） | `group-a-tech` | 暗色（`dark`） | 宣传 / 电商 | 10 |
| `kit-30-event-horizon` | 事件视界套装（Event Horizon Kit） | `group-a-tech` | 暗色（`dark`） | 宣传 / 电商 | 10 |
