# Detalhamento de Regras de Negócio - Shorter

Expande `business-rules.md`. **Status:** Aprovado em 15/12/2026

## 1. Glossário

| Termo | Significado |
| --- | --- |
| **Usuário** | Pessoa cadastrada com `username`, `e-mail` e `senha`, que pode autenticar-se para criar, listar, copiar e excluir os próprios links curtos. |
| **Visitante** | Qualquer pessoa sem sessão autenticada que acessa um link curto para ser redirecionada à URL original. |
| **Acesso** | Tela pública de entrada da aplicação contendo as abas **Entrar** (login) e **Criar conta** (cadastro). |
| **Dashboard** | Tela privada única para usuários autenticados, contendo o formulário de encurtamento e a listagem paginada dos próprios links. |
| **Link curto** | Endereço no formato `{BASE_URL}/{slug}` gerado e gerenciado pelo Shorter que redireciona para a URL original. |
| **URL original** | Endereço web de destino (`http` ou `https`) informado pelo usuário ao criar um link curto. |
| **Slug (Apelido)** | Identificador único e *case-sensitive* presente ao final do link curto, escolhido pelo usuário (3 a 32 caracteres) ou gerado automaticamente (6 caracteres). |
| **Clique** | Contabilização unitária registrada sempre que o endpoint público de redirecionamento processa um acesso válido a um `slug`. |
| **Sessão** | Estado autenticado do usuário mantido por cookie `HttpOnly` com duração fixa de 24 horas. |

## 2. Perfis e permissões

> **Nota:** conforme definido em `docs/project.md` e `business-rules.md`, o sistema **não possui perfil de administrador**.

| Ação | Usuário (autenticado) | Visitante (anônimo) |
| --- | :---: | :---: |
| Criar conta (cadastro) | Não (deve sair antes) | Sim |
| Entrar (login) | Não (já autenticado) | Sim |
| Sair (logout) | Sim | Não |
| Encurtar URL | Sim | Não |
| Listar próprios links e ver cliques | Sim (apenas os próprios) | Não |
| Visualizar, copiar ou excluir links de outro usuário | Não | Não |
| Copiar link curto no Dashboard | Sim (apenas os próprios) | Não |
| Excluir link | Sim (apenas os próprios) | Não |
| Acessar link curto (redirecionamento + contagem de clique) | Sim | Sim |

## 3. Regras por funcionalidade

### 3.1 Cadastro (Criar conta)

**Fluxo principal**
1. O visitante acessa a tela de **Acesso** e seleciona a aba **Criar conta**.
2. Preenche os campos **Usuário** (`username`), **E-mail**, **Senha** e **Confirmar senha** e aciona o envio.
3. O cliente valida os formatos básicos; ao submeter, o servidor valida todos os dados e verifica unicidade.
4. Estando válido, o servidor cria o usuário com hash seguro da senha, emite imediatamente uma sessão autenticada (24h) sem envio/confirmação de e-mail e retorna sucesso.
5. O cliente redireciona o usuário diretamente para o **Dashboard**, exibindo o estado vazio inicial e a saudação `"Olá, {username}"`.

**Regras**
- **RN-01:** O campo `username` é obrigatório, deve passar por `trim` nas extremidades e conter de 3 a 24 caracteres pertencentes ao conjunto `[a-zA-Z0-9_.-]` (`^[a-zA-Z0-9_.-]{3,24}$`).
- **RN-02:** O `username` deve ser único em todo o sistema de forma *case-insensitive* (ex.: `Joao` impede o cadastro de `joao`), preservando a grafia original para exibição no Dashboard.
- **RN-03:** O `e-mail` é obrigatório, deve passar por `trim` e ter formato válido (`^[^\s@]+@[^\s@]+\.[^\s@]{2,}$` ou equivalente com parte local, `@` e domínio com ponto).
- **RN-04:** O `e-mail` deve ser único em todo o sistema, comparado sem diferenciar maiúsculas de minúsculas (ex.: `Ana@Exemplo.com` equivale a `ana@exemplo.com`).
- **RN-05:** A `senha` é obrigatória, não deve sofrer `trim` silencioso e deve possuir no mínimo 8 caracteres. Não há medidor de força de senha nem exigência de caracteres especiais/maiúsculas.
- **RN-06:** O campo `confirmar senha` é obrigatório e deve ser exatamente igual ao campo `senha`.
- **RN-07:** Não existe confirmação de e-mail nem envio de mensagens; o usuário recém-cadastrado já nasce ativo e entra autenticado automaticamente (sessão de 24 horas).
- **RN-08:** O `username` é usado apenas para exibição no cabeçalho do Dashboard (`"Olá, {username}"`), nunca como credencial de login.

