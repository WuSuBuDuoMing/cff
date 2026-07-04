import { useState, useRef, useEffect } from 'react'
import { getSearchHistory, addSearchHistory, clearSearchHistory } from '../utils/storage'

/**
 * SearchBox - 搜索框组件
 * 支持多关键词搜索、Ctrl+K 快捷键、搜索历史下拉
 */
function SearchBox({ value, onChange, onSearch, placeholder }) {
  const inputRef = useRef(null)
  const formRef = useRef(null)
  const [showHistory, setShowHistory] = useState(false)
  const [history, setHistory] = useState([])

  useEffect(() => {
    function handleKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
        inputRef.current?.select()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  // 点击外部关闭历史下拉
  useEffect(() => {
    if (!showHistory) return
    function handleClick(e) {
      if (formRef.current && !formRef.current.contains(e.target)) {
        setShowHistory(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [showHistory])

  const handleFocus = () => {
    const h = getSearchHistory()
    setHistory(h)
    if (h.length > 0) {
      setShowHistory(true)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (value.trim()) {
      addSearchHistory(value.trim())
    }
    setShowHistory(false)
    onSearch?.(value)
  }

  const handleSelectHistory = (item) => {
    onChange(item)
    setShowHistory(false)
    onSearch?.(item)
    try { sessionStorage.setItem('cff_search_query', item) } catch { /* ignore */ }
  }

  const handleClearHistory = (e) => {
    e.stopPropagation()
    clearSearchHistory()
    setHistory([])
    setShowHistory(false)
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="search-form" role="search" aria-label="搜索菜谱">
      <div className="search-box">
        <span className="search-icon" aria-hidden="true">🔍</span>
        <input
          ref={inputRef}
          type="text"
          className="search-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={handleFocus}
          placeholder={placeholder || '搜索产品名、关键词、原料…'}
          autoComplete="off"
          aria-label="搜索关键词"
          role="searchbox"
        />
        {value && (
          <button
            type="button"
            className="search-clear"
            onClick={() => onChange('')}
            title="清除"
          >
            ✕
          </button>
        )}
        <span className="search-shortcut">Ctrl+K</span>
      </div>

      {/* 搜索历史下拉 */}
      {showHistory && history.length > 0 && (
        <div className="search-history-dropdown">
          <div className="search-history-header">
            <span>最近搜索</span>
            <button
              type="button"
              className="search-history-clear"
              onClick={handleClearHistory}
            >
              清除
            </button>
          </div>
          <ul className="search-history-list">
            {history.map((item, i) => (
              <li key={i}>
                <button
                  type="button"
                  className="search-history-item"
                  onClick={() => handleSelectHistory(item)}
                >
                  <span className="history-icon">🕐</span>
                  <span className="history-text">{item}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </form>
  )
}

export default SearchBox
