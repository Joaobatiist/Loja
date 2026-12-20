import React, { useState } from 'react';
import '../../style/login.css';

const RECURSOS = [
  { icon: 'fa-boxes-stacked', text: 'Cadastre e edite os produtos do catálogo' },
  { icon: 'fa-users-gear', text: 'Gerencie a equipe e os níveis de acesso' },
  { icon: 'fa-store', text: 'Alterações publicadas na loja na hora' }
];

const LoginForm = ({ onLogin, checkingSession = false }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await onLogin(email.trim(), password);
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err.message || 'Erro ao fazer login. Tente novamente.');
      setPassword('');
    } finally {
      setLoading(false);
    }
  };

  const detectCapsLock = (e) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLock(e.getModifierState('CapsLock'));
    }
  };

  if (checkingSession) {
    return (
      <div className="lg-root lg-checking" role="status" aria-live="polite">
        <img src="/img/logo.png" alt="" className="lg-checking__logo" />
        <span className="lg-spinner lg-spinner--dark" aria-hidden="true" />
        <span className="lg-sr-only">Verificando sessão…</span>
      </div>
    );
  }

  return (
    <div className="lg-root">
      <aside className="lg-brand" aria-hidden="true">
        <div className="lg-brand__glow" />
        <a href="/" className="lg-brand__logo" tabIndex={-1}>
          <span className="lg-brand__logo-img"><img src="/img/logo.png" alt="" /></span>
          <span>Limpa<strong>Tech</strong></span>
        </a>

        <div className="lg-brand__content">
          <span className="lg-brand__tag">Painel administrativo</span>
          <h2>Gestão do catálogo e da equipe em um só lugar.</h2>
          <ul>
            {RECURSOS.map((r) => (
              <li key={r.text}>
                <span><i className={`fa-solid ${r.icon}`}></i></span>
                {r.text}
              </li>
            ))}
          </ul>
        </div>

        <p className="lg-brand__foot">© {new Date().getFullYear()} Limpa Tech</p>
      </aside>

      <main className="lg-main">
        <a href="/" className="lg-back">
          <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
          Voltar para a loja
        </a>

        <div className="lg-card">
          <div className="lg-card__mobile-logo">
            <img src="/img/logo.png" alt="Limpa Tech" />
          </div>

          <header className="lg-card__header">
            <h1>Bem-vindo de volta</h1>
            <p>Entre com suas credenciais para acessar o painel.</p>
          </header>

          <form onSubmit={handleSubmit} className="lg-form" noValidate={false}>
            {error && (
              <div className="lg-alert" role="alert">
                <i className="fa-solid fa-circle-exclamation" aria-hidden="true"></i>
                <span>{error}</span>
              </div>
            )}

            <div className="lg-field">
              <label htmlFor="lg-email">E-mail</label>
              <div className="lg-input">
                <i className="fa-regular fa-envelope lg-input__icon" aria-hidden="true"></i>
                <input
                  id="lg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@empresa.com"
                  autoComplete="username"
                  inputMode="email"
                  autoFocus
                  required
                  disabled={loading}
                  aria-invalid={Boolean(error)}
                />
              </div>
            </div>

            <div className="lg-field">
              <label htmlFor="lg-password">Senha</label>
              <div className="lg-input">
                <i className="fa-solid fa-lock lg-input__icon" aria-hidden="true"></i>
                <input
                  id="lg-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyUp={detectCapsLock}
                  onKeyDown={detectCapsLock}
                  onBlur={() => setCapsLock(false)}
                  placeholder="Sua senha"
                  autoComplete="current-password"
                  required
                  disabled={loading}
                  aria-invalid={Boolean(error)}
                  aria-describedby={capsLock ? 'lg-caps' : undefined}
                />
                <button
                  type="button"
                  className="lg-input__toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  aria-pressed={showPassword}
                  disabled={loading}
                >
                  <i className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden="true"></i>
                </button>
              </div>
              {capsLock && (
                <p id="lg-caps" className="lg-hint lg-hint--warn">
                  <i className="fa-solid fa-triangle-exclamation" aria-hidden="true"></i>
                  Caps Lock está ativado
                </p>
              )}
            </div>

            <button type="submit" className="lg-submit" disabled={loading}>
              {loading ? (
                <>
                  <span className="lg-spinner" aria-hidden="true" />
                  Entrando…
                </>
              ) : (
                <>
                  Entrar
                  <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                </>
              )}
            </button>
          </form>

          <p className="lg-help">
            <i className="fa-solid fa-shield-halved" aria-hidden="true"></i>
            Acesso restrito à equipe. Esqueceu a senha? Fale com o administrador.
          </p>
        </div>
      </main>
    </div>
  );
};

export default LoginForm;
