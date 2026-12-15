# Tasks — Airport Cloud Coverage

Documento operacional para execução em **modo loop**: cada tarefa abaixo é uma unidade atômica.

## Protocolo do loop (obrigatório em toda tarefa)

1. Partir de `main` atualizada.
2. Criar branch: `{tipo}/{ID}` conforme constituição (`feat|fix|chore|test|perf` + `T-|RF-|RN-` + sufixo opcional). Ex.: `chore/T-01`, `feat/RF-01-ui`, `perf/T-47`.
3. Implementar **somente** o escopo da tarefa (sem antecipar a próxima).
4. Garantir os gates locais exigidos pela constituição que já existirem naquele momento (lint, tipagem, unitários, integração, E2E, performance — o que já estiver configurado).
5. Commit no formato: `tipo(escopo): descrição em PT-BR com o identificador`  
   Ex.: `feat(api): cria simulação Dia 0 RF-02`
6. Push da branch.
7. Abrir PR → merge em `main` (após checks verdes quando o CI já existir).
8. Voltar para `main`, puxar, iniciar a **próxima** tarefa imediatamente.
9. Em **toda** tarefa `browser:feature` (com T-46 já na `main`): gate inline Chrome DevTools MCP no **mesmo PR** — cenários tocados vs orçamentos do plano + `docs/perf/<ID>.md` (ou seção Perf no PR). Sem evidência → não mergear.
10. Em tarefas `perf/*` (checkpoints profundos): suíte completa do plano; evidência obrigatória; falha bloqueia até correção ou ajuste documentado de orçamento.

### Critérios de “tarefa pronta”

- [ ] Branch nomeada corretamente a partir de `main`
- [ ] Escopo fechado (nada da tarefa seguinte)
- [ ] Testes exigidos pela tarefa passando
- [ ] Mensagens de erro/UI em PT-BR; código/nomes em inglês
- [ ] Commit + push + merge concluídos
- [ ] Se a tarefa tiver superfície de UI: estado verificável no browser após merge
- [ ] Se `browser:feature` e T-46 já existir: relatório perf pass/fail (DevTools MCP) anexado

### Legenda de visibilidade no browser

| Tag | Significado |
|-----|-------------|
| `browser:none` | Sem UI; progresso só em repo/CI |
| `browser:scaffold` | App sobe, tela mínima / placeholder |
| `browser:partial` | Fluxo parcial útil ao operador |
| `browser:feature` | RF/RN visível de ponta a ponta |

---

## Fase 0 — Fundação do monorepo

### T-01 — Scaffold raiz do monorepo
- **Tipo / branch:** `chore/T-01`
- **Commit:** `chore(repo): inicializa monorepo apps/api e apps/web T-01`
- **browser:** `none`
- **Depende de:** —
- **Objetivo:** Estrutura vazia alinhada ao plano (`apps/api`, `apps/web`), README mínimo, `.gitignore` adequado (node_modules, dist, coverage, playwright-report, .env).
- **Entregáveis**
  - [ ] Pasta `apps/api/` com `package.json` placeholder
  - [ ] Pasta `apps/web/` com `package.json` placeholder
  - [ ] `package.json` na raiz com workspaces (`apps/*`) ou scripts delegados
  - [ ] `README.md` com nome do projeto e como rodar (ainda pode ser stub)
  - [ ] `.gitignore` cobrindo Node/Vite/coverage/Playwright/Sonar
- **Não fazer:** instalar frameworks completos além do necessário para a estrutura; domínio; UI real.
- **Aceite:** `main` contém a árvore; `npm install` na raiz não quebra (mesmo sem apps funcionais).

### T-02 — Backend Express + TypeScript esqueleto
- **Tipo / branch:** `chore/T-02`
- **Commit:** `chore(api): sobe Express com TypeScript e healthcheck T-02`
- **browser:** `none` (health via HTTP)
- **Depende de:** T-01
- **Objetivo:** API sobe localmente com tipagem estrita e rota de saúde.
- **Entregáveis**
  - [ ] `apps/api/tsconfig.json` strict
  - [ ] Entrypoint `src/main.ts` (ou equivalente) que sobe Express
  - [ ] `GET /health` → `{ "status": "ok" }`
  - [ ] Script `dev` / `build` / `start` no `package.json` da api
  - [ ] Pasta-alvo hexagonal vazia: `domain/`, `application/`, `adapters/http/`, `adapters/persistence/`
- **Teste mínimo:** smoke manual ou unitário trivial do health (opcional nesta tarefa; obrigatório em T-08).
- **Aceite:** `npm run dev` na api responde 200 em `/health`.

### T-03 — Frontend Vite + React + Tailwind esqueleto
- **Tipo / branch:** `chore/T-03`
- **Commit:** `chore(web): sobe Vite React Tailwind com shell da app T-03`
- **browser:** `scaffold`
- **Depende de:** T-01
- **Objetivo:** Web sobe no browser com shell mínimo e camadas MVVM vazias.
- **Entregáveis**
  - [ ] Vite + React + TypeScript em `apps/web`
  - [ ] Tailwind configurado e aplicado no layout base
  - [ ] Pastas: `views/`, `viewmodels/`, `infrastructure/api/`, `ui/assets/`
  - [ ] Tela placeholder em PT-BR: título “Airport Cloud Coverage” + texto “Em construção”
  - [ ] Scripts `dev` / `build` / `preview`
- **Aceite:** abrir `http://localhost:5173` (ou porta documentada) mostra o placeholder.

### T-04 — Lint (ESLint) unificado api + web
- **Tipo / branch:** `chore/T-04`
- **Commit:** `chore(tooling): configura ESLint para api e web T-04`
- **browser:** `none`
- **Depende de:** T-02, T-03
- **Entregáveis**
  - [ ] ESLint flat ou legado consistente nos dois apps
  - [ ] Script raiz `lint` que falha em erro
  - [ ] Regras TypeScript + React (web) sem bloquear o esqueleto atual
- **Aceite:** `npm run lint` passa no estado atual.

### T-05 — Typecheck unificado
- **Tipo / branch:** `chore/T-05`
- **Commit:** `chore(tooling): adiciona typecheck estrito na raiz T-05`
- **browser:** `none`
- **Depende de:** T-02, T-03
- **Entregáveis**
  - [ ] Script `typecheck` por app e na raiz
  - [ ] `noEmit` / `tsc --noEmit` passando
- **Aceite:** `npm run typecheck` verde.

