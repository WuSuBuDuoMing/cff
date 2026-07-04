# 数据格式说明

## recipes.json 结构

`recipes.json` 是一个 JSON 数组，每个元素代表一个产品的制作流程。

## 字段定义

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `id` | string | ✅ | 唯一标识符，建议使用英文短横线格式 |
| `productName` | string | ✅ | 产品名称 |
| `variant` | string | ❌ | 变体类型：`热饮` / `冰饮` / `常温` / `其他` |
| `category` | string | ❌ | 分类：`咖啡` / `茶饮` / `冰饮` / `热饮` / `餐食` / `其他` |
| `cupSize` | string[] | ❌ | 杯型数组，如 `["12oz", "16oz"]` |
| `tags` | string[] | ❌ | 标签数组，用于搜索 |
| `ingredients` | string[] | ❌ | 原料列表 |
| `steps` | object[] | ✅ | 制作步骤数组（见下方） |
| `notes` | string[] | ❌ | 备注 |
| `warnings` | string[] | ❌ | 重要提醒 |
| `source` | object | ✅ | 来源信息（见下方） |
| `updatedAt` | string | ❌ | 最后更新日期，格式 `YYYY-MM-DD` |

## steps 结构

每个步骤是一个对象：

```json
{
  "title": "步骤标题",
  "content": "具体操作内容",
  "notes": ["可选备注1", "可选备注2"],
  "tables": [
    {
      "title": "表格标题",
      "headers": ["列1", "列2"],
      "rows": [
        ["值1", "值2"]
      ]
    }
  ]
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `title` | string | ❌ | 步骤标题 |
| `content` | string | ✅ | 具体操作描述 |
| `notes` | string[] | ❌ | 该步骤的备注/提示 |
| `tables` | object[] | ❌ | 参数表格（如萃取参数） |

## source 结构

```json
{
  "pdf": "文件名.pdf",
  "pages": [12, 13]
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `pdf` | string | ✅ | 来源 PDF 文件名 |
| `pages` | number[] | ✅ | 来源页码数组 |

## 完整示例

```json
{
  "id": "example-espresso",
  "productName": "经典浓缩咖啡",
  "variant": "热饮",
  "category": "咖啡",
  "cupSize": ["8oz"],
  "tags": ["浓缩", "意式", "基底"],
  "ingredients": ["浓缩咖啡豆", "纯净水"],
  "steps": [
    {
      "title": "准备手柄",
      "content": "取下手柄，用清洁布擦拭粉碗，确保干燥无残留",
      "notes": ["粉碗必须干燥"],
      "tables": []
    },
    {
      "title": "萃取",
      "content": "装上手柄，启动萃取，观察出液状态",
      "notes": [],
      "tables": [
        {
          "title": "萃取参数",
          "headers": ["参数", "标准值", "可接受范围"],
          "rows": [
            ["萃取时间", "25-30 秒", "20-35 秒"],
            ["出液量", "36ml", "30-40ml"]
          ]
        }
      ]
    }
  ],
  "notes": ["萃取时间不足 20 秒说明研磨太粗"],
  "warnings": ["手柄温度很高，注意防烫"],
  "source": {
    "pdf": "示例制作手册.pdf",
    "pages": [12]
  },
  "updatedAt": "2024-01-15"
}
```

## ID 命名规范

建议使用以下格式：

```
{产品英文名}-{变体}
```

示例：
- `espresso` - 浓缩咖啡
- `americano-hot` - 热美式
- `iced-latte` - 冰拿铁
- `matcha-latte` - 抹茶拿铁

## 搜索覆盖范围

以下字段会被搜索功能索引：

1. `productName` - 优先级最高
2. `tags` - 标签
3. `ingredients` - 原料
4. `category` - 分类
5. `variant` - 变体
6. `cupSize` - 杯型
7. `steps[].title` - 步骤标题
8. `steps[].content` - 步骤内容
9. `notes` - 备注
10. `warnings` - 警告
11. `source.pdf` - 来源文件名
