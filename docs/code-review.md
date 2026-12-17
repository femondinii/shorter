# Code Review Adversarial - {{NOME DO PROJETO}}

Achados do Planejador após a Sprint {{n}}. **O review documenta; não corrige.** As correções entram em uma sprint própria.

- **Data:** {{AAAA-MM-DD}}
- **Versão revisada:** {{tag ou commit}}
- **Conclusão:** {{apto para produção | requer hardening}}

## Resumo

| ID | Título | Gravidade | Status |
| --- | --- | --- | --- |
| CR-01 | {{título}} | {{CRÍTICA / ALTA / MÉDIA / BAIXA}} | {{ABERTO / RESOLVIDO / MITIGADO / ACEITO}} |

**Gravidade**
- **CRÍTICA:** perda de dados, invasão ou sistema fora do ar.
- **ALTA:** falha de segurança explorável ou regra de negócio violada.
- **MÉDIA:** falha em condição específica, com contorno.
- **BAIXA:** inconsistência sem impacto relevante.

## Achados

### [CR-01] {{Título}} — {{STATUS}}

- **Local:** `{{caminho/do/arquivo}}`
- **Gravidade:** {{...}}
- **Descrição:** {{o que está errado}}
- **Cenário de falha:** {{passos ou entradas que provocam o problema}}
- **Recomendação:** {{direção da correção}}
- **Resolução:** {{o que foi feito, em qual sprint e como foi verificado}}

## Roteiro de análise

- [ ] **Autenticação:** onde a credencial fica guardada, expiração, logout, assinatura validada em todas as camadas
- [ ] **Autorização:** posse do recurso conferida no servidor em toda leitura e escrita
- [ ] **Entradas:** validação no servidor, injeção, XSS, limites de tamanho
- [ ] **Segredos:** nada no código, nos logs ou no histórico do Git
- [ ] **Abuso:** rate limit em login e em operações caras
- [ ] **Integridade:** transações, concorrência, idempotência, registros órfãos após exclusões
- [ ] **Caminhos de exceção:** o que acontece quando o recurso relacionado já não existe
- [ ] **Performance:** N+1, chamadas externas em listagens, paginação, índices
- [ ] **Integrações:** timeout, cache, limite de taxa e comportamento na indisponibilidade
- [ ] **Interface:** mobile, acessibilidade, estados de carregamento, vazio e erro
- [ ] **Aderência:** cada RN e cada tela da especificação existe e funciona
