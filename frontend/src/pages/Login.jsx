import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(username, password);
    setLoading(false);
    if (result.success) navigate('/dashboard');
    else setError(result.error || 'Credenciales inválidas');
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">
            <span style={{ fontSize: 36 }}>🐾</span>
          </div>
          <div className="login-title">VetClinic Pro</div>
          <div className="login-subtitle">Sistema de Gestión Veterinaria</div>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 16 }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Usuario</label>
            <input
              type="text"
              className="form-control"
              placeholder="admin"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
              autoComplete="username"
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? '⏳ Iniciando sesión...' : '🔐 Iniciar Sesión'}
          </button>
        </form>

        <div style={{ marginTop: 20, padding: '12px 14px', background: '#f0f9ff', borderRadius: 8, fontSize: 12, color: '#0369a1', border: '1px solid #bae6fd' }}>
          <strong>Credenciales por defecto</strong><br />
          Usuario: <code style={{ background: '#e0f2fe', padding: '1px 4px', borderRadius: 3 }}>admin</code> &nbsp;
          Contraseña: <code style={{ background: '#e0f2fe', padding: '1px 4px', borderRadius: 3 }}>veterinaria2024</code>
        </div>
      </div>
    </div>
  );
};

export default Login;
