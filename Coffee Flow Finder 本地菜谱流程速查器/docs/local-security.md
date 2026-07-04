# 本地安全策略

## 核心原则

**内部资料不出本地，公开仓库只提交代码。**

## 受保护的目录和文件

以下内容 **严禁** 提交到 Git 仓库：

| 路径 | 内容 | 原因 |
|------|------|------|
| `/pdfs/` | 内部 PDF 菜谱文件 | 内部资料 |
| `/extracted/` | PDF 提取的原始文本 | 内部资料 |
| `/data/recipes.json` | 真实菜谱数据 | 内部资料 |
| `/src/data/recipes.json` | 前端使用的数据 | 内部资料 |

## 安全措施

### 1. .gitignore 保护

```gitignore
# 内部资料保护
pdfs/
extracted/
data/recipes.json
```

### 2. 本地运行

- 项目只在本地电脑运行
- 不连接任何外部数据库
- 不使用云存储
- 不部署到公网服务器
- 收藏和最近查看数据存储在浏览器 localStorage

### 3. 公开仓库内容

GitHub 仓库中只包含：

- ✅ 代码文件
- ✅ 示例假数据 (`recipes.example.json`)
- ✅ 文档和说明
- ✅ Python 脚本
- ❌ **不包含** 任何真实 PDF 文件
- ❌ **不包含** 真实菜谱数据
- ❌ **不包含** 品牌内部资料

### 4. 示例数据规范

`recipes.example.json` 中的数据：

- ✅ 使用通用名称（如"经典浓缩咖啡"）
- ✅ 使用通用步骤描述
- ❌ 不使用真实品牌名称
- ❌ 不复制 PDF 原文
- ❌ 不包含内部配方的精确参数

## 提交前检查清单

在 `git add` 和 `git commit` 前，务必检查：

```bash
# 检查是否有敏感文件被追踪
git status

# 确认以下文件不在 staged 中：
# - pdfs/
# - extracted/
# - data/recipes.json
# - src/data/recipes.json

# 检查 .gitignore 是否生效
git check-ignore pdfs/
git check-ignore data/recipes.json
git check-ignore extracted/
```

## 如果误提交了敏感文件

```bash
# 从 Git 历史中移除（但保留本地文件）
git rm --cached -r pdfs/
git rm --cached data/recipes.json
git rm --cached -r extracted/

# 更新 .gitignore
git add .gitignore
git commit -m "fix: remove sensitive files from tracking"

# 注意：这不会从已推送的历史中删除
# 如果已推送到远程，需要额外处理（如 BFG Repo-Cleaner）
```

## 最佳实践

1. **首次克隆后**：复制 `recipes.example.json` 为 `recipes.json` 查看示例
2. **添加真实数据后**：确认 `.gitignore` 生效再提交
3. **共享项目时**：只分享仓库链接，不分享 `pdfs` 和 `data` 目录
4. **备份数据**：真实数据请单独备份，不要依赖 Git

## 技术实现

- 纯前端应用，无后端 API 调用
- localStorage 存储仅限浏览器本地
- 无外部网络请求
- 构建产物仅包含代码和示例数据
