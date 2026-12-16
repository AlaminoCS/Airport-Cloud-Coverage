# Uma breve história antes de saber sobre esse repo

Em março de 2021, durante uma entrevista para uma vaga de emprego, recebi o desafio de criar uma plataforma de simulação de nuvens de cinza vulcânica sobre um grid geográfico com três aeroportos. O sistema deveria sortear a localidade dos aeroportos e do vulcão e simular as cinzas se espalhando por toda a área geográfica (o `terrain` com o `gridmap`) até chegar nos aeroportos, informando em quanto tempo os aeroportos seriam afetados pelas nuvens.

Na época, o desafio era usar `React` e `Node`, duas tecnologias que eu não conhecia. Passei um final de semana inteiro estudando e desenvolvendo a plataforma, caprichei na experiência que era o meu forte e entreguei. Dois dias depois recebi o e-mail com a aprovação. Foram bons anos ao lado de pessoas formidáveis. Muitas águas rolaram, projetos foram concluídos, tecnologias morrem na velocidade com que outras nascem e entre elas surgiu a **IA**. Meu primeiro contato foi com o `ChatGPT` em 2024. 

Fiquei encantado, passava horas conversando sobre diversas assuntos com a **IA** e vi como isso seria útil para pesquisas. Bastava perguntar algo, comparar com o material disponível na internet e tirar minhas próprias conclusões. Acredite se quiser, até então eu não tinha pensado em usar o ChatGPT pra escrever código, até que veio a ideia de mandar um arquivo em `React` e pedir pra ele sugerir melhorias. Fiquei pasmo. 

Na época o cliente estava precisando aumentar a cobertura de testes unitários de um projeto legado. O desafio era aumentar mês a mês a cobertura de testes do projeto, no primeiro mês o **Quality Gate** deveria mostrar pelo menos 10% de cobertura, no segundo mês deveria ter 20% e assim sucessivamente até chegar em 70%. Caso não houvesse o valor mínimo coberto o `build` no `pipeline` era interrompido e as entregas prejudicadas. Quando cheguei na equipe os desenvolvedores backend fizeram o possível pra conseguir bater a meta do primeiro mês, mas estavam claramente no limite do conhecimento técnico. Eu já sabia fazer os testes usando Jest, vi que poderia ter ganhos expressivos se refatorasse o legado que, segundo o **Sonar**, tinha 25% de duplicação e o `ChatGPT` me ajudaria a potencializar essa demanda. Depois de alguns meses tínhamos cumprido a meta estipulada pela empresa, adiantando em uns três meses a expectativa. Até então eu ainda codava bastante, só usava a **IA** pra tirar dúvidas pontuais ou pedir uma sugestão de melhoria. 

Em um determinado momento, em outra empresa e outro cliente, entrei pra quadro de um projeto absolutamente caótico. Não havia documentação, a metodologia *agile* era questionável, *cards* sem critério de aceite ou definição de pronto, muitas vezes tudo o que o *card* da tarefa tinha era um título como **"Corrigir tela tal"** seguida de um *print* na descrição. Melhorias eram abertas como *bugs* para ter prioridade, *sprints* de 5 dias úteis, mudanças de escopo, ambiente absurdamente competitivo e demissões que serviam pra passar um recado muito claro. Pra melhorar, ainda aceitei pegar um segundo projeto. Se eu ia ficar maluco, que pelo menos ficasse maluco com dinheiro no bolso. 

Foi por meio de outros *devs* que faziam parte do projeto caótico que soube do **Cursor AI** uma *IDE* com agentes de **IA** integrado. Com a ajuda do **Cursor AI**, consegui ser um dos *devs* que sobreviveram (e ainda sobrevivo - pelo menos até a data em que escrevo esse artigo) a onda de demissões que assolava o local. A ordem era "entregar tarefas" e os agentes de **IA** sabem fazer isso. Passe-lhe um *prompt* bem descrito e a entrega fica cada vez mais assertiva. Não dê um bom contexto para a **IA** e algo curioso acontece, ela tenta pressupor o que você quer e faz da maneira como achar melhor. 

