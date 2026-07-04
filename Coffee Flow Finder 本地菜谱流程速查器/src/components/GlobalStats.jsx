import { useState, useEffect, useMemo } from 'react'
import { getAllRecipes } from '../services/recipeService'

/**
 * GlobalStats - 全局数据统计
 * 在首页底部显示总产品数和分类统计
 */
function GlobalStats() {
  const recipes = useMemo(() => getAllRecipes(), [])

  const stats = useMemo(() => {
    const categories = {}
    let totalSteps = 0

    recipes.forEach((r) => {
      const cat = r.category || '未分类'
      categories[cat] = (categories[cat] || 0) + 1
      totalSteps += (r.steps || []).length
    })

    return {
      total: recipes.length,
      totalSteps,
      categories,
    }
  }, [recipes])

  if (stats.total === 0) return null

  return (
    <div className="global-stats" aria-label="数据统计">
      <div className="stats-row">
        <span className="stat-item">
          <strong>{stats.total}</strong> 产品
        </span>
        <span className="stat-item">
          <strong>{stats.totalSteps}</strong> 步骤
        </span>
        {Object.entries(stats.categories).map(([cat, count]) => (
          <span key={cat} className="stat-item stat-category">
            {cat} <strong>{count}</strong>
          </span>
        ))}
      </div>
    </div>
  )
}

export default GlobalStats
