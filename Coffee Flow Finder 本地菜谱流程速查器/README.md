# Coffee Flow Finder

本地咖啡店制作流程速查器 —— 把 PDF 菜谱变成可快速搜索的步骤卡片。

> ⚠️ 本项目所有数据仅保存在本地，不会上传到任何服务器。

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 准备数据

#### 方式 A：使用示例数据

```bash
# 复制示例数据
cp data/recipes.example.json src/data/recipes.json
```

#### 方式 B：从 PDF 提取真实数据

```bash
# 1. 将 PDF 放入 /pdfs 目录
# 2. 安装 Python 依赖
pip install PyMuPDF

# 3. 提取 PDF 文本
python scripts/extract-pdf-text.py

# 4. 规范化为菜谱数据
python scripts/normalize-recipes.py

# 5. 校验数据
python scripts/validate-recipes.py

# 6. 将生成的 data/recipes.json 复制到 src/data/recipes.json
cp data/recipes.json src/data/recipes.json
```

### 3. 启动开发服务器

```bash
npm run dev
```

浏览器访问 <http://localhost:3000>

### 4. 构建生产版本

```bash
npm run build
npm run preview
```

## 功能特性

- 🔍 **快速搜索** - 支持产品名、关键词、原料、步骤内容搜索
- 📜 **搜索历史** - 自动记录搜索关键词，点击快速重搜
- 🏷️ **分类筛选** - 按分类（咖啡/茶饮/餐食/其他）、变体（热饮/冰饮）、杯型筛选
- 🔥 **快捷筛选** - 热饮、冰饮、杯型、收藏、最近查看、高频查看
- ☁️ **标签云** - 可视化标签筛选面板
- 📋 **步骤卡片** - 清晰的分步制作流程，一目了然
- 🧭 **步骤导航** - 步骤多时显示快速跳转导航条
- ⏱ **计时高亮** - 自动检测步骤中的时间信息并高亮提醒
- 📋 **步骤复制** - 一键复制步骤内容
- 🎯 **搜索高亮** - 搜索结果和详情页步骤中高亮显示关键词
- ⭐ **收藏功能** - 本地收藏常用产品
- 🕐 **最近查看** - 自动记录最近查看的产品
- 🔥 **高频查看** - 基于查看次数自动排序常用产品
- 🔗 **相关推荐** - 详情页底部推荐同分类/同标签产品
- 🎲 **随机推荐** - 随机跳转到一个产品
- 📊 **紧凑视图** - 切换紧凑/标准卡片布局
- ⌨️ **快捷键** - Ctrl+K 搜索 / Esc 返回 / P 打印
- 🖨️ **打印友好** - 详情页支持打印，步骤编号清晰
- 🌙 **深色模式** - 夜班护眼
- 📱 **移动端适配** - 手机和电脑都能用，优化触摸体验
- 👁️ **只看步骤** - 精简模式，只显示核心制作步骤
- 🏥 **数据健康检查** - 自动检测数据缺失和格式问题
- 🛡️ **容错显示** - 缺失字段优雅降级，不会崩溃
- ♿ **无障碍** - ARIA 标签、键盘导航支持
- 📦 **代码分割** - 路由懒加载，首屏加载更快
- 🧩 **面包屑导航** - 详情页顶部显示导航路径
- 🖼️ **产品头像** - 卡片左侧显示分类色首字母图标
- 📤 **数据导出** - 一键导出当前数据为 JSON 文件
- 📋 **复制全部** - 详情页一键复制全部步骤内容
- 🔙 **滚动恢复** - 路由切换时自动回到顶部

## 项目结构

```text
coffee-flow-finder/
├── pdfs/                    # PDF 源文件（不提交到 Git）
├── extracted/               # 提取的文本（不提交到 Git）
├── data/
│   ├── recipes.example.json # 示例数据（提交到 Git）
│   └── recipes.json         # 真实数据（不提交到 Git）
├── scripts/
│   ├── extract-pdf-text.py  # PDF 文本提取脚本
│   ├── normalize-recipes.py # 菜谱规范化脚本
│   ├── validate-recipes.py  # 数据校验脚本
│   └── update-recipes.bat   # Windows 一键更新脚本
├── src/
│   ├── components/          # UI 组件
│   │   ├── Header.jsx
│   │   ├── SearchBox.jsx
│   │   ├── RecipeCard.jsx
│   │   ├── StepCard.jsx
│   │   ├── SourceBadge.jsx
│   │   ├── EmptyState.jsx
│   │   ├── HighlightText.jsx
│   │   ├── DataHealthCheck.jsx
│   │   ├── GlobalStats.jsx
│   │   ├── ScrollToTop.jsx
│   │   └── ErrorBoundary.jsx
│   ├── pages/               # 页面
│   │   ├── Home.jsx
│   │   └── RecipeDetail.jsx
│   ├── services/            # 数据服务
│   │   └── recipeService.js
│   ├── utils/               # 工具函数
│   │   ├── search.js
│   │   ├── storage.js
│   │   └── useKeyboard.js
│   ├── data/                # 前端数据
│   │   └── recipes.json
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── docs/                    # 文档
│   ├── data-format.md
│   ├── import-workflow.md
│   ├── local-security.md
│   └── overnight-progress.md
├── .gitignore
├── package.json
├── vite.config.js
└── README.md
```

## 数据安全

- ✅ `pdfs/` 目录在 `.gitignore` 中，不会被提交
- ✅ `extracted/` 目录在 `.gitignore` 中，不会被提交
- ✅ `data/recipes.json` 真实数据在 `.gitignore` 中，不会被提交
- ✅ 只有 `data/recipes.example.json` 示例数据会被提交
- ✅ 示例数据使用通用名称，不包含真实品牌信息
- ✅ 纯前端应用，不需要后端服务器

## 文档

- [数据格式说明](docs/data-format.md) - recipes.json 字段定义
- [导入工作流](docs/import-workflow.md) - 从 PDF 到可搜索数据的完整流程
- [本地安全策略](docs/local-security.md) - 内部资料保护规则
- [开发进度](docs/overnight-progress.md) - 整夜开发记录

## 技术栈

- **前端**: React 18 + Vite（代码分割 + 路由懒加载）
- **路由**: React Router DOM 6
- **数据**: 本地 JSON（30 条示例数据）
- **样式**: 纯 CSS（咖啡主题配色 + 深色模式 + 打印样式）
- **PDF 处理**: Python + PyMuPDF
- **存储**: localStorage（收藏、最近查看、搜索历史、访问计数）
- **无障碍**: ARIA 标签 + 键盘导航
- **PWA**: Web App Manifest（可添加到主屏幕）

## 许可

仅供个人学习和内部使用。