### T-06 — Vitest na api e na web
- **Tipo / branch:** `chore/T-06`
- **Commit:** `chore(test): configura Vitest com cobertura T-06`
- **browser:** `none`
- **Depende de:** T-02, T-03
- **Entregáveis**
  - [ ] Vitest em `apps/api` e `apps/web`
  - [ ] Provider de cobertura (v8) e relatório configurados; limiar **≥ 90%** pode existir como meta documentada, mas **não deve falhar o job/hook nesta fase** (enforce só em T-44)
  - [ ] Scripts `test` e `test:coverage`
  - [ ] 1 teste exemplo por app (placeholder)
- **Aceite:** `npm run test` e `npm run test:coverage` passam com o placeholder **sem** gate rígido de 90%.

### T-07 — Husky + hooks locais
- **Tipo / branch:** `chore/T-07`
- **Commit:** `chore(tooling): adiciona Husky pre-commit e pre-push T-07`
- **browser:** `none`
- **Depende de:** T-04, T-05, T-06
- **Entregáveis**
  - [ ] Husky instalado
  - [ ] `pre-commit`: lint (+ typecheck se viável em tempo)
  - [ ] `pre-push`: testes unitários (sem enforce de 90% até T-44)
- **Aceite:** hook dispara e bloqueia em falha simulada; passa no estado limpo.

### T-08 — ProblemDetails helper + middleware de erro (api)
- **Tipo / branch:** `chore/T-08`
- **Commit:** `chore(api): padroniza erros ProblemDetails RFC 7807 T-08`
- **browser:** `none`
- **Depende de:** T-02, T-06
- **Objetivo:** Validação HTTP → 400; conflito de estado → 409; ambos `application/problem+json` (constituição).
- **Entregáveis**
  - [ ] Tipo/`buildProblemDetails` no adapter HTTP (suporta status 400 e 409)
  - [ ] Middleware de erro Express
  - [ ] Mensagens de `detail` / `errors[].message` em PT-BR
  - [ ] Teste unitário do builder + teste de integração mínimo (rota dummy de validação → 400)
  - [ ] Smoke opcional de `GET /health` (não exige o mesmo rigor de domínio)
- **Aceite:** resposta de erro de validação tem `type`, `title`, `status`, `detail`; Content-Type problem+json.

### T-09 — GitHub Actions esqueleto (lint, typecheck, unit)
- **Tipo / branch:** `chore/T-09`
- **Commit:** `chore(ci): completa scripts lint typecheck unit no Quality Gate T-09`
- **browser:** `none`
- **Depende de:** T-04, T-05, T-06
- **Nota:** o workflow `.github/workflows/ci.yml` e o Ruleset **Main Quality Gate** já existem (job agregador `Quality Gate`). Esta tarefa liga os scripts reais (`lint` / `typecheck` / `test:coverage`) para o modo scaffold deixar de ser o caminho feliz.
- **Entregáveis**
  - [ ] Scripts raiz `lint`, `typecheck`, `test`, `test:coverage` funcionando nos apps
  - [ ] CI deixa de estar só em modo “apps ausentes” e executa lint/typecheck/unit de verdade
  - [ ] Confirmar check **Quality Gate** verde no PR
- **Aceite:** workflow válido; verde no PR desta tarefa com apps presentes.

### T-10 — Assets estáticos em `apps/web/src/ui/assets` (RN-05)
- **Tipo / branch:** `fix/RN-05`
- **Commit:** `chore(web): adiciona assets do gridmap na pasta UI RN-05`
- **browser:** `scaffold` (opcional: página de preview dos sprites)
- **Depende de:** T-03
- **Entregáveis**
  - [ ] Imagens (ou placeholders SVG/PNG nomeados) para: `grass`, `airport`, `volcano`, `cloud`
  - [ ] Pasta alinhada a RN-05 (`ui/assets` / espelho “UI”)
  - [ ] Export barrel tipado dos assets
- **Aceite:** assets importáveis no web; nomes em inglês nos arquivos.

---

## Fase 1 — Domínio puro (sem HTTP)

> Toda regra abaixo exige **teste unitário Vitest**. Cobertura de domínio tende a ≥ 90% desde cedo.

### T-11 — Value Object `Cell` + distância Manhattan
- **Tipo / branch:** `feat/T-11`
- **Commit:** `feat(domain): adiciona Cell e distância Manhattan T-11`
- **browser:** `none`
- **Depende de:** T-02, T-06
- **Entregáveis**
  - [ ] `Cell` imutável `{ row, col }` com validação de bounds quando aplicável
  - [ ] Função/método `manhattan(a, b)`
  - [ ] Testes: igualdade, distância 0, ortogonal, diagonal (Manhattan = 2), casos extremos
- **Aceite:** domínio puro; zero import de Express.

### T-12 — Constantes de aeroportos e tipos de status
- **Tipo / branch:** `feat/T-12`
- **Commit:** `feat(domain): define aeroportos e status da simulação T-12`
- **browser:** `none`
- **Depende de:** T-11
- **Entregáveis**
  - [ ] Nomes exatos em PT-BR dos 3 aeroportos (spec)
  - [ ] Enum/union `Day0 | Erupting | ActivityEnded | Cleared` (valores serializáveis em inglês no JSON: `day0`, `erupting`, …)
  - [ ] Testes de existência/unicidade dos nomes
- **Aceite:** nomes batem 100% com a spec.

### T-13 — `PlacementPolicy` (células exclusivas + Manhattan ≥ 3) RN-08
- **Tipo / branch:** `fix/RN-08`
- **Commit:** `feat(domain): posiciona aeroportos e vulcão com distância mínima RN-08`
- **browser:** `none`
- **Depende de:** T-11, T-12
- **Entregáveis**
  - [ ] Política que sorteia 4 células distintas em grid `N×N`
  - [ ] Cada aeroporto com `manhattan(airport, volcano) ≥ 3`
  - [ ] Injeção de RNG para testes determinísticos
  - [ ] Limite de tentativas + erro de domínio se esgotar
  - [ ] Testes: exclusividade; distância; N=20; rejeição forçada via RNG mock
- **Aceite:** nunca retorna colocação inválida; testável sem flaky.

### T-14 — Validação de `sideLength` RN-04 + bordas
- **Tipo / branch:** `fix/RN-04`
- **Commit:** `feat(domain): valida lado N do mapa entre 20 e 400 RN-04`
- **browser:** `none`
- **Depende de:** T-11
- **Entregáveis**
  - [ ] Default `40`
  - [ ] Aceita apenas inteiro `20..400`
  - [ ] Erros de domínio com mensagem PT-BR
  - [ ] Testes: 19, 20, 40, 400, 401, 40.5, string coercida inválida, negativo
