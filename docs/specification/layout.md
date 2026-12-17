# Layout e UX - Shorter

## Resumo

Interface limpa, moderna e direta, focada em uma única tarefa: encurtar e gerenciar links. Paleta roxa, fonte Inter (JetBrains Mono para links e slugs), cards com bordas arredondadas e micro-animações discretas. Tema escuro por padrão, com alternância para o tema claro.

**Importante:** todo texto da interface deve estar em PT-BR. As mensagens de erro exibidas vêm da tradução, no frontend, do código devolvido pela API (`architecture-details.md` Q-A11).

## Referências

- Protótipo (fonte do visual): `./files/Shorter.html`. Os tokens de cor dos dois temas, as fontes, os espaçamentos e os textos devem ser extraídos dele no `layout-details.md`.
- Logotipo: ícone de corrente (link) em branco sobre um quadrado roxo arredondado, mais a palavra "Shorter", como no protótipo. Não há arquivo de logo separado.
- Identidade ou inspiração: o próprio protótipo.

## Telas

1. **Acesso (Entrar / Criar conta):** card centralizado com o logo e abas "Entrar" e "Criar conta". Botão de tema no canto superior direito.
    - **Entrar:** campos **E-mail** e Senha (com mostrar/ocultar).
    - **Criar conta:** Usuário, E-mail, Senha e Confirmar senha (com ícone de confirmação quando coincidem).
    - Erros por campo abaixo de cada input. Erro geral em alerta vermelho no topo do formulário. O botão mostra carregamento durante o envio.
    - Referência: `./files/Shorter.html`, visão "Login".
    - **Divergências do protótipo:** o login usa E-mail em vez de Usuário; saem o medidor de força de senha, o aviso "Vamos enviar um código…" e as mensagens de bloqueio por tentativas.
2. **Dashboard:** cabeçalho com logo, "Olá, {username}", botão de tema e botão Sair.
    - **Card "Encurte um novo link":** campo de URL, campo de apelido opcional (prefixado por `/`) e botão "Encurtar". Os erros aparecem abaixo do formulário e destacam o campo em vermelho. Sem erro, mostra a dica "Sem apelido? Geramos um código aleatório de 6 caracteres."
    - **"Seus links":** contador de links e lista de cards (link curto, URL original truncada, cliques, data relativa, botões Copiar e Excluir). O link novo entra com destaque animado. Há um estado vazio ilustrado.
    - **Paginação:** não existe no protótipo; o componente e sua posição: A DEFINIR no detalhamento.
    - **Excluir:** remove o card. O toast "Link excluído · Desfazer" do protótipo **não** será construído. Feedback após a exclusão e eventual confirmação: A DEFINIR.
    - Responsivo: abaixo de 720 px, o formulário e os cards empilham em coluna.
    - Referência: `./files/Shorter.html`, visão "Dashboard".
3. **404, Link não encontrado:** página pública exibida ao acessar um slug inexistente, com o slug acessado e o botão "Criar meu link curto".
    - Referência: `./files/Shorter.html`, quadro "404".
4. **500, Erro no servidor:** mensagem "Algo deu errado do nosso lado", botões "Tentar novamente" e "Voltar ao início" e o ID do erro.
    - Referência: `./files/Shorter.html`, quadro "500".
5. **Sem conexão:** "Você está offline", com o botão "Tentar reconectar".
    - Referência: `./files/Shorter.html`, quadro "Sem conexão".
6. **Sessão vencida:** não há tela própria (a tela 401 do protótipo está fora do escopo). O usuário volta ao Acesso com um aviso curto; o formato do aviso: A DEFINIR.

Telas do protótipo fora do escopo: Confirmar e-mail, E-mail confirmado, Link de confirmação expirado, 410, 429 e 401. O seletor "Visão" na base do protótipo é só navegação do protótipo e não faz parte do produto.

## DETALHAMENTO

Crie o `layout-details.md` com todos os pontos descritos aqui e nos demais documentos, em profundidade suficiente para iniciar o desenvolvimento: componentes, cores, posição dos elementos, estados e comportamento de cada tela. Qualquer dúvida, conflito ou risco deve ser apontado nesse documento, incluindo divergências entre wireframe e texto.
