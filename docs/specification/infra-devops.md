# Infraestrutura e DevOps - Shorter

## Resumo

Por enquanto, a aplicação roda apenas localmente, em três containers (frontend, backend e PostgreSQL) orquestrados por Docker Compose. O ambiente de produção, no domínio futuro `shorter.app`, ainda não está definido.

## Repositório

- **URL:** https://github.com/femondinii/shorter
- **Versionamento:** semântico, começando em 0.1.0
- **Regra de incremento:** uma tag por sprint validada

## Ambiente de execução

- **Provedor e serviço:** local, via Docker Compose. Produção: A DEFINIR.
- **Região e projeto:** A DEFINIR (somente quando houver produção).
- **Ambientes:** local. Homologação e produção: A DEFINIR.

## Segurança

- Contas de serviço e privilégio mínimo: a aplicação acessa o PostgreSQL com um usuário próprio, sem ser superusuário (detalhar no `-details`). Produção: A DEFINIR.
- Segredos locais em `.env` (ignorado pelo Git), com `.env.example` versionado. Onde ficam os segredos em produção: A DEFINIR.

## Build e deploy

- **Ferramenta:** Docker Compose para subir o ambiente local. CI/CD: A DEFINIR.
- **Gatilho:** manual, no ambiente local. Deploy em produção: A DEFINIR.

## DETALHAMENTO

Crie o `infra-devops-details.md` com todos os pontos descritos aqui e nos demais documentos, em profundidade suficiente para gerar os scripts de build e deploy. Qualquer dúvida, conflito ou risco deve ser apontado nesse documento.