- **Aceite:** bordas da spec cobertas por unitários.

### T-15 — Sorteio de `activeDays` oculto RN-10
- **Tipo / branch:** `fix/RN-10`
- **Commit:** `feat(domain): sorteia duração ativa sem cobrir o mapa inteiro RN-10`
- **browser:** `none`
- **Depende de:** T-11, T-13
- **Entregáveis**
  - [ ] `activeDays ∈ [1, maxSafe]` (nunca ≤ 0)
  - [ ] `maxSafe = maxManhattan(vulcão → cantos) − 1` — maior inteiro cujo raio máximo **ainda não** cobre 100% das células **exceto o vulcão** (plano D7)
  - [ ] RNG injetável
  - [ ] Testes de limites; com o valor sorteado pelo menos uma célula não-vulcão permanece sem cinza no raio máximo
- **Aceite:** unitários provam RN-10; valor nunca vaza em serialização (serialização virá depois — aqui só domínio).

### T-16 — `AshExpansion` (raio = max(0, d-1)) RN-06, RF-04, RF-05
- **Tipo / branch:** `feat/RF-04`
- **Commit:** `feat(domain): calcula expansão ortogonal das cinzas RF-04 RF-05 RN-06`
- **browser:** `none`
- **Depende de:** T-11
- **Entregáveis**
  - [ ] Células com `0 < manhattan ≤ max(0, d - 1)` enquanto ativo (plano D4)
  - [ ] Vulcão **não** conta como nuvem
  - [ ] Só 4 direções (implícito via Manhattan no grid)
  - [ ] Testes tabela: dia 0/1 sem cinzas; dia 2 = adjacentes; dia 3 = anel 2; bounds do mapa
- **Aceite:** casos da spec Dia 1 / Dia 2 cobertos.

### T-17 — Cinzas vs ciclo de vida `activeDays` (RF-05..07, D6)
- **Tipo / branch:** `feat/RF-06`
- **Commit:** `feat(domain): congela e dissipa cinzas conforme ciclo do vulcão RF-06 RF-07`
- **browser:** `none`
- **Depende de:** T-15, T-16
- **Entregáveis**
  - [ ] `1 ≤ d ≤ activeDays`: expansão conforme T-16
  - [ ] `d === activeDays + 1`: mesmas cinzas do último dia ativo (sem expandir)
  - [ ] `d ≥ activeDays + 2`: conjunto vazio
  - [ ] `activeDays` mínimo 1 (não há caso 0); testes com `activeDays = 1` (erupção mínima: Dia 1 ativo sem cinzas → Dia 2 encerrado congelado → Dia 3 cleared)
  - [ ] Testes parametrizados dia × activeDays × expectativa
- **Aceite:** tabela D6 verde nos unitários.

### T-18 — `AlertForecast` preventivo RN-07, RN-09, RF-03
- **Tipo / branch:** `feat/RF-03`
- **Commit:** `feat(domain): calcula alerta preventivo geométrico RF-03 RN-09`
- **browser:** `none`
- **Depende de:** T-11, T-12
- **Entregáveis**
  - [ ] Dia 0 → lista de alerts vazia
  - [ ] Em `erupting`: `dayAffected = manhattan + 1`; `daysUntil = max(0, dayAffected - currentDay)`; `affected` = nuvem na célula (RN-07)
  - [ ] Countdown geométrico **independente** de `activeDays` enquanto erupting (RN-09)
  - [ ] Em `activityEnded` / `cleared`: **sem** countdown; outcome `affected` | `notAffected` por aeroporto
  - [ ] Testes: Dia 0 vazio; dias restantes no Dia 1; pós-fim sem daysUntil enganoso; não usa duração oculta no serializer público
- **Aceite:** unitários cobrem RN-09 completo (incl. pós-encerramento).

### T-19 — Entidade `Simulation` (advance/rewind/status/controls) RN-01, RN-02
- **Tipo / branch:** `fix/RN-01`
- **Commit:** `feat(domain): implementa Simulation com advance rewind e guards RN-01 RN-02`
- **browser:** `none`
- **Depende de:** T-13..T-18
- **Entregáveis**
  - [ ] Entidade rica (não anêmica): `advance()`, `rewind()`, `forecast()`, `ashCells()`, `controls()`, `messages()` / status
  - [ ] `currentDay ∈ [0, activeDays + 2]`
  - [ ] `canRewind` false no Dia 0; `canAdvance` false no último dia permitido
  - [ ] Status derivado: day0 / erupting / activityEnded / cleared
  - [ ] Mensagens de domínio em PT-BR (alerta, encerramento, voos liberados) — **sem** duplicar boas-vindas da tela RF-01 (plano D13)
  - [ ] Testes: não volta antes de 0; não avança além do fim; transição de status; activeDays oculto no objeto mas serialização pública será filtrada no adapter
- **Aceite:** todas RN-01/02 + ciclo RF-02..07 exercitados sem HTTP.

### T-20 — Factory `createSimulation(sideLength, rng)` RF-02
- **Tipo / branch:** `feat/RF-02`
- **Commit:** `feat(domain): cria simulação Dia 0 com colocação e duração RF-02`
- **browser:** `none`
- **Depende de:** T-14, T-15, T-19
- **Entregáveis**
  - [ ] Cria id UUID, day 0, placement, activeDays, airports nomeados
  - [ ] Testes de integração de domínio (factory + advance até cleared) com RNG fixo
- **Aceite:** um teste “filme” completo do domínio Dia 0 → dissipação.

---

## Fase 2 — Application + Adapters HTTP

### T-21 — Porta `SimulationStore` + `InMemorySimulationStore`
- **Tipo / branch:** `feat/T-21`
- **Commit:** `feat(api): adiciona store em memória da simulação T-21`
- **browser:** `none`
- **Depende de:** T-20
- **Entregáveis**
  - [ ] Interface da porta (save/get/delete)
  - [ ] Adapter Map em memória
  - [ ] Testes unitários do store
- **Aceite:** get após save; get inexistente trata erro de domínio/aplicação.

### T-22 — Use cases: Create / Get / Advance / Rewind / Restart
- **Tipo / branch:** `feat/T-22`
- **Commit:** `feat(api): implementa casos de uso da simulação T-22`
- **browser:** `none`
- **Depende de:** T-21, T-19
- **Entregáveis**
  - [ ] `CreateSimulation`, `GetSimulation`, `AdvanceDay`, `RewindDay`, `RestartSimulation`
  - [ ] Sem lógica de regra nos use cases além de orquestração
  - [ ] Testes unitários dos use cases com store fake
