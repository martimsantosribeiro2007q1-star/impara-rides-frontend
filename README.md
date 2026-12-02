# IPMAIA Rides — Protótipo Projeto M3 (Programação Web Front-End)

Plataforma comunitária de partilha de viagens (*carpooling*) para a comunidade académica do Instituto Politécnico da Maia (IPMAIA).

Este repositório contém:
1. **SPA em React (Vite)** (`frontend/src/`) ligada à API com listagem, página de detalhe, formulário de publicação, autenticação por token e estados de carregamento, vazio e erro.
2. **Página de apresentação em HTML semântico, CSS próprio e JavaScript sem framework** (`frontend/apresentacao.html`, `frontend/public/landing.css`, `frontend/public/landing.js`), incluindo elemento de áudio com legendas WebVTT e transcrição.
3. **API própria em Express** (`api/`) com autenticação por token Bearer, leitura e múltiplas operações de escrita, persistência simples em ficheiro JSON.

---

## 1. Instalação e execução local

Requisitos: **Node.js 20+** e **npm**.

```bash
# 1. Instalar dependências da API e do Frontend
npm run install:all

# 2. Num terminal, arrancar a API Express (http://localhost:3001/api)
npm run dev:api

# 3. Noutro terminal, arrancar o frontend React + Vite (http://localhost:5173)
npm run dev:frontend
```

### Conta de demonstração (pré-carregada)
- **Email:** `martim@ipmaia.pt`
- **Palavra-passe:** `123456`

---

## 2. Arquitetura do projeto

```text
rides frontend/
├── api/                         # API própria em Express (R5 / Secção 1)
│   ├── server.js                # Endpoints REST + persistência em data/db.json
│   ├── auth.js                  # Geração e validação de tokens Bearer (HMAC-SHA256)
│   └── package.json
├── frontend/                    # Aplicação React (Vite) + Página de apresentação
│   ├── index.html               # Entrada da SPA React
│   ├── apresentacao.html        # Página de apresentação HTML semântico (sem React/framework CSS)
│   ├── public/
│   │   ├── api/rides.json       # Dados iniciais para fallback estático no GitHub Pages
│   │   ├── media/               # Áudio PT-PT (.m4a) e legendas WebVTT (.vtt)
│   │   ├── landing.css          # CSS próprio (mobile-first, Flexbox e Grid)
│   │   └── landing.js           # Simulador em JavaScript puro (DOM, eventos e validação)
│   └── src/
│       ├── components/          # 5 componentes reutilizáveis (Navbar, RideCard, RideFilters, SeatBadge, StatusBanner)
│       ├── context/             # AuthContext (gestão de sessão e token)
│       ├── pages/               # RidesListPage, RideDetailPage, CreateRidePage, AuthPage
│       └── services/api.js      # Cliente HTTP com fallback automático para GitHub Pages
└── .github/workflows/deploy.yml # Publicação automática no GitHub Pages
```

---

## 3. Endpoints da API Express

| Método | Rota | Autenticação | Descrição |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/health` | Pública | Verifica se a API está operacional |
| `POST` | `/api/auth/register` | Pública | Regista um novo utilizador e devolve token |
| `POST` | `/api/auth/login` | Pública | Autentica utilizador e devolve token Bearer |
| `GET` | `/api/auth/me` | Token | Devolve o utilizador autenticado |
| `GET` | `/api/rides` | Pública | Lista viagens (aceita `?q=` e `?onlyAvailable=true`) |
| `GET` | `/api/rides/:id` | Pública | Devolve o detalhe de uma viagem |
| `POST` | `/api/rides` | Token | **Escrita 1:** Cria nova viagem |
| `POST` | `/api/rides/:id/participate` | Token | **Escrita 2:** Reserva um lugar na viagem |
| `DELETE` | `/api/rides/:id/participate` | Token | **Escrita 3:** Cancela a reserva do utilizador |
| `DELETE` | `/api/rides/:id` | Token | **Escrita 4:** Elimina viagem (apenas condutor) |

---

## 4. Decisões técnicas e funcionamento no GitHub Pages

- **API própria em Express:** escolhida conforme a Secção 1 do enunciado, simples e leve (sem necessidade de instalar base de dados local para o protótipo P2).
- **Compatibilidade com GitHub Pages:** como o GitHub Pages aloja apenas ficheiros estáticos (não executa servidores Node/Express), o cliente `frontend/src/services/api.js`:
  - Liga-se à **API Express real** quando corre localmente (`http://localhost:3001/api`) ou quando a variável `VITE_API_URL` aponta para a API alojada online (ex.: Render).
  - Ativa automaticamente o **Modo GitHub Pages** (lendo `public/api/rides.json` e guardando alterações no `localStorage`) se não houver servidor Express ativo no ambiente publicado, permitindo demonstrar o protótipo imediatamente no link do GitHub Pages.
- **`HashRouter` + `base: './'`:** garante que todas as rotas React e links para `apresentacao.html` funcionam em subcaminhos do GitHub Pages (`https://<user>.github.io/<repo>/`) sem erros 404.
- **Página de apresentação isolada (`apresentacao.html`):** construída sem React e sem frameworks CSS para cumprir rigorosamente os requisitos R1, R2 e R3.

---

## 5. Como publicar no GitHub Pages

1. Cria um repositório no GitHub e faz push desta pasta.
2. No repositório GitHub, vai a **Settings → Pages → Build and deployment → Source** e escolhe **GitHub Actions**.
3. O workflow em `.github/workflows/deploy.yml` faz build automático do `frontend/` e publica o site.
4. *(Opcional, para P3 / Entrega Final)* Aloja a pasta `api/` no Render ou Railway e define a variável `VITE_API_URL` nas secrets/variables do repositório para ligar o GitHub Pages à API Express online.

---

## 6. Mapeamento com os requisitos mínimos (R1–R8)

- **R1:** `frontend/apresentacao.html` + `frontend/public/landing.css` (HTML semântico, CSS próprio mobile-first com Flexbox e Grid).
- **R2:** Elemento `<audio controls>` com `<track kind="captions">` em `frontend/public/media/apresentacao-ipmaia-rides.vtt` e transcrição completa.
- **R3:** Simulador de poupança em `frontend/public/landing.js` (JavaScript puro, DOM, eventos e validação).
- **R4:** SPA React (Vite) com 5 componentes reutilizáveis, estado, listagem (`/`), detalhe (`/viagens/:id`) e formulários (`/nova-viagem`, `/entrar`).
- **R5:** Integração com API Express: leitura (`GET`), 4 operações de escrita (`POST`/`DELETE`), estados de carregamento/vazio/erro e autenticação por token Bearer.
- **R6:** Navegação por teclado (`:focus-visible`, skip link), landmarks semânticos e alto contraste. *(Executar auditoria Lighthouse após deploy).*
- **R7:** Workflow GitHub Pages pronto + estrutura preparada para commits regulares dos dois elementos do par.
- **R8:** `README.md` e `REGISTO_IA.md` incluídos na raiz do repositório.
