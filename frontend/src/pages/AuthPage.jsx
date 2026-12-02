import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [role, setRole] = useState('Estudante');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function fillDemoAccount() {
    setMode('login');
    setEmail('martim@ipmaia.pt');
    setPassword('123456');
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ name, email, password, phoneNumber, role });
      }
      navigate('/');
    } catch (err) {
      setError(err.message || 'Erro de autenticação.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="form-card form-card--narrow">
      <div className="auth-tabs" role="tablist" aria-label="Tipo de autenticação">
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
          onClick={() => {
            setMode('login');
            setError('');
          }}
        >
          Iniciar sessão
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'register'}
          className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
          onClick={() => {
            setMode('register');
            setError('');
          }}
        >
          Criar conta
        </button>
      </div>

      <h1>{mode === 'login' ? 'Entrar no IPMAIA Rides' : 'Registo académico'}</h1>
      <p className="muted-text">
        A sessão usa autenticação por token Bearer para publicar, reservar e gerir viagens.
      </p>

      {mode === 'login' && (
        <div className="demo-hint">
          <p>
            <strong>Conta de demonstração:</strong> <code>martim@ipmaia.pt</code> /{' '}
            <code>123456</code>
          </p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={fillDemoAccount}>
            Preencher conta demo
          </button>
        </div>
      )}

      {error && (
        <div className="inline-alert inline-alert--error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="app-form">
        {mode === 'register' && (
          <>
            <div className="field-group">
              <label htmlFor="auth-name">Nome completo *</label>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Ana Costa"
              />
            </div>

            <div className="field-group">
              <label htmlFor="auth-phone">Telemóvel</label>
              <input
                id="auth-phone"
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Ex.: 912345678"
              />
            </div>

            <div className="field-group">
              <label htmlFor="auth-role">Estatuto no IPMAIA</label>
              <select id="auth-role" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="Estudante">Estudante</option>
                <option value="Docente">Docente</option>
              </select>
            </div>
          </>
        )}

        <div className="field-group">
          <label htmlFor="auth-email">Email institucional *</label>
          <input
            id="auth-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@ipmaia.pt"
          />
        </div>

        <div className="field-group">
          <label htmlFor="auth-password">Palavra-passe *</label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={6}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 6 caracteres"
          />
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting
            ? 'A processar...'
            : mode === 'login'
              ? 'Entrar'
              : 'Criar conta e entrar'}
        </button>
      </form>
    </section>
  );
}