- **Aceite:** advance/rewind respeitam guards; restart invalida/remove sessão atual.

### T-23 — DTO público + serializer que **nunca** expõe `activeDays` RF-08, RN-09
- **Tipo / branch:** `feat/RF-08`
- **Commit:** `feat(api): serializa SimulationView sem activeDays RF-08 RN-09`
- **browser:** `none`
- **Depende de:** T-22
- **Entregáveis**
  - [ ] Shape do plano (`id`, `sideLength`, `currentDay`, `status`, `volcano`, `airports`, `ashCells`, `alerts`, `messages`, `controls`)
  - [ ] Dia 0: `alerts: []`, `messages` sem texto de boas-vindas duplicado
  - [ ] Pós-fim: alerts sem countdown geométrico (outcome atingido/não atingido)
  - [ ] Teste explícito: JSON.stringify(view) não contém `activeDays`
  - [ ] Payload compacto: `ashCells` como lista (D11)
- **Aceite:** contrato do plano; vazamento de duração = falha de teste.

### T-24 — `POST /api/v1/simulations` RF-01, RN-04
- **Tipo / branch:** `feat/RF-01`
- **Commit:** `feat(api): endpoint cria simulação com sideLength RF-01`
- **browser:** `none`
- **Depende de:** T-08, T-23
- **Entregáveis**
  - [ ] Body opcional `{ sideLength }`; default 40
  - [ ] 201 + DTO
  - [ ] 400 ProblemDetails para N inválido (PT-BR)
  - [ ] Teste de integração do endpoint (constituição: todo endpoint ≥ 1)
- **Aceite:** integração cobre happy path + N=19 + N=401.

### T-25 — `GET /api/v1/simulations/:id`
- **Tipo / branch:** `feat/T-25`
- **Commit:** `feat(api): endpoint obtém estado da simulação T-25`
- **browser:** `none`
- **Depende de:** T-24
- **Entregáveis**
  - [ ] 200 DTO atual
  - [ ] 404 ProblemDetails se id inexistente
  - [ ] Teste de integração
- **Aceite:** get após create retorna mesmo id/day0.

### T-26 — `POST /api/v1/simulations/:id/advance` RF-03..07
- **Tipo / branch:** `feat/RF-05`
- **Commit:** `feat(api): endpoint avança um dia da simulação RF-05`
- **browser:** `none`
- **Depende de:** T-25
- **Entregáveis**
  - [ ] Avança 1 dia; atualiza ashes/alerts/messages/status/controls
  - [ ] **409** ProblemDetails se `!canAdvance` (transição ilegal); **400** só para request malformado
  - [ ] Teste de integração: Dia 0→1 (erupção, sem cinzas, alerts); 0→2 primeiras cinzas; avanço até bloqueio (409)
- **Aceite:** asserções alinhadas a RF-03/04/06/07 sem expor activeDays.

### T-27 — `POST /api/v1/simulations/:id/rewind` RN-01
- **Tipo / branch:** `fix/RN-01-api`
- **Commit:** `feat(api): endpoint volta um dia da simulação RN-01`
- **browser:** `none`
- **Depende de:** T-26
- **Entregáveis**
  - [ ] Volta 1 dia; estado recalculado
  - [ ] **409** no Dia 0 (transição ilegal); **400** só request malformado
  - [ ] Teste de integração advance+rewind
- **Aceite:** rewind restaura ashes/alerts do dia anterior.

### T-28 — `POST /api/v1/simulations/:id/restart` RN-03
- **Tipo / branch:** `fix/RN-03`
- **Commit:** `feat(api): endpoint reinicia sessão da simulação RN-03`
- **browser:** `none`
- **Depende de:** T-25
- **Entregáveis**
  - [ ] Invalida/remove simulação atual; cliente cria nova via POST
  - [ ] Resposta **204 No Content**
  - [ ] Teste de integração: após restart, GET antigo → 404; novo POST funciona
- **Aceite:** RN-03 coberto na API.

### T-29 — CORS e proxy de dev para o web consumir a API
- **Tipo / branch:** `chore/T-29`
- **Commit:** `chore(dev): configura CORS e proxy Vite para API T-29`
- **browser:** `scaffold`
- **Depende de:** T-03, T-24
- **Entregáveis**
  - [ ] CORS na api para origem do Vite
  - [ ] `proxy` no Vite `/api` → api
  - [ ] Variável `VITE_API_BASE_URL` documentada
- **Aceite:** browser consegue `fetch('/api/v1/...')` sem erro de CORS em dev.

---

## Fase 3 — UI mínima (evolução visível no browser)

> A partir daqui cada merge deve deixar algo **visível** e utilizável no browser.
>
> **Gate perf inline (obrigatório):** com T-46 na `main`, toda tarefa `browser:feature` desta fase e seguintes mede no Chrome DevTools MCP os cenários que tocou (ver periodicidade no `plan.md`) e registra pass/fail em `docs/perf/<ID>.md`. Orçamentos agressivos (ex.: LCP N=40 ≤ 1.5 s, INP ≤ 100 ms).

### T-30 — Cliente HTTP tipado + mapeamento ProblemDetails
- **Tipo / branch:** `feat/T-30`
- **Commit:** `feat(web): adiciona cliente HTTP tipado da simulação T-30`
- **browser:** `none` (infra)
- **Depende de:** T-29, T-23
- **Entregáveis**
  - [ ] `infrastructure/api` com create/get/advance/rewind/restart
  - [ ] Tipos espelhando o DTO
  - [ ] Erro de API → mensagem PT-BR a partir de ProblemDetails
  - [ ] Testes unitários do parser de erro (mock fetch)
- **Aceite:** zero regra de expansão no cliente.

### T-31 — ViewModel da boas-vindas + formulário `N` RF-01, RN-04
- **Tipo / branch:** `feat/RF-01-ui`
- **Commit:** `feat(web): tela de boas-vindas pede lado N do mapa RF-01`
- **browser:** `feature`
- **Depende de:** T-30
- **Entregáveis**
  - [ ] View de boas-vindas em PT-BR
  - [ ] Input do lado `N`, default 40, validação client-side alinhada a 20..400 (UX; fonte da verdade continua API)
  - [ ] ViewModel: loading, erro, submit → `POST /simulations`
  - [ ] Após sucesso, navega/estado para mapa Dia 0
  - [ ] Teste unitário do ViewModel (validação / mapeamento de erro)
