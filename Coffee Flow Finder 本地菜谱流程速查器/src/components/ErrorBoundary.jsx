import { Component } from 'react'

/**
 * ErrorBoundary - 全局错误边界
 * 捕获子组件的渲染错误，显示友好的错误提示
 * 支持重试和返回首页
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, retryCount: 0 }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo)
  }

  handleRetry = () => {
    this.setState((prev) => ({
      hasError: false,
      error: null,
      retryCount: prev.retryCount + 1,
    }))
  }

  handleGoHome = () => {
    this.setState({ hasError: false, error: null })
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary" role="alert">
          <div className="empty-icon">⚠️</div>
          <h2>页面出错了</h2>
          <p className="error-message">
            {this.state.error?.message || '发生了未知错误'}
          </p>
          <div className="error-actions">
            <button
              className="link-btn"
              onClick={this.handleRetry}
            >
              🔄 重试
            </button>
            <button
              className="link-btn"
              style={{ background: 'var(--text-light)' }}
              onClick={this.handleGoHome}
            >
              🏠 返回首页
            </button>
            <button
              className="link-btn"
              style={{ background: 'var(--text-light)' }}
              onClick={() => window.location.reload()}
            >
              ↻ 刷新页面
            </button>
          </div>
          {this.state.retryCount > 0 && (
            <p className="error-retry-count">
              已重试 {this.state.retryCount} 次
            </p>
          )}
          <details className="error-details">
            <summary>错误详情</summary>
            <pre>{this.state.error?.stack || 'No stack trace'}</pre>
          </details>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
