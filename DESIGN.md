# Coffee Flow Finder - 设计文档

## 项目概述

Coffee Flow Finder (CFF) 是一个咖啡制作流程速查系统，将 PDF 菜谱转化为结构化的制作步骤卡片。面向咖啡店员工和咖啡爱好者，提供快速搜索、温度筛选、杯型筛选等功能，支持纯本地离线运行。

### 核心价值

- 快速查找任意咖啡饮品的制作步骤
- 结构化展示温度、杯型、步骤、小贴士
- 来源可追溯（PDF 文件名 + 页码）
- 纯本地运行，无需联网

## 技术栈

| 层级 | 技术 |
|------|------|
| 构建工具 | Vite 6 |
| 前端框架 | React 18 |
| 路由 | React Router DOM 6 |
| 样式 | 原生 CSS（CSS Variables） |
| PDF 处理 | Python + PyMuPDF |
| 离线支持 | PWA (Service Worker + Web App Manifest) |

## 数据模型

### PDF 处理流程

```
PDF 文件 → [extract-pdf-text.py] → extracted-text.json → [normalize-recipes.py] → recipes.json → 人工审核 → 前端使用
```

### recipes.json 数据结构

```json
{
  "id": "string",          // 唯一标识符
  "name": "string",        // 产品名称（中英双语）
  "temp": "hot|cold|ice",  // 温度类型
  "size": "S|M|L",         // 杯型
  "keywords": ["string"],  // 搜索关键词
  "steps": [               // 制作步骤
    {
      "text": "string",    // 步骤描述
      "tip": "string"      // 小贴士（可选）
    }
  ],
  "note": "string",        // 备注信息
  "source": {              // 来源信息
    "file": "string",      // PDF 文件名
    "page": number         // 页码
  }
}
```

### 数据规模

当前 12 条菜谱记录，预期扩展至 50-200 条。数据量不大，适合客户端全量加载 + 前端搜索。

## 前端架构

### 路由结构

| 路径 | 页面 | 说明 |
|------|------|------|
| `/` | Home | 首页：搜索框 + 快速筛选 + 全部产品列表 |
| `/search` | SearchResults | 搜索结果：支持 q/temp/size URL 参数 |
| `/recipe/:id` | RecipeDetail | 产品详情：步骤卡片 + 来源 + 备注 |

### 组件层次

```
App
├── Header (sticky 顶部导航)
├── Home
│   ├── SearchBox (搜索框)
│   ├── QuickFilters (快速筛选按钮)
│   └── ProductCard[] (产品卡片网格)
├── SearchResults
│   ├── SearchBox
│   ├── FilterBar (温度 + 杯型筛选)
│   └── ProductCard[]
└── RecipeDetail
    ├── RecipeHeader (名称 + 标签 + 来源 + 备注)
    └── StepCard[] (步骤卡片)
```

### 状态管理

- 使用 React 原生 `useState` + `useMemo`，无外部状态库
- URL 参数驱动搜索和筛选状态（可分享、可后退）
- 数据通过 JSON 静态导入，首次加载即全量缓存

## 搜索与筛选系统

### 搜索策略

1. **关键词匹配**：产品名称、keywords 数组、步骤文本三向模糊匹配
2. **温度筛选**：hot / cold / ice 精确匹配
3. **杯型筛选**：S / M / L 精确匹配
4. **组合查询**：关键词 + 温度 + 杯型可叠加

### 性能优化

- 使用 `useMemo` 缓存搜索结果，避免每次渲染重新计算
- 搜索输入添加防抖（debounce），减少频繁触发
- 搜索索引：预构建搜索索引映射，避免遍历全量数据

## 样式设计

### 设计语言

- 色调：咖啡棕色系（brown/cream/gold），温暖专业
- 圆角卡片布局，hover 提升 + 阴影
- Sticky 顶部导航，始终可访问
- 响应式网格：桌面 3 列 → 手机 1 列

### CSS 变量

```css
--coffee-brown: #6F4E37    /* 主色调 */
--coffee-dark: #3C2415     /* 深色 */
--coffee-light: #C4A882    /* 浅色 */
--coffee-cream: #F5F0EB    /* 背景色 */
--accent-gold: #D4A762     /* 强调色 */
```

## 参考实现与借鉴

### 同类产品参考

| 应用 | 亮点 | 可借鉴点 |
|------|------|----------|
| Filtru | 干净的冲泡流程界面、步骤引导 | 步骤卡片交互、计时器集成 |
| Beanconqueror | 详细的冲泡参数记录 | 参数化筛选、历史记录 |
| SCA App | 行业标准数据结构 | 杯型/温度标准化 |
| Paprika Recipe Manager | 离线优先架构 | PWA 缓存策略、离线 UX |

### 借鉴的最佳实践