- **Aceite:** no browser: mensagem de boas-vindas + pedir N; N inválido mostra erro PT-BR.

### T-32 — Gridmap Dia 0 com assets RF-02, RN-05
- **Tipo / branch:** `feat/RF-02-ui`
- **Commit:** `feat(web): renderiza gridmap Dia 0 com aeroportos e vulcão RF-02`
- **browser:** `feature`
- **Depende de:** T-31, T-10
- **Entregáveis**
  - [ ] Render do mapa `N×N` (CSS grid para N≤~60; preparar abstração para canvas depois)
  - [ ] Células: grass; overlay airport/volcano conforme DTO
  - [ ] Indicador “Dia 0” e status
  - [ ] Não calcula posições localmente
- **Aceite:** browser mostra três aeroportos + vulcão em células distintas após criar simulação.

### T-33 — Controles avançar / voltar / estados desabilitados RN-01, RN-02
- **Tipo / branch:** `feat/RF-02-controls`
- **Commit:** `feat(web): botões avançar e voltar dia ligados à API RF-02`
- **browser:** `feature`
- **Depende de:** T-32, T-26, T-27
- **Entregáveis**
  - [ ] Botões respeitam `controls.canAdvance` / `canRewind`
  - [ ] No Dia 0, voltar desabilitado
  - [ ] Clique chama API e re-renderiza dia/cinzas
  - [ ] Loading/erro no ViewModel
- **Aceite:** browser: Dia 0→1 vulcão em erupção sem cinzas; Dia 1→2 primeiras cinzas N/S/L/O.

### T-34 — Botão reiniciar → volta à escolha de `N` RN-03
- **Tipo / branch:** `fix/RN-03-ui`
- **Commit:** `feat(web): reinicia simulação e volta à escolha do mapa RN-03`
- **browser:** `feature`
- **Depende de:** T-33, T-28
- **Entregáveis**
  - [ ] Botão reiniciar visível (`canRestart`)
  - [ ] Chama restart + limpa estado local + tela de boas-vindas
  - [ ] Novo N cria nova simulação
- **Aceite:** fluxo completo reinício no browser.

### T-35 — Renderização de nuvens de cinza RF-04, RF-05
- **Tipo / branch:** `feat/RF-05-ui`
- **Commit:** `feat(web): desenha células de cinza a partir de ashCells RF-05`
- **browser:** `feature`
- **Depende de:** T-33, T-10
- **Entregáveis**
  - [ ] Overlay `cloud` nas células de `ashCells`
  - [ ] Precedência visual documentada (ex.: cloud sobre grass; airport/volcano legíveis se coincidir ash+airport)
  - [ ] Sem cálculo local de expansão
- **Aceite:** ao avançar dias no browser, nuvens crescem ortogonalmente.

---

## Fase 4 — Alertas, mensagens e estados finais

### T-36 — Painel de alerta preventivo RF-03, RN-09
- **Tipo / branch:** `feat/RF-03-ui`
- **Commit:** `feat(web): exibe alerta preventivo com dias restantes RF-03`
- **browser:** `feature`
- **Depende de:** T-33
- **Entregáveis**
  - [ ] Em `erupting`: painel lista os 3 aeroportos + `daysUntilAffected` + flag afetado
  - [ ] Dia 0: sem painel de countdown (alerts vazios)
  - [ ] Em `activityEnded`/`cleared`: mostra atingido / não atingido **sem** countdown
  - [ ] Textos PT-BR
  - [ ] Atualiza a cada advance/rewind
  - [ ] Não mostra duração do vulcão
- **Aceite:** no Dia 1 o alerta aparece; contagem regride ao avançar; pós-fim sem daysUntil enganoso.

### T-37 — Mensagens de encerramento e voos liberados RF-06, RF-07
- **Tipo / branch:** `feat/RF-06-ui`
- **Commit:** `feat(web): mostra encerramento da erupção e liberação de voos RF-06 RF-07`
- **browser:** `feature`
- **Depende de:** T-36, T-35
- **Entregáveis**
  - [ ] Consome `messages` / `status` do DTO
  - [ ] Activity ended: cinzas congeladas + mensagem
  - [ ] Cleared: sem cinzas + voos liberados
  - [ ] Advance desabilita no fim (RN-02)
- **Aceite:** operador consegue avançar no browser até ver encerramento e depois dissipação.

### T-38 — Erupção curta / nenhum aeroporto atingido (borda)
- **Tipo / branch:** `test/T-38`
- **Commit:** `test(domain): cobre erupção curta sem atingir aeroportos T-38`
- **browser:** `partial` (se houver seed/devtool; senão none + garantia via testes)
- **Depende de:** T-20, T-26
- **Entregáveis**
  - [ ] Testes domínio/API com RNG forçando `activeDays` pequeno
  - [ ] Garante mensagens corretas e alerts preventivos ainda presentes enquanto aplicável
- **Aceite:** borda da spec “erupção pequena” verde.

### T-39 — Performance de grid alto N (canvas ou virtualização) D12
- **Tipo / branch:** `chore/T-39`
- **Commit:** `perf(web): renderiza grid grande sem travar o browser T-39`
- **browser:** `feature`
- **Depende de:** T-35
- **Entregáveis**
  - [ ] Para N alto (ex. ≥ 80 ou 100), usar canvas/virtualização
  - [ ] N=40 permanece nítido
  - [ ] Smoke manual N=200 (medição formal DevTools MCP em T-49)
- **Aceite:** criar mapa N=200 no browser não congela a UI de forma inviável (gate numérico em T-49).

---

## Fase 5 — E2E, Sonar e gates finais

### T-40 — Playwright setup + primeiro E2E feliz
- **Tipo / branch:** `chore/T-40`
- **Commit:** `chore(e2e): configura Playwright e fluxo feliz Dia 0 a Dia 2 T-40`
- **browser:** `feature` (via Playwright)
- **Depende de:** T-37, T-09
- **Entregáveis**
  - [ ] Playwright no repo
  - [ ] Sobe api+web (webServer ou script)
  - [ ] E2E: boas-vindas → N=40 → mapa → advance Dia 1 (alerta, sem cinza) → Dia 2 (cinzas)
- **Aceite:** `npm run test:e2e` verde localmente.

