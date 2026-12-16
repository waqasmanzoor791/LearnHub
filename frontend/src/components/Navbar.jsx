import { BookOpen, ChevronDown, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  function signOut() {
    logout();
    setMenuOpen(false);
    navigate('/');
  }

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="brand" to="/" aria-label="LearnHub home"><span className="brand-mark"><BookOpen size={19} /></span><span>learn<span className="brand-light">hub</span></span></Link>
        <button className="icon-button mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>{menuOpen ? <X size={21} /> : <Menu size={21} />}</button>
        <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`}>
          <NavLink to="/courses" onClick={() => setMenuOpen(false)}>Explore courses</NavLink>
          {user?.role === 'instructor' && <NavLink to="/dashboard" onClick={() => setMenuOpen(false)}>My teaching</NavLink>}
          {user?.role === 'student' && <NavLink to="/dashboard" onClick={() => setMenuOpen(false)}>My learning</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin" onClick={() => setMenuOpen(false)}>Admin</NavLink>}
          <div className="nav-account">
            {user ? <><span className="avatar">{user.name.charAt(0).toUpperCase()}</span><span className="nav-name">{user.name.split(' ')[0]}</span><ChevronDown size={15} /><button className="text-button" onClick={signOut}>Sign out</button></> : <><Link className="nav-login" to="/login">Log in</Link><Link className="button button-small" to="/register">Get started <span aria-hidden="true">↗</span></Link></>}
          </div>
        </nav>
      </div>
    </header>
  );
}