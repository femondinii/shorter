# Log da Sprint 2: Interface e telas (Acesso, Dashboard e Erros)

> Este log é o contexto das próximas sprints: registra o que foi feito **e por quê**.

**Status:** concluída (validada em 19/12/2026)

## 2026-12-18 — Execução

Caminhos relativos a `codebase/frontend/src/`.

### Estado simulado (temporário, DT-03)

- `app/core/mocks/mock-api.service.ts`: `MockApiService`, contas e links em memória com 600 ms de latência. Imita o contrato de `architecture-details.md` §5 (mesmos formatos, `code` e `fieldErrors`) para que as Sprints 3 e 4 troquem só a origem dos dados. Cobre credenciais erradas, `TAKEN`, `SHORTER_URL`, `RESERVED` e `NOT_FOUND`.
- Conta de demonstração: `demo@exemplo.com` / `12345678` (`luis_dev`, 12 links, 2 páginas). Conta criada pelo formulário começa sem links, o que mostra o estado vazio.
- `app/core/models/api.models.ts`: tipos do contrato (`User`, `Link`, `LinksPage` e payloads). Permanecem nas próximas sprints.

### Componentes compartilhados (`app/shared/`)

- `LogoComponent`, `ThemeToggleComponent`, `PaginationComponent`, `ConfirmDeleteModalComponent` e `ToastComponent` (com `core/services/toast.service.ts`), conforme as tasks.
- `IconComponent` e `HeaderComponent`: não estavam nas tasks. Evitam repetir os SVGs do protótipo e o cabeçalho de 64px em quatro telas.
- O modal usa o `<dialog>` nativo: o navegador cuida da camada, do foco preso e da devolução do foco ao botão de origem. Enquanto a exclusão está em andamento, não fecha nem reenvia.

### Telas (`app/features/`)

- `auth/`: `AuthPageComponent` e `auth.validation.ts` (RN-01, RN-03, RN-05, RN-06 no cliente). Os erros aparecem no envio e somem ao editar o campo. Trocar de aba limpa erros e senhas e mantém usuário e e-mail.
- `dashboard/`: `DashboardComponent`, `LinkCardComponent`, `link-input.ts` (normalização e validação de URL e apelido, RN-18 a RN-20 e RN-22) e `link-format.ts` (data relativa, contagem, URL sem protocolo). As datas relativas se atualizam a cada minuto.
- `errors/`: `ErrorLayoutComponent` (estrutura comum) e as páginas 404, 500 e Sem conexão.
- `core/services/clipboard.service.ts`: copia com alternativa por seleção; se o navegador bloquear, não mostra "Copiado!" (RN-35).
- `core/services/health.service.ts`: `GET /health` com timeout de 5 s, usado em "Tentar novamente" e "Tentar reconectar".
- `app.routes.ts`: todas as rotas, sem lazy loading, para que `/500` e `/offline` abram mesmo sem rede.
- `styles.css`: botões, campos, chips e animações do protótipo.

### Decisões

As aprovadas pelo Humano não estavam definidas na especificação e foram aceitas na validação da sprint.

| Decisão | Motivo | Aprovada por | Documento atualizado |
| --- | --- | --- | --- |
| "Tentar novamente" e "Tentar reconectar" chamam o `GET /health` real | `layout-details.md` §3.4 e §3.5 pedem; a sprint só exclui `/api/v1/*` | Previsto na spec | — |
| Após restabelecer, volta para `/` (não para a rota de origem) | A rota de origem só existe com os interceptors (Sprints 3 e 5) | Humano (19/12/2026, na validação) | — |
| O ID do erro vem de `/500?errorId=...`; sem ele, a caixa fica oculta | Evita mostrar um ID falso | Humano (19/12/2026, na validação) | — |
| O curinga `**` leva a `/404?slug=...`; em `/404` sem slug, a caixa do endereço fica oculta | Mantém o slug tentado visível após o redirecionamento | Humano (19/12/2026, na validação) | — |
| Texto do modal: "{link} vai parar de funcionar. Essa ação não pode ser desfeita." | A spec define só título e botões; sem o link, não dá para saber o que será excluído | Humano (19/12/2026, na validação) | — |
| Textos de falha ao copiar: "Não foi possível copiar o link." / "... o ID." | A RN-35 pede feedback, mas não define o texto | Humano (19/12/2026, na validação) | — |
| Toast a 32px da base e padding inferior do Dashboard de 96px (protótipo: 80px e 120px) | O espaço extra do protótipo acomodava a barra "Visão", fora do escopo | Humano (19/12/2026, na validação) | — |
| `/dashboard` sem sessão abre com a conta de demonstração | Os guards são da Sprint 3, e a validação acessa a tela direto | Programador (temporário) | — |
| Código em inglês (arquivos, classes, tipos, variáveis); interface, URLs visíveis, documentação e descrições de testes em PT-BR | O padrão existia só de fato; a tela de Acesso tinha arquivos em português dentro de `auth/` | Humano (19/12/2026, após a validação) | `project.md`, `CLAUDE.md` |

### Notas de implementação

Explicações que não ficam em comentários no código:

- `app.routes.ts`: manter sem lazy loading; com ele, `/500` e `/offline` não abririam sem rede.
- `error-messages.ts`: o `{slug}` das mensagens é trocado pelo apelido digitado em `fieldErrorMessage`.
- `mock-api.service.ts`: sem sessão, `currentUser` devolve a conta de demonstração. Remover junto com a entrada dos guards (Sprint 3).
- `clipboard.service.ts`: a cópia resolve `false` quando o navegador a bloqueia (RN-35).
- `link-input.ts`: `normalizeUrl` completa com `https://` e devolve `null` se a URL for inválida. `host:porta` não é tratado como esquema; `javascript:`, `data:` e afins são, e por isso são recusados.
- `confirm-delete-modal.component.ts`: `close()` do `<dialog>` devolve o foco ao botão de origem. O jsdom não implementa `showModal`/`close`, então o spec os simula.