**Exceções**

| Situação | Comportamento esperado |
| --- | --- |
| Campo obrigatório vazio | Bloquear envio e exibir erro abaixo do campo (`"Escolha um nome de usuário."`, `"Informe seu e-mail."`, `"Crie uma senha."`, `"Confirme sua senha."`). |
| `username` fora do formato ou tamanho | Bloquear e informar `"Use de 3 a 24 caracteres: letras, números, _ . ou -"`. |
| `e-mail` em formato inválido | Bloquear e informar `"Digite um e-mail válido, como voce@exemplo.com."`. |
| `senha` com menos de 8 caracteres | Bloquear e informar `"A senha precisa ter pelo menos 8 caracteres."`. |
| `confirmar senha` diferente da `senha` | Bloquear e informar `"As senhas não coincidem."`. |
| `username` já cadastrado | Servidor retorna erro 409; exibir `"Esse nome de usuário já está em uso."`. |
| `e-mail` já cadastrado | Servidor retorna erro 409; exibir `"Já existe uma conta com este e-mail. Tente entrar."`. |
| Erro interno inesperado (500) ou falha de rede | Exibir tela/estado correspondente (**500** com ID do erro ou **Sem conexão**). |

**Critérios de aceite**
- [ ] Dado um visitante na aba Criar conta, quando informa username, e-mail e senha válidos e únicos com confirmação idêntica, então a conta é criada, a sessão de 24h é iniciada e o usuário é levado ao Dashboard vazio com `"Olá, {username}"`.
- [ ] Dado um e-mail já existente com grafia diferente (ex.: `USER@EX.COM`), quando um visitante tenta cadastrar `user@ex.com`, então o sistema recusa o cadastro com mensagem de e-mail em uso.
- [ ] Dado um cadastro concluído, quando o fluxo termina, então nenhuma tela de confirmação de e-mail é exibida e nenhum e-mail é enviado.

---

### 3.2 Login (Entrar)

**Fluxo principal**
1. O visitante acessa a tela de **Acesso** na aba **Entrar**.
2. Preenche os campos **E-mail** e **Senha** e aciona **Entrar**.
3. O servidor valida o formato básico e compara o e-mail (case-insensitive) e o hash da senha armazenado.
4. Sendo válidos, o servidor inicia uma sessão de 24 horas e o cliente navega para o **Dashboard**.

**Regras**
- **RN-09:** O login utiliza exclusivamente **e-mail e senha** (`username` não autentica o usuário).
- **RN-10:** O `e-mail` passa por `trim` e é comparado sem diferenciar maiúsculas de minúsculas.
- **RN-11:** Em caso de e-mail inexistente ou senha incorreta, o sistema exibe exclusivamente a mensagem genérica `"E-mail ou senha incorretos"` no topo do formulário, sem revelar qual campo falhou.
- **RN-12:** Não há limite de tentativas nem bloqueio temporário de login.
- **RN-13:** A sessão criada tem validade fixa de **24 horas**.

**Exceções**

| Situação | Comportamento esperado |
| --- | --- |
| E-mail ou senha não preenchidos | Bloquear envio e exibir erro no respectivo campo (`"Informe seu e-mail."`, `"Informe sua senha."`). |
| E-mail com formato inválido | Bloquear envio e exibir `"Digite um e-mail válido, como voce@exemplo.com."`. |
| E-mail não cadastrado ou senha errada | Servidor retorna erro 401; exibir alerta geral `"E-mail ou senha incorretos"`. |
| Erro interno (500) ou offline | Exibir estado **500** (com ID do erro) ou **Sem conexão**. |

**Critérios de aceite**
- [ ] Dado um usuário cadastrado, quando informa e-mail (em qualquer caixa) e senha corretos, então entra no Dashboard com seus links listados.
- [ ] Dado um e-mail não cadastrado ou senha errada, quando envia o formulário, então vê apenas `"E-mail ou senha incorretos"`, mesmo após 5 ou mais tentativas seguidas.

