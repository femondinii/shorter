# Sprint 7: Code review adversarial

## Objetivo

Executar uma revisão adversarial completa da implementação (preferencialmente em sessão nova do agente **Planejador**, sem alterar código), tentando provar falhas de segurança, integridade de dados, concorrência, performance e aderência às especificações aprovadas.

## Escopo

- Leitura completa do código-fonte (`codebase/backend`, `codebase/frontend`), infraestrutura (`docker-compose.yml`, `Dockerfile`s, `nginx.conf`, `init.sql`, `entrypoint.sh`, `.env.example`) e logs das sprints anteriores (`sprint1_logs.md` a `sprint6_logs.md`).
- Verificação sistemática do roteiro de `docs/code-review.md`: autenticação, autorização/posse, validação de entradas/XSS/injeção, segredos em código/logs/Git, integridade/concorrência/idempotência, caminhos de exceção, performance/índices/paginação, interface/acessibilidade/mobile e aderência estrita a `RN-01` a `RN-45` e ao escopo de `docs/project.md`.
- Registro de todos os achados em `docs/code-review.md` com ID (`CR-01`, `CR-02`...), arquivo, gravidade (`CRÍTICA`, `ALTA`, `MÉDIA`, `BAIXA`), descrição, cenário de falha e direção da recomendação.

## Fora do escopo

- Alteração de código-fonte, arquivos Docker ou correção dos achados encontrados (essas correções entrarão na Sprint 8 — Hardening, após triagem e aprovação humana conforme etapa 7 de `docs/prompts.md`).

## Dependências

- Sprint 6 validada e tagueada (`v0.6.0`), com todas as funcionalidades implementadas e testes passando.

## Regras cobertas

- `—` (auditoria adversarial de aderência a `RN-01` a `RN-45`, `architecture-details.md`, `layout-details.md` e `infra-devops-details.md`).

## Entregáveis

1. **Relatório de Code Review Adversarial:** `docs/code-review.md` preenchido com data, tag/commit revisado, conclusão (`apto para produção` | `requer hardening`), tabela resumo e detalhamento reproduzível de cada achado sem modificação do código da aplicação.

## Validação humana

- [ ] Conferir `git diff` / `git status` → nenhum arquivo fora de `docs/` foi modificado durante o review.
- [ ] Revisar cada achado em `docs/code-review.md` (gravidade, cenário de falha e recomendação) e decidir quais IDs (`CR-XX`) serão aprovados para correção na Sprint 8 e quais serão registrados como débito técnico em `docs/tech-debts.md`.

**Após a validação: commit, tag `v0.7.0` e push.**
