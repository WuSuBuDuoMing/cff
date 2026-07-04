import { useState, useEffect } from 'react'

/**
 * useKeyboard - 全局快捷键 Hook
 */
export function useKeyboard() {
  const [searchFocused, setSearchFocused] = useState(false)

  useEffect(() => {
    function handleKeyDown(e) {
      // Ctrl+K / Cmd+K 聚焦搜索框
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        const searchInput = document.querySelector('.search-input')
        if (searchInput) {
          searchInput.focus()
          searchInput.select()
        }
      }

      // Escape 清除搜索焦点
      if (e.key === 'Escape') {
        const active = document.activeElement
        if (active && active.classList.contains('search-input')) {
          active.blur()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  return { searchFocused, setSearchFocused }
}