---

### 3.3 Sessão e Logout (Sair)

**Fluxo principal**
1. Usuário autenticado navega pelo Dashboard enquanto sua sessão de 24 horas estiver ativa.
2. Ao clicar no botão **Sair** no cabeçalho, o cliente solicita o encerramento da sessão ao servidor, limpa o estado em memória e redireciona para a tela de **Acesso**.
3. Caso a sessão expire após 24 horas durante o uso, a próxima requisição autenticada falha e o usuário é enviado à tela de **Acesso** com um aviso curto.

**Regras**
- **RN-14:** Rotas privadas (Dashboard e endpoints de links/usuário atual) exigem sessão válida; visitantes sem sessão são redirecionados para a tela de **Acesso**.
- **RN-15:** Usuário já autenticado que acessa a tela de **Acesso** deve ser direcionado ao **Dashboard**.
- **RN-16:** Ao expirar a sessão (24h) durante o uso, o sistema invalida o acesso no servidor e redireciona o usuário para a tela de **Acesso** exibindo um alerta fixo no topo do formulário (`"Sua sessão expirou. Entre novamente."`).
- **RN-17:** Ao acionar **Sair**, a sessão é encerrada no servidor (cookie removido/invalidado) e o usuário retorna à tela de **Acesso**.

**Exceções**

| Situação | Comportamento esperado |
| --- | --- |
| Requisição autenticada com sessão expirada/inválida | API responde 401; frontend limpa estado de sessão e redireciona para Acesso com aviso curto. |
| Clique em Sair com falha de rede | Exibir estado **Sem conexão** ou retry sem manter falsa sessão ativa após retorno da rede. |

**Critérios de aceite**
- [ ] Dado um usuário logado, quando clica em Sair, então o cookie/sessão é encerrado e acessar o Dashboard novamente exige novo login.
- [ ] Dado um usuário cuja sessão passou de 24 horas, quando realiza uma ação no Dashboard, então é redirecionado à tela de Acesso com aviso de sessão expirada.

---

### 3.4 Encurtar URL

**Fluxo principal**
1. No Dashboard, dentro do card **"Encurte um novo link"**, o usuário informa a **URL longa** e, opcionalmente, um **apelido (slug)**.
2. Aciona o botão **Encurtar**.
3. O sistema normaliza e valida a URL e valida o slug (ou gera um novo automaticamente, se omitido).
4. O servidor cria o registro do link vinculado ao usuário autenticado, com `0` cliques.
5. O formulário é limpo e o novo link aparece no topo da lista (com destaque visual), incrementando em 1 o contador total de links do usuário.

**Regras**
- **RN-18:** A URL longa é obrigatória (após `trim`). Se não possuir esquema explícito, o sistema completa com prefixo `https://`.
- **RN-19:** Apenas os esquemas `http` e `https` são permitidos. Se a entrada já trouxer outro esquema explícito (ex.: `ftp://`, `javascript:`, `data:`), deve ser recusada sem prefixar `https://`.
- **RN-20:** A URL resultante deve ser sintaticamente válida, ter no máximo `2048` caracteres, não conter espaços internos e possuir um `hostname` válido contendo pelo menos um ponto (`.`), sem iniciar ou terminar com ponto e sem ser vazia após o ponto.
- **RN-21:** URLs cujo destino aponte para o próprio Shorter (host configurado em `SHORT_BASE_URL` ou `shorter.app` / `www.shorter.app`) devem ser recusadas com a mensagem `"Esse já é um link do Shorter — não dá para encurtar de novo."`.
- **RN-22:** Quando informado (após `trim`), o `slug` deve ter de 3 a 32 caracteres pertencentes ao conjunto `[a-zA-Z0-9_-]` (`^[a-zA-Z0-9_-]{3,32}$`). Slugs reservados para rotas do sistema (`acesso`, `login`, `cadastro`, `dashboard`, `api`, `health`, `healthz`, `assets`, `404`, `500`, `offline`, `favicon.ico`, `robots.txt`) devem ser recusados.
- **RN-23:** O `slug` é **case-sensitive** (`Abc` e `abc` são slugs distintos) e deve ser **único em todo o sistema** (entre todos os usuários). Em caso de colisão, a criação é recusada com `"O apelido “{slug}” já está em uso. Escolha outro."`.
- **RN-24:** Quando o `slug` é omitido (vazio após `trim`), o sistema gera automaticamente um código aleatório de 6 caracteres usando exclusivamente o alfabeto de 57 caracteres sem símbolos ambíguos (`abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789` — sem `0`, `O`, `1`, `l`, `I`), garantindo unicidade global no banco (com novas tentativas em caso de colisão).
- **RN-25:** Todo link criado inicia com `clicks = 0` e `createdAt` definido pelo servidor no momento da criação.
- **RN-26:** Um usuário pode encurtar a mesma URL original múltiplas vezes com slugs diferentes (não há bloqueio por URL destino duplicada).

