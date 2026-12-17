# Prompts por etapa

Copie, ajuste os campos `{{ }}` e envie na ordem. Cada etapa termina com a sua revisão.

## 0. Criar a estrutura a partir de uma ideia (opcional)

```
Leia docs/README.md e docs/project.md. Quero construir: {{descreva a ideia}}.
Me entreviste, com poucas perguntas por vez, até ter o suficiente para preencher
docs/project.md e os quatro resumos em docs/specification/ (sem os -details).
Não invente requisitos: o que eu não souber, registre como A DEFINIR.
Não escreva código.
```

## 1. Detalhar as especificações (Planejador)

```
Você é o agente Planejador. Leia docs/project.md e tudo em docs/specification/.
Preencha os arquivos -details, um por vez, nesta ordem:
business-rules, architecture, layout, infra-devops.
Use o esqueleto existente em cada arquivo. Aponte dúvidas, conflitos e riscos na
última seção. Pare ao fim de cada arquivo e aguarde minha aprovação.
Não escreva código.
```

## 2. Checar a consistência (Planejador)

```
Você é o agente Planejador. Compare todos os documentos de docs/specification/ entre si.
Liste conflitos, lacunas e termos usados com sentidos diferentes: regra sem endpoint,
tela sem dado de origem, campo sem tabela, variável de ambiente não documentada.
Proponha a correção de cada item e aguarde minha decisão antes de editar.
```

## 3. Planejar as sprints (Planejador)

```
Você é o agente Planejador. Com base nas especificações aprovadas, proponha o roadmap
em docs/planning/planning.md. Depois da minha aprovação, crie para cada sprint os arquivos
sprint{n}.md e sprint{n}_tasks.md a partir de docs/planning/_template/.
Apresente sua visão de cada sprint e aguarde confirmação antes de criar os arquivos.
Toda regra de negócio (RN) precisa estar coberta por pelo menos uma sprint.
```

## 4. Executar uma sprint (Programador)

```
Você é o agente Programador. Leia docs/project.md, as especificações e os logs anteriores.
Execute somente a Sprint {{n}}, seguindo docs/planning/sprint{{n}}_tasks.md.
Marque as tasks concluídas e registre tudo em sprint{{n}}_logs.md.
Pergunte antes de decidir qualquer coisa não especificada.
Ao final, rode build e testes e me instrua, passo a passo, a validar a entrega.
Não faça commit nem avance para a próxima sprint antes da minha aprovação.
```

## 5. Encerrar uma sprint (Programador)

```
Validei a Sprint {{n}}: {{aprovada | ajustes necessários: ...}}.
Se aprovada: registre a validação no log, confira a Definição de pronto em
docs/project.md e faça commit, tag {{v0.1.0-sprint1}} e push.
```

## 6. Code review adversarial (Planejador, em sessão nova)

```
Você é o agente Planejador fazendo um code review adversarial. Leia as especificações
e o código, e tente provar que a implementação está errada.
Avalie segurança, integridade de dados, concorrência, performance e aderência à spec.
Registre os achados em docs/code-review.md, com arquivo, gravidade e cenário de falha.
Não altere o código.
```

## 7. Hardening

```
Você é o agente Planejador. Crie a próxima sprint para tratar os achados abertos
de docs/code-review.md que eu aprovar: {{CR-01, CR-02, ...}}.
Leve os demais para docs/tech-debts.md com a justificativa.
```
