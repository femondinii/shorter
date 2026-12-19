# Projeto: Shorter

> Documento mestre. É o primeiro arquivo que qualquer agente deve ler.

## Objetivo

Shorter é um encurtador de URLs web, o mais simples possível. Quem se cadastra encurta links longos, com um apelido (slug) próprio ou gerado pelo sistema, e acompanha numa única tela, o dashboard, os links que criou e quantos cliques cada um recebeu. Qualquer pessoa que acessa o link curto é redirecionada para a URL original.

- **Usuários:** usuário comum, cadastrado com username, e-mail e senha. Não há administrador. Visitantes anônimos apenas seguem links curtos.
- **Sucesso significa:** um usuário se cadastra, entra, encurta uma URL (com ou sem slug), vê o link na lista do dashboard, abre o link curto, é redirecionado ao destino e vê o contador de cliques aumentar. Tudo isso rodando localmente via Docker Compose.
- **Fora do escopo:**
  - confirmação de e-mail e qualquer envio de e-mail (as telas "Confirmar e-mail" e "Link de confirmação expirado" do protótipo não serão construídas);
  - perfil de administrador;
  - desfazer exclusão de link;
  - páginas 410 (link desativado), 429 (limite de requisições) e 401 (sessão expirada) do protótipo;
  - bloqueio de login por tentativas;
  - medidor de força de senha;
  - edição de links já criados;
  - deploy em produção (o domínio futuro é `shorter.app`; provedor e pipeline estão A DEFINIR).
- **Idioma da interface e da documentação:** PT-BR
- **Idioma do código:** inglês (arquivos, pastas, classes, tipos, variáveis e funções). Ficam em PT-BR os textos da interface, as URLs visíveis ao usuário (ex.: `/acesso`) e as descrições dos testes.
- **Referência visual:** `docs/specification/files/Shorter.html` (protótipo navegável).

## Estrutura do repositório

```
./docs/project.md              // Este documento
./docs/specification/          // Especificações: resumo e detalhamento (-details)
./docs/specification/files/    // Wireframes, logos e referências
./docs/planning/planning.md    // Roadmap de sprints
./docs/planning/sprint{n}.md   // Escopo, com _tasks.md e _logs.md de cada sprint
./docs/code-review.md          // Achados da revisão adversarial
./docs/tech-debts.md           // Débitos técnicos
./codebase/frontend/           // Código-fonte do frontend (Angular)
./codebase/backend/            // Código-fonte do backend (NestJS)
./docker-compose.yml           // Ambiente local (localização: confirmar no -details)
```

## Regras de trabalho

1. **Especificação antes de código.** Durante a especificação, produza o máximo de detalhe e nenhum código de aplicação.
2. **Resumo e detalhe.** Cada `{nome}.md` em `specification/` tem um `{nome}-details.md`, detalhado a ponto de iniciar o desenvolvimento.
3. **Escopo exato.** Cada sprint entrega o que está definido nela: nem mais, nem menos.
4. **Uma etapa por vez.** Ao terminar um documento ou uma sprint, pare e peça revisão antes de seguir.
5. **Pergunte antes de decidir** quando houver:
   - definições conflitantes;
   - informação insuficiente para implementar;
   - sugestão de melhoria de escopo, performance ou arquitetura.
6. **Nada fora do pedido.** Não inicie atividade não especificada. Se for indispensável, peça autorização.
7. **Contexto.** Para executar uma sprint, leia as especificações, o código atual e os logs das sprints anteriores.
8. **A especificação é a fonte da verdade.** Se uma decisão aprovada mudar o que está escrito, atualize o `-details` na mesma sprint e registre no log.
9. **Segredos nunca vão para o código.** Use variáveis de ambiente, com `.env` ignorado pelo Git e `.env.example` versionado.

**Precedência em caso de conflito:** `project.md` → `-details` aprovado → resumo → `sprint{n}.md` → `_tasks.md`. Aponte o conflito mesmo quando a precedência o resolver.

## Papéis dos agentes

| Papel | Faz | Não faz |
| --- | --- | --- |
| **Planejador** | Detalha especificações, cria sprints e tasks, realiza o code review adversarial | Não escreve código nem corrige o que encontrar no review |
| **Programador** | Implementa as tasks, testa, mantém o log, orienta a validação humana | Não altera escopo nem especificação sem aprovação |
| **Humano** | Escreve os resumos, responde dúvidas, aprova cada etapa, valida cada sprint | — |

> Orientação: os papéis podem ser modelos diferentes ou o mesmo modelo em sessões separadas. Para o code review, prefira uma sessão nova.

## Definição de pronto de uma sprint

- [ ] Todas as tasks marcadas, ou a pendência justificada no log
- [ ] Build e testes passando, com o resultado registrado no log
- [ ] `-details`, README e `.env.example` refletindo o que foi construído
- [ ] Débitos novos registrados e débitos resolvidos baixados em `tech-debts.md`
- [ ] Checklist de validação humana aprovado
- [ ] Commit, tag e push realizados após a aprovação