**Exceções**

| Situação | Comportamento esperado |
| --- | --- |
| Campo de URL vazio | Bloquear envio, destacar campo URL e exibir `"Cole uma URL para encurtar."`. |
| URL inválida ou com esquema não permitido | Bloquear/recusar (400), destacar campo URL e exibir `"Isso não parece uma URL válida. Tente algo como https://exemplo.com/pagina"`. |
| URL do próprio Shorter | Recusar (400), destacar campo URL e exibir `"Esse já é um link do Shorter — não dá para encurtar de novo."`. |
| Slug informado fora de `[a-zA-Z0-9_-]{3,32}` | Bloquear/recusar (400), destacar campo slug e exibir `"O apelido deve ter de 3 a 32 caracteres: letras, números, - ou _."`. |
| Slug informado já existente (em qualquer conta, respeitando case) | Servidor retorna 409; destacar campo slug e exibir `"O apelido “{slug}” já está em uso. Escolha outro."`. |
| Slug informado é reservado pelo sistema | Recusar (400), destacar campo slug e informar que o apelido é reservado. |
| Sessão expirada durante a criação | API retorna 401; usuário volta ao Acesso com aviso curto. |

**Critérios de aceite**
- [ ] Dado um usuário autenticado, quando informa `exemplo.com/artigo` sem esquema e sem slug, então o sistema salva `https://exemplo.com/artigo`, gera um slug aleatório de 6 caracteres sem `0/O/1/l/I` e exibe o link no topo com `0 cliques`.
- [ ] Dado que já existe o slug `Promo` de outro usuário, quando o usuário atual tenta criar o slug `Promo`, então recebe `"O apelido “Promo” já está em uso. Escolha outro."`; mas se tentar `promo`, a criação é aceita por ser *case-sensitive*.
- [ ] Dado que o usuário cola uma URL do próprio Shorter, quando tenta encurtar, então a criação é recusada com a mensagem de erro correspondente.

---

### 3.5 Listar links no Dashboard (paginado)

**Fluxo principal**
1. Ao carregar o Dashboard (ou navegar entre páginas da listagem), o cliente consulta os links do usuário autenticado informando a página desejada.
2. O servidor retorna os itens daquela página ordenados do mais recente para o mais antigo e o total geral de links do usuário.
3. O Dashboard renderiza os cards com: link curto, URL original, contagem de cliques, data relativa (com data/hora completa no hover), botões **Copiar** e **Excluir**, além do contador total no cabeçalho da lista e controles de paginação quando houver mais de uma página.

**Regras**
- **RN-27:** A listagem retorna exclusivamente os links pertencentes ao usuário autenticado.
- **RN-28:** A ordenação é sempre do mais novo para o mais antigo (`createdAt` descendente, com desempate determinístico por identificador).
- **RN-29:** A listagem é paginada no servidor, com padrão de `10` itens por página (máximo `50`).
- **RN-30:** Cada item exibido apresenta: link curto completo (`{domínio}/{slug}`), URL original, total de cliques formatado em PT-BR e data de criação relativa (ex.: `"agora mesmo"`, `"há 5 min"`, `"há 2 h"`, `"ontem"`, `"há 3 dias"`, `"há 1 mês"`), com data e hora completas visíveis ao passar o mouse (`title`).
- **RN-31:** O contador de links (`"{N} link ativo"` / `"{N} links ativos"`) reflete o total global de links do usuário, não apenas os da página visível.
- **RN-32:** Quando o usuário possui 0 links, exibe o estado vazio ilustrado (`"Nenhum link encurtado ainda. Cole sua primeira URL acima!"`).

