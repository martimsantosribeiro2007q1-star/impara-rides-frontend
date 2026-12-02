import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ apiMode }) {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="site-header">
      <a className="skip-link" href="#conteudo-principal">
        Saltar para o conteúdo principal
      </a>
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label="IPMAIA Rides — Página inicial">
          <span className="brand-mark" aria-hidden="true">
            IR
          </span>
          <span className="brand-text">
            <strong>IPMAIA Rides</strong>
            <small>Partilha de viagens no campus</small>
          </span>
        </Link>

        <nav className="main-nav" aria-label="Navegação principal">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Viagens
          </NavLink>
          <NavLink
            to="/nova-viagem"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Publicar viagem
          </NavLink>
          <a href="./apresentacao.html" className="nav-link">
            Apresentação
          </a>
        </nav>

        <div className="header-actions">
          <span
            className={`mode-pill ${apiMode === 'express' ? 'mode-express' : 'mode-gh'}`}
            title={
              apiMode === 'express'
                ? 'Ligado à API Express local/remota'
                : 'A correr em modo estático compatível com GitHub Pages'
            }
          >
            {apiMode === 'express' ? 'API Express' : 'Modo GitHub Pages'}
          </span>

          {isAuthenticated ? (
            <div className="user-box">
              <span className="user-name">{user.name}</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={logout}>
                Sair
              </button>
            </div>
          ) : (
            <Link to="/entrar" className="btn btn-primary btn-sm">
              Entrar
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
