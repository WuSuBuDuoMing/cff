import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllRecipes, searchRecipes } from '../utils/recipes'
import { useDebounce } from '../hooks/useDebounce'
import ProductCard from '../components/ProductCard'

function Home() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 200)
  const allRecipes = useMemo(() => getAllRecipes(), [])

  // 页面加载时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // Escape 键清空搜索
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && query) {
        setQuery('')
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [query])

  // 首页实时过滤（防抖后）
  const filteredRecipes = useMemo(() => {
    if (!debouncedQuery.trim()) return allRecipes
    return searchRecipes(debouncedQuery)
  }, [debouncedQuery, allRecipes])

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`)
    }
  }

  const handleClearSearch = () => {
    setQuery('')
  }

  const handleQuickFilter = (filter) => {
    navigate(`/search?temp=${filter}`)
  }

  return (
    <div>
      {/* Hero 区域 */}
      <section className="home-hero">
        <h1>☕ 咖啡制作流程速查</h1>
        <p>快速查找任何咖啡饮品的制作步骤</p>

        <form onSubmit={handleSearch} className="search-container">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索产品名称、关键词…"
              aria-label="搜索咖啡产品"
            />
            {query && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={handleClearSearch}
                aria-label="清除搜索"
              >
                ✕
              </button>
            )}
            <button type="submit">搜索</button>
          </div>
        </form>

        <div className="quick-filters">
          <button
            className="quick-filter-btn"
            onClick={() => handleQuickFilter('hot')}
          >
            🔥 热饮
          </button>
          <button
            className="quick-filter-btn"
            onClick={() => handleQuickFilter('cold')}
          >
            ❄️ 冷饮
          </button>
          <button
            className="quick-filter-btn"
            onClick={() => handleQuickFilter('ice')}
          >
            🧊 冰饮
          </button>
          <button
            className="quick-filter-btn"
            onClick={() => navigate('/search')}
          >
            📋 查看全部
          </button>
        </div>
      </section>

      {/* 产品列表 */}
      <section>
        <h2 className="section-title">
          {debouncedQuery.trim() ? '搜索结果' : '全部产品'}
          <span className="count">{filteredRecipes.length} 项</span>
        </h2>
        {filteredRecipes.length > 0 ? (
          <div className="product-grid">
            {filteredRecipes.map((recipe) => (
              <ProductCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        ) : (
          <div className="no-results">
            <div className="no-results-icon">🔍</div>
            <h3>未找到匹配的产品</h3>
            <p>试试其他关键词</p>
          </div>
        )}
      </section>
    </div>
  )
}

export default Home