**Exceções**

| Situação | Comportamento esperado |
| --- | --- |
| Usuário sem links (`total = 0`) | Exibir estado vazio e esconder paginação. |
| Página solicitada além da última disponível (ex.: após excluir o último item da página 2) | Retornar lista vazia ou ajustar no cliente para solicitar a última página válida (`totalPages`). |
| Parâmetros de paginação inválidos na API | Normalizar sem erro (`architecture-details.md` §5.6). |

**Critérios de aceite**
- [ ] Dado um usuário com mais links do que o tamanho de uma página, quando abre o Dashboard, então vê apenas a página 1 ordenada do mais novo ao mais antigo, o contador total correto e consegue navegar para as páginas seguintes.
- [ ] Dado um usuário A e um usuário B com links cadastrados, quando o usuário A lista seus links, então vê apenas os próprios links e nunca os de B.

---

### 3.6 Copiar link curto

**Fluxo principal**
1. Usuário clica no botão **Copiar** em um card da lista.
2. O sistema grava a URL curta completa (`{BASE_URL}/{slug}`) na área de transferência do dispositivo.
3. O botão altera rótulo e estilo para **Copiado!** por aproximadamente 2 segundos e volta ao estado **Copiar**.

**Regras**
- **RN-33:** O valor copiado é a URL curta completa configurada pelo ambiente (`{BASE_URL}/{slug}`), pronta para ser colada e acessada no navegador.
- **RN-34:** A ação de copiar não altera o contador de cliques.
- **RN-35:** Se a API de área de transferência falhar ou for bloqueada pelo navegador, a aplicação não deve quebrar e deve fornecer feedback adequado (ou fallback).

**Exceções**

| Situação | Comportamento esperado |
| --- | --- |
| Permissão de clipboard negada / indisponível | Não marcar `"Copiado!"` como sucesso falso; informar falha discreta ou usar fallback de seleção. |

**Critérios de aceite**
- [ ] Dado um link listado no Dashboard, quando o usuário clica em Copiar, então a URL curta completa vai para a área de transferência, o botão exibe `"Copiado!"` por ~2 s e o contador de cliques permanece inalterado.

---

### 3.7 Excluir link

**Fluxo principal**
1. Usuário clica no botão **Excluir** (ícone de lixeira) em um card da lista.
2. O usuário confirma a exclusão definitiva no modal de confirmação antes do envio.
3. O servidor valida que o link existe e pertence ao usuário autenticado e remove o registro definitivamente do banco de dados.
4. O item é removido da listagem, o contador total é decrementado e o slug volta a ficar disponível no sistema.

**Regras**
- **RN-36:** Apenas o usuário proprietário do link pode excluí-lo; a posse é sempre validada no servidor.
- **RN-37:** A exclusão é física e definitiva (sem *soft delete* e sem opção "Desfazer").
- **RN-38:** Após a exclusão, o slug fica imediatamente livre para ser utilizado de novo por qualquer usuário.
- **RN-39:** Se o usuário excluir o único link da página atual (> 1), a listagem recarrega a página anterior válida; se não restarem links, exibe o estado vazio.

**Exceções**

| Situação | Comportamento esperado |
| --- | --- |
| Tentativa de excluir link pertencente a outro usuário | Servidor responde `404` (mesma resposta de link inexistente, sem revelar que o link existe) e não apaga o registro. |
| Link já não existe (ex.: duplo clique ou excluído em outra aba) | Servidor retorna 404; cliente sincroniza/recarrega a listagem sem erro fatal. |
| Sessão expirada | Servidor retorna 401; redireciona para Acesso com aviso curto. |

**Critérios de aceite**
- [ ] Dado um link do usuário autenticado, quando é excluído, então deixa de existir no banco, some da listagem, reduz o total de links, passa a retornar 404 ao ser acessado e libera o slug para novo uso por qualquer conta.
- [ ] Dado um link pertencente ao usuário B, quando o usuário A envia requisição de exclusão para esse link, então o servidor bloqueia a operação e o link de B permanece intacto.

---

### 3.8 Redirecionamento e contagem de cliques

