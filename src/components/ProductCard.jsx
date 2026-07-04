import { Link } from 'react-router-dom'
import { getTempTag, getSizeTag } from '../utils/recipes'

function ProductCard({ recipe }) {
  const tempTag = getTempTag(recipe.temp)
  const sizeTag = getSizeTag(recipe.size)
  const stepPreview = recipe.steps
    ? recipe.steps
        .slice(0, 2)
        .map((s) => s.text)
        .join(' → ')
    : ''

  return (
    <Link to={`/recipe/${recipe.id}`} className="product-card">
      <div className="product-card-header">
        <div className="product-card-name">{recipe.name}</div>
        <div className="product-card-tags">
          {tempTag.label && (
            <span className={`tag ${tempTag.className}`}>{tempTag.label}</span>
          )}
          {sizeTag.label && (
            <span className={`tag ${sizeTag.className}`}>{sizeTag.label}</span>
          )}
        </div>
      </div>

      {stepPreview && <div className="product-card-steps">{stepPreview}…</div>}

      <div className="product-card-footer">
        <span className="tag tag-step-count">
          {recipe.steps ? recipe.steps.length : 0} 步
        </span>
        <span className="source">
          📄 {recipe.source?.file || '未知'}
          {recipe.source?.page ? ` · P${recipe.source.page}` : ''}
        </span>
      </div>
    </Link>
  )
}

export default ProductCard
