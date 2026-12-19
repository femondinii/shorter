# Débitos Técnicos - Shorter

Pendências conhecidas e aceitas conscientemente. Revise ao fim de cada sprint: adicione os novos e **dê baixa nos resolvidos**.

## Abertos

| ID | Área | Débito | Motivo do adiamento | Impacto se não resolver | Prioridade | Origem |
| --- | --- | --- | --- | --- | --- | --- |
| DT-01 | Backend / Banco | O `schema.prisma` não representa os índices funcionais `LOWER(email)`/`LOWER(username)`, o `COLLATE "C"` de `links.slug` nem o `CHECK (clicks >= 0)`: eles existem só no SQL da migration `20261216000000_init`. | Limitação do Prisma 6 (não modela índices funcionais nem collation de coluna). | Uma migration futura gerada com `prisma migrate dev` pode tentar remover esses itens; sem revisão manual, a unicidade case-insensitive de e-mail/username ou a comparação case-sensitive do slug se perderia. | Média | Sprint 1 |
| DT-02 | Frontend | As fontes locais incluem só o subconjunto `latin` de Inter e JetBrains Mono (cobre PT-BR). | Reduzir tamanho; o conteúdo da interface é PT-BR. | Caracteres fora do Latin-1 (ex.: em URLs coladas pelo usuário) aparecem com a fonte de fallback do sistema. | Baixa | Sprint 1 |
| DT-03 | Frontend | Contas e links vivem em memória no `MockApiService` (`src/app/core/mocks/`), com uma conta de demonstração fixa. Recarregar a página descarta tudo, e `/dashboard` abre sem sessão. | A Sprint 2 valida só a interface; a integração real é das Sprints 3 (autenticação) e 4 (links). | Dados falsos e credenciais de demonstração iriam para o produto. O serviço deve ser removido ao fim da Sprint 4. | Alta | Sprint 2 |

## Resolvidos

| ID | Débito | Resolvido em | Como |
| --- | --- | --- | --- |
| — | — | — | — |
