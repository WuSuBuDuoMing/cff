import { useState, useMemo, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllRecipes, getAllCategories, getAllCupSizes, getAllTags } from '../services/recipeService'
import { searchRecipes } from '../utils/search'
import { getFavorites, getRecentViews, getFrequentRecipes } from '../utils/storage'
import { useDebounce } from '../utils/useDebounce'
import SearchBox from '../components/SearchBox'
import RecipeCard from '../components/RecipeCard'
import EmptyState from '../components/EmptyState'
import DataHealthCheck from '../components/DataHealthCheck'
import GlobalStats from '../components/GlobalStats'

/**
 * Home - 首页
 * 搜索框 + 分类筛选 + 快捷筛选 + 产品卡片网格
 */
function Home() {
  const navigate = useNavigate()
  const allRecipes = useMemo(() => getAllRecipes(), [])
  const categories = useMemo(() => getAllCategories(), [])
  const cupSizes = useMemo(() => getAllCupSizes(), [])
  const allTags = useMemo(() => getAllTags(), [])

  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 150)
  const [categoryFilter, setCategoryFilter] = useState('')
  const [compactView, setCompactView] = useState(() => {
    try { return localStorage.getItem('cff_compact_view') === '1' } catch { return false }
  })

  // 随机推荐
  const handleRandom = useCallback(() => {
    if (allRecipes.length === 0) return
    const idx = Math.floor(Math.random() * allRecipes.length)
    navigate(`/recipe/${allRecipes[idx].id}`)
  }, [allRecipes, navigate])

  // 数据导出
  const handleExport = useCallback(() => {
    const data = JSON.stringify(allRecipes, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `recipes-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [allRecipes])

  // 切换紧凑视图
  const handleToggleCompact = useCallback(() => {
    setCompactView((prev) => {
      const next = !prev
      try { localStorage.setItem('cff_compact_view', next ? '1' : '0') } catch { /* ignore */ }
      return next
    })
  }, [])

  // 保存搜索关键词到 sessionStorage，供详情页高亮使用
  const handleQueryChange = useCallback((newQuery) => {
    setQuery(newQuery)
    try {
      if (newQuery.trim()) {
        sessionStorage.setItem('cff_search_query', newQuery)
      } else {
        sessionStorage.removeItem('cff_search_query')
      }
    } catch { /* ignore */ }
  }, [])
  const [variantFilter, setVariantFilter] = useState('')
  const [cupSizeFilter, setCupSizeFilter] = useState('')
  const [tagFilter, setTagFilter] = useState('')
  const [showTagCloud, setShowTagCloud] = useState(false)
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false)
  const [showRecentOnly, setShowRecentOnly] = useState(false)
  const [showFrequentOnly, setShowFrequentOnly] = useState(false)
  const [favSet, setFavSet] = useState(new Set(getFavorites()))
  const [recentIds, setRecentIds] = useState(getRecentViews().map((r) => r.id))
  const [frequentIds, setFrequentIds] = useState(getFrequentRecipes())

  // 搜索结果
  const filteredRecipes = useMemo(() => {
    let results = searchRecipes(allRecipes, debouncedQuery, {
      category: categoryFilter || undefined,
      variant: variantFilter || undefined,
      cupSize: cupSizeFilter || undefined,
      tag: tagFilter || undefined,
    })

    // 收藏筛选
    if (showFavoritesOnly) {
      results = results.filter((r) => favSet.has(r.id))
    }

    // 最近查看筛选
    if (showRecentOnly) {
      const recentSet = new Set(recentIds)
      results = results.filter((r) => recentSet.has(r.id))
      // 按最近查看顺序排序
      results.sort((a, b) => recentIds.indexOf(a.id) - recentIds.indexOf(b.id))
    }

    // 高频查看筛选
    if (showFrequentOnly) {
      const frequentSet = new Set(frequentIds)
      results = results.filter((r) => frequentSet.has(r.id))
      // 按查看频率排序
      results.sort((a, b) => frequentIds.indexOf(a.id) - frequentIds.indexOf(b.id))
    }

    return results
  }, [allRecipes, debouncedQuery, categoryFilter, variantFilter, cupSizeFilter, tagFilter, showFavoritesOnly, showRecentOnly, showFrequentOnly, favSet, recentIds, frequentIds])

  const handleToggleFavorites = useCallback(() => {
    setShowFavoritesOnly((prev) => !prev)
    setShowRecentOnly(false)
    setShowFrequentOnly(false)
  }, [])

  const handleToggleRecent = useCallback(() => {
    setShowRecentOnly((prev) => !prev)
    setShowFavoritesOnly(false)
    setShowFrequentOnly(false)
  }, [])

  const handleToggleFrequent = useCallback(() => {
    setShowFrequentOnly((prev) => !prev)
    setShowFavoritesOnly(false)
    setShowRecentOnly(false)
  }, [])

  const handleClearFilters = useCallback(() => {
    setQuery('')
    setCategoryFilter('')
    setVariantFilter('')
    setCupSizeFilter('')
    setTagFilter('')
    setShowFavoritesOnly(false)
    setShowRecentOnly(false)
    setShowFrequentOnly(false)
    setShowTagCloud(false)
    try { sessionStorage.removeItem('cff_search_query') } catch { /* ignore */ }
  }, [])

  const hasActiveFilters =
    query || categoryFilter || variantFilter || cupSizeFilter || tagFilter || showFavoritesOnly || showRecentOnly || showFrequentOnly

  return (
    <div className="home-page">
      {/* Hero 区域 */}
      <section className="hero">
        <h1 className="hero-title">☕ Coffee Flow Finder</h1>
        <p className="hero-subtitle">本地咖啡店制作流程速查</p>
        <SearchBox
          value={query}
          onChange={handleQueryChange}
          onSearch={handleQueryChange}
          placeholder="搜索产品名、关键词、原料、步骤…"
        />
      </section>

      {/* 数据健康检查 */}
      <DataHealthCheck recipes={allRecipes} />

      {/* 快捷筛选 */}
      <section className="quick-filters" role="toolbar" aria-label="快捷筛选">
        <button
          className={`quick-btn ${showFavoritesOnly ? 'active' : ''}`}
          onClick={handleToggleFavorites}
          aria-pressed={showFavoritesOnly}
        >
          ⭐ 收藏
        </button>
        <button
          className={`quick-btn ${showRecentOnly ? 'active' : ''}`}
          onClick={handleToggleRecent}
          aria-pressed={showRecentOnly}
        >
          🕐 最近
        </button>
        <button
          className={`quick-btn ${showFrequentOnly ? 'active' : ''}`}
          onClick={handleToggleFrequent}
          aria-pressed={showFrequentOnly}
        >
          🔥 高频
        </button>
        <span className="filter-divider" />
        <button
          className={`quick-btn ${variantFilter === '热饮' ? 'active' : ''}`}
          onClick={() => setVariantFilter(variantFilter === '热饮' ? '' : '热饮')}
        >
          🔥 热饮
        </button>
        <button
          className={`quick-btn ${variantFilter === '冰饮' ? 'active' : ''}`}
          onClick={() => setVariantFilter(variantFilter === '冰饮' ? '' : '冰饮')}
        >
          🧊 冰饮
        </button>
        <span className="filter-divider" />
        {cupSizes.map((size) => (
          <button
            key={size}
            className={`quick-btn ${cupSizeFilter === size ? 'active' : ''}`}
            onClick={() => setCupSizeFilter(cupSizeFilter === size ? '' : size)}
          >
            {size}
          </button>
        ))}
      </section>

      {/* 分类筛选 */}
      <section className="category-filters">
        <button
          className={`category-btn ${categoryFilter === '' ? 'active' : ''}`}
          onClick={() => setCategoryFilter('')}
        >
          全部
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            className={`category-btn ${categoryFilter === cat ? 'active' : ''}`}
            onClick={() => setCategoryFilter(categoryFilter === cat ? '' : cat)}
          >
            {cat}
          </button>
        ))}
        <button
          className={`category-btn ${showTagCloud ? 'active' : ''}`}
          onClick={() => setShowTagCloud((prev) => !prev)}
        >
          🏷️ 标签
        </button>
        {hasActiveFilters && (
          <button className="category-btn clear-btn" onClick={handleClearFilters}>
            ✕ 清除筛选
          </button>
        )}
      </section>

      {/* 标签云 */}
      {showTagCloud && (
        <section className="tag-cloud">
          <div className="tag-cloud-inner">
            {tagFilter && (
              <button
                className="tag-cloud-chip tag-cloud-active"
                onClick={() => setTagFilter('')}
              >
                ✕ 清除标签
              </button>
            )}
            {allTags.map((tag) => (
              <button
                key={tag}
                className={`tag-cloud-chip ${tagFilter === tag ? 'tag-cloud-active' : ''}`}
                onClick={() => setTagFilter(tagFilter === tag ? '' : tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 结果统计 */}
      <div className="results-header">
        <h2 className="results-title">
          {hasActiveFilters ? '搜索结果' : '全部产品'}
          <span className="results-count">{filteredRecipes.length} 项</span>
        </h2>
        <div className="results-actions">
          <button
            className={`view-toggle-btn ${compactView ? 'active' : ''}`}
            onClick={handleToggleCompact}
            title={compactView ? '标准视图' : '紧凑视图'}
          >
            {compactView ? '▦' : '☰'}
          </button>
          <button
            className="random-btn"
            onClick={handleRandom}
            title="随机推荐一个产品"
          >
            🎲 随机
          </button>
          <button
            className="random-btn"
            onClick={handleExport}
            title="导出当前数据为 JSON"
          >
            📤 导出
          </button>
        </div>
        {hasActiveFilters && (
          <div className="active-filters">
            {query && <span className="filter-pill">关键词: {query}</span>}
            {categoryFilter && <span className="filter-pill">分类: {categoryFilter}</span>}
            {variantFilter && <span className="filter-pill">变体: {variantFilter}</span>}
            {cupSizeFilter && <span className="filter-pill">杯型: {cupSizeFilter}</span>}
            {tagFilter && <span className="filter-pill">标签: {tagFilter}</span>}
            {showFavoritesOnly && <span className="filter-pill">⭐ 仅收藏</span>}
            {showRecentOnly && <span className="filter-pill">🕐 最近查看</span>}
            {showFrequentOnly && <span className="filter-pill">🔥 高频查看</span>}
          </div>
        )}
      </div>

      {/* 产品卡片网格 */}
      {filteredRecipes.length > 0 ? (
        <div className={`recipe-grid ${compactView ? 'recipe-grid-compact' : ''}`} role="list" aria-label="产品列表">
          {filteredRecipes.map((recipe) => (
            <div key={recipe.id} role="listitem">
              <RecipeCard
                recipe={recipe}
                keywords={debouncedQuery ? debouncedQuery.split(/\s+/) : []}
                compact={compactView}
              />
            </div>
          ))}
        </div>
      ) : allRecipes.length === 0 ? (
        <EmptyState type="no-data" />
      ) : (
        <EmptyState type="no-results" query={query} />
      )}

      {/* 全局统计 */}
      <GlobalStats />
    </div>
  )
}

export default Home