### T-41 — E2E bordas: N inválido, rewind Dia 0, reinício, até dissipação
- **Tipo / branch:** `test/T-41`
- **Commit:** `test(e2e): cobre bordas de validação navegação e reinício T-41`
- **browser:** `feature`
- **Depende de:** T-40, T-34
- **Entregáveis**
  - [ ] N=19 / não-inteiro → erro PT-BR
  - [ ] Voltar no Dia 0 permanece desabilitado
  - [ ] Reinício volta ao formulário
  - [ ] Avançar até mensagem de voos liberados usando seed de `activeDays` **somente em ambiente de teste** (plano); N controlado
- **Aceite:** suíte E2E cobre critérios de aceite principais da spec.

### T-42 — CI: job E2E no GitHub Actions
- **Tipo / branch:** `chore/T-42`
- **Commit:** `chore(ci): executa Playwright no pipeline T-42`
- **browser:** `none`
- **Depende de:** T-40, T-09
- **Entregáveis**
  - [ ] Job E2E no workflow
  - [ ] Upload de artifacts de falha (trace/screenshot)
- **Aceite:** PR vermelho se E2E falhar.

### T-43 — SonarCloud no CI
- **Tipo / branch:** `chore/T-43`
- **Commit:** `chore(ci): integra SonarCloud para qualidade e segurança T-43`
- **browser:** `none`
- **Depende de:** T-09, T-06
- **Entregáveis**
  - [ ] `sonar-project.properties` (ou action oficial)
  - [ ] Análise de dívida, smells, vulns, duplicação
  - [ ] Secrets documentados no README (sem commitar tokens)
- **Aceite:** análise roda no CI; Quality Gate configurado conforme conta Sonar.

### T-44 — Gate de cobertura ≥ 90% enforce no CI
- **Tipo / branch:** `chore/T-44`
- **Commit:** `chore(ci): falha o build se cobertura unitária ficar abaixo de 90% T-44`
- **browser:** `none`
- **Depende de:** T-06, T-20, T-22
- **Entregáveis**
  - [ ] Threshold 90% **passa a falhar** o job (e alinhar Husky pre-push se aplicável)
  - [ ] Relatório de cobertura publicado (artifact ou Sonar)
- **Aceite:** baixar artificialmente cobertura quebra o CI (provado uma vez, revertido) ou validação por config explícita.

### T-45 — Polish visual final + README de execução
- **Tipo / branch:** `chore/T-45`
- **Commit:** `chore(web): polimento visual e documentação de execução T-45`
- **browser:** `feature`
- **Depende de:** T-37, T-39, T-50
- **Entregáveis**
  - [x] Hierarquia visual clara: mapa, dia, alertas, controles (sem inventar auth/mobile)
  - [x] README: como rodar api/web/testes/CI + Chrome DevTools MCP / orçamentos
  - [x] Checklist dos critérios de aceite da spec marcada como coberta
- **Aceite:** operador percorre o fluxo completo só pelo browser após `main` atualizada.

---

## Fase 6 — Performance (Chrome DevTools MCP)

> Orçamentos: ver tabela no `plan.md`. Evidência = trace/insights do MCP. Falha de orçamento = corrigir UI/API ou ajustar orçamento no plano com justificativa (commit separado).

### T-46 — Setup Chrome DevTools MCP + runbook de medição RF-09
- **Tipo / branch:** `chore/T-46`
- **Commit:** `chore(perf): documenta Chrome DevTools MCP e orçamentos T-46`
- **browser:** `scaffold`
- **Depende de:** T-03, T-09
- **Entregáveis**
  - [ ] Documentação no README: instalar/configurar `chrome-devtools-mcp` no Cursor (`.cursor/mcp.json` ou equivalente)
  - [ ] Runbook: subir api+web → navegar → `performance_start_trace` → `performance_analyze_insight` → anotar LCP/INP/CLS
  - [ ] Pasta `docs/perf/` (ou equivalente) com template de relatório pass/fail vs orçamentos do plano
  - [ ] Script npm opcional `perf:ready` que só valida que api/web sobem (não substitui o MCP)
- **Aceite:** agente do loop consegue seguir o runbook sem inventar ferramenta; orçamentos citados batem com o plano.

### T-47 — Checkpoint perf N=40 (mapa + controles) RF-09, RN-11
- **Tipo / branch:** `perf/T-47`
- **Commit:** `perf(web): valida Core Web Vitals N=40 via DevTools MCP T-47`
- **browser:** `feature`
- **Depende de:** T-33, T-46
- **Entregáveis**
  - [ ] Medir boas-vindas (LCP ≤ 1.5 s) e Dia 0 N=40 (LCP ≤ 1.5 s, CLS ≤ 0.05)
  - [ ] Medir interação avançar dia (INP ≤ 100 ms; long task ≤ 100 ms) em N=40
  - [ ] Relatório em `docs/perf/T-47.md` (pass/fail + números; mediana de 3 traces se na borda)
  - [ ] Se falhar: correção no mesmo PR **ou** PR `perf`/`fix` imediato antes de seguir o loop
- **Aceite:** orçamentos N=40 agressivos do plano verdes no Chrome DevTools MCP.

### T-48 — Checkpoint perf com cinzas + alertas RF-09
- **Tipo / branch:** `perf/T-48`
- **Commit:** `perf(web): valida interação com cinzas e alertas via DevTools MCP T-48`
- **browser:** `feature`
- **Depende de:** T-37, T-47
- **Entregáveis**
  - [ ] Trace após vários advances com `ashCells` visíveis (N=40)
  - [ ] INP/long task no advance; LCP/CLS estáveis no painel de alertas
  - [ ] Relatório `docs/perf/T-48.md`
- **Aceite:** orçamentos de interação N=40 ainda verdes com nuvens + alertas.

### T-49 — Checkpoint perf N=200 (canvas/virtualização) RF-09, D12
- **Tipo / branch:** `perf/T-49`
- **Commit:** `perf(web): valida grid N=200 via DevTools MCP T-49`
- **browser:** `feature`
- **Depende de:** T-39, T-48
- **Entregáveis**
  - [ ] Create N=200 + paint útil dentro do orçamento (≤ **2.5 s** LCP/first paint útil)
  - [ ] Advance 1 dia ≤ **300 ms** até UI estável; sem freeze > **500 ms**
  - [ ] Relatório `docs/perf/T-49.md`
- **Aceite:** orçamentos N=200 do plano verdes.

