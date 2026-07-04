import { useMemo } from 'react'

/**
 * HighlightText - 搜索关键词高亮组件
 * 将文本中的关键词用高亮标记显示
 */
function HighlightText({ text, keywords }) {
  const parts = useMemo(() => {
    if (!text || !keywords || keywords.length === 0) {
      return [{ text: text || '', highlighted: false }]
    }

    const validKeywords = keywords.filter(Boolean)
    if (validKeywords.length === 0) {
      return [{ text, highlighted: false }]
    }

    const escaped = validKeywords.map((kw) =>
      kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    )

    const regex = new RegExp(`(${escaped.join('|')})`, 'gi')
    const result = []
    let lastIndex = 0
    let match

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        result.push({
          text: text.slice(lastIndex, match.index),
          highlighted: false,
        })
      }
      result.push({ text: match[0], highlighted: true })
      lastIndex = regex.lastIndex
    }

    if (lastIndex < text.length) {
      result.push({ text: text.slice(lastIndex), highlighted: false })
    }

    return result.length > 0 ? result : [{ text, highlighted: false }]
  }, [text, keywords])

  return (
    <>
      {parts.map((part, i) =>
        part.highlighted ? (
          <mark key={i} className="highlight">
            {part.text}
          </mark>
        ) : (
          <span key={i}>{part.text}</span>
        )
      )}
    </>
  )
}

export default HighlightText
