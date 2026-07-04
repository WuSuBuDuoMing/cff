import { useState, useMemo, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { searchRecipes } from '../utils/recipes'
import { useDebounce } from '../hooks/useDebounce'
import ProductCard from '../components/ProductCard'

function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQ = searchParams.get('q') || ''
  const initialTemp = searchParams.get('temp') || ''
  const initialSize = searchParams.get('size') || ''

  const [query, setQuery] = useState(initialQ)
  const [tempFilter, setTempFilter] = useState(initialTemp)
  const [sizeFilter, setSizeFilter] = useState(initialSize)

  const debouncedQuery = useDebounce(query, 200)

  // 页面加载/路由变化时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // URL 参数变化时同步
  useEffect(() => {
    setQuery(searchParams.get('q') || '')
    setTempFilter(searchParams.get('temp') || '')
    setSizeFilter(searchParams.get('size') || '')
  }, [searchParams])

  const results = useMemo(() => {
    return searchRecipes(debouncedQuery, {
      temp: tempFilter || undefined,
      size: sizeFilter || undefined,
    })
  }, [debouncedQuery, tempFilter, sizeFilter])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (tempFilter) params.set('temp', tempFilter)
    if (sizeFilter) params.set('size', sizeFilter)
    setSearchParams(params)
  }

  const handleClearSearch = () => {
    setQuery('')
  }

  const handleFilterToggle = (type, value) => {
    const params = new URLSearchParams(searchParams)
    if (type === 'temp') {
      if (tempFilter === value) {
        setTempFilter('')
        params.delete('temp')
      } else {
        setTempFilter(value)
        params.set('temp', value)
      }
    } else if (type === 'size') {
      if (sizeFilter === value) {
        setSizeFilter('')
        params.delete('size')
      } else {
        setSizeFilter(value)
        params.set('size', value)
      }
    }
    setSearchParams(params)
  }

  const handleClearFilters = () => {
    setQuery('')
    setTempFilter('')
    setSizeFilter('')
    setSearchParams({})
  }

  const hasActiveFilters = query || tempFilter || sizeFilter

  return (
    <div>
      {/* 搜索栏 */}
      <form onSubmit={handleSearch} style={{ marginBottom: '20px' }}>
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

      {/* 过滤栏 */}
      <div className="filter-bar">
        <button
          className={`filter-btn ${tempFilter === 'hot' ? 'active' : ''}`}
          onClick={() => handleFilterToggle('temp', 'hot')}
        >
          🔥 热饮
        </button>
        <button
          className={`filter-btn ${tempFilter === 'cold' ? 'active' : ''}`}
          onClick={() => handleFilterToggle('temp', 'cold')}
        >
          ❄️ 冷饮
        </button>
        <button
          className={`filter-btn ${tempFilter === 'ice' ? 'active' : ''}`}
          onClick={() => handleFilterToggle('temp', 'ice')}
        >
          🧊 冰饮
        </button>
        <span style={{ color: 'var(--text-light)', padding: '6px 4px' }}>|</span>
        <button
          className={`filter-btn ${sizeFilter === 'S' ? 'active' : ''}`}
          onClick={() => handleFilterToggle('size', 'S')}
        >
          小杯
        </button>
        <button
          className={`filter-btn ${sizeFilter === 'M' ? 'active' : ''}`}
          onClick={() => handleFilterToggle('size', 'M')}
        >
          中杯
        </button>
        <button
          className={`filter-btn ${sizeFilter === 'L' ? 'active' : ''}`}
          onClick={() => handleFilterToggle('size', 'L')}
        >
          大杯
        </button>
        {hasActiveFilters && (
          <button className="filter-btn" onClick={handleClearFilters}>
            ✕ 清除筛选
          </button>
        )}
      </div>

      {/* 结果 */}
      <div className="search-results-header">
        <h2>
          {hasActiveFilters
            ? `搜索结果`
            : '全部产品'}
        </h2>
        <p>
          {hasActiveFilters && (
            <>
              {query && <span>关键词："{query}" </span>}
              {tempFilter && <span>温度：{tempFilter} </span>}
              {sizeFilter && <span>杯型：{sizeFilter} </span>}
            </>
          )}
          共找到 {results.length} 个产品
        </p>
      </div>

      {results.length > 0 ? (
        <div className="product-grid">
          {results.map((recipe) => (
            <ProductCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      ) : (
        <div className="no-results">
          <div className="no-results-icon">🔍</div>
          <h3>未找到匹配的产品</h3>
          <p>试试其他关键词或调整筛选条件</p>
          <Link
            to="/"
            style={{
              display: 'inline-block',
              marginTop: '16px',
              color: 'var(--coffee-brown)',
              fontWeight: 600,
            }}
          >
            ← 返回首页查看全部
          </Link>
        </div>
      )}
    </div>
  )
}

export default SearchResults