### T-50 — Gate final de performance RF-09, RN-11
- **Tipo / branch:** `perf/T-50`
- **Commit:** `perf(web): gate final de performance DevTools MCP T-50`
- **browser:** `feature`
- **Depende de:** T-49, T-41
- **Entregáveis**
  - [ ] Reexecutar cenários T-47 + T-49 (regressão)
  - [ ] Confirmar zero erros JS não tratados nos cenários
  - [ ] Resumo consolidado `docs/perf/FINAL.md` linkado no README
  - [ ] Se Sonar/CI tiver placeholder de perf, atualizar nota (medição MCP continua sendo a fonte da verdade de CWV)
- **Aceite:** consolidado verde; desbloqueia T-45.

---

## Ordem estrita do loop

Execute **nesta ordem** (topo → base). Não pule dependências.

| # | ID | Branch sugerida | Browser |
|---|----|-----------------|---------|
| 1 | T-01 | `chore/T-01` | none |
| 2 | T-02 | `chore/T-02` | none |
| 3 | T-03 | `chore/T-03` | scaffold |
| 4 | T-04 | `chore/T-04` | none |
| 5 | T-05 | `chore/T-05` | none |
| 6 | T-06 | `chore/T-06` | none |
| 7 | T-07 | `chore/T-07` | none |
| 8 | T-08 | `chore/T-08` | none |
| 9 | T-09 | `chore/T-09` | none |
| 10 | T-10 | `fix/RN-05` | scaffold |
| 11 | T-46 | `chore/T-46` | scaffold |
| 12 | T-11 | `feat/T-11` | none |
| 13 | T-12 | `feat/T-12` | none |
| 14 | T-13 | `fix/RN-08` | none |
| 15 | T-14 | `fix/RN-04` | none |
| 16 | T-15 | `fix/RN-10` | none |
| 17 | T-16 | `feat/RF-04` | none |
| 18 | T-17 | `feat/RF-06` | none |
| 19 | T-18 | `feat/RF-03` | none |
| 20 | T-19 | `fix/RN-01` | none |
| 21 | T-20 | `feat/RF-02` | none |
| 22 | T-21 | `feat/T-21` | none |
| 23 | T-22 | `feat/T-22` | none |
| 24 | T-23 | `feat/RF-08` | none |
| 25 | T-24 | `feat/RF-01` | none |
| 26 | T-25 | `feat/T-25` | none |
| 27 | T-26 | `feat/RF-05` | none |
| 28 | T-27 | `fix/RN-01-api` | none |
| 29 | T-28 | `fix/RN-03` | none |
| 30 | T-29 | `chore/T-29` | scaffold |
| 31 | T-30 | `feat/T-30` | none |
| 32 | T-31 | `feat/RF-01-ui` | **feature** |
| 33 | T-32 | `feat/RF-02-ui` | **feature** |
| 34 | T-33 | `feat/RF-02-controls` | **feature** |
| 35 | T-47 | `perf/T-47` | **feature** |
| 36 | T-34 | `fix/RN-03-ui` | **feature** |
| 37 | T-35 | `feat/RF-05-ui` | **feature** |
| 38 | T-36 | `feat/RF-03-ui` | **feature** |
| 39 | T-37 | `feat/RF-06-ui` | **feature** |
| 40 | T-48 | `perf/T-48` | **feature** |
| 41 | T-38 | `test/T-38` | partial |
| 42 | T-39 | `chore/T-39` | **feature** |
| 43 | T-49 | `perf/T-49` | **feature** |
| 44 | T-40 | `chore/T-40` | feature |
| 45 | T-41 | `test/T-41` | feature |
| 46 | T-42 | `chore/T-42` | none |
| 47 | T-43 | `chore/T-43` | none |
| 48 | T-44 | `chore/T-44` | none |
| 49 | T-50 | `perf/T-50` | **feature** |
| 50 | T-45 | `chore/T-45` | **feature** |
| 51 | T-51 | `chore/T-51` | none |
| 52 | T-52 | `chore/T-52` | none |
| 53 | T-53 | `chore/T-53` | none |
| 54 | T-54 | `fix/T-54` | none |
| 55 | T-55 | `refactor/T-55` | none |
| 56 | T-56 | `test/T-56` | none |
| 57 | T-57 | `test/T-57` | none |
| 58 | T-58 | `chore/T-58` | none |
| 59 | T-59 | `chore/T-59` | none |
| 60 | T-60 | `chore/T-60` | none |

---

## Fase 7 — Sonar remediação (Security A / 100% / 0%)

Protocolo idêntico à seção “Protocolo do loop”: uma tarefa = um PR; após merge, iniciar a próxima imediatamente. **Não** pausar para confirmação. Encerrar só com `docs/SONAR_ACCEPTANCE.md` verde.

### T-51 — Constituição e docs (meta 100%/0%/A)
- **Tipo / branch:** `chore/T-51`
- **Commit:** `chore(docs): eleva metas Sonar e cobertura na constituição T-51`
- **browser:** `none`
- **Depende de:** T-45
- **Objetivo:** Commit separado de governança: cobertura unitária **100%**; Security rating **A**; densidade de linhas duplicadas **0%**.
- **Entregáveis**
  - [ ] `specs/constitution.md` (CICD / Qualidade)
  - [ ] Espelhar em `specs/plan.md` e `docs/QUALITY_GATE.md`
  - [ ] Comentários em `sonar-project.properties`
- **Não fazer:** mudar código de produto.
- **Aceite:** docs alinhados à meta; sem alteração de apps.

### T-52 — Docs CI / marker (Vitest 100% só no fim de T-57)
- **Tipo / branch:** `chore/T-52`
- **Commit:** `chore(T-52): alinhar docs CI à meta Sonar 100%/0%/A`
- **browser:** `none`
- **Depende de:** T-51
- **Objetivo:** Documentar meta no CI/marker; **manter** floor Vitest ≥ 90% até T-57.
- **Entregáveis**
  - [ ] `.github/coverage-enforce` + comentários em `ci.yml`
  - [ ] Comentários nos `vitest.config.ts` (thresholds ainda 90%)
- **Aceite:** pipeline continua verde com limiar 90%; docs apontam transição para 100% em T-57.

### T-53 — Regra de loop + pilha T-51…T-60
- **Tipo / branch:** `chore/T-53`
- **Commit:** `chore(T-53): estende loop operacional até T-60 Sonar`
- **browser:** `none`
- **Depende de:** T-52
- **Objetivo:** Append desta fase em `specs/tasks.md` e atualizar `.cursor/rules/task-loop.mdc` até **T-60**.
- **Aceite:** regra e tabela de ordem apontam T-51…T-60; encerramento via `docs/SONAR_ACCEPTANCE.md`.

