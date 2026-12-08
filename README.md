# Uma breve história antes de saber sobre esse repo

Em março de 2021, durante uma entrevista para uma vaga de emprego, recebi o desafio de criar uma plataforma de simulação de nuvens de cinza vulcânuca sobre um grid geográfico com três aeroportos. O sistema deveria sortear a localidade dos aeroportos e do vulcão e simular as cinzas se espalhando por toda a área geográfica (o `terrain` com o `gridmap`) até chegar nos aeroportos, informando em quanto tempo os aeroportos seriam afetados pelas nuvens.

Na época, o desafio era usar `React` e `Node`, duas tecnologias que eu não conhecia. Passei um final de semana inteiro estudando e desenvolvendo a plataforma, caprichei na experiência que era o meu forte e entreguei. Dois dias depois recebi o e-mail com a aprovação. Foram bons anos ao lado de pessoas formidáveis. Muitas águas rolaram, projetos se encerram, tecnologias morrem na velocidade que outras nascem e então surgiu a IA. Meu primeiro contato foi com o `ChatGPT` em 2024. 

Fiquei encantado, passava horas conversando sobre diversas assuntos com a IA e vi como isso seria útil para pesquisas. Bastava perguntar algo, comparar com o material disponível na internet e tirar minhas próprias conclusões. Acredite se quiser, até então eu não tinha pensado em usar o ChatGPT pra escrever código, até que veio a ideia de mandar meu código e pedir pra ele sugerir melhorias. Fiquei pasmo. 

Na época o cliente estava precisando aumentar a cobertura de testes unitários de um projeto legado. Usei o ChatGPT pra me auxiliar na missão e depois de alguns meses tínhamos cumprido a meta estipulada pela empresa, adiantando em uns três meses a expectativa. Até então eu ainda codava bastante, só usava a IA pra tirar dúvidas pontuais ou pedir uma sugestão de melhoria. 

Em um determinado momento entrei pra quadro de um projeto absolutamente caótico. Não havia documentação, metodologia *agile* era questionável, cards sem critério de aceite ou definição de pronto, muitas vezes tudo o que o card tinha era um título como "Corrigir tela tal" seguida de um print na descrição. Melhorias eram abertas como bugs para ter prioridade, sprints de 5 dias úteis, mudanças de escopo, ambiente absurdamente competitivo e demissões que serviam pra passar um recado muito claro. Pra melhorar, ainda aceitei pegar um segundo projeto. Se eu ia ficar maluco, que pelo menos ficasse maluco com dinheiro no bolso. 

Foi por meio de outros *devs* que faziam parte do projeto caótico que soube do **CursorAI** uma IDE com agentes de IA integrado. Com a ajuda do Cursor, consegui ser um dos *devs* que sobreviveram (e ainda sobrevivo - pelo menos até a data em que escrevo esse artigo). A ordem era "entregar tarefas" e os agentes de IA sabem fazer isso. Passe-lhe um prompt bem descrito e a entrega fica cada vez mais assertiva. Não dê um bom contexto para a IA e algo curioso acontece, ela tenta pressupor o que você quer e faz da maneira como achar melhor. 

Chegado um momento, olhei para o código que os agentes de IA andavam gerando nos últimos meses e vi um enorme vale com diversos cavalos selvagens correndo, pulando, dando coices, relinchando, cada um pra um lado, uma total bagunça. Sim, nosso código, como poderíamos supor, era um desastre. Não havia padrão, convenções, arquitetura ou paradigma. O projeto estava funcionando, mas o resultado era um projeto difícil de dar manutenção, sem adoção de boas práticas, com diversos bugs e muito lento. Esse é o resultado de se trabalhar num projeto sem boa liderança técnica e sob alta pressão para entrega de resultados. Eu alertava;

> Estamos fazendo *Go Horse*, pessoal. Precisamos de padrão.

Se eu já estava percebendo isso, obviamente o mercado também. A busca por conhecimentos em trabalhar da melhor forma com agentes de IA virou a corrida do ouro que aconteceu entre 1848 e 1855 na Califórnia (Estados Unidos), onde quem realmente lucrou eram as pessoas quem vendiam pás e picaretas. A busca por tais conhecimentos acabaram trazendo alguns frutos e esse **repo** pode ser considerado (por mim) como um desses.

