import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import ErrorBoundary from './components/ErrorBoundary'
import Header from './components/Header'
import ScrollToTop from './components/ScrollToTop'

// 路由懒加载
const Home = lazy(() => import('./pages/Home'))
const RecipeDetail = lazy(() => import('./pages/RecipeDetail'))

function LoadingFallback() {
  return (
    <div className="loading-fallback">
      <div className="loading-spinner">☕</div>
      <p>加载中…</p>
    </div>
  )
}

function App() {
  return (
    <div className="app">
      <Header />
      <main className="main-content">
        <ErrorBoundary>
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/recipe/:id" element={<RecipeDetail />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      <footer className="app-footer">
        <p>Coffee Flow Finder v1.0.0 · 本地咖啡店制作流程速查器</p>
        <p className="footer-hint">数据仅保存在本地 · 按 Ctrl+K 快速搜索 · Esc 返回 · P 打印</p>
      </footer>
      <ScrollToTop />
    </div>
  )
}

export default App
