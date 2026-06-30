import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import NavButtons from '../NavButtons/NavButtons';
import './Header.css';

const NAV_LINKS = [
  { path: '/', label: '首页', exact: true },
  { path: '/resources', label: '资料库', exact: false },
];

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path, exact) => {
    if (exact) return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/search?q=${encodeURIComponent(search.trim())}`);
      setSearch('');
      setMenuOpen(false);
    }
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="header-logo" onClick={closeMenu}>数学论坛</Link>
        <NavButtons />

        <button
          className={`hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="菜单"
        >
          <span></span><span></span><span></span>
        </button>

        <div className={`header-drawer ${menuOpen ? 'open' : ''}`}>
          <nav className="header-nav">
            {NAV_LINKS.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`nav-link ${isActive(link.path, link.exact) ? 'active' : ''}`}
                onClick={closeMenu}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <form className="header-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="搜索帖子、资料..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </form>

          <div className="header-right">
            {user ? (
              <div className="header-user">
                <Link to="/create-post" className="btn btn-primary header-post-btn" onClick={closeMenu}>+ 发帖</Link>
                <Link
                  to={`/profile/${user.id}`}
                  className={`nav-link ${isActive('/profile/', false) ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  我的主页
                </Link>
                {user.role === 'admin' && <Link to="/admin" className="nav-link" onClick={closeMenu}>管理</Link>}
                <Link to="/notifications" className="nav-link" onClick={closeMenu}>通知</Link>
                <span className="username">{user.username}</span>
                <button onClick={() => { logout(); closeMenu(); }} className="btn btn-secondary logout-btn">退出</button>
              </div>
            ) : (
              <div className="header-auth">
                <Link to="/login" className="nav-link" onClick={closeMenu}>登录</Link>
                <Link to="/register" className="btn btn-primary" onClick={closeMenu}>注册</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