Ler o livro do [**Fábio Akita**](https://ailair.akitaonrails.com/pt-br/book/) foi uma das melhores coisas que pude fazer ao levar a nova era da IA de forma séria, alguns medos e receios que tinha foram sumindo e o entendimento de que a profissão de desenvolvedor estava mudando completamente. Além disso, o curso do [**Filipe Deschamps**](https://curso.dev/), vídeos que tenho acompanhado do [**André Baltieri**](https://balta.io/) e também do [**Leonardo Leitão**](https://www.formacao.dev/) tem feito a diferença no modo como penso projetos.

Estou me sentindo da mesma forma como vinte e um anos atrás quando estava aprendendo a profissão enquanto escrevia minhas primeiras linhas de código `html` no **Bloco de Notas**. Naquela época, o mercado pedia profissional com conhecimentos em tecnologias específicas como `html`, `css`, `javascript`, `php` e `mysql`, mas agora me parece que o requisito é conhecer **especificações** como *design patterns*, princípios *SOLID*, arquitetura, convenções e paradigmas é o que irá diferenciar o novo profissional que o mercado deseja. Ter o conhecimento sobre cada uma dessas especificações é o que define o **arreio** que será colocado no cavalo para que ele possa ser domado. Em outras palavras, definir um bom *harness* para evitar o *go horse*.

Conforme vou aprendendo tantas coisas, e juntando com toda a bagagem dos mais de quinze anos trabalhando como desenvolvedor web, é natural querer fazer um projeto teste, colocando a IA pra rodar em loop seguindo as especificações que eu julgo serem uma boa ideia adotar, dentro de um *harness* que mantenha o agente trabalhando como eu quero. Mas o que eu poderia fazer? Foi então que lembrei do desafio proposto lá em 2021 e que eu descrevi no início deste *artigo*.

Abaixo, segue como rodar o projeto.

---

## Monorepo

| Pacote | Caminho | Papel |
|--------|---------|--------|
| `@airport-cloud-coverage/api` | `apps/api` | Node / Express (Hexagonal) |
| `@airport-cloud-coverage/web` | `apps/web` | React / Vite / Tailwind (MVVM) |

Requisitos: **Node.js ≥ 22**.

## Como executar

```bash
npm install
```

### API + Web (desenvolvimento)

Em dois terminais:

```bash
npm run dev:api
# GET http://localhost:3000/health → { "status": "ok" }
# API de simulação em /simulations (ou via proxy /api)

npm run dev:web
# http://localhost:5173
```

Fluxo do operador no browser: boas-vindas → informar `N` (padrão 40) → mapa Dia 0 → avançar/voltar dias → alertas/mensagens → reiniciar.

Em desenvolvimento, o Vite faz **proxy** de `/api` → `http://localhost:3000`. Opcionalmente use `VITE_API_BASE_URL` (ex.: vazio/`''` para relative `/api`, ou URL absoluta). A API libera CORS para `http://localhost:5173` (override via `WEB_ORIGIN`).

### Qualidade local

```bash
npm run lint
npm run typecheck
npm run test
npm run test:coverage   # limiar ≥ 90% nas camadas enforce (ver .github/coverage-enforce)
npm run test:e2e        # Playwright (sobe api+web; seed VITE_E2E)
npm run build
```

Hooks Husky: `pre-commit` / `pre-push` alinhados ao Quality Gate (sem bypass).

### CI (GitHub Actions)

Workflow em `.github/workflows/ci.yml` — job **Quality Gate**: lint, typecheck, testes unitários com cobertura, E2E Playwright, SonarCloud e política de performance documentada.

- Secrets: `SONAR_TOKEN` (nunca commitado).
- Detalhes: `docs/QUALITY_GATE.md`, `sonar-project.properties`.
- Em falha de E2E, artifacts `playwright-report` / `test-results`.

## Performance (Chrome DevTools MCP)

Orçamentos agressivos em `specs/plan.md` (LCP/INP/CLS por cenário). Medição oficial com **Chrome DevTools MCP**.

| Recurso | Caminho |
|---------|---------|
| Config MCP | `.cursor/mcp.json` (`chrome-devtools`) |
| Runbook | `docs/perf/RUNBOOK.md` |
| Template | `docs/perf/TEMPLATE.md` |
| Gate final | `docs/perf/FINAL.md` |
| Orçamentos | tabela em `specs/plan.md` |

Pré-check local (não substitui o MCP):

```bash
npm run perf:ready
```

## Aceite da spec

Checklist dos critérios de `specs/spec.md` cobertos por código + testes + perf: [`docs/ACCEPTANCE.md`](docs/ACCEPTANCE.md).

## Specs

- `specs/constitution.md` — regras inegociáveis
- `specs/spec.md` — requisitos do desafio
- `specs/plan.md` — arquitetura e contratos
- `specs/tasks.md` — ordem de entrega (loop até T-45)
