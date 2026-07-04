/**
 * StepCard - 制作步骤卡片组件
 * 显示步骤序号、标题、操作内容、备注、参数表格
 * 支持 compact 模式（只看步骤）、搜索关键词高亮、计时检测、一键复制
 */
import { useState, useCallback } from 'react'
import HighlightText from './HighlightText'

const STEP_COLORS = [
  '#6F4E37', '#8B6F56', '#A68B6B', '#C4A882',
  '#D4B892', '#D4A762', '#C4965A', '#B07D4F',
]

// 检测时间相关内容的正则
const TIMER_REGEX = /(\d+[-~]\d+\s*(?:秒|分钟|min|小时|hr|h))/g

/**
 * 检测文本中是否包含时间信息
 */
function hasTimer(text) {
  if (!text) return false
  return TIMER_REGEX.test(text)
}

/**
 * 渲染带时间高亮的文本
 */
function renderWithTimer(text, keywords) {
  if (!text) return null
  // 重置正则状态
  TIMER_REGEX.lastIndex = 0
  const parts = []
  let lastIndex = 0
  let match

  while ((match = TIMER_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: text.slice(lastIndex, match.index), isTimer: false })
    }
    parts.push({ text: match[0], isTimer: true })
    lastIndex = TIMER_REGEX.lastIndex
  }
  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), isTimer: false })
  }

  if (parts.length === 0) {
    return <HighlightText text={text} keywords={keywords} />
  }

  return parts.map((part, i) =>
    part.isTimer ? (
      <span key={i} className="timer-highlight" title="⏱ 需要计时">
        ⏱ <HighlightText text={part.text} keywords={keywords} />
      </span>
    ) : (
      <HighlightText key={i} text={part.text} keywords={keywords} />
    )
  )
}

function StepCard({ step, index, compact = false, keywords = [] }) {
  const colorIndex = index % STEP_COLORS.length
  const stepColor = STEP_COLORS[colorIndex]
  const [copied, setCopied] = useState(false)

  const hasTimeContent = hasTimer(step.content) || (step.notes && step.notes.some((n) => hasTimer(n)))

  // 复制步骤内容
  const handleCopy = useCallback(() => {
    const parts = [step.title, step.content, ...(step.notes || [])].filter(Boolean)
    const text = parts.join('\n')
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }).catch(() => {
      // Fallback for older browsers
      const ta = document.createElement('textarea')
      ta.value = text
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }, [step])

  if (compact) {
    return (
      <div className={`step-card step-card-compact ${hasTimeContent ? 'step-card-timed' : ''}`} role="listitem" aria-label={`步骤 ${index + 1}${step.title ? `: ${step.title}` : ''}`}>
        <div
          className="step-number"
          style={{ background: stepColor }}
        >
          {index + 1}
        </div>
        <div className="step-body">
          {step.title && <span className="step-title-compact"><HighlightText text={step.title} keywords={keywords} />：</span>}
          <span className="step-content-compact">{renderWithTimer(step.content, keywords)}</span>
        </div>
      </div>
    )
  }

  return (
    <div className={`step-card ${hasTimeContent ? 'step-card-timed' : ''}`} role="listitem" aria-label={`步骤 ${index + 1}${step.title ? `: ${step.title}` : ''}`}>
      <div
        className="step-number"
        style={{ background: `linear-gradient(135deg, ${stepColor}, ${stepColor}dd)` }}
      >
        {index + 1}
      </div>
      <div className="step-body">
        {step.title && <h4 className="step-title"><HighlightText text={step.title} keywords={keywords} /></h4>}
        {step.content && <p className="step-content">{renderWithTimer(step.content, keywords)}</p>}

        {step.notes && step.notes.length > 0 && (
          <ul className="step-notes">
            {step.notes.map((note, i) => (
              <li key={i} className="step-note">
                💡 {renderWithTimer(note, keywords)}
              </li>
            ))}
          </ul>
        )}

        {step.tables && step.tables.length > 0 && (
          <div className="step-tables">
            {step.tables.map((table, i) => (
              <div key={i} className="step-table-wrapper">
                {table.title && (
                  <div className="step-table-title">{table.title}</div>
                )}
                <table className="step-table">
                  <thead>
                    <tr>
                      {table.headers.map((header, j) => (
                        <th key={j}>{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {table.rows.map((row, j) => (
                      <tr key={j}>
                        {row.map((cell, k) => (
                          <td key={k}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        )}

        <div className="step-actions">
          <button
            className="step-copy-btn"
            onClick={handleCopy}
            title="复制步骤内容"
          >
            {copied ? '✓ 已复制' : '📋 复制'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default StepCard
