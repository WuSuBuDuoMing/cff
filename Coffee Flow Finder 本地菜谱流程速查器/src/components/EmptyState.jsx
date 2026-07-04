/**
 * EmptyState - 空状态组件
 * 搜索无结果或数据为空时的友好提示
 */
function EmptyState({ type = 'no-results', query }) {
  if (type === 'no-data') {
    return (
      <div className="empty-state">
        <div className="empty-icon">📭</div>
        <h3>暂无菜谱数据</h3>
        <p>
          请先将 PDF 放入 <code>/pdfs</code> 目录，
          然后运行 <code>python scripts/extract-pdf-text.py</code> 提取文本，
          再运行 <code>python scripts/normalize-recipes.py</code> 生成数据。
        </p>
        <p className="empty-hint">
          或者将 <code>data/recipes.example.json</code> 复制为 <code>data/recipes.json</code> 查看示例数据。
        </p>
      </div>
    )
  }

  if (type === 'no-results') {
    return (
      <div className="empty-state">
        <div className="empty-icon">🔍</div>
        <h3>未找到匹配的产品</h3>
        <p>
          {query ? (
            <>
              没有找到与 "<strong>{query}</strong>" 匹配的菜谱
            </>
          ) : (
            '试试其他关键词或调整筛选条件'
          )}
        </p>
        <ul className="empty-suggestions">
          <li>检查是否有错别字</li>
          <li>尝试更简短的关键词</li>
          <li>使用产品名、原料或标签搜索</li>
          <li>清除部分筛选条件</li>
        </ul>
      </div>
    )
  }

  return null
}

export default EmptyState
