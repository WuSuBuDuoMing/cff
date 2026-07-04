import { useMemo } from 'react'

/**
 * DataHealthCheck - 数据健康检查组件
 * 当 recipes.json 为空或存在严重问题时显示提示
 * 正常时不渲染任何内容
 */
function DataHealthCheck({ recipes }) {
  const issues = useMemo(() => {
    if (!recipes) return [{ level: 'error', msg: '无法加载菜谱数据' }]
    if (!Array.isArray(recipes)) return [{ level: 'error', msg: '菜谱数据格式错误：期望数组' }]
    if (recipes.length === 0) return [{ level: 'warn', msg: '菜谱数据为空' }]

    const problems = []
    let missingStepsCount = 0
    let missingSourceCount = 0
    let missingIdCount = 0
    let emptyNameCount = 0

    for (const r of recipes) {
      if (!r.id) missingIdCount++
      if (!r.productName || !r.productName.trim()) emptyNameCount++
      if (!r.steps || !Array.isArray(r.steps) || r.steps.length === 0) missingStepsCount++
      if (!r.source || !r.source.pdf) missingSourceCount++
    }

    if (missingIdCount > 0) problems.push({
      level: 'error',
      msg: `${missingIdCount} 条记录缺少 ID 字段`
    })
    if (emptyNameCount > 0) problems.push({
      level: 'error',
      msg: `${emptyNameCount} 条记录产品名为空`
    })
    if (missingStepsCount > 0) problems.push({
      level: 'warn',
      msg: `${missingStepsCount} 条记录缺少制作步骤`
    })
    if (missingSourceCount > 0) problems.push({
      level: 'info',
      msg: `${missingSourceCount} 条记录缺少来源信息`
    })

    return problems
  }, [recipes])

  if (!issues || issues.length === 0) return null

  const hasErrors = issues.some((i) => i.level === 'error')
  const hasWarnings = issues.some((i) => i.level === 'warn')

  return (
    <div className={`data-health-check ${hasErrors ? 'health-error' : hasWarnings ? 'health-warn' : 'health-info'}`}>
      <div className="health-header">
        <span className="health-icon">{hasErrors ? '⚠️' : 'ℹ️'}</span>
        <strong>数据检查提示</strong>
      </div>
      <ul className="health-list">
        {issues.map((issue, i) => (
          <li key={i} className={`health-item health-${issue.level}`}>
            {issue.msg}
          </li>
        ))}
      </ul>
      {hasErrors && (
        <p className="health-hint">
          请检查 <code>src/data/recipes.json</code> 文件是否完整。
          可运行 <code>npm run validate</code> 进行详细校验。
        </p>
      )}
    </div>
  )
}

export default DataHealthCheck