### T-54 — Security A (`simulationApi`)
- **Tipo / branch:** `fix/T-54`
- **Commit:** `fix(web): sanitiza simulationApi contra CSRF/traversal T-54`
- **browser:** `none`
- **Depende de:** T-53
- **Objetivo:** Eliminar as 2 issues de segurança no cliente HTTP (paths fixos, UUID, encode, URL allowlist).
- **Aceite:** testes cobrem id malicioso e URL segura; Sonar deixa de reportar as vulns (ou Security **A** após reanálise).

### T-55 — Duplicação → 0% (`packages/contracts`)
- **Tipo / branch:** `refactor/T-55`
- **Commit:** `refactor(contracts): extrai DTOs compartilhados e remove duplicação T-55`
- **browser:** `none`
- **Depende de:** T-54
- **Objetivo:** Workspace `@airport-cloud-coverage/contracts` com `ProblemDetails` / DTO de simulação; API e web consomem; fixtures DRY.
- **Não fazer:** mover regra de negócio para o frontend (RF-08).
- **Aceite:** `Duplicated Lines (%)` overall **0.0%** no Sonar (ou caminho claro após análise).

### T-56 — Cobertura API → 100%
- **Tipo / branch:** `test/T-56`
- **Commit:** `test(api): fecha cobertura unitária em 100% T-56`
- **browser:** `none`
- **Depende de:** T-55
- **Objetivo:** Cobrir `rng`, ramo 500 de `errorMiddleware`, bootstrap `main` / `createServer`, ramos LCOV faltantes.
- **Aceite:** LCOV API lines/statements/functions/branches **100%**.

### T-57 — Cobertura Web → 100% + thresholds Vitest
- **Tipo / branch:** `test/T-57`
- **Commit:** `test(web): cobertura 100% e thresholds Vitest 100% T-57`
- **browser:** `none`
- **Depende de:** T-56
- **Objetivo:** Incluir `views/` no coverage; testes de views/`simulationApi`; **ativar** thresholds Vitest **100%** (api + web).
- **Aceite:** LCOV web 100%; `npm run test:coverage` na raiz verde com limiar 100%.

### T-58 — Quality Gate SonarCloud (UI) — humano
- **Tipo / branch:** `chore/T-58`
- **Commit:** `chore(docs): runbook Quality Gate Sonar 100%/0%/A T-58`
- **browser:** `none`
- **Depende de:** T-57
- **Objetivo:** Documentar runbook; **humano** configura QG customizado na UI Sonar (Coverage ≥ 100%, Dup = 0%, Security = A).
- **Aceite:** checklist em `docs/QUALITY_GATE.md` com evidência (screenshot/link) após configuração humana.

### T-59 — Reanálise e verificação do painel
- **Tipo / branch:** `chore/T-59`
- **Commit:** `chore(T-59): verifica painel Sonar Security A / 100% / 0%`
- **browser:** `none`
- **Depende de:** T-58
- **Objetivo:** Garantir scan na `main`; comparar painel. Se falhar métrica → tarefa corretiva (`fix/T-59a` / `test/T-59b`) no mesmo loop.
- **Aceite:** painel overall Security **A**, Coverage **100%**, Duplications **0%**.

### T-60 — Aceite Sonar
- **Tipo / branch:** `chore/T-60`
- **Commit:** `chore(docs): registra aceite Sonar Security A cobertura 100% T-60`
- **browser:** `none`
- **Depende de:** T-59
- **Objetivo:** Criar `docs/SONAR_ACCEPTANCE.md`; atualizar README se necessário; **encerrar o loop**.
- **Aceite:** checklist preenchido; loop encerrado.

---

## Rastreabilidade requisito → tarefas

| Requisito | Tarefas |
|-----------|---------|
| RF-01 | T-24, T-31 |
| RF-02 | T-13, T-20, T-32, T-33 |
| RF-03 | T-18, T-26, T-36 |
| RF-04 | T-16, T-26, T-35 |
| RF-05 | T-16, T-17, T-26, T-35 |
| RF-06 | T-17, T-19, T-26, T-37 |
| RF-07 | T-17, T-19, T-26, T-37 |
| RF-08 | T-23..T-28, T-30 (UI sem regra) |
| RF-09 | T-46, T-47, T-48, T-49, T-50 (+ T-39 como implementação) |
| RN-01 | T-19, T-27, T-33 |
| RN-02 | T-19, T-26, T-33, T-37 |
| RN-03 | T-28, T-34 |
| RN-04 | T-14, T-24, T-31 |
| RN-05 | T-10, T-32, T-35 |
| RN-06 | T-16 |
| RN-07 | T-18, T-36 |
| RN-08 | T-13 |
| RN-09 | T-18, T-23, T-36 |
| RN-10 | T-15 |
| RN-11 | T-46..T-50 |
| Constituição CI/qualidade | T-04..T-09, T-40..T-44, T-51..T-60 |
| Arquitetura hexagonal/MVVM | T-02, T-03, T-11..T-30 |
| Sonar Security A / cov 100% / dup 0% | T-51..T-60 |

---

## Notas para o agente em modo loop

1. **Uma tarefa = um PR mergeado.** Não agrupar T-xx.
2. Se o plano conflitar com a constituição, **siga a constituição** e ajuste só o necessário na tarefa atual (gov. da constitution).
3. Após T-03, mantenha `apps/web` sempre buildando; após T-31, preferir demos manuais no browser a cada merge de UI.
4. Não implementar cálculo de cinzas/alerta no frontend em hipótese alguma (RF-08 / risco do plano).
5. Commits e branches sempre com identificador (`T-xx` / `RF-xx` / `RN-xx`) conforme constituição (`perf/` permitido para checkpoints).
6. **Toda** `browser:feature` (após T-46) = gate inline DevTools MCP no mesmo PR. `perf/T-47`…`T-50` = checkpoints profundos (não dispensam o inline).
7. Usar **Chrome DevTools MCP** de verdade (não “passar no olho”). Sem relatório pass/fail, a tarefa não fecha.
8. Orçamentos agressivos do plano (LCP ≤ 1.5 s em N=40, INP ≤ 100 ms, etc.). Na borda, repetir 3 traces; só então propor afrouxar o plano com evidência.
9. Após T-45, o loop **continua** na Fase 7 (T-51…T-60). Encerrar **somente** com painel Sonar overall Security **A**, Coverage **100%**, Duplications **0%**, Vitest 100%, e `docs/SONAR_ACCEPTANCE.md` preenchido.
