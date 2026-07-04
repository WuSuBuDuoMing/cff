/**
 * 数据加载与搜索模块
 * 从 /data/recipes.json 加载所有产品数据，提供搜索、筛选、标签映射等工具函数
 */
import recipesData from '../data/recipes.json'

// ===== 预构建搜索索引 =====
let _searchIndex = null

function buildSearchIndex(data) {
  const index = new Map()
  data.forEach((recipe) => {
    // 将可搜索文本合并并预处理
    const tokens = [
      recipe.name,
      ...(recipe.keywords || []),
      ...(recipe.steps || []).map((s) => s.text),
    ]
      .join(' ')
      .toLowerCase()
      .split(/\s+/)

    index.set(recipe.id, {
      recipe,
      nameLower: recipe.name.toLowerCase(),
      keywordsLower: (recipe.keywords || []).map((k) => k.toLowerCase()),
      tokens: new Set(tokens),
    })
  })
  return index
}

function getSearchIndex() {
  if (!_searchIndex) {
    _searchIndex = buildSearchIndex(recipesData)
  }
  return _searchIndex
}

// ===== 标签映射（共享） =====
const TEMP_MAP = {
  hot: { className: 'tag-hot', label: '热' },
  cold: { className: 'tag-cold', label: '冷' },
  ice: { className: 'tag-ice', label: '冰' },
}

const SIZE_MAP = {
  S: { className: 'tag-size-s', label: '小杯' },
  M: { className: 'tag-size-m', label: '中杯' },
  L: { className: 'tag-size-l', label: '大杯' },
}

const TEMP_MAP_DETAIL = {
  hot: { className: 'tag-hot', label: '热饮' },
  cold: { className: 'tag-cold', label: '冷饮' },
  ice: { className: 'tag-ice', label: '冰饮' },
}

const SIZE_MAP_DETAIL = {
  S: { className: 'tag-size-s', label: '小杯 S' },
  M: { className: 'tag-size-m', label: '中杯 M' },
  L: { className: 'tag-size-l', label: '大杯 L' },
}

export function getTempTag(temp, detail = false) {
  const map = detail ? TEMP_MAP_DETAIL : TEMP_MAP
  return map[temp] || { className: '', label: temp || '' }
}

export function getSizeTag(size, detail = false) {
  const map = detail ? SIZE_MAP_DETAIL : SIZE_MAP
  return map[size] || { className: '', label: size || '' }
}

// ===== 数据获取 =====

/**
 * 获取所有产品列表
 */
export function getAllRecipes() {
  return recipesData
}

/**
 * 根据 ID 获取单个产品（使用索引加速）
 */
export function getRecipeById(id) {
  const index = getSearchIndex()
  const entry = index.get(id)
  return entry ? entry.recipe : null
}

/**
 * 搜索产品（使用预构建索引）
 * 支持：名称、关键词、冷热类型、杯型
 */
export function searchRecipes(query, filters = {}) {
  const q = (query || '').trim().toLowerCase()
  const index = getSearchIndex()
  let results = []

  if (q) {
    // 使用索引搜索
    for (const [, entry] of index) {
      const nameMatch = entry.nameLower.includes(q)
      const keywordMatch = entry.keywordsLower.some((kw) => kw.includes(q))
      const tokenMatch = entry.tokens.has(q)
      if (nameMatch || keywordMatch || tokenMatch) {
        results.push(entry.recipe)
      }
    }
  } else {
    results = recipesData
  }

  // 冷热类型过滤
  if (filters.temp) {
    results = results.filter((r) => r.temp === filters.temp)
  }

  // 杯型过滤
  if (filters.size) {
    results = results.filter((r) => r.size === filters.size)
  }

  return results
}

/**
 * 获取所有可用的冷热类型
 */
export function getTempTypes() {
  const types = new Set(recipesData.map((r) => r.temp).filter(Boolean))
  return [...types]
}

/**
 * 获取所有可用的杯型
 */
export function getSizeTypes() {
  const sizes = new Set(recipesData.map((r) => r.size).filter(Boolean))
  return [...sizes]
}