Chegado um momento, olhei para o código que os agentes de **IA** andavam gerando nos últimos meses e vi um enorme vale com diversos cavalos selvagens correndo, pulando, dando coices, relinchando, cada um pra um lado, uma total bagunça. Sim, nosso código, como poderíamos supor, era um desastre. Não havia padrão, convenções, arquitetura ou paradigma. O projeto estava funcionando, mas o resultado era um projeto difícil de dar manutenção, sem adoção de boas práticas, com diversos *bugs* e muito lento. Esse é o resultado de se trabalhar num projeto sem boa liderança técnica e sob alta pressão para entrega de resultados. É importante ressaltar que nada dessas palavras devem carregar o peso da moralidade e sim a análise crítica material que levava àquelas condições. Ainda pretendo escrever um artigo falando melhor sobre essa experiência. Eu alertava;

> Estamos fazendo *Go Horse*, pessoal. Precisamos de padrão, de especificações, de planejamento e de método.

Se eu já estava percebendo isso, obviamente o mercado também. A busca por conhecimentos em trabalhar da melhor forma com agentes de **IA** virou a corrida do ouro que aconteceu entre 1848 e 1855 na Califórnia (Estados Unidos), onde quem realmente lucrou eram as pessoas quem vendiam pás e picaretas. A busca por tais conhecimentos acabaram trazendo alguns frutos e esse **repo** pode ser considerado (por mim) como um desses.

