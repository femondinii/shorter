# Regras de Negócio - Shorter

## Resumo

Usuários cadastrados encurtam URLs longas em links curtos (`{domínio}/{slug}`), que redirecionam qualquer visitante para a URL original e contam os cliques.

## Perfis de usuário

- **Usuário comum:** cria conta, entra e sai, encurta URLs, lista os próprios links (paginados), copia e exclui os próprios links e vê o total de cliques de cada um. Não vê nem altera links de outros usuários.
- **Visitante (sem login):** acessa um link curto e é redirecionado. Não há outra funcionalidade pública.
- **Administrador:** não existe.

## Funcionamento

### a) Fluxo comum

1. **Login:** o usuário informa **e-mail e senha**.
    - Credenciais inválidas: mensagem genérica ("E-mail ou senha incorretos"), sem dizer qual campo errou.
    - Sem bloqueio por tentativas.
    - A sessão dura **24 horas**. Ao vencer durante o uso, o usuário volta à tela de login com um aviso curto.
2. **Dashboard: encurtar:** o usuário cola uma URL longa e, se quiser, informa um apelido (slug).
    - **URL:** aceita apenas `http` e `https`. Sem esquema, o sistema completa com `https://`. Precisa ter um host válido (com ponto). URLs do próprio Shorter são recusadas ("Esse já é um link do Shorter").
    - **Slug informado:** 3 a 32 caracteres, apenas letras, números, `-` e `_`. É **case-sensitive** (`Abc` e `abc` são slugs diferentes). Precisa ser **único em todo o sistema**: se já existir, a criação é recusada com a mensagem "O apelido “x” já está em uso. Escolha outro."
    - **Slug omitido:** o sistema gera 6 caracteres aleatórios, de um alfabeto sem caracteres ambíguos (sem `0`, `O`, `1`, `l`, `I`), garantindo unicidade global.
    - O link novo aparece no topo da lista, com 0 cliques.
3. **Dashboard: listar:** mostra os links do usuário, do mais novo para o mais antigo, **com paginação** (tamanho de página: A DEFINIR). Cada item exibe: link curto, URL original, total de cliques e data de criação (relativa, com a data completa ao passar o mouse). Um contador mostra o total de links do usuário. Sem links, aparece um estado vazio.
4. **Dashboard: copiar:** copia o link curto completo para a área de transferência e mostra "Copiado!" por cerca de 2 s.
5. **Dashboard: excluir:** remove o link de forma **definitiva** (não há desfazer). O slug fica livre para ser usado de novo por qualquer usuário. Necessidade de confirmação antes de excluir: A DEFINIR (o protótipo exclui direto e oferece "Desfazer", que está fora do escopo).
6. **Redirecionamento:** `GET {domínio}/{slug}` redireciona o visitante para a URL original e soma 1 ao contador de cliques do link.
    - Cada redirecionamento conta um clique, sem deduplicação (regras anti-robô ou por visitante: A DEFINIR).
    - Clicar no link curto dentro do dashboard abre o link e, portanto, também conta.
    - Slug inexistente (ou de link excluído): página **404, Link não encontrado**.
    - Tipo de redirecionamento HTTP (301, 302 ou 307): A DEFINIR no detalhamento, considerando que o contador precisa ser incrementado a cada acesso.
7. **Sair:** encerra a sessão e volta ao login.

### b) Primeiro acesso

1. Na tela de acesso, aba **Criar conta**, o usuário informa username, e-mail, senha e confirmação de senha.
    - **Username:** 3 a 24 caracteres (letras, números, `_`, `.` e `-`), único. Se diferenciará maiúsculas de minúsculas na unicidade: A DEFINIR.
    - **E-mail:** formato válido, único, comparado sem diferenciar maiúsculas de minúsculas.
    - **Senha:** mínimo de 8 caracteres. A confirmação precisa ser igual.
2. Não há confirmação de e-mail. Ao criar a conta, o usuário entra direto no dashboard, que exibe o estado vazio.
3. O username é exibido no cabeçalho do dashboard ("Olá, {username}"). Não é usado para entrar.

### c) Administração

1. Não se aplica: o sistema não tem perfil de administrador.

## DETALHAMENTO

Crie o `business-rules-details.md` com todos os pontos descritos aqui, em profundidade suficiente para iniciar o desenvolvimento: fluxos, validações, permissões, exceções e critérios de aceite. Qualquer dúvida, conflito ou risco deve ser apontado nesse documento.
