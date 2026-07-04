/**
 * recipeService.js
 * 数据服务层 - 从 recipes.json 加载和管理菜谱数据
 * 前端只读取此文件提供的接口
 * 包含容错处理，确保数据异常时不会崩溃
 */

import recipesData from '../data/recipes.json'

/**
 * 获取经过安全检查的菜谱列表
 * 过滤掉无效记录，确保每条记录都有基本字段
 * @returns {Array} 有效的菜谱列表
 */
function getSafeRecipes() {
  if (!Array.isArray(recipesData)) {
    console.warn('[recipeService] recipes.json 根元素不是数组，返回空列表')
    return []
  }

  return recipesData.filter((r) => {
    if (!r || typeof r !== 'object') return false
    if (!r.id || typeof r.id !== 'string') return false
    if (!r.productName || typeof r.productName !== 'string') return false
    return true
  }).map((r) => ({
    ...r,
    // 确保数组字段存在且为数组
    cupSize: Array.isArray(r.cupSize) ? r.cupSize : [],
    tags: Array.isArray(r.tags) ? r.tags : [],
    ingredients: Array.isArray(r.ingredients) ? r.ingredients : [],
    steps: Array.isArray(r.steps) ? r.steps : [],
    notes: Array.isArray(r.notes) ? r.notes : [],
    warnings: Array.isArray(r.warnings) ? r.warnings : [],
    // 确保 source 存在
    source: r.source && typeof r.source === 'object' ? r.source : { pdf: 'unknown', pages: [] },
  }))
}

/**
 * 获取所有菜谱列表
 * @returns {Array} 全部菜谱
 */
export function getAllRecipes() {
  return getSafeRecipes()
}

/**
 * 根据 ID 获取单个菜谱
 * @param {string} id - 菜谱 ID
 * @returns {Object|null} 菜谱对象或 null
 */
export function getRecipeById(id) {
  return getSafeRecipes().find((r) => r.id === id) || null
}

/**
 * 获取所有分类列表
 * @returns {string[]} 分类名数组
 */
export function getAllCategories() {
  const cats = new Set(getSafeRecipes().map((r) => r.category).filter(Boolean))
  return [...cats].sort()
}

/**
 * 获取所有变体类型（热饮/冰饮等）
 * @returns {string[]} 变体数组
 */
export function getAllVariants() {
  const variants = new Set(getSafeRecipes().map((r) => r.variant).filter(Boolean))
  return [...variants].sort()
}

/**
 * 获取所有杯型
 * @returns {string[]} 杯型数组
 */
export function getAllCupSizes() {
  const sizes = new Set()
  getSafeRecipes().forEach((r) => {
    if (r.cupSize && Array.isArray(r.cupSize)) {
      r.cupSize.forEach((s) => sizes.add(s))
    }
  })
  return [...sizes].sort()
}

/**
 * 获取所有标签
 * @returns {string[]} 标签数组
 */
export function getAllTags() {
  const tags = new Set()
  getSafeRecipes().forEach((r) => {
    if (r.tags && Array.isArray(r.tags)) {
      r.tags.forEach((t) => tags.add(t))
    }
  })
  return [...tags].sort()
}

/**
 * 获取数据健康报告
 * @returns {{ total: number, valid: number, issues: string[] }}
 */
export function getDataHealthReport() {
  const issues = []
  const safeRecipes = getSafeRecipes()

  if (!Array.isArray(recipesData)) {
    return { total: 0, valid: 0, issues: ['recipes.json 根元素不是数组'] }
  }

  const invalidCount = recipesData.length - safeRecipes.length
  if (invalidCount > 0) {
    issues.push(`${invalidCount} 条记录缺少 id 或 productName`)
  }

  const emptySteps = safeRecipes.filter((r) => r.steps.length === 0).length
  if (emptySteps > 0) {
    issues.push(`${emptySteps} 条记录缺少制作步骤`)
  }

  const noSource = safeRecipes.filter((r) => r.source.pdf === 'unknown').length
  if (noSource > 0) {
    issues.push(`${noSource} 条记录缺少来源信息`)
  }

  return {
    total: recipesData.length,
    valid: safeRecipes.length,
    issues,
  }
}

/**
 * 获取相关菜谱（同分类、同标签的其他产品）
 * @param {Object} recipe - 当前菜谱
 * @param {number} limit - 最多返回数量
 * @returns {Array} 相关菜谱列表
 */
export function getRelatedRecipes(recipe, limit = 4) {
  if (!recipe) return []

  const all = getSafeRecipes()
  const scored = all
    .filter((r) => r.id !== recipe.id)
    .map((r) => {
      let score = 0
      // 同分类 +3
      if (r.category === recipe.category) score += 3
      // 同变体 +2
      if (r.variant === recipe.variant) score += 2
      // 共同标签 +1 每个
      if (r.tags && recipe.tags) {
        const common = r.tags.filter((t) => recipe.tags.includes(t))
        score += common.length
      }
      // 共同原料 +0.5 每个
      if (r.ingredients && recipe.ingredients) {
        const common = r.ingredients.filter((i) => recipe.ingredients.includes(i))
        score += common.length * 0.5
      }
      return { recipe: r, score }
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.recipe)

  return scored
}
