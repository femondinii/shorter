# Detalhamento de Layout e UX - Shorter

Expande `layout.md`. **Status:** Aprovado em 16/12/2026

## 1. Guia de estilo

Todos os tokens abaixo foram extraídos diretamente do protótipo [Shorter.html](file:///c:/Users/lufem/shorter/docs/specification/files/Shorter.html). O **tema escuro (`.theme-dark`) é o padrão inicial**, com alternância para o **tema claro (`.theme-light`)**.

### 1.1 Cores

| Papel | Token CSS | Tema Escuro (padrão) | Tema Claro | Uso |
| --- | --- | --- | --- | --- |
| Primária | `--primary` | `#7C3AED` | `#6D28D9` | Botões principais, ícone do logotipo, borda de card recém-criado, seleção de texto |
| Primária (hover) | `--primary-hover` | `#6D28D9` | `#5B21B6` | Hover de botões principais |
| Secundária / Destaque | `--accent` | `#A78BFA` | `#6D28D9` | Links curtos clicáveis, contorno dos números `404`/`500`, indicador de contagem, ícones de destaque |
| Sucesso | `--success` / `--success-text` / `--success-bg` | `#10B981` / `#34D399` / `rgba(16,185,129,.12)` | `#10B981` / `#047857` / `rgba(16,185,129,.10)` | Estado `"Copiado!"`, check de confirmação de senha coincidente |
| Aviso / Offline | `--warn` | `#F59E0B` | `#D97706` | Indicador pulsante de status `"Offline"` |
| Erro / Destrutivo | `--danger` / `--danger-text` / `--danger-bg` | `#EF4444` / `#F87171` / `rgba(239,68,68,.10)` | `#EF4444` / `#DC2626` / `rgba(239,68,68,.07)` | Bordas de campo inválido, alertas, mensagens de erro, hover do botão excluir, slug riscado no `404` |
| Fundo da página | `--bg` | `#0B0914` | `#F8F7FC` | Fundo geral (`min-height: 100vh`) |
| Superfície (cards/header) | `--surface` | `#151126` | `#FFFFFF` | Cards principais, cabeçalho, botões de ícone flutuantes |
| Superfície elevada | `--elev` | `#1E1836` | `#F1EFFA` | Inputs, trilho de abas, botões secundários, hover de ícones |
| Chip / Badge | `--chip` | `#221B3D` | `#F1EFFA` | Pills de cliques, total de links, badges `HTTP 404`/`500`/`ERR_INTERNET_DISCONNECTED` |
| Borda padrão / forte | `--border` / `--border-strong` | `#272042` / `#3B3166` | `#E2E0EB` / `#CBC3E3` | Contorno de cards, inputs, divisórias e hover de cards |
| Texto principal / secundário | `--text` / `--muted` | `#F8FAFC` / `#94A3B8` | `#1E1B2E` / `#64748B` | Títulos e corpo (`--text`); subtítulos, placeholders, metadados e rótulos auxiliares (`--muted`) |
| Glow / Focus Ring | `--glow` / `--ring` | `rgba(124,58,237,.30)` / `rgba(139,92,246,.40)` | `rgba(109,40,217,.16)` / `rgba(139,92,246,.40)` | Halo radial decorativo no fundo; anel de foco acessível (`focus-visible`) |

### 1.2 Tipografia e espaçamento

- **Fontes:**
  - **UI e texto:** `'Inter', system-ui, sans-serif` (pesos `400`, `500`, `600`, `700`), com `-webkit-font-smoothing: antialiased`.
  - **Monoespaçada (`.sh-mono`):** `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace` (pesos `400`, `500`, `600`), usada em links curtos, slugs, prefixo `/`, `{username}` no header, contadores numéricos, pills HTTP/erro e `ID do erro`.
  - *(Devem ser empacotadas localmente nos assets do frontend para funcionar no Docker sem acesso à internet.)*
- **Escala tipográfica:**
  - `128px` (`88px` em `<= 640px`), `font-weight: 600`, `letter-spacing: -0.06em`, preenchimento transparente com contorno `-webkit-text-stroke: 1.5px var(--accent)`: códigos gigantes `404` e `500`.
  - `28px`, `font-weight: 700`, `letter-spacing: -0.03em`: títulos das páginas `404`, `500` e `Sem conexão`.
  - `22px`, `font-weight: 700`, `letter-spacing: -0.03em`: wordmark `"Shorter"` na tela de Acesso.
  - `18px`, `font-weight: 600`, `letter-spacing: -0.015em`: título do card de Acesso e do card `"Encurte um novo link"`.
  - `17px`, `font-weight: 700`, `letter-spacing: -0.03em`: wordmark `"Shorter"` no cabeçalho (Dashboard e telas de erro).
  - `16px`, `font-weight: 600`, `letter-spacing: -0.01em`: título de seção `"Seus links"`.
  - `15px`: link curto nos cards (`font-weight: 500`) e descrição das telas `404`/`500`/`Sem conexão`.
  - `14px` (base, `line-height: 1.5`): corpo de texto, inputs, botões principais e estado vazio.
  - `13px`: labels de campos, abas, subtítulos de card, URL original truncada, alertas e botão `"Copiar"`.
  - `12px`: mensagens de erro por campo, dica abaixo do formulário, metadados de cliques/data, chips e rodapé do ID de erro.
- **Espaçamento, bordas e sombras:**
  - Largura máxima do cabeçalho e conteúdo principal do Dashboard: `1024px`, padding horizontal `24px` (`16px` em `<= 720px`).
  - Card de Acesso: `max-width: 400px`, padding `32px 28px 28px`, `border-radius: 16px`, `gap: 24px`.
  - Card `"Encurte um novo link"`: padding `24px`, `border-radius: 16px`, `gap: 16px`.
  - Card de link na lista: padding `14px 14px 14px 20px`, `border-radius: 12px`, `gap: 20px`; espaçamento entre cards `12px`.
  - Estado vazio: padding `56px 24px`, `border: 1px dashed var(--border-strong)`, `border-radius: 16px`.
  - Sombra dos cards (`--card-shadow`):
    - Escuro: `0 1px 0 rgba(255,255,255,.03) inset, 0 16px 40px -20px rgba(0,0,0,.7)`
    - Claro: `0 1px 2px rgba(30,27,46,.04), 0 12px 32px -18px rgba(30,27,46,.18)`

### 1.3 Componentes base

| Componente | Variações | Dimensões e estilo | Uso |
| --- | --- | --- | --- |
| **Logotipo** | Médio (Acesso) / Compacto (Header) | Quadrado roxo (`--primary`) com ícone de corrente branco (`34x34px` `radius 10px` no Acesso; `28x28px` `radius 8px` no header) + texto `"Shorter"`. | Identidade visual no Acesso, Dashboard e páginas públicas. |
| **Botão** | Primário (`.sh-primary`), Secundário (`.sh-secondary`), Ghost (`.sh-ghost`), Ícone (`.sh-icon-btn`), Destrutivo (`.sh-del` / modal) | Altura `44px` (`radius 10px`) para ações principais/ghost; `112x40px` (`radius 9px`) para `"Copiar"`; `40x40px` (`radius 10px`/`9px`) para ícones (tema, sair, excluir). | Ações de envio, copiar, alternar tema, sair e excluir. |
| **Campo de entrada** | Padrão, Com prefixo `/`, Com toggle de senha, Estado de erro (`.is-error`) | Altura `44px`, fundo `--elev`, borda `1px solid var(--border)` (`--danger` em erro), `radius 10px`, ícone `16px` à esquerda em `--muted`. | Formulários de Acesso e Encurtar URL. |
| **Abas (Tabs)** | Ativa (`.is-active`) / Inativa | Container `--elev` (`padding: 4px`, `radius 10px`, 2 colunas iguais); aba `height: 36px`, `radius 7px`, `13px` semibold. | Alternar entre `"Entrar"` e `"Criar conta"`. |
| **Chip / Pill** | Informativo (`.sh-clicks`), Status HTTP | `height: 28px`, `padding: 0 10px`/`12px`, `radius 999px`, fundo `--chip`, borda `1px solid var(--border)`. | Total de links, contador de cliques, badges `404`/`500`/`Offline`. |
| **Alerta** | Erro geral / Aviso de sessão | `padding: 10px 12px`, `radius 10px`, fundo `--danger-bg`, borda `1px solid var(--danger)`, texto `--danger-text`, ícone círculo `!`. | Erro de login (`"E-mail ou senha incorretos"`) e aviso de sessão expirada. |
| **Botão de tema** | Escuro (lua) / Claro (sol) | `40x40px`, ícones SVG `18x18px` com transição rotacional (`.sh-theme-ico`). | Canto superior direito (Acesso) e cabeçalho (Dashboard, 404, 500, Offline). |
| **Paginação** *(novo)* | Anterior / Indicador / Próxima | Botões estilo `.sh-secondary` (`height: 36px`, `radius 9px`) + indicador mono `"Página X de Y"`. *(Ver **Q-L02**.)* | Navegação entre páginas em `"Seus links"` quando `totalPages > 1`. |
| **Modal de confirmação** *(novo)* | Confirmação destrutiva | Card centralizado (`max-width: 400px`, `--surface`, `radius 16px`) com overlay escuro semitransparente. *(Ver **Q-L03**.)* | Confirmação antes da exclusão definitiva de um link. |

## 2. Mapa de navegação

| Tela | Rota | Acesso | Chega-se por |
| --- | --- | --- | --- |
| **Acesso (Entrar / Criar conta)** | `/acesso` (alias `/login` redireciona para `/acesso`) | Público (se já autenticado, redireciona para `/dashboard`) | URL inicial sem sessão, clique em **Sair**, expiração de sessão (24h), botão `"Criar meu link curto"` na página `404`, `"Voltar ao início"` na `500`. |
| **Dashboard** | `/dashboard` | Autenticado (`authGuard`) | Login bem-sucedido, cadastro bem-sucedido ou acesso à raiz `/` com sessão ativa. |
| **404 — Link não encontrado** | `GET /{slug}` (inexistente) / `/404` / `**` | Público | Acesso a um link curto inexistente ou já excluído, ou rota SPA inválida. |
| **500 — Erro no servidor** | `/500` | Público / Autenticado | Resposta HTTP `>= 500` interceptada em chamadas da aplicação ou erro inesperado no redirecionamento. |
| **Sem conexão (Offline)** | `/offline` | Público / Autenticado | Navegador sem rede (`navigator.onLine === false`) ou falha de conexão com a API (`status === 0`). |

> **Fora do escopo (não implementar):** telas *Confirmar e-mail*, *E-mail confirmado*, *Link de confirmação expirado*, *410*, *429*, *401* dedicada e a barra flutuante *"Visão"* na base do protótipo.

## 3. Telas

### 3.1 Acesso — Entrar e Criar conta (`/acesso`)

- **Objetivo:** Permitir que o visitante entre com sua conta existente ou crie uma nova conta e entre imediatamente no Dashboard.
- **Referência:** [Shorter.html](file:///c:/Users/lufem/shorter/docs/specification/files/Shorter.html) — visão `"Login"` (com as divergências documentadas em `layout.md`).
- **Estrutura:**
  - Fundo `--bg` ocupando `100vh` com halo radial `--glow` centralizado atrás do card (`780x780px`).
  - Botão de tema fixo/posicionado no canto superior direito (`top: 20px; right: 20px`).
  - Card único centralizado vertical e horizontalmente (`max-width: 400px`, `padding: 32px 28px 28px`).
- **Elementos (com rótulos exatos):**
  - **Cabeçalho do card:** Logotipo `"Shorter"`, título `h1` (`"Bem-vindo de volta"` na aba Entrar | `"Crie sua conta"` na aba Criar conta) e subtítulo (`"Entre para gerenciar seus links curtos."` | `"Comece a encurtar links em segundos."`).
  - **Seletor de abas:** `"Entrar"` | `"Criar conta"`.
  - **Alerta no topo do formulário** (quando aplicável): erro geral de autenticação (`"E-mail ou senha incorretos"`) ou aviso de sessão expirada (**Q-L01**).
  - **Aba Entrar (divergência aplicada em relação ao protótipo):**
    1. Campo **E-mail**: label `"E-mail"`, placeholder `"voce@exemplo.com"`, `type="email"`, `autocomplete="email"`.
    2. Campo **Senha**: label `"Senha"`, placeholder `"••••••••"`, `autocomplete="current-password"`, botão olho (`aria-label`: `"Mostrar senha"` / `"Ocultar senha"`).
    3. Botão submit: `"Entrar"` (com seta à direita) → durante envio: spinner + `"Entrando…"`.
  - **Aba Criar conta (divergência aplicada em relação ao protótipo):**
    1. Campo **Usuário**: label `"Usuário"`, placeholder `"seu_usuario"`, `autocomplete="username"`.
    2. Campo **E-mail**: label `"E-mail"`, placeholder `"voce@exemplo.com"`, `type="email"`, `autocomplete="email"`.
    3. Campo **Senha**: label `"Senha"`, placeholder `"Mínimo de 8 caracteres"`, `autocomplete="new-password"`, botão olho. *(Sem medidor de força de senha.)*
    4. Campo **Confirmar senha**: label `"Confirmar senha"`, placeholder `"Repita a senha"`, `autocomplete="new-password"`, ícone check verde `.sh-pop` à direita quando coincide com a senha e não está vazio, botão olho (`"Mostrar confirmação de senha"` / `"Ocultar confirmação de senha"`).
    5. Botão submit: `"Criar conta"` (com seta à direita) → durante envio: spinner + `"Criando conta…"`.
    *(Sem texto "Vamos enviar um código para confirmar seu e-mail.".)*
- **Dados:** `POST /api/v1/auth/login` e `POST /api/v1/auth/register`.
- **Ações:**
  - Trocar de aba → limpa erros de validação e erro geral mantendo preenchimento opcional ou limpando senhas.
  - Submeter Entrar/Criar conta válido → desabilita botão, exibe spinner, ao receber `200`/`201` navega para `/dashboard`.
- **Estados:**
  - **Carregando:** botão primário desabilitado com spinner animado e texto `"Entrando…"` / `"Criando conta…"`.
  - **Erro de campo:** borda `--danger` no `.sh-field` e mensagem `12px` em `--danger-text` logo abaixo do campo (limpa ao editar o campo).
  - **Erro geral (401):** alerta vermelho no topo do formulário com animação `.sh-shake`.
  - **Sessão expirada:** ao chegar via `/acesso?reason=expired`, exibe alerta curto informativo/aviso no topo da aba Entrar (**Q-L01**).

---

### 3.2 Dashboard (`/dashboard`)

- **Objetivo:** Permitir ao usuário autenticado encurtar URLs, acompanhar seus links e cliques de forma paginada, copiar links curtos e excluí-los definitivamente.
- **Referência:** [Shorter.html](file:///c:/Users/lufem/shorter/docs/specification/files/Shorter.html) — visão `"Dashboard"`.
- **Estrutura:**
  - **Header (`64px`):** largura interna máx. `1024px`; à esquerda logotipo `"Shorter"`; à direita `"Olá, {username}"` (oculto abaixo de `720px`), botão de tema e botão Sair.
  - **Área principal (`main`, máx. `1024px`, `gap: 40px`):**
    1. **Card `"Encurte um novo link"`** no topo.
    2. **Seção `"Seus links"`** abaixo, com título + pill contador à direita, lista vertical de cards (`gap: 12px`) e paginação no rodapé da lista.
  - **Mobile (`<= 720px`):** os 3 elementos do formulário de encurtamento empilham em coluna (`100%` de largura); dentro de cada card de link, o bloco de metadados/ações quebra para baixo das URLs (`.sh-row`), com cliques/data à esquerda e botões à direita (`.sh-meta`).
- **Elementos (com rótulos exatos):**
  - **Header:** `"Shorter"`, `"Olá, {username}"`, botões com `aria-label` `"Mudar para tema claro"` / `"Mudar para tema escuro"` e `"Sair"`.
  - **Card de encurtamento:**
    - Título `h2`: `"Encurte um novo link"`
    - Subtítulo: `"Cole uma URL longa e receba um link curto, pronto para compartilhar."`
    - Input URL (`label` oculto visualmente `"URL longa"`): placeholder `"Cole sua URL longa aqui (ex: https://...)"`
    - Input Slug (`label` oculto visualmente `"Apelido opcional"`): prefixo fixo `"/"` em mono, `maxlength="32"`, placeholder `"apelido-opcional"`
    - Botão submit: ícone raio + `"Encurtar"` (em carregamento: spinner + `"Encurtando…"`)
    - Rodapé do card: erro vermelho (`role="alert"`) quando houver falha; caso contrário dica `"Sem apelido? Geramos um código aleatório de 6 caracteres."`.
  - **Cabeçalho da lista:**
    - Título `h2`: `"Seus links"`
    - Chip contador: `"{total} link ativo"` (quando `total === 1`) ou `"{total} links ativos"` (nos demais casos).
  - **Card de link (por item):**
    - Link curto clicável (`<a>` ou botão abrindo `{shortUrl}` em nova aba `target="_blank" rel="noopener noreferrer"`): prefixo de host com `opacity: 0.7` (ex.: `localhost:8080/` ou `shorter.app/`, sem protocolo — ver **Q-L07**) + `slug` em destaque; tooltip `"Abrir link (conta um clique)"`.
    - URL original em linha única com `text-overflow: ellipsis` e `title="{originalUrl}"`.
    - Chip de cliques: ícone gráfico de barras + `"{clicksFmt} clique"` / `"{clicksFmt} cliques"` (formatação `pt-BR`).
    - Data relativa: ícone relógio + texto relativo (`"agora mesmo"`, `"há 5 min"`, `"há 2 h"`, `"ontem"`, `"há 3 dias"`, `"há 1 mês"`), com `title="Criado em {data completa formatada pt-BR}"`.
    - Botão **Copiar** (`width: 112px`): ícone copiar + `"Copiar"` → ao copiar, muda para classe `.is-copied`, ícone check + `"Copiado!"` por `2000 ms`.
    - Botão **Excluir**: ícone lixeira (`title="Excluir"`, `aria-label="Excluir {host}/{slug}"`).
  - **Paginação (quando `totalPages > 1`):** barra centralizada abaixo da lista com botão `"Anterior"`, texto `"Página {page} de {totalPages}"` e botão `"Próxima"` (**Q-L02**).
- **Dados:** `GET /api/v1/auth/me`, `GET /api/v1/links?page={page}&limit=10`, `POST /api/v1/links`, `DELETE /api/v1/links/:id`, `POST /api/v1/auth/logout`.
- **Ações:**
  - Enviar formulário de encurtamento → valida e chama `POST /api/v1/links`; em sucesso limpa campos, volta para página 1 (se estava em outra) ou insere no topo com classe `.is-new` por `1800 ms` e atualiza o contador global.
  - Clicar no link curto → abre `{shortUrl}` em nova aba (contabilizando clique real via backend) e atualiza a listagem ao retornar o foco para a janela (ou aplica destaque `.is-bump`).
  - Clicar em **Copiar** → copia `{shortUrl}` completa (`http://...` ou `https://...`) para a área de transferência e mostra `"Copiado!"` por `2s`.
  - Clicar em **Excluir** → abre confirmação (**Q-L03**); ao confirmar, chama `DELETE /api/v1/links/:id`, remove da lista, atualiza contador total e ajusta página se a atual ficar vazia.
  - Clicar em **Sair** → chama `POST /api/v1/auth/logout` e redireciona para `/acesso`.
- **Estados:**
  - **Carregando inicial:** skeleton/placeholder discreto nos cards enquanto busca a primeira página.
  - **Vazio (`total === 0`):** card tracejado (`--border-strong`) com ícone de corrente tracejado (`56x56px`) e texto `"Nenhum link encurtado ainda. Cole sua primeira URL acima!"`.
  - **Erro no formulário:** borda `--danger` apenas no(s) campo(s) afetado(s) (`url` ou `slug`) e mensagem abaixo do formulário.

---

### 3.3 404 — Link não encontrado (`GET /{slug}` inexistente / `/404`)

- **Objetivo:** Informar ao visitante que o link curto acessado não existe ou foi excluído e oferecer atalho para criar um link próprio.
- **Referência:** [Shorter.html](file:///c:/Users/lufem/shorter/docs/specification/files/Shorter.html) — quadro `"404 — Link não encontrado"`.
- **Estrutura:** Header público (`64px`, logo clicável + botão de tema) e conteúdo centralizado (`max-width: 520px`, texto centralizado, halo `--glow` atrás).
- **Elementos:**
  - Número gigante vazado: `"404"`
  - Pill mono: `"HTTP 404 · Not Found"`
  - Título `h1`: `"Link não encontrado"`
  - Descrição: `"Este link curto não existe ou foi digitado errado. Confira o endereço com quem o enviou."`
  - Caixa tracejada exibindo `{host}/{slug}` com o `{slug}` riscado (`line-through`) em `--danger-text`.
  - Botão primário: ícone raio + `"Criar meu link curto"` (leva para `/acesso`).
- **Dados:** Nenhum endpoint de escrita; o slug exibido vem da própria URL requisitada.
- **Estados:** Estático; responsivo em `<= 640px` (`404` reduz para `88px` e botão ocupa `100%` da largura).

---

### 3.4 500 — Erro no servidor (`/500`)

- **Objetivo:** Comunicar falha interna do servidor de forma calma, exibir o `errorId` para diagnóstico nos logs e permitir tentar novamente.
- **Referência:** [Shorter.html](file:///c:/Users/lufem/shorter/docs/specification/files/Shorter.html) — quadro `"500 — Erro no servidor"`.
- **Estrutura:** Header público (`64px`, logo clicável + botão de tema) e conteúdo centralizado (`max-width: 520px`, halo `--glow`).
- **Elementos:**
  - Número gigante vazado: `"500"`
  - Pill mono: `"HTTP 500 · Internal Server Error"`
  - Título `h1`: `"Algo deu errado do nosso lado"`
  - Descrição: `"Não foi culpa sua. Seus links continuam salvos — tente novamente em alguns instantes."`
  - Botões: primário `"Tentar novamente"` (ícone refresh; em loading vira spinner + `"Tentando…"`) e ghost `"Voltar ao início"` (leva para `/` → `/dashboard` ou `/acesso`).
  - Caixa de suporte: rótulo `"ID do erro"`, código mono (`{errorId}`, ex.: `req_8f3a2b9c1d`) e botão ícone de copiar (`32x32px`, muda para check verde por `2s`).
  - Legenda: `"Se o problema continuar, envie este ID para o suporte."`
- **Dados:** `errorId` recebido da resposta de erro 500 da API (via estado de navegação/query param).
- **Ações:**
  - `"Tentar novamente"` → executa nova verificação (`GET /health` ou retorna à rota anterior se restabelecido; caso falhe novamente, exibe nota em `--danger-text` informando indisponibilidade e número de tentativas).
  - `"Copiar ID do erro"` → grava `errorId` na área de transferência.

---

### 3.5 Sem conexão (`/offline`)

- **Objetivo:** Avisar quando o dispositivo está sem internet ou o backend está inacessível e permitir reconexão manual ou automática.
- **Referência:** [Shorter.html](file:///c:/Users/lufem/shorter/docs/specification/files/Shorter.html) — quadro `"Sem conexão"`.
- **Estrutura:** Header público (`64px`) com logo à esquerda e indicador de status `"Offline"` (ponto `8px` em `--warn` com animação `.sh-pulse`) + botão de tema à direita; conteúdo centralizado (`max-width: 520px`).
- **Elementos:**
  - Caixa `88x88px` (`radius 24px`, `--surface`, borda `--border-strong`) com ícone de Wi-Fi cortado em `--accent`.
  - Pill mono: `"ERR_INTERNET_DISCONNECTED"`
  - Título `h1`: `"Você está offline"`
  - Descrição: `"Não conseguimos falar com o Shorter. Verifique sua conexão com a internet — tentaremos de novo assim que ela voltar."`
  - Botão primário: `"Tentar reconectar"` (em carregamento: spinner + `"Reconectando…"`).
  - Nota de retry (após falha): `"Ainda sem conexão ({N} tentativa / tentativas)."` em `--danger-text`.
- **Dados:** Ping em `GET /health` e listener do evento `online` do navegador.
- **Ações:** Ao clicar em `"Tentar reconectar"` ou quando o evento `window.online` disparar e `GET /health` responder `200`, redireciona de volta para a rota de origem (ou `/`).

## 4. Comportamento

- **Responsividade:**
  - **Breakpoint `<= 720px` (Dashboard):** formulário de encurtamento empilha em coluna (`flex-direction: column`), inputs/botão com `width: 100%`; cards da lista empilham metadados abaixo dos links (`.sh-row`); saudação `"Olá, {username}"` fica oculta (`.sh-hide-sm`); padding do header e do `main` reduzido para `16px`.
  - **Breakpoint `<= 640px` (404 / 500 / Offline):** numeração gigante reduz de `128px` para `88px`; botões de ação empilham em coluna ocupando `100%` da largura.
- **Feedback:**
  - Validações de formulário exibidas imediatamente abaixo dos campos com borda vermelha (`--danger`).
  - Ação de copiar muda botão para `"Copiado!"` em verde por `2000 ms`.
  - Novo link criado aparece no topo com destaque visual (`.is-new`: borda `--primary` + anel `--ring`) por `1800 ms`.
  - Ao confirmar no modal de exclusão, exibe toast curto `"Link /{slug} excluído"` por 3s (sem botão `"Desfazer"`).
- **Ações destrutivas:** Exclusão de link é irreversível e exige confirmação prévia no modal `"Excluir link?"` (`"Cancelar"` / `"Excluir definitivamente"`).
- **Acessibilidade:**
  - Uso correto de `label` associado (`for`/`id`), `aria-invalid="true|false"` nos campos com erro, `role="alert"` em mensagens de erro, `role="status"` em avisos, `role="tablist"` / `role="tab"` / `aria-selected` no Acesso, e `aria-label` descritivos em botões de ícone (mostrar senha, tema, sair, copiar e excluir com o slug).
  - Foco visível garantido em todos os elementos interativos (`:focus-visible` com `box-shadow: 0 0 0 3px var(--ring)`).
  - Navegação completa por teclado (incluindo `Escape` para fechar o modal de confirmação, se adotado).
- **Animações:**
  - `shIn` (`0.5s`): entrada de novo link no topo da lista.
  - `shPop` (`0.45s`): surgimento do check de confirmação de senha coincidente.
  - `shShake` (`0.35s`): tremor horizontal no alerta de erro geral do login.
  - `shSpin` (`0.8s` linear infinite): spinner nos botões em estado de carregamento.
  - `shPulse` (`2s`): pulso no indicador laranja `"Offline"`.
  - Transição suave de tema (`0.25s` fundo, `0.4s` rotação lua/sol). Respeitar `@media (prefers-reduced-motion: reduce)` desabilitando animações não essenciais.

## 5. Dúvidas, conflitos e riscos

| ID | Descrição | Opções e recomendação | Decisão |
| --- | --- | --- | --- |
| **Q-L01** | **A DEFINIR (`layout.md`) — Formato do aviso de sessão expirada:** A tela 401 do protótipo está fora do escopo; ao vencer a sessão (24h), o usuário volta ao Acesso com um aviso curto em formato ainda aberto. | **Opções:** (A) Banner/alerta no topo do formulário de Login (reutilizando o card de alerta do Acesso, estilizado em `--warn` ou `--danger`, com texto `"Sua sessão expirou. Entre novamente."`); (B) Toast temporário no rodapé que desaparece em 5s.<br>**Recomendação:** **(A)** Alerta fixo no topo do formulário até o usuário digitar ou enviar, pois não corre o risco de sumir antes da leitura. | Aprovado (A) em 16/12/2026 |
| **Q-L02** | **A DEFINIR (`layout.md`) — Componente e posição da Paginação no Dashboard:** O protótipo `Shorter.html` exibe apenas 4 itens sem paginação. | **Opções:** (A) Barra horizontal centralizada imediatamente abaixo da lista de cards (exibida apenas se `totalPages > 1`), com botão `"← Anterior"`, texto `"Página X de Y"` em mono e `"Próxima →"`; (B) Botões numéricos completos (`1 2 3 ...`) no mesmo local.<br>**Recomendação:** **(A)** Barra compacta `Anterior / Página X de Y / Próxima`, por funcionar de forma idêntica no desktop e no mobile (`<= 720px`) sem quebrar linha. | Aprovado (A) em 16/12/2026 |
| **Q-L03** | **A DEFINIR (`layout.md`) — Feedback e confirmação na exclusão de link:** O protótipo exclui em 1 clique e exibe `"Link {slug} excluído · Desfazer"`, recurso explicitamente cortado em `project.md`. | **Opções:** (A) Modal de confirmação simples (`"Excluir link?"` / `"Cancelar"` / `"Excluir definitivamente"`) + toast curto `"Link /{slug} excluído"` (sem botão Desfazer, por 3s); (B) Exclusão direta sem modal + toast `"Link /{slug} excluído"`.<br>**Recomendação:** **(A)** Modal de confirmação + feedback discreto de conclusão, evitando perda acidental irreversível. | Aprovado (A) em 16/12/2026 |
| **Q-L04** | **Persistência e sincronização do tema (escuro/claro):** O protótipo armazena tema apenas em memória do componente. Se o usuário mudar para tema claro no Dashboard e cair numa página `404` servida pelo backend (**Q-A02**), o tema pode resetar para escuro se não houver persistência. | **Opções:** (A) Salvar preferência de tema em `localStorage` (`shorter_theme`: `'dark'` \| `'light'`, padrão `'dark'`) e ler no script inline da página `404` do backend caso mesma origem; (B) Manter em `localStorage` apenas na SPA.<br>**Recomendação:** **(A)** Salvar `shorter_theme` em `localStorage` (não é segredo nem token) e aplicá-lo antes da primeira pintura para evitar *flash* de tema errado. | Aprovado (A) em 16/12/2026 |
| **Q-L05** | **Conflito sutil de UX — Auto-formatação do slug e estado de carregamento do botão `"Encurtar"`:** Em `Shorter.html`, digitar no campo slug troca espaços por `-` e remove `/` inicial automaticamente, mas o botão `"Encurtar"` não possui estado de loading (pois a criação no protótipo é síncrona em memória). | **Recomendação:** Manter a higienização amigável de digitação no input de slug (remover `/` inicial e trocar espaços por `-`) **e** adicionar estado `loading` no botão `"Encurtar"` (`disabled` + spinner + `"Encurtando…"`) durante a chamada `POST /api/v1/links` para evitar envios duplicados. | Aprovado em 16/12/2026 |
| **Q-L06** | **Divergências de segurança/escopo no protótipo `Shorter.html` (risco de implementação indevida):** O arquivo HTML de referência contém elementos cortados do produto (`Usuário` no login, medidor de força de senha, aviso de código de confirmação, contador de tentativas/bloqueio, toast `"Desfazer"`, barra `"Visão"` e incremento falso de cliques sem redirecionar). | **Recomendação:** Documentado explicitamente nas seções 2 e 3 acima e validado no checklist de review: nenhum desses elementos do protótipo deve ser implementado no código Angular. | Aprovado em 16/12/2026 |
| **Q-L07** | **Exibição do domínio curto nos cards e na página 404:** `Shorter.html` exibe `shorter.app/{slug}` fixo, mas localmente a URL base configurada em `SHORT_BASE_URL` será outra (ex.: `http://localhost:8080`). | **Opções:** (A) Exibir na UI o host extraído de `SHORT_BASE_URL` sem protocolo (ex.: `localhost:8080/promo` em dev e `shorter.app/promo` em prod) e copiar a URL completa com protocolo (`http://localhost:8080/promo`); (B) Exibir URL completa com protocolo.<br>**Recomendação:** **(A)** Exibe sem protocolo (fiel ao visual limpo do protótipo) e copia com protocolo completo para funcionar ao colar. | Aprovado (A) em 16/12/2026 |
