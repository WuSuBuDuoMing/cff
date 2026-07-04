import { Link, useLocation } from 'react-router-dom'

function Header() {
  const location = useLocation()

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="header-logo">
          <span className="logo-icon">☕</span>
          <span>Coffee Flow Finder</span>
        </Link>
        <nav className="header-nav">
          <Link
            to="/"
            className={location.pathname === '/' ? 'active' : ''}
          >
            首页
          </Link>
          <Link
            to="/search"
            className={location.pathname === '/search' ? 'active' : ''}
          >
            搜索
          </Link>
        </nav>
      </div>
    </header>
  )
}

export default Header
