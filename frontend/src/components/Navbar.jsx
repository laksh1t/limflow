import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Zap, User as UserIcon, LogOut } from 'lucide-react';

function Navbar() {
  const navigate = useNavigate();
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <div className="logo-icon">
          <Zap size={16} strokeWidth={2.5} />
        </div>
        <span>LimFlow</span>
      </Link>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm" style={{ padding: '0.35rem 0.75rem', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
          <UserIcon size={14} className="text-secondary" />
          <strong style={{ color: '#0F172A' }}>{user.name}</strong>
          <span className="text-muted text-xs">({user.email})</span>
          <span className="text-muted text-xs" style={{ fontFamily: 'monospace', fontSize: '0.65rem', marginLeft: '0.5rem' }}>{user.id}</span>
        </div>
        <button onClick={handleLogout} className="btn btn-secondary btn-sm flex items-center gap-2">
          <LogOut size={14} />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
