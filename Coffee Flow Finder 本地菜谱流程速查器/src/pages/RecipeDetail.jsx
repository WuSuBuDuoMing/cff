import { useParams, Link, useNavigate } from 'react-router-dom'
import { useMemo, useEffect, useCallback, useState } from 'react'
import { getRecipeById, getRelatedRecipes } from '../services/recipeService'
import { toggleFavorite, isFavorite, addRecentView, getViewCount } from '../utils/storage'
import StepCard from '../components/StepCard'
import SourceBadge from '../components/SourceBadge'

/**
 * RecipeDetail - 产品详情页
 * 显示完整的制作步骤、备注、警告、来源
 * 支持"只看步骤"模式和搜索高亮
 */
function RecipeDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const recipe = useMemo(() => getRecipeById(id), [id])
  const [fav, setFav] = useState(false)
  const [stepsOnly, setStepsOnly] = useState(false)
  const [viewCount, setViewCount] = useState(0)
  const [allStepsCopied, setAllStepsCopied] = useState(false)
  const relatedRecipes = useMemo(() => getRelatedRecipes(recipe, 4), [recipe])

  // 从 sessionStorage 读取搜索关键词，用于步骤高亮
  const searchKeywords = useMemo(() => {
    try {
      const q = sessionStorage.getItem('cff_search_query')
      if (q && q.trim()) {
        return q.trim().split(/\s+/).filter(Boolean)
      }
    } catch { /* ignore */ }
    return []
  }, [])

  // 记录最近查看
  useEffect(() => {
    if (recipe) {
      addRecentView(recipe.id)
      setFav(isFavorite(recipe.id))
      setViewCount(getViewCount(recipe.id))
    }
  }, [recipe])

  // Escape 键返回上一页, P 键打印
  useEffect(() => {
    function handleKeyDown(e) {
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return

      if (e.key === 'Escape' && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        navigate(-1)
      }
      if (e.key === 'p' && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        window.print()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [navigate])

  const handleToggleFav = useCallback(() => {
    if (recipe) {
      const newState = toggleFavorite(recipe.id)
      setFav(newState)
    }
  }, [recipe])

  const handlePrint = useCallback(() => {
    window.print()
  }, [])

  // 复制全部步骤
  const handleCopyAllSteps = useCallback(() => {
    if (!recipe) return
    const lines = [
      `${recipe.productName} ${recipe.variant || ''}`.trim(),
      `分类: ${recipe.category || '未知'}`,
      `杯型: ${(recipe.cupSize || []).join(', ') || '无'}`,
      '',
      '--- 制作步骤 ---',
    ]
    ;(recipe.steps || []).forEach((step, i) => {
      lines.push(`\n${i + 1}. ${step.title || ''}`)
      if (step.content) lines.push(`   ${step.content}`)
      ;(step.notes || []).forEach((note) => lines.push(`   💡 ${note}`))
    })
    if (recipe.notes && recipe.notes.length > 0) {
      lines.push('\n--- 备注 ---')
      recipe.notes.forEach((n) => lines.push(`💡 ${n}`))
    }
    if (recipe.warnings && recipe.warnings.length > 0) {
      lines.push('\n--- 重要提醒 ---')
      recipe.warnings.forEach((w) => lines.push(`⚠️ ${w}`))
    }
    navigator.clipboard.writeText(lines.join('\n')).then(() => {
      setAllStepsCopied(true)
      setTimeout(() => setAllStepsCopied(false), 2000)
    }).catch(() => {})
  }, [recipe])

  if (!recipe) {
    return (
      <div className="detail-page">
        <div className="detail-nav">
          <button onClick={() => navigate(-1)} className="back-btn">
            ← 返回
          </button>
        </div>
        <div className="empty-state">
          <div className="empty-icon">😕</div>
          <h3>未找到该产品</h3>
          <p>ID &quot;{id}&quot; 不存在于菜谱数据中</p>
          <Link to="/" className="link-btn">← 返回首页</Link>
        </div>
      </div>
    )
  }

  const variantClass = getVariantClass(recipe.variant)

  return (
    <div className="detail-page">
      {/* 面包屑导航 */}
      <nav className="breadcrumb" aria-label="面包屑导航">
        <Link to="/" className="breadcrumb-link">首页</Link>
        <span className="breadcrumb-sep" aria-hidden="true">›</span>
        {recipe.category && (
          <>
            <Link to="/" className="breadcrumb-link">{recipe.category}</Link>
            <span className="breadcrumb-sep" aria-hidden="true">›</span>
          </>
        )}
        <span className="breadcrumb-current">{recipe.productName}</span>
      </nav>

      {/* 顶部导航 */}
      <div className="detail-nav">
        <button onClick={() => navigate(-1)} className="back-btn">
          ← 返回
        </button>
        <div className="detail-actions">
          <button
            onClick={() => setStepsOnly((prev) => !prev)}
            className={`action-btn ${stepsOnly ? 'active-mode' : ''}`}
            title={stepsOnly ? '显示完整信息' : '只看步骤'}
          >
            {stepsOnly ? '📋' : '👁️'}
          </button>
          <button
            onClick={handleToggleFav}
            className={`action-btn ${fav ? 'favorited' : ''}`}
            title={fav ? '取消收藏' : '收藏'}
          >
            {fav ? '⭐' : '☆'}
          </button>
          <button onClick={handlePrint} className="action-btn" title="打印">
            🖨️
          </button>
          <button
            onClick={handleCopyAllSteps}
            className="action-btn"
            title={allStepsCopied ? '已复制！' : '复制全部步骤'}
          >
            {allStepsCopied ? '✓' : '📋'}
          </button>
        </div>
      </div>

      <div className="detail-keyboard-hint">
        按 <kbd>Esc</kbd> 返回 · 按 <kbd>P</kbd> 打印
      </div>

      {/* 产品头部信息 */}
      {!stepsOnly && (
        <header className="detail-header">
          <div className="detail-title-row">
            <h1 className="detail-title">{recipe.productName}</h1>
            {recipe.variant && (
              <span className={`variant-tag ${variantClass}`}>
                {recipe.variant}
              </span>
            )}
          </div>

          <div className="detail-meta">
            {recipe.category && (
              <span className="meta-tag category-tag">{recipe.category}</span>
            )}
            {recipe.cupSize &&
              recipe.cupSize.map((size) => (
                <span key={size} className="meta-tag size-tag">
                  {size}
                </span>
              ))}
          </div>

          {recipe.tags && recipe.tags.length > 0 && (
            <div className="detail-tags">
              {recipe.tags.map((tag) => (
                <span key={tag} className="tag-chip">{tag}</span>
              ))}
            </div>
          )}

          {recipe.ingredients && recipe.ingredients.length > 0 && (
            <div className="detail-ingredients">
              <h3 className="detail-section-title">🧪 原料</h3>
              <div className="ingredient-list">
                {recipe.ingredients.map((ing, i) => (
                  <span key={i} className="ingredient-chip">{ing}</span>
                ))}
              </div>
            </div>
          )}

          <SourceBadge source={recipe.source} />
        </header>
      )}

      {/* Steps-only 模式下显示简洁产品名 */}
      {stepsOnly && (
        <header className="detail-header detail-header-compact">
          <div className="detail-title-row">
            <h1 className="detail-title">{recipe.productName}</h1>
            {recipe.variant && (
              <span className={`variant-tag ${variantClass}`}>
                {recipe.variant}
              </span>
            )}
          </div>
        </header>
      )}

      {/* 制作步骤 */}
      <section className="detail-steps">
        <h2 className="detail-section-title">
          📋 制作步骤
          <span className="step-badge">{recipe.steps?.length || 0} 步</span>
          {!stepsOnly && (
            <button
              className="inline-toggle"
              onClick={() => setStepsOnly(true)}
            >
              只看步骤
            </button>
          )}
        </h2>

        {/* 步骤快速导航 */}
        {recipe.steps && recipe.steps.length > 3 && (
          <div className="step-nav">
            {recipe.steps.map((step, i) => (
              <button
                key={i}
                className="step-nav-btn"
                onClick={() => {
                  const el = document.getElementById(`step-${i}`)
                  el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                }}
                title={step.title || `步骤 ${i + 1}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}

        {recipe.steps && recipe.steps.length > 0 ? (
          recipe.steps.map((step, index) => (
            <div key={index} id={`step-${index}`}>
              <StepCard
                step={step}
                index={index}
                compact={stepsOnly}
                keywords={searchKeywords}
              />
            </div>
          ))
        ) : (
          <div className="empty-state">
            <p>暂无制作步骤</p>
          </div>
        )}
      </section>

      {/* 备注（非 stepsOnly 模式显示） */}
      {!stepsOnly && recipe.notes && recipe.notes.length > 0 && (
        <section className="detail-notes">
          <h2 className="detail-section-title">💡 备注</h2>
          <ul className="notes-list">
            {recipe.notes.map((note, i) => (
              <li key={i} className="note-item">{note}</li>
            ))}
          </ul>
        </section>
      )}

      {/* 重要提醒（非 stepsOnly 模式显示） */}
      {!stepsOnly && recipe.warnings && recipe.warnings.length > 0 && (
        <section className="detail-warnings">
          <h2 className="detail-section-title">⚠️ 重要提醒</h2>
          <ul className="warnings-list">
            {recipe.warnings.map((warn, i) => (
              <li key={i} className="warning-item">{warn}</li>
            ))}
          </ul>
        </section>
      )}

      {/* 来源信息（非 stepsOnly 模式显示） */}
      {!stepsOnly && (
        <footer className="detail-footer">
          <SourceBadge source={recipe.source} />
          <div className="detail-footer-right">
            {viewCount > 0 && (
              <span className="view-count">已查看 {viewCount} 次</span>
            )}
            {recipe.updatedAt && (
              <span className="update-time">更新于 {recipe.updatedAt}</span>
            )}
          </div>
        </footer>
      )}

      {/* 相关产品推荐（非 stepsOnly 模式显示） */}
      {!stepsOnly && relatedRecipes.length > 0 && (
        <section className="related-section">
          <h2 className="detail-section-title">🔗 相关产品</h2>
          <div className="related-grid">
            {relatedRecipes.map((r) => {
              const vc = getVariantClass(r.variant)
              return (
                <Link key={r.id} to={`/recipe/${r.id}`} className="related-card">
                  <span className="related-name">{r.productName}</span>
                  <div className="related-meta">
                    {r.variant && <span className={`variant-tag variant-tag-sm ${vc}`}>{r.variant}</span>}
                    <span className="related-steps">{r.steps?.length || 0} 步</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}

function getVariantClass(variant) {
  const map = {
    '热饮': 'variant-hot',
    '冰饮': 'variant-ice',
    '常温': 'variant-room',
  }
  return map[variant] || 'variant-default'
}

export default RecipeDetail
