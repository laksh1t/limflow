import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Zap, User, Mail, Lock, ArrowRight, AlertCircle } from 'lucide-react';
import api from '../services/api';

function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', { name, email, password });
      if (res.success && res.data) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Check inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-between" style={{ minHeight: '100vh', justifyContent: 'center', backgroundColor: '#F8FAFC', padding: '1.5rem' }}>
      <div className="card" style={{ width: '100%', maxWidth: '420px', padding: '2.5rem 2rem', backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,.08)' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ width: '48px', height: '48px', backgroundColor: '#CCFBF1', color: '#0F766E', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <Zap size={24} strokeWidth={2.5} />
          </div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.35rem', color: '#0F172A' }}>Create an account</h2>
          <p className="text-secondary text-sm">Get started with LimFlow</p>
        </div>
        
        {error && (
          <div className="flex items-center gap-2" style={{ padding: '0.85rem', backgroundColor: '#FEE2E2', color: '#DC2626', borderRadius: '6px', marginBottom: '1.25rem', fontSize: '0.875rem', border: '1px solid #FECACA' }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label flex items-center gap-2">
              <User size={14} className="text-muted" />
              <span>Full Name</span>
            </label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Alex Taylor"
            />
          </div>
          <div className="form-group">
            <label className="form-label flex items-center gap-2">
              <Mail size={14} className="text-muted" />
              <span>Email Address</span>
            </label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="alex@company.com"
            />
          </div>
          <div className="form-group">
            <label className="form-label flex items-center gap-2">
              <Lock size={14} className="text-muted" />
              <span>Password (min 8 characters)</span>
            </label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              placeholder="••••••••"
            />
          </div>
          <button type="submit" className="btn btn-primary flex items-center justify-between" style={{ width: '100%', marginTop: '0.75rem', padding: '0.75rem 1rem' }} disabled={loading}>
            <span>{loading ? 'Creating Account...' : 'Register'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.875rem', borderTop: '1px solid #E2E8F0', paddingTop: '1.25rem' }} className="text-secondary">
          Already have an account? <Link to="/login" style={{ fontWeight: 600 }}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
