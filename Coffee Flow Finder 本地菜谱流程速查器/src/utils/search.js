/**
 * search.js
 * 搜索与筛选逻辑
 * 支持多关键词、全字段搜索、相关性排序
 */

/**
 * 搜索菜谱
 * @param {Array} recipes - 全部菜谱数据
 * @param {string} query - 搜索关键词（空格分隔多个关键词）
 * @param {Object} filters - 筛选条件
 * @param {string} filters.category - 分类筛选
 * @param {string} filters.variant - 变体筛选（热饮/冰饮等）
 * @param {string} filters.cupSize - 杯型筛选
 * @param {string} filters.tag - 标签筛选
 * @returns {Array} 匹配的菜谱列表，按相关性排序
 */
export function searchRecipes(recipes, query, filters = {}) {
  let results = [...recipes]

  // 1. 关键词搜索
  const q = (query || '').trim()
  if (q) {
    const keywords = q.split(/\s+/).filter(Boolean)
    results = results
      .map((recipe) => ({
        recipe,
        score: calculateMatchScore(recipe, keywords),
      }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.recipe)
  }

  // 2. 分类筛选
  if (filters.category) {
    results = results.filter((r) => r.category === filters.category)
  }

  // 3. 变体筛选
  if (filters.variant) {
    results = results.filter((r) => r.variant === filters.variant)
  }

  // 4. 杯型筛选
  if (filters.cupSize) {
    results = results.filter(
      (r) => r.cupSize && r.cupSize.includes(filters.cupSize)
    )
  }

  // 5. 标签筛选
  if (filters.tag) {
    results = results.filter(
      (r) => r.tags && r.tags.includes(filters.tag)
    )
  }

  return results
}

/**
 * 计算菜谱与多个关键词的匹配分数
 * 分数越高表示匹配度越好
 *
 * 优先级权重：
 * - productName 完全匹配: 100
 * - productName 包含: 50
 * - tags 匹配: 30
 * - ingredients 匹配: 25
 * - category 匹配: 20
 * - variant 匹配: 15
 * - cupSize 匹配: 10
 * - steps.title 匹配: 8
 * - steps.content 匹配: 5
 * - notes 匹配: 3
 * - warnings 匹配: 3
 * - source.pdf 匹配: 2
 */
function calculateMatchScore(recipe, keywords) {
  let totalScore = 0
  const nameLower = (recipe.productName || '').toLowerCase()

  for (const kw of keywords) {
    const kwLower = kw.toLowerCase()
    let score = 0

    // productName - 最高权重
    if (nameLower === kwLower) {
      score += 100
    } else if (nameLower.includes(kwLower)) {
      score += 50
    }

    // tags
    if (recipe.tags && recipe.tags.some((t) => t.toLowerCase().includes(kwLower))) {
      score += 30
    }

    // ingredients
    if (recipe.ingredients && recipe.ingredients.some((i) => i.toLowerCase().includes(kwLower))) {
      score += 25
    }

    // category
    if (recipe.category && recipe.category.toLowerCase().includes(kwLower)) {
      score += 20
    }

    // variant
    if (recipe.variant && recipe.variant.toLowerCase().includes(kwLower)) {
      score += 15
    }

    // cupSize
    if (recipe.cupSize && recipe.cupSize.some((s) => s.toLowerCase().includes(kwLower))) {
      score += 10
    }

    // steps title
    if (recipe.steps && recipe.steps.some((s) => (s.title || '').toLowerCase().includes(kwLower))) {
      score += 8
    }

    // steps content
    if (recipe.steps && recipe.steps.some((s) => (s.content || '').toLowerCase().includes(kwLower))) {
      score += 5
    }

    // notes
    if (recipe.notes && recipe.notes.some((n) => n.toLowerCase().includes(kwLower))) {
      score += 3
    }

    // warnings
    if (recipe.warnings && recipe.warnings.some((w) => w.toLowerCase().includes(kwLower))) {
      score += 3
    }

    // source pdf
    if (recipe.source && recipe.source.pdf && recipe.source.pdf.toLowerCase().includes(kwLower)) {
      score += 2
    }

    totalScore += score
  }

  return totalScore
}

/**
 * 高亮文本中的关键词
 * @param {string} text - 原始文本
 * @param {string[]} keywords - 关键词列表
 * @returns {Array} 分段数组，每段包含 { text, highlighted }
 */
export function highlightText(text, keywords) {
  if (!text || !keywords || keywords.length === 0) {
    return [{ text: text || '', highlighted: false }]
  }

  const escaped = keywords
    .filter(Boolean)
    .map((kw) => kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))

  if (escaped.length === 0) {
    return [{ text, highlighted: false }]
  }

  const regex = new RegExp(`(${escaped.join('|')})`, 'gi')
  const parts = []
  let lastIndex = 0
  let match

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: text.slice(lastIndex, match.index), highlighted: false })
    }
    parts.push({ text: match[0], highlighted: true })
    lastIndex = regex.lastIndex
  }

  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), highlighted: false })
  }

  return parts.length > 0 ? parts : [{ text, highlighted: false }]
}