**Fluxo principal**
1. Um visitante (anônimo ou autenticado) acessa `GET {BASE_URL}/{slug}`.
2. O servidor busca o link pelo `slug` exato (*case-sensitive*).
3. Se encontrado, incrementa o contador de cliques em `+1` de forma atômica e responde com redirecionamento HTTP apontando para a URL original.
4. Se não encontrado (inexistente ou excluído), o servidor responde com status HTTP `404` exibindo a página pública **"404 — Link não encontrado"** com o slug acessado.

**Regras**
- **RN-40:** O redirecionamento é público e funciona para qualquer visitante sem necessidade de autenticação.
- **RN-41:** A busca pelo `slug` é exata e *case-sensitive* (`Abc` não resolve `abc`).
- **RN-42:** Cada requisição `GET` válida ao redirecionamento incrementa `clicks` em `+1` no banco de dados de forma atômica, sem perda por concorrência, sem deduplicação ou filtro anti-robô no MVP (requisições `HEAD` não incrementam).
- **RN-43:** Clicar no link curto dentro do Dashboard abre `{BASE_URL}/{slug}` em nova aba, passando pelo fluxo normal de redirecionamento e incrementando o contador (atualizando a listagem ao retornar o foco à aba).
- **RN-44:** O redirecionamento responde com HTTP `302 Found` e cabeçalhos `Cache-Control: no-store, no-cache, must-revalidate` e `Pragma: no-cache`, evitando cache permanente no navegador.
- **RN-45:** Quando o `slug` não existe ou foi excluído, a resposta possui status HTTP `404` e exibe a página pública **"Link não encontrado"**, mostrando o slug acessado e a ação **"Criar meu link curto"**.

**Exceções**

| Situação | Comportamento esperado |
| --- | --- |
| Slug não cadastrado ou excluído | Responder HTTP 404 e renderizar página 404 com o slug tentado. |
| Falha no banco ao consultar/incrementar | Responder HTTP 500 e exibir página de erro 500 com ID do erro registrado em log. |

**Critérios de aceite**
- [ ] Dado um link ativo `/promo` apontando para `https://exemplo.com` com 5 cliques, quando um visitante anônimo acessa `/promo`, então é redirecionado para `https://exemplo.com` e o contador no banco passa para 6 cliques.
- [ ] Dado um link `/Abc` existente, quando um visitante acessa `/abc`, então recebe HTTP 404 "Link não encontrado".
- [ ] Dado um link `/teste` excluído pelo dono, quando um visitante acessa `/teste`, então recebe HTTP 404 "Link não encontrado".

## 4. Estados e transições

| Entidade | De | Evento | Para | Efeitos |
| --- | --- | --- | --- | --- |
| **Usuário** | `INEXISTENTE` | Cadastro válido | `ATIVO` | Registro criado no banco com hash da senha; entra direto com sessão ativa (sem confirmação de e-mail). |
| **Sessão** | `INEXISTENTE` | Cadastro ou login válido | `ATIVA` | Cookie `HttpOnly` emitido com validade de 24 horas. |
| **Sessão** | `ATIVA` | Logout manual (`Sair`) | `ENCERRADA` | Cookie removido/sessão invalidada no servidor; retorna à tela de Acesso. |
| **Sessão** | `ATIVA` | Passagem de 24 horas | `EXPIRADA` | Próxima chamada autenticada retorna 401; cliente retorna à tela de Acesso com aviso curto. |
| **Link** | `INEXISTENTE` | Encurtamento válido | `ATIVO` | Registro criado vinculado ao usuário, `clicks = 0`, slug reservado globalmente. |
| **Link** | `ATIVO` | Acesso público `GET /{slug}` | `ATIVO` | `clicks` incrementado atomicamente em `+1`; redirecionamento para a URL original. |
| **Link** | `ATIVO` | Exclusão pelo proprietário | `EXCLUÍDO` (removido) | Registro apagado fisicamente do banco; slug liberado imediatamente para novo uso; acessos futuros retornam 404. |

## 5. Integridade e segurança de dados

- **Posse:** Todo endpoint privado (listar, criar, excluir link, obter usuário atual) identifica o usuário exclusivamente pela sessão validada no servidor (nunca por `userId` enviado no corpo/query). Exclusão verifica `link.userId === sessionUser.id` no servidor.
- **Atomicidade:**
  - Incremento de cliques no redirecionamento deve ser atômico no banco (`clicks = clicks + 1` na mesma operação SQL), evitando condição de corrida em acessos simultâneos.
  - Criação de usuário e criação de link com slug aleatório/customizado dependem de restrições `UNIQUE` no banco para garantir unicidade mesmo sob requisições concorrentes.
