/**
 * SourceBadge - 来源标记组件
 * 显示 PDF 文件名和页码，方便回原文确认
 */
function SourceBadge({ source, compact = false }) {
  if (!source || !source.pdf) {
    return (
      <span className="source-badge source-unknown">
        📄 来源未知
      </span>
    )
  }

  const pages =
    source.pages && source.pages.length > 0
      ? source.pages.join(', ')
      : ''

  if (compact) {
    return (
      <span className="source-badge" title={`${source.pdf}${pages ? ` · 第 ${pages} 页` : ''}`}>
        📄 {source.pdf}
        {pages && <span className="source-page">P{pages}</span>}
      </span>
    )
  }

  return (
    <div className="source-badge source-full">
      <span className="source-icon">📄</span>
      <div className="source-info">
        <span className="source-file">{source.pdf}</span>
        {pages && (
          <span className="source-pages">第 {pages} 页</span>
        )}
      </div>
    </div>
  )
}

export default SourceBadge
