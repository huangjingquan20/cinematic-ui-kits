---
name: ui-kits-craft
description: >-
  Standard craft guide for creating dual-version (Vanilla HTML/CSS/JS + React
  TS) micro-interaction UI component kits with unified meta.json registry and
  high tactile polish. Read before authoring any kit in this repository.
---

# 高质感双版本微交互 UI 组件套装开发技能（UI Kits Craft）

本技能用于批量沉淀**风格成套、手感惊艳、原生+React双版本同源、且可被后端 SaaS 按风格桶自动装配**的高级前端小组件库。

---

## 一、每套风格套装（Kit）标配 10 大核心组件

每个 `kit-XX-<slug>/` 必须共享同一套色彩、圆角、边框、阴影、字体气质与动效阻尼，标配以下 **10～12 个高复用小组件**：

1. **`navbar-dock`**：悬浮导航栏 / 灵动岛 Dock（带滑动高亮指示器或收缩态）
2. **`action-buttons`**：主/次高质感按钮组（磁吸跟随、流光扫边、液态填充、机械按压回弹等）
3. **`feature-card`**：特性展示卡（鼠标聚光灯追踪 / 3D 微倾转 / 流光描边 / 毛玻璃分层）
4. **`pricing-sku-card`**：价格 / SKU 规格选配卡（含人民币 `¥` 价格、版本/配色切价、推荐角标，适配电商生成器）
5. **`interactive-tabs`**：交互式分段控制器 / 滑动胶囊 Tabs（平滑切换内容面板）
6. **`metric-counter`**：动态数据指标卡（滚动或触发时数字递增动画 + 细线装饰）
7. **`marquee-wall`**：无限无缝跑马灯（买家口碑评价 / 品牌合作标语，悬停缓停）
8. **`compare-slider`**：拖拽对比滑块（支持鼠标与触屏平滑拖动对比前后状态）
9. **`accordion-faq`**：丝滑折叠手风琴（参数表 / FAQ 问答，平滑高度展开与图标旋转）
10. **`drawer-toast-badge`**：优雅滑出抽屉 / 通知 Toast / 动态状态徽章（Badge）组合

---

## 二、标准目录与 `meta.json` 结构

```text
kits/group-a-tech/kit-01-cyber-pulse/
├── meta.json
├── vanilla/
│   ├── theme.css              # 本套通用 CSS 变量与基础样式（独立命名空间防污染）
│   ├── navbar-dock.html       # 含独立 HTML + <style> + <script> 可直接运行片段
│   ├── action-buttons.html
│   └── ... (共 10~12 个组件)
└── react/
    ├── index.ts               # 统一导出本套全部 React 组件
    ├── NavbarDock.tsx
    ├── ActionButtons.tsx
    └── ... (与 vanilla 一一对应)
```

`meta.json` 标准格式：

```json
{
  "id": "kit-01-cyber-pulse",
  "name": "赛博脉冲流光套装",
  "nameEn": "Cyber Pulse Kit",
  "group": "group-a-tech",
  "mode": "dark",
  "scenes": ["ecommerce", "showcase"],
  "styleTags": ["cyber", "neon", "tech", "spotlight"],
  "palette": {
    "bg": "#070b14",
    "surface": "#0f172a",
    "accent": "#22d3ee",
    "text": "#f8fafc"
  },
  "components": [
    {
      "slug": "navbar-dock",
      "name": "悬浮灵动导航",
      "category": "navbar",
      "vanillaFile": "vanilla/navbar-dock.html",
      "reactFile": "react/NavbarDock.tsx"
    }
  ]
}
```

---

## 三、交互质感与工程底线

1. **原创手感**：吸收 *Aceternity UI*、*Magic UI*、*React Bits*、*Uiverse*、*Linear / Apple / Stripe* 的微交互灵魂，但全部原创编写，杜绝粗糙生硬的默认 HTML 控件。
2. **双版本真正同源且零污染**：
   - `vanilla/` 片段必须零外部构建依赖（纯原生 HTML/CSS/JS，通过 CSS 类前缀如 `.k01-` 隔离样式），放到任意静态网页中开箱即用；
   - `react/` 组件使用干净 TypeScript Props 接口，便于直接导入或一键复制。
3. **流畅度与无障碍**：
   - 优先使用 `transform`、`opacity`、`clip-path` 合成层动画保证 60fps；
   - 所有组件尊重 `prefers-reduced-motion: reduce`，且支持基础键盘焦点的清晰可见态；
   - 不依赖脆弱的外部图片链接（纯 CSS/SVG/Canvas 视觉表达，轻量极速）。