- **Idempotência:**
  - Cliques duplos no botão "Encurtar" enquanto a requisição está em andamento devem ser evitados desabilitando o botão/loading no cliente.
  - Cliques repetidos em "Excluir" enquanto em andamento devem ser bloqueados no cliente; no servidor, tentativa sobre registro já removido retorna 404 sem erro 500.
- **Exclusão:** Exclusão de link é física (hard delete), sem soft delete e sem "Desfazer", liberando imediatamente o `slug` para reutilização. (Exclusão de conta de usuário não existe no escopo.)
- **Dados pessoais:** São coletados apenas `username`, `e-mail` e `senha` (armazenada exclusivamente como hash com salt usando algoritmo próprio para senhas). Não há armazenamento de IP, user-agent ou dados de rastreamento de visitantes nos cliques; apenas o contador numérico agregado por link. Senhas e tokens nunca devem aparecer em logs ou respostas da API.

## 6. Dúvidas, conflitos e riscos

| ID | Descrição | Opções e recomendação | Decisão |
| --- | --- | --- | --- |
| **Q-01** | **Unicidade de `username` (case-sensitive vs case-insensitive):** `business-rules.md` deixou `A DEFINIR` se `username` diferencia maiúsculas de minúsculas na unicidade. O protótipo `Shorter.html` trata como *case-insensitive* (`users[u.toLowerCase()]`), preservando `display` para exibição. | **Opções:** (A) Único de forma *case-insensitive* (ex.: `Joao` impede `joao`), preservando a grafia original no `"Olá, {username}"`; (B) Único de forma *case-sensitive*.<br>**Recomendação:** **(A)**, pois evita contas quase idênticas e segue o protótipo. | Aprovado (A) em 16/12/2026 |
| **Q-02** | **Formato do aviso de sessão expirada:** `business-rules.md` e `layout.md` definem que, ao vencer a sessão de 24h durante o uso, o usuário volta ao Acesso com um aviso curto, com formato `A DEFINIR` (tela 401 fora do escopo). | **Opções:** (A) Alerta informativo/aviso no topo do formulário de login (reaproveitando o bloco de alerta do card de Acesso, com texto `"Sua sessão expirou. Entre novamente."`); (B) Toast flutuante temporário.<br>**Recomendação:** **(A)**, por permanecer visível até o usuário agir. | Aprovado (A) em 16/12/2026 |
| **Q-03** | **Conflito na validação e mensagem de URL do próprio Shorter:** `business-rules.md` cita a mensagem `"Esse já é um link do Shorter"`, enquanto `Shorter.html` usa `"Esse já é um link do Shorter — não dá para encurtar de novo."`. Além disso, `Shorter.html` checa apenas `shorter.app`, mas no ambiente local o domínio configurado será outro (ex.: `localhost`). | **Opções:** (A) Bloquear tanto o host da `BASE_URL` configurada quanto `shorter.app`/`www.shorter.app`, exibindo `"Esse já é um link do Shorter — não dá para encurtar de novo."`; (B) Bloquear apenas `BASE_URL` e exibir `"Esse já é um link do Shorter"`.<br>**Recomendação:** **(A)**, garantindo proteção local e em produção com o texto completo do protótipo. | Aprovado (A) em 16/12/2026 |
| **Q-04** | **Risco de colisão entre slugs e rotas da aplicação/API:** Se o redirecionamento `GET /{slug}` compartilhar domínio com a SPA ou rotas de sistema (ex.: `/login`, `/dashboard`, `/api`, `/health`, `/404`, `/500`, `/offline`, `/favicon.ico`), um usuário pode cadastrar um slug com esse nome e colidir com rotas do sistema. | **Opções:** (A) Bloquear uma lista explícita de slugs reservados na criação (`acesso`, `login`, `cadastro`, `dashboard`, `api`, `health`, `healthz`, `assets`, `404`, `500`, `offline`, `favicon.ico`, `robots.txt`); (B) Não reservar slugs (exige separação estrita de domínio/porta).<br>**Recomendação:** **(A)**, mesmo que no ambiente local frontend e backend usem portas distintas, prevenindo conflito no domínio futuro `shorter.app`. | Aprovado (A) em 16/12/2026 |
| **Q-05** | **Tamanho de página da listagem no Dashboard:** `business-rules.md` marcou como `A DEFINIR`. | **Opções:** (A) `10` itens por página (máximo `50` na API); (B) `15` ou `20` itens por página.<br>**Recomendação:** **(A)** `10` itens por página, mantendo a tela enxuta no desktop e no mobile. | Aprovado (A) em 16/12/2026 |
| **Q-06** | **Conflito/risco — Confirmação antes de excluir link:** `Shorter.html` exclui com 1 clique e oferece toast com `"Desfazer"`, porém `"Desfazer exclusão"` está fora do escopo em `project.md`. `business-rules.md` deixou `A DEFINIR` se haverá confirmação prévia. Sem confirmação nem desfazer, um clique acidental causa perda irreversível. | **Opções:** (A) Exigir confirmação explícita antes de excluir (modal simples `"Excluir link?"`); (B) Excluir direto sem confirmação.<br>**Recomendação:** **(A)**, para proteger o usuário contra exclusão acidental irreversível. | Aprovado (A) em 16/12/2026 |
| **Q-07** | **A DEFINIR — Contagem de cliques (deduplicação e anti-robô):** `business-rules.md` deixou `A DEFINIR` se há regras anti-robô ou deduplicação por visitante. | **Opções:** (A) Contar todo `GET /{slug}` válido sem deduplicação ou filtro de bot (mantendo o MVP mais simples possível); (B) Filtrar bots conhecidos / deduplicar por cookie ou IP.<br>**Recomendação:** **(A)** no MVP, garantindo apenas que requisições `HEAD` não incrementem o contador. | Aprovado (A) em 16/12/2026 |
| **Q-08** | **A DEFINIR — Código HTTP de redirecionamento (301 vs 302 vs 307):** `business-rules.md` deixou `A DEFINIR`, observando a necessidade de contar cliques a cada acesso. | **Opções:** (A) `302 Found` com `Cache-Control: no-store`; (B) `307 Temporary Redirect` com `Cache-Control: no-store`; (C) `301 Moved Permanently` (incompatível com contagem confiável porque navegadores fazem cache permanente).<br>**Recomendação:** **(A)** `302 Found` com `Cache-Control: no-store`. | Aprovado (A) em 16/12/2026 |
| **Q-09** | **Conflitos detectados entre o protótipo `Shorter.html` e as especificações:**<br>1. *Slug case-insensitive no protótipo:* `Shorter.html` compara `slug.toLowerCase()` apenas dentro dos links do usuário; `business-rules.md` exige **case-sensitive** e **unicidade global**.<br>2. *Prefixo automático de URL:* `Shorter.html` prefixa `https://` se não começar com `http(s)://`, o que aceitaria entradas como `javascript:alert(1)` transformando-as em `https://javascript:alert(1)`.<br>3. *Login:* `Shorter.html` usa Usuário + bloqueio após 5 erros; `business-rules.md` exige **E-mail** e **sem bloqueio**.<br>4. *Clique no link do Dashboard:* `Shorter.html` simula incremento local; no sistema real abre o link curto para redirecionamento real. | **Recomendação:** Em todos os 4 pontos prevalece `project.md` / `business-rules.md`. Rejeitar esquemas explícitos diferentes de `http`/`https` antes de completar `https://`, manter unicidade global *case-sensitive* para slugs e atualizar o contador no Dashboard quando o usuário abrir o link curto e retornar à aba. | Aprovado em 16/12/2026 |
| **Q-10** | **Risco — URLs excessivamente longas ou destinos especiais:** URLs enormes (ex.: > 2048 caracteres) podem causar problemas de armazenamento/UI, e URLs com IPs locais (ex.: `http://127.0.0.1`) passam pela regra "host com ponto". | **Opções:** (A) Definir limite máximo de `2048` caracteres para a URL original e aceitar IPs válidos se tiverem ponto (já que não há fetch server-side); (B) Bloquear IPs privados/loopback explicitamente.<br>**Recomendação:** **(A)** limitar a `2048` caracteres e manter validação sintática padrão (registrando o ponto para segurança). | Aprovado (A) em 16/12/2026 |
