# AERIN · 驭风 X1 — 单产品官网（面试作品集）

电影感单产品滚动叙事站，风格参考 nanfu.global 一类的深色 3D 产品展示站。
原生 HTML/CSS/JS，零依赖、无构建。双击 `index.html` 即可在浏览器预览。

## 文件结构

```
product-showcase/
├── index.html   # 单页，11 章滚动叙事（preloader → hero → manifesto → sticky 三章 → 规格 → 细节特写 → 磁吸风嘴 → 气流动画 → 设计背后 → CTA/页脚）
├── style.css    # :root 设计变量（bg #0a0a0f / accent 暖铜 #d9a066），全部样式
├── script.js    # preloader / 自定义光标 / 辉光 / 滚动显现 / sticky 视角切换 / 数字跳动 / 特写切换 / 五视图切换器 / canvas 气流动画
├── PROMPTS.md   # 分区块提示词拆解（可投喂 AI 复现/修改单章）
└── assets/
    ├── hero.png            # 成品渲染（3/4 黑底，1.png）
    ├── front.png           # 正视图（→ 五视图切换器）
    ├── back.png            # 后视图（→ sticky 章 02 CORE）
    ├── side-controls.png   # 侧视按键（→ sticky 章 03 CLIMATE·IONS）
    ├── side-filter.png     # 进风格栅特写（→ 细节章 01）
    ├── buttons.png         # 按键特写（→ 细节章 02）
    ├── nozzle.png          # 磁吸风嘴吸附特写（→ 细节章 03 + 风嘴章）
    ├── quarter.png         # 前 3/4 视角（→ sticky 章 01 AIRFLOW + 五视图）
    ├── exploded.png        # 磁吸风嘴爆炸分解（→ 风嘴章 + 设计背后）
    ├── process-blender.png # Blender Cycles 渲染设置截图
    └── resume.pdf          # 作品集简历 PDF
```

## 章节速查

| 章节 | 说明 |
|------|------|
| Preloader | AERIN 字标逐字揭示 + 进度条，揭幕 |
| Hero | 产品渲染悬浮 + 超大标题 + 鼠标辉光 + scroll cue |
| Manifesto | 超大字逐词揭示 |
| Sticky 三章 | 产品图 sticky + 三视角随章节交叉淡切（quarter / back / side-controls），数字跳动 |
| 规格 | 参数排版列表，hover 逐条亮起 |
| 细节 Macro | sticky 三张真特写（格栅 / 按键 / 磁吸风嘴）随滚动切换，右侧注记同步高亮 |
| 磁吸风嘴 | 爆炸分解图 + "一套磁吸，三种气流形态" 卖点 |
| 气流动画 | canvas 粒子流场，鼠标扰动 |
| 设计背后 | 渲染设置截图 + **五视图交互切换器** + 爆炸图 + 工具链（面试加分章） |
| CTA + 页脚 | 联系 / 简历下载 / 回顶部 |

## 可改项

- 品牌名 / 型号 / 文案：`index.html` 全文直接编辑
- 配色：`style.css` 顶部 `:root`（`--accent` 换色即可）
- 联系方式：页脚 `<footer class="cta">` 区块
- 所有动效尊重 `prefers-reduced-motion`

## 本地预览（如需 HTTP 访问）

```bash
node _serve.js   # 或任意静态服务器（python -m http.server 等），端口 8099
```

## 部署 GitHub Pages

- 线上地址：**https://whx97322663-glitch.github.io/product-showcase/**
- 仓库：`whx97322663-glitch/product-showcase`（公开）
- 构建：`.github/workflows/deploy-pages.yml` 标准 Pages 工作流，push 到 `main` 自动部署
- 更新内容后：改本地文件 → `git add / commit / push`，约 1-2 分钟生效
- 注意：本地目录里的 `_serve.js` 是本地预览用辅助脚本，不推仓库
