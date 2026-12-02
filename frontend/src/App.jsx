import { useState } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import { AuthProvider } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import CreateRidePage from './pages/CreateRidePage';
import RideDetailPage from './pages/RideDetailPage';
import RidesListPage from './pages/RidesListPage';
import { getApiMode } from './services/api';

export default function App() {
  const [apiMode, setApiMode] = useState(() => getApiMode());

  return (
    <AuthProvider>
      <HashRouter>
        <div className="app-shell">
          <Navbar apiMode={apiMode} />
          <main id="conteudo-principal" className="container main-content">
            <Routes>
              <Route path="/" element={<RidesListPage onModeChange={setApiMode} />} />
              <Route path="/viagens/:id" element={<RideDetailPage onModeChange={setApiMode} />} />
              <Route path="/nova-viagem" element={<CreateRidePage />} />
              <Route path="/entrar" element={<AuthPage />} />
            </Routes>
          </main>
          <footer className="site-footer">
            <div className="container footer-inner">
              <p>IPMAIA Rides · Protótipo Projeto M3 (Programação Web Front-End)</p>
              <a href="./apresentacao.html">Página de apresentação (HTML/CSS/JS puro)</a>
            </div>
          </footer>
        </div>
      </HashRouter>
    </AuthProvider>
  );
}
