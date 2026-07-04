import { Link } from 'react-router-dom'
import SourceBadge from './SourceBadge'
import HighlightText from './HighlightText'

/**
 * 获取产品名首字母作为头像
 */
function getProductInitial(name) {
  if (!name) return '?'
  // 中文取第一个字，英文取首字母
  const first = name.charAt(0)
  return first
}

/**
 * 根据分类获取头像背景色
 */
function getCategoryColor(category) {
  const map = {
    '咖啡': '#6F4E37',
    '茶饮': '#27AE60',
    '餐食': '#E67E22',
    '其他': '#8E44AD',
  }
  return map[category] || '#6F4E37'
}

/**
 * RecipeCard - 菜谱卡片组件
 * 显示产品名、变体、杯型、分类、关键词、来源、步骤数
 * 支持搜索关键词高亮和紧凑模式
 */
function RecipeCard({ recipe, keywords, compact = false }) {
  const stepCount = recipe.steps ? recipe.steps.length : 0
  const firstStepPreview =
    recipe.steps && recipe.steps.length > 0
      ? recipe.steps[0].content
      : ''

  const variantClass = getVariantClass(recipe.variant)

  // 紧凑模式
  if (compact) {
    return (
      <Link to={`/recipe/${recipe.id}`} className="recipe-card recipe-card-compact" aria-label={`${recipe.productName} ${recipe.variant || ''} ${stepCount}步`}>
        <div className="recipe-card-header">
          <div className="recipe-avatar" style={{ background: getCategoryColor(recipe.category) }} aria-hidden="true">
            {getProductInitial(recipe.productName)}
          </div>
          <h3 className="recipe-card-name">
            <HighlightText text={recipe.productName} keywords={keywords} />
          </h3>
          {recipe.variant && (
            <span className={`variant-tag ${variantClass}`}>
              {recipe.variant}
            </span>
          )}
        </div>
        <div className="recipe-card-meta">
          {recipe.category && (
            <span className="meta-tag category-tag">{recipe.category}</span>
          )}
          <span className="step-count-compact">📋 {stepCount}步</span>
        </div>
      </Link>
    )
  }

  return (
    <Link to={`/recipe/${recipe.id}`} className="recipe-card" aria-label={`${recipe.productName} ${recipe.variant || ''} ${stepCount}步`}>
      <div className="recipe-card-header">
        <div className="recipe-avatar" style={{ background: getCategoryColor(recipe.category) }} aria-hidden="true">
          {getProductInitial(recipe.productName)}
        </div>
        <h3 className="recipe-card-name">
          <HighlightText text={recipe.productName} keywords={keywords} />
        </h3>
        {recipe.variant && (
          <span className={`variant-tag ${variantClass}`}>
            {recipe.variant}
          </span>
        )}
      </div>

      <div className="recipe-card-meta">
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
        <div className="recipe-card-tags">
          {recipe.tags.slice(0, 4).map((tag) => (
            <span key={tag} className="tag-chip">
              <HighlightText text={tag} keywords={keywords} />
            </span>
          ))}
          {recipe.tags.length > 4 && (
            <span className="tag-chip tag-more">+{recipe.tags.length - 4}</span>
          )}
        </div>
      )}

      {firstStepPreview && (
        <p className="recipe-card-preview">
          <HighlightText text={firstStepPreview} keywords={keywords} />
        </p>
      )}

      <div className="recipe-card-footer">
        <span className="step-count">📋 {stepCount} 步</span>
        <SourceBadge source={recipe.source} compact />
      </div>
    </Link>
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

export default RecipeCard