### Conflitos encontrados

- **Paginação:** `layout-details.md` §3.2 diz "Anterior"/"Próxima"; Q-L02 (aprovado) e as tasks dizem "← Anterior"/"Próxima →". Seguido o Q-L02.
- **Validação da Sprint 2 e link curto:** clicar em um link curto abre a nova aba, mas o backend responde `404` em JSON até a Sprint 5. O contador de cliques não é simulado (Q-L06).

### Desvios do planejado

- `app.spec.ts` foi removido: testava o botão de tema do shell provisório e virou `theme-toggle.component.spec.ts`.
- Nenhuma mudança em `nginx.conf`: as rotas da SPA já estavam configuradas desde a Sprint 1.
- Nenhuma mudança em `.env.example` nem nos arquivos `-details`.

### Conferência do Q-L06

Ausentes da interface: login por Usuário, medidor de força de senha, aviso de código de confirmação, contador/bloqueio de tentativas de login, "Desfazer", barra "Visão", incremento falso de cliques e telas 401, 410, 429 e de confirmação de e-mail.

### Build e testes

| Comando | Resultado |
| --- | --- |
| `npm test` (`codebase/frontend`) | 8 arquivos, **63 testes passando** |
| `npm run build` (`codebase/frontend`) | OK; bundle inicial 370,24 kB (96,35 kB transferidos), dentro do limite |
| `docker compose up --build -d` | 3 serviços `healthy` |
| Rotas em `http://127.0.0.1:8080` | `/`, `/acesso`, `/login`, `/dashboard`, `/404`, `/500`, `/offline` → 200 HTML; `/abc123` → 404 do backend; `/health` → 200 |
| Chrome automatizado sobre o Docker | Fluxo completo (cadastro, login, criar, copiar, excluir, paginar, tema após recarregar, reconexão) OK; sem rolagem horizontal em 720, 641, 640, 375 e 320px; nenhuma requisição externa |

Os testes do backend não foram executados: nada mudou nele. O script do Chrome foi de verificação pontual e não ficou no repositório (E2E é da Sprint 6).

## Roteiro de validação humana

**Como subir:**

```bash
docker compose up --build -d
docker compose ps
```

Os dados são simulados: recarregar a página descarta contas e links criados.

1. Abrir `http://localhost:8080/acesso` e enviar vazio → "Informe seu e-mail." e "Informe sua senha.". Na aba **Criar conta**, enviar vazio → quatro erros, um por campo.
2. Em **Criar conta**, testar e-mail inválido, senha curta e confirmação diferente → mensagem em cada campo. Com senhas iguais → check verde. O botão do olho mostra e oculta a senha.
3. Concluir o cadastro → "Criando conta…" e Dashboard vazio com "Olá, {usuário}".
4. **Sair**, entrar com `demo@exemplo.com` e senha errada → alerta "E-mail ou senha incorretos". Com `12345678` → Dashboard com 12 links.
5. Abrir `http://localhost:8080/login?reason=expired` → vai para `/acesso` com "Sua sessão expirou. Entre novamente."; o aviso some ao digitar.
6. No Dashboard, encurtar `exemplo.com/artigo` sem apelido e depois com `/meu link` → o campo vira `meu-link`; o link novo aparece no topo com destaque. Testar também o apelido `ui-kit` (em uso) e `dashboard` (reservado).
7. **Copiar** → "Copiado!" por cerca de 2 s; colar em outro lugar mostra a URL completa com `http://`.
8. **Excluir** → modal "Excluir link?". `Esc` fecha. Confirmar → toast "Link /{slug} excluído" por 3 s, sem "Desfazer".
9. Usar **Próxima →** e **← Anterior** no fim da lista.
10. Abrir `/404?slug=xYz123`, `/500?errorId=req_8f3a2b9c1d` e `/offline` → conferir textos e copiar o ID do erro.
11. Com `docker compose stop backend`, clicar em "Tentar novamente" (`/500`) e "Tentar reconectar" (`/offline`) → nota em vermelho com o número de tentativas. Depois de `docker compose start backend` e cerca de 10 s, tentar de novo → volta ao Acesso.
12. Reduzir a janela para 720px ou menos no Dashboard e 640px ou menos nas páginas de erro → tudo empilha, sem rolagem horizontal, e "Olá, {usuário}" some.
13. Trocar o tema em cada tela e recarregar → o tema permanece.

## Pendências e débitos

- DT-03 (novo): contas e links simulados em memória, a remover até o fim da Sprint 4.

## Encerramento

- **Validado em:** 2026-12-19
- **Ajustes pedidos na validação:** remover os comentários desnecessários do código. Removidos todos os criados nesta sprint; o contexto útil foi para "Notas de implementação". Testes e build repetidos após o ajuste.
- **Ajuste após a tag:** tela de Acesso renomeada para `AuthPageComponent` (`auth-page.component.*`, `auth.validation.ts`, `AuthErrors`, seletor `app-auth-page`); nome atualizado também nas tasks das Sprints 2, 3 e 6. A URL `/acesso` não mudou. Testes e build repetidos.
- **Commit e tag:** branch `sprint-2`, tag `v0.2.0` (no commit anterior ao ajuste de nomes).