Ler o livro do [**Fábio Akita**](https://ailair.akitaonrails.com/pt-br/book/) foi uma das melhores coisas que pude fazer ao levar a nova era da **IA** de forma séria, alguns medos e receios que eu tinha foram sumindo assim como o entendimento de que a profissão de desenvolvedor estava mudando completamente, mas não que estava acabando. Além disso, o curso do [**Filipe Deschamps**](https://curso.dev/), vídeos que tenho acompanhado do [**André Baltieri**](https://balta.io/) e também do [**Leonardo Leitão**](https://www.formacao.dev/) tem feito a diferença no modo como penso projetos.

Estou me sentindo da mesma forma como vinte e um anos atrás quando estava aprendendo a profissão enquanto escrevia minhas primeiras linhas de código `html` no **Bloco de Notas**. Naquela época, o mercado pedia profissional com conhecimentos em tecnologias específicas como `html`, `css`, `javascript`, `php` e `mysql`, mas agora me parece que o requisito é conhecer **especificações** como *design patterns*, princípios *SOLID*, arquitetura, convenções e paradigmas. Ter o conhecimento sobre cada uma dessas especificações é o que define o **arreio** que será colocado no cavalo para que ele possa ser domado. Em outras palavras, definir um bom *harness* para evitar o *go horse*.

Conforme vou aprendendo tantas coisas, e juntando com toda a bagagem dos mais de quinze anos trabalhando como desenvolvedor web, é natural querer fazer um projeto teste, colocando a **IA** pra rodar em *loop* seguindo as especificações que eu julgo serem uma boa ideia adotar, dentro de um *harness* que mantenha o agente trabalhando como eu quero. Mas o que eu poderia fazer? Foi então que lembrei do desafio proposto lá em 2021 e que eu descrevi no início deste *artigo*.

## Configurando as especificações
Iniciei o repositório com uma pasta `specs` contendo 4 arquivos `markdown`, a saber.

- `constitution.md` que define regras inegociáveis
- `plan.md` defne arquitetura e contratos
- `specs.md` define os requisitos do desafio
- `tasks.md` define a ordem de entrega das tarefas em loop

### Tudo começa pela Constituição
A **constituição** é a lei fundamental e mais importante de um país, que organiza o Estado, define os direitos e deveres das pessoas e estabelece os limites do poder de quem governa. Todas as outras leis precisam respeitá-la. Num sistema, podemos dizer que a **constituição** traz as regras mais importantes do projeto. Lá eu defini as *stacks*, quais tecnologias seriam usadas no *Frontend*  *Backend*, optei por manter os requisitos quando aceitei o desafio escolhendo `React`, `Node` e `Express`, mas adicionei também o `Vite` e `Tailwind CSS`. 

Na época que fiz o desafio eu só tinha visto os testes unitários de forma acadêmica, então não fiz a cobertura, mas como hoje acho isso algo importante coloquei na constituição essa *stack* também, tanto nos unitários usando o `Vitest` quanto em *E2E* usando o `Playwright`. Isso não impede 100% o aparecimento de *bugs* mas mitiga bastante os problemas que podem aparecer. Fora que é uma apólice de seguros para não deixar que o agente de **IA** se perca no caminho garantido a qualidade da entrega. Atrelado à isso, ainda declarei na **constituição** que o agente se preocupe com a performance do projeto através do `Chrome Dev Tools`, um `MCP` que dá "olhos" ao agente de IA, monitorando a qualidade através das métricas de `LCP`, `CLS` e `INP`.

Uma outra preocupação foi com o `CI/CD`. O código passaria pelos testes de qualidade de `Lint`, `Types`, e **testes unitários** do `Husky`. Os testes deveriam ter no mínimo 90% de cobertura. Além disso, atrelei o **Sonar Cloud** ao *pipeline* do **GitHub Actions** procurando por vulnerabilidades, *code smells*, duplicação de código e dívidas técnicas.

Vocês verão mais detalhes através da análise do próprio documento neste repositório.

### As specs
Você deve estar se perguntando o por quê de eu ter escrito tudo manualmente (até que chegou o momento de pedir ajuda ao agente) e não ter usado o [**Spec Kit**](https://speckit.org/) e a resposta é que eu não conheço a ferramenta. Não sei engane, é ótimo saber dizer, tenho um mantra pra minha vida que diz **eu sei o que eu não sei**, com certeza ainda vou experimentar essa ferramenta e estudar melhor sobre o assunto. Como a ideia deste **repo** era fazer testes de laboratório escrever manualmente as *specs* não seria tão ruim. Além disso, nada melhor que aprender do que de fato colocar a mão na massa. 

Nessa etapa não vai nada de tecnologia ou *stacks*. Uma **especificaçã**o é a descrição detalhada e organizada dos requisitos, regras, comportamentos ou características que nossa aplicação deve atender. Ela serve como um guia de referência para construir, validar ou comparar o resultado final com o que foi planejado. Como nossa aplicação é relativamente pequena um único documento é o suficiente para suprir nossas necessidades, mas em aplicações maiores teríamos vários arquivos com diversas especificações.

Comecei descrevendo a aplicação, depois defini o **problema**, o **objetivo**, os **usuários**, **histórias**, **casos de borda**, o que estava **fora de escopo** e **critérios de aceite**. Tudo isso foram formas que eu procurei utilizar para garantir que os **agentes de IA** não começassem a inventar requisitos. Por exemplo, os agentes de IA podem simplesmente resolver que precisam de uma tela de login, o que implicaria na criação de um banco de dados, para evitar eventos inesperados é importante ressaltar o que está **fora de escopo**. 

Com base nas regras de negócio descritas, aí sim pedi ajuda da IA pela primeira vez, pedindo para ele propor as **Regras de Negócio** e os **Requisitos Funcionais**. Uma vez que ele tenha feito o preenchimento dos requisitos e das regras de negócio e eu tenha revisado, pedi ainda pra ele procurar ambiguidades e contradições no documento e oferecer uma solução através de um pergunta para cada ponto e oferecendo de duas a três respostas, marcando qual ela me recomendaria e por quê.

Veja que nesse momento de mais uso dos agentes de IA é importante não ficar refém dela e simplesmente aceitar o que ela propõem sendo de suma importância a revisão item e item. O resultado final pode ser visto no próprio documento.

### O planejamento e as pilhas de tarefas
Pedi para o agente de IA escrever o planejamento em `plan.md` e as pilhas de tarefas em `stack.md` com base no que ele tinha encontrado na constituição e nas espeficicações. Reforcei o pedido para verificar ambiguidades, contradições e oferecer soluções. O resultado pode ser visto nos arquivos citados. 

## Let's rock and roll!
Se você teve um Nintendo 64 nos anos 1990 e gostava de alugar fitas de vídeo game para passar os finais de semana jogando, provavelmente deve ter jogado **Star Fox 64** e pirado com o Fox McCloud soltado a frase que intitula esse capítulo. Fox avista os inimigos no horizonte e diz: 

> "I see 'em up ahead! Let's rock and roll!".

Instintivamente, ao escrever o arquivo `README.md` do projeto que fiz o desafio coloquei a frase para demonstrar que os testes poderiam começar. Nem sei se os avaliadores da época pegaram a referência, mas acabou virando minha frase para quando vou iniciar algo. E era exatamente esse o sentimento que eu estava prestes a viver quando dei a ordem para os agentes de IA começar a rodar em *loop* o processo descrito nas documentações. A ideia era simples, os **agentes de IA** do **Cursor AI** iriam fazer todo o projeto de uma vez. Dei autonomia para ele configurar o **Git Hub Actions**, pedi para que cada etapa cumprida em `tasks.md` fosse feito uma *branch* separada com regras descritas de como fazer a *branch*, quais regras para escrever os *commits*, pedi ajuda para configurar o **Sonar Quality Gate** e botei pra rodar. *Let's rock and roll!*

Acompanhei o processo e destranquei à mão o que o agente não alcança: o projeto no **SonarCloud**, o **Quality Gate** na interface e o secret `SONAR_TOKEN` no **GitHub**. Vale lembrar que nesse gate eu deixei duas travas: cobertura de testes unitários de no mínimo **90%**, como já estava na constituição, e no máximo **3%** de linhas duplicadas. Abaixo da cobertura, ou acima desse teto, o gate fica vermelho e o *pipeline* para.

Eis que então o processo começar a rodar sozinho sem precisar mais da minha ajuda. Era interessante ver o agente trabalhando com base nas especificações, estava tudo indo muito bem até que ele parou. Pensei que pudesse ter sido um erro, mas aparentemente o agente só tinha decidido parar de fazer as tasks conforme o combinado. Então, pedi especificamente que o agente criasse uma regras em `.cursor/rules/task-loop.mdc` seguindo o protocolo de `specs/tasks.md` e seguir da primeira tarefa **T-01** até a última **T-45**, sem parar para perguntar se podia continuar. Até chegar nela, ele só deveria parar se eu pedisse, se a tarefa conflitasse com a constituição, ou se algo de fora impedisse como o CI ou um secret. 

Pedi pra retomar os trabalhos e *voilà*, desta vez o agente rodou em loop exatamente como eu pedi. O processo demorou umas 3 horas e para minha surpresa não gastei tantos *tokens* quanto imaginei. Acredito que usei uns 5% do total de tokens que o plano Pro permite por mês.

Agora era a hora de ver os resultados.

## Relatório após T-45 (checkpoint)

Abri o repositório no **GitHub** e o painel no **SonarCloud** para ver o que o *loop* até a **T-45** deixou pra trás. Os números do GitHub batiam com a ideia de uma tarefa por *branch* e um *PR* por vez:

```mermaid
xychart-beta
  title "Volume do loop no GitHub"
  x-axis ["Branches", "Commits", "PRs", "Workflows", "Arquivos"]
  y-axis "Quantidade" 0 --> 120
  bar [53, 56, 54, 113, 134]
```

| Métrica | Resultado |
|---------|-----------|
| Branches | **53** |
| Commits | **56** |
| Pull requests | **54** (53 mergeados, nenhum aberto) |
| Workflow runs (GitHub Actions) | **113** |
| Arquivos versionados | **~134** |
| Linhas de código (Sonar) | **~1.8k** |
| Linguagem | TypeScript **98.4%** |


Três *contributors* apareciam no histórico: eu, outra conta minha e o **cursoragent**. Resultado mais que natural, eu faço experimentos em mais de uma máquina. O grosso do código vinha do agente rodando o protocolo.

No **SonarCloud**, o retrato ficava menos glamouroso e mais honesto. A análise da `main` (~**1.8k** linhas, quality gate **Sonar way**) falhava no *New Code* com **duas condições**.

```mermaid
flowchart LR
  QG["Quality Gate - Sonar way"]
  QG --> SEC["Security Rating - C vs A"]
  QG --> COV["Coverage New Code - 75.4% vs 80%"]
  QG --> DUP["Duplications - 1.31% vs 3%"]
  QG --> REL["Reliability A"]
  QG --> MAI["Maintainability A"]
  QG --> HOT["Hotspots 100% A"]

  SEC:::fail
  COV:::fail
  DUP:::pass
  REL:::pass
  MAI:::pass
  HOT:::pass
  QG:::fail

  classDef fail fill:#f8d7da,stroke:#842029,color:#842029
  classDef pass fill:#d1e7dd,stroke:#0f5132,color:#0f5132
```

| Condição | Resultado | Limiar | Status |
|----------|-----------|--------|--------|
| Quality Gate | Falhava (2 condições) | Sonar way | ❌ |
| Security Rating | **C** | **A** | ❌ |
| Cobertura (*New Code*) | **75,4%** / 501 linhas | ≥ **80%** (Sonar) · ≥ **90%** (constituição/Vitest) | ❌ |
| Duplicação (*New Code*) | **1,31%** / ~4k linhas | ≤ **3%** | ✅ |
| Duplicação (overall) | **2,4%** | ≤ **3%** | ✅ |
| Reliability | **A** | — | ✅ |
| Maintainability | **A** | — | ✅ |
| Security Hotspots | **0** novos · **100%** revisados (**A**) | — | ✅ |
| Accepted Issues | **0** | — | ✅ |

```mermaid
xychart-beta
  title "Cobertura New Code vs limiares (%)"
  x-axis ["Medido", "Sonar 80%", "Constituicao 90%"]
  y-axis "%" 0 --> 100
  bar [75, 80, 90]
```

```mermaid
xychart-beta
  title "Duplicacao vs teto (%)"
  x-axis ["New Code", "Overall", "Teto 3%"]
  y-axis "%" 0 --> 5
  bar [1, 2, 3]
```

**Issues de segurança** — **2** abertas, as duas em `apps/web/src/infrastructure/api/simulationApi.ts` (linha **7**, no `fetch` com `baseUrl` + `path`):

| Severidade | Issue | Esforço estimado |
|------------|-------|------------------|
| 🔴 High | *Client-Side Request Forgery via unsanitized user input* | ~20 min |
| 🟠 Medium | *API Traversal via unsanitized user input* | ~30 min |

```mermaid
flowchart TB
  F["simulationApi.ts L7 - fetch baseUrl + path"]
  F --> H["High - CSR Forgery"]
  F --> M["Medium - API Traversal"]
```

Ou seja: o *loop* até a T-45 entregava o projeto de ponta a ponta, com *pipeline*, *PRs* e histórico limpos o bastante para contar a história. O Sonar, no entanto, ainda apontava dívida real de cobertura e de segurança. O *harness* não escondia o vermelho; ele só mostrava onde o cavalo ainda precisava de arreio.

## Remediação Sonar (T-51…T-60)

O harness subiu a meta (constituição / Vitest / docs) para Security **A**, cobertura **100%** e duplicação **0%**, e o *loop* fechou a dívida: sanitização do `simulationApi`, package `contracts`, cobertura API/web e DRY no router. Aceite formal em [`docs/SONAR_ACCEPTANCE.md`](docs/SONAR_ACCEPTANCE.md).

| Métrica (overall, `main`) | Antes (pós T-45) | Depois (T-60) |
|---------------------------|------------------|---------------|
| Security Rating | **C** | **A** |
| Coverage | **75,4%** | **100%** |
| Duplicated Lines | **2,4%** | **0%** |
| Vitest thresholds | 90% | **100%** |

```mermaid
xychart-beta
  title "Sonar overall apos remediacao (%)"
  x-axis ["Coverage", "Duplication"]
  y-axis "%" 0 --> 100
  bar [100, 0]
```

---

## Monorepo

No fim das contas, o que sobrou depois do *loop* não foi só um relatório cheio de *branches* e *PRs*. Sobrou um **monorepo** — a forma concreta do arreio que eu tinha desenhado nas *specs*. Dois pacotes, um contrato claro entre eles, e a regra de ouro da constituição: a cinza se calcula no *backend*; a UI só mostra o que a API devolve.

| Pacote | Caminho | Papel |
|--------|---------|--------|
| `@airport-cloud-coverage/api` | `apps/api` | Node / Express em arquitetura **hexagonal** — domínio, casos de uso, adaptadores HTTP e *store* em memória |
| `@airport-cloud-coverage/web` | `apps/web` | React / Vite / Tailwind em **MVVM** — *views*, *viewmodels* e cliente HTTP tipado |

Requisito de motor: **Node.js ≥ 22**. Workspaces do `npm` na raiz; um `npm install` e os dois apps entram no mesmo cercado.

### Como montar o laboratório

```bash
npm install
```

Em dois terminais, o mesmo ritual de sempre:

```bash
npm run dev:api
# GET http://localhost:3000/health → { "status": "ok" }
# simulação em /simulations (ou via proxy /api)

npm run dev:web
# http://localhost:5173
```

No browser, o operador percorre o fluxo que a spec pediu: boas-vindas → informar `N` (padrão **40**) → mapa no Dia 0 → avançar e voltar dias → alertas e mensagens → reiniciar. Em desenvolvimento o Vite faz *proxy* de `/api` para `http://localhost:3000`. Se quiser URL absoluta, `VITE_API_BASE_URL`; a API libera CORS para `http://localhost:5173` (ou o que estiver em `WEB_ORIGIN`).

### Qualidade antes do merge

Aqui mora o *harness* do dia a dia — o mesmo espírito do Quality Gate, só que na sua máquina:

```bash
npm run lint
npm run typecheck
npm run test
npm run test:coverage   # limiar ≥ 90% nas camadas enforce (ver .github/coverage-enforce)
npm run test:e2e        # Playwright sobe api+web; seed VITE_E2E
npm run build
```

O **Husky** segura `pre-commit` e `pre-push` sem atalho. No **GitHub Actions**, o job **Quality Gate** em `.github/workflows/ci.yml` repete o ritual: lint, tipagem, unitários com cobertura, E2E, SonarCloud e a política de performance documentada. O secret `SONAR_TOKEN` fica só no GitHub. Detalhes em `docs/QUALITY_GATE.md` e `sonar-project.properties`. Se o E2E cair, sobram *artifacts* `playwright-report` e `test-results`.

### Performance com olhos de verdade

Os orçamentos agressivos de `LCP`, `INP` e `CLS` vivem em `specs/plan.md`. A medição oficial não é “passar no olho”: é o **Chrome DevTools MCP**, o mesmo MCP que eu declarei na constituição para o agente não mentir sobre fluidez.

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

### O que a spec pediu — e o que o código cobriu

O checklist dos critérios de aceite de `specs/spec.md`, amarrado a código, testes e evidências de perf, está em [`docs/ACCEPTANCE.md`](docs/ACCEPTANCE.md). As leis do projeto continuam onde começaram: `specs/constitution.md`, `specs/plan.md`, `specs/spec.md` e `specs/tasks.md`.

Este repositório não pretende ser a última palavra sobre agentes de **IA**. É um laboratório: um cavalo com arreio, um *loop* até a **T-60**, e um monorepo cujo painel Sonar overall fechou em Security **A**, cobertura **100%** e duplicação **0%**. Se servir de pá ou picareta pra alguém na corrida do ouro, já valeu o experimento.

