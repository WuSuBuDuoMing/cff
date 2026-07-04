import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * ScrollToTop - 路由切换时自动回到顶部 + 回顶部浮动按钮
 */
function ScrollToTop() {
  const { pathname } = useLocation()
  const [visible, setVisible] = useState(false)

  // 路由切换时回到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // 监听滚动显示/隐藏按钮
  useEffect(() => {
    function handleScroll() {
      setVisible(window.scrollY > 400)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      className="scroll-to-top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      title="回到顶部"
      aria-label="回到顶部"
    >
      ↑
    </button>
  )
}

export default ScrollToTop