1. **步骤式卡片布局**：将冲泡步骤拆分为可交互的卡片（当前已实现，可增加完成状态追踪）
2. **拇指友好导航**：主要操作放在屏幕下 1/3（当前使用顶部 sticky header，可增加底部操作栏）
3. **暗色模式**：清晨/夜间使用场景必需（待实现）
4. **视觉计时器**：冲泡步骤中嵌入倒计时（高级功能，待规划）
5. **离线优先**：厨房环境网络信号差，PWA 缓存策略保证可用性（已实现基本版）
6. **大触控区域**：最小 44x44dp 的触控区域，适合操作咖啡设备时使用（已满足）

### 技术参考

- PWA 缓存策略：Network-First（HTML）+ Cache-First（静态资源）
- 搜索性能：预构建索引 + 防抖 + useMemo（已实现）
- 代码分包：vendor chunk 独立，优化缓存命中（已实现）
- Service Worker：使用 skipWaiting + clients.claim 确保更新及时生效

## 已知问题与改进方向

### 已完成优化

- [x] PWA 支持（Service Worker + Manifest）
- [x] 搜索防抖优化（200ms debounce）
- [x] 搜索索引缓存（预构建 Map 索引）
- [x] 重复工具函数提取（getTempTag/getSizeTag 共享）
- [x] .gitignore 配置
- [x] Vite 构建优化（terser 压缩、vendor 分包）
- [x] 移动端 meta 标签完善（viewport-fit、theme-color、apple-web-app）
- [x] Error Boundary 全局错误捕获
- [x] 详情页返回按钮改进（navigate(-1) 记忆来源页）
- [x] recipes.json 修复（未转义引号导致 JSON 解析失败）
- [x] 响应式改进（380px 断点、safe-area 适配）
- [x] 无障碍属性（aria-label 搜索框）
- [x] iOS 输入框缩放防护（font-size >= 16px）

### 已知环境问题

- Vite 6.4.3 在 Windows 中文路径下运行 dev/build 时有 `spawn EPERM` 警告
  - 原因：esbuild 的 `optimizeSafeRealPathSync` 对非 ASCII 路径的兼容问题
  - 影响：仅依赖扫描阶段的警告，dev 服务器正常工作
  - 建议：将项目移至纯 ASCII 路径（如 `C:\projects\cff`）可消除此警告

### 待改进

- [ ] PDF 解析脚本增加正则优化（更多产品名识别模式）
- [ ] 收藏/最近查看功能（localStorage）
- [ ] 步骤进度追踪（制作时标记完成步骤）
- [ ] 暗色模式支持
- [ ] 单元测试覆盖
- [ ] 多语言支持（i18n）
- [ ] PDF 在线预览集成
- [ ] 步骤内嵌计时器功能
- [ ] 底部导航栏（拇指友好操作）
- [ ] 分享功能（生成步骤图片分享到社交媒体）

---

## 优化记录

### 2026-06-27 — 第一轮优化

| 类别 | 改进项 | 状态 |
|------|--------|------|
| PWA | Service Worker 版本更新（v1 → v2） | ✅ 完成 |
| PWA | 添加 message 事件监听（SKIP_WAITING） | ✅ 完成 |
| SEO | index.html 已有完整 meta 标签 | ✅ 已有 |
| SEO | manifest.json 已配置 | ✅ 已有 |
| 文档 | DESIGN.md 设计文档（191行） | ✅ 完成 |

### 2026-06-27 — 第二轮深度优化

| 类别 | 改进项 | 状态 |
|------|--------|------|
| 搜索体验 | 首页搜索框增加清除按钮（✕），输入时可一键清空 | ✅ 完成 |
| 搜索体验 | 搜索页增加清除按钮，与首页行为一致 | ✅ 完成 |
| 搜索体验 | 首页 Escape 键快速清空搜索输入 | ✅ 完成 |
| 搜索体验 | 页面加载/路由切换时自动滚动到顶部 | ✅ 完成 |
| 步骤展示 | 步骤之间增加竖向连接线，视觉引导更清晰 | ✅ 完成 |
| 步骤展示 | 步骤计数徽章提取为 CSS class（`.step-count-badge`），移除内联样式 | ✅ 完成 |
| 暗色模式 | 新增 `prefers-color-scheme: dark` 自动适配（完整 CSS 变量重映射） | ✅ 完成 |
| 无障碍 | 新增 `:focus-visible` 全局样式，键盘导航时显示聚焦轮廓 | ✅ 完成 |
| 可访问性 | 搜索清除按钮增加 `aria-label="清除搜索"` | ✅ 完成 |
| 样式完善 | `html { scroll-behavior: smooth }` 平滑滚动 | ✅ 完成 |
| 样式完善 | 返回按钮增加 `cursor: pointer` 和完整按钮样式重置 | ✅ 完成 |
| 打印支持 | 新增 `@media print` 样式，隐藏导航/搜索，优化步骤卡片打印 | ✅ 完成 |
| 响应式 | 移动端步骤连接线位置自适应（`left: 31px`） | ✅ 完成 |
| 架构 | 步骤列表外层包裹 `.steps-list` 容器，支持连接线布局 | ✅ 完成 |
