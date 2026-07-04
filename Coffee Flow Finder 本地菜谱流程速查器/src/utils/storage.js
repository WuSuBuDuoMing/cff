/**
 * storage.js
 * localStorage 工具 - 管理收藏和最近查看
 */

const FAVORITES_KEY = 'cff_favorites'
const RECENT_VIEWS_KEY = 'cff_recent_views'
const VIEW_COUNTS_KEY = 'cff_view_counts'
const SEARCH_HISTORY_KEY = 'cff_search_history'
const MAX_RECENT = 20
const MAX_SEARCH_HISTORY = 10

/**
 * 获取收藏列表
 * @returns {string[]} 收藏的菜谱 ID 数组
 */
export function getFavorites() {
  try {
    const data = localStorage.getItem(FAVORITES_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

/**
 * 切换收藏状态
 * @param {string} id - 菜谱 ID
 * @returns {boolean} 切换后是否已收藏
 */
export function toggleFavorite(id) {
  const favorites = getFavorites()
  const index = favorites.indexOf(id)
  if (index >= 0) {
    favorites.splice(index, 1)
  } else {
    favorites.push(id)
  }
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
  return index < 0
}

/**
 * 检查是否已收藏
 * @param {string} id - 菜谱 ID
 * @returns {boolean}
 */
export function isFavorite(id) {
  return getFavorites().includes(id)
}

/**
 * 获取最近查看列表
 * @returns {Array<{id: string, viewedAt: number}>}
 */
export function getRecentViews() {
  try {
    const data = localStorage.getItem(RECENT_VIEWS_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

/**
 * 添加到最近查看
 * @param {string} id - 菜谱 ID
 */
export function addRecentView(id) {
  let recent = getRecentViews()
  // 移除已有的同一条
  recent = recent.filter((item) => item.id !== id)
  // 添加到最前面
  recent.unshift({ id, viewedAt: Date.now() })
  // 限制数量
  if (recent.length > MAX_RECENT) {
    recent = recent.slice(0, MAX_RECENT)
  }
  localStorage.setItem(RECENT_VIEWS_KEY, JSON.stringify(recent))

  // 同步更新访问计数
  incrementViewCount(id)
}

/**
 * 获取所有访问计数
 * @returns {Object<string, number>} { id: count }
 */
export function getViewCounts() {
  try {
    const data = localStorage.getItem(VIEW_COUNTS_KEY)
    return data ? JSON.parse(data) : {}
  } catch {
    return {}
  }
}

/**
 * 增加单个菜谱的访问计数
 * @param {string} id - 菜谱 ID
 */
function incrementViewCount(id) {
  const counts = getViewCounts()
  counts[id] = (counts[id] || 0) + 1
  localStorage.setItem(VIEW_COUNTS_KEY, JSON.stringify(counts))
}

/**
 * 获取访问次数最多的菜谱 ID 列表
 * @param {number} limit - 最多返回数量
 * @returns {string[]} 按访问次数降序排列的 ID 数组
 */
export function getFrequentRecipes(limit = 20) {
  const counts = getViewCounts()
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id]) => id)
}

/**
 * 获取单个菜谱的访问次数
 * @param {string} id - 菜谱 ID
 * @returns {number}
 */
export function getViewCount(id) {
  return getViewCounts()[id] || 0
}

/**
 * 获取搜索历史
 * @returns {string[]} 搜索关键词列表（最新在前）
 */
export function getSearchHistory() {
  try {
    const data = localStorage.getItem(SEARCH_HISTORY_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

/**
 * 添加搜索关键词到历史
 * @param {string} query - 搜索关键词
 */
export function addSearchHistory(query) {
  const q = (query || '').trim()
  if (!q || q.length < 1) return

  let history = getSearchHistory()
  // 移除已有的相同关键词
  history = history.filter((item) => item !== q)
  // 添加到最前面
  history.unshift(q)
  // 限制数量
  if (history.length > MAX_SEARCH_HISTORY) {
    history = history.slice(0, MAX_SEARCH_HISTORY)
  }
  localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(history))
}

/**
 * 清除搜索历史
 */
export function clearSearchHistory() {
  localStorage.removeItem(SEARCH_HISTORY_KEY)
}
