import { useParams, useNavigate } from 'react-router-dom'
import { useMemo, useEffect } from 'react'
import { getRecipeById, getTempTag, getSizeTag } from '../utils/recipes'

function RecipeDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const recipe = useMemo(() => getRecipeById(id), [id])

  // 路由变化时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])

  if (!recipe) {
    return (
      <div className="recipe-detail">
        <button className="back-link" onClick={() => navigate(-1)}>
          ← 返回
        </button>
        <div className="no-results">
          <div className="no-results-icon">😕</div>
          <h3>未找到该产品</h3>
          <p>产品 ID "{id}" 不存在</p>
        </div>
      </div>
    )
  }

  const tempTag = getTempTag(recipe.temp, true)
  const sizeTag = getSizeTag(recipe.size, true)

  return (
    <div className="recipe-detail">
      <button className="back-link" onClick={() => navigate(-1)}>
        ← 返回
      </button>

      {/* 产品信息头部 */}
      <div className="recipe-header">
        <h1 className="recipe-title">{recipe.name}</h1>

        <div className="recipe-meta">
          {tempTag.label && (
            <span className={`tag ${tempTag.className}`}>{tempTag.label}</span>
          )}
          {sizeTag.label && (
            <span className={`tag ${sizeTag.className}`}>{sizeTag.label}</span>
          )}
        </div>

        {/* 来源信息 */}
        <div className="recipe-source">
          📄 来源：{recipe.source?.file || '未知'}
          {recipe.source?.page ? ` · 第 ${recipe.source.page} 页` : ''}
        </div>

        {/* 备注 */}
        {recipe.note && (
          <div className="recipe-note">
            💡 {recipe.note}
          </div>
        )}
      </div>

      {/* 制作步骤 */}
      <section className="steps-section">
        <h2 className="steps-section-title">
          📋 制作步骤
          <span className="step-count-badge">
            {recipe.steps?.length || 0} 步
          </span>
        </h2>

        {recipe.steps && recipe.steps.length > 0 ? (
          <div className="steps-list">
            {recipe.steps.map((step, index) => (
              <div key={index} className="step-card">
                <div className="step-number">{index + 1}</div>
                <div className="step-content">
                  <div className="step-text">{step.text}</div>
                  {step.tip && (
                    <div className="step-tip">💡 {step.tip}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-results">
            <p>暂无制作步骤</p>
          </div>
        )}
      </section>
    </div>
  )
}

export default RecipeDetail
