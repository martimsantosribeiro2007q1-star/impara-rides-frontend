# Registo de Utilização de Inteligência Artificial (`REGISTO_IA.md`)

**Projeto:** IPMAIA Rides — Programação Web (Front-End) · Projeto M3  
**Nível de IA do projeto:** Nível 3 (permitido gerar/corrigir código desde que revisto, testado e compreendido pelos autores)

> **Nota para o grupo:** Atualiza este ficheiro ao longo do semestre sempre que usares IA em novas funcionalidades, correções ou melhorias, registando o que aceitaste, o que alteraste/rejeitaste e como validaste o funcionamento.

---

## Registo de sessões

### 1. 02/12/2026 — Análise do enunciado e criação do protótipo inicial (P2)

- **Ferramenta utilizada:** Assistente de código IA (Antigravity)
- **Pedido feito:**
  1. Verificar se o projeto anterior (`IPMAIA Rides` em Vue 3 + Spring Boot) cumpria o enunciado do Projeto M3.
  2. Criar uma nova pasta `rides frontend` com uma API inicial em Express alinhada com o enunciado e um protótipo da SPA em React + página de apresentação em HTML/CSS/JS puro, preparado para demonstração e publicação no GitHub Pages.
- **O que foi aceite:**
  - Estrutura de API própria em Express (`api/server.js`, `api/auth.js`) com autenticação por token Bearer, leitura (`GET /api/rides`, `GET /api/rides/:id`) e operações de escrita (`POST /api/rides`, `POST /api/rides/:id/participate`, `DELETE /api/rides/:id/participate`, `DELETE /api/rides/:id`).
  - Protótipo SPA em React + Vite (`frontend/src/`) com 5 componentes reutilizáveis, rotas (`HashRouter`), filtros, página de detalhe, formulário de publicação, autenticação e estados de loading/vazio/erro.
  - Modo de compatibilidade para GitHub Pages (`public/api/rides.json` + `localStorage`) quando a API Express não está acessível num servidor estático.
  - Página de apresentação isolada (`apresentacao.html`, `landing.css`, `landing.js`) sem React nem framework CSS, com áudio em português + ficheiro de legendas WebVTT + simulador em JavaScript puro.
  - Workflow `.github/workflows/deploy.yml` para deploy automático no GitHub Pages.
- **O que foi rejeitado / adiado:**
  - Integração com base de dados externa (PostgreSQL) e serviços Azure Maps / OpenAI do SRS original, por estarem fora do âmbito inicial do protótipo P2 e aumentarem a complexidade sem necessidade imediata.
  - Reutilização do frontend anterior em Vue 3 (rejeitada porque o enunciado exige React + Vite).
- **Como foi verificado:**
  - Instalação de dependências (`npm install`) na API e no frontend.
  - Testes diretos aos endpoints da API Express (`GET /api/health`, `GET /api/rides`, `POST /api/auth/login`, `POST /api/rides`, `POST /api/rides/:id/participate`).
  - Execução de `npm run build` no Vite confirmando a compilação sem erros tanto de `index.html` (SPA React) como de `apresentacao.html` (HTML/CSS/JS puro).
  - Revisão manual do código pelos elementos do par antes de submeter e apresentar em aula.

---

## Próximos registos (preencher ao longo do semestre)

- [ ] **P3 (16/12):** Registar melhorias de UI, publicação da API Express online (se aplicável) e validação do URL público.
- [ ] **Entrega final (10/01):** Registar auditoria de Acessibilidade (Lighthouse ≥ 90), testes de navegação por teclado e revisão final para a defesa oral.
