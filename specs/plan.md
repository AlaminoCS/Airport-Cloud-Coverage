# Plano técnico

## Contexto

Plataforma de simulação vulcânica em grid `N×N` (padrão 40) para um operador emitir alertas preventivos. O backend é dono do estado e das regras (posicionamento, duração oculta, expansão ortogonal das cinzas, previsão geométrica). A UI só consome a API e renderiza o mapa/alertas.

Escopo excluído: auth, banco, relatórios e mobile. Estado da simulação vive em memória por sessão.

Desempenho é requisito de primeira classe (RF-09 / RN-11 / constituição): grids grandes não podem degradar a operação; orçamentos são medidos periodicamente com **Chrome DevTools MCP**.

---

## Arquitetura

### Visão geral

```
┌─────────────────────────────┐     HTTP/JSON      ┌──────────────────────────────────┐
│  Frontend (React/Vite)      │ ◄────────────────► │  Backend (Node/Express)          │
│  View → ViewModel → API     │                    │  Adapter → Application → Domain  │
└─────────────────────────────┘                    └──────────────────────────────────┘
```

### Backend — Hexagonal / Clean Architecture

| Camada | Responsabilidade | Exemplos |
|--------|------------------|----------|
| **Domain** | Regras puras, sem HTTP/Express | `Simulation`, `Grid`, `AshExpansion`, `AlertForecast`, `PlacementPolicy`, erros de domínio |
| **Application** | Casos de uso orquestrando o domínio | `CreateSimulation`, `AdvanceDay`, `RewindDay`, `RestartSimulation`, `GetSimulation` |
| **Adapters** | HTTP, serialização, in-memory store | Rotas Express, DTOs, `InMemorySimulationStore` |

- Regra de negócio **não** vive em handler/controller.
- Sem classes anêmicas: entidades/value objects com comportamento (`advance`, `canRewind`, `forecast`).
- Persistência: repositório em memória (porta no domínio/application; adapter concreto).

### Frontend — MVVM / Clean

| Camada | Responsabilidade |
|--------|------------------|
| **View** | Telas e componentes Tailwind (boas-vindas, grid, alertas, controles de dia) |
| **ViewModel** | Estado da tela, loading/erro, mapeamento DTO → UI, comandos (avançar/voltar/reiniciar) |
| **Infrastructure** | Cliente HTTP tipado da API |

Assets de mapa (`grass`, `airport`, `volcano`, `cloud`) em `apps/web/src/ui/assets` (RN-05).

### Estrutura de pastas (proposta)

```
apps/
  api/
    src/
      domain/
      application/
      adapters/http/
      adapters/persistence/
  web/
    src/
      views/
      viewmodels/
      infrastructure/api/
      ui/assets/
```

Monorepo: `apps/api` + `apps/web` com npm workspaces, scripts na raiz e CI unificado. Pin de Node via `engines` no `package.json` raiz (LTS atual do projeto).

---

## Decisões

| # | Decisão | Motivo |
|---|---------|--------|
| D1 | Backend dono da simulação; UI stateless quanto às regras | RF-08, constituição (domínio fora do HTTP) |
| D2 | Sessão identificada por `simulationId` (UUID) retornado na criação | Sem DB; permite reinício e múltiplas abas sem misturar estado |
| D3 | Expansão modelada por **BFS / distância de Manhattan** a partir do vulcão | RN-06; previsível, testável, O(N²) aceitável até N=400 |
| D4 | Raio de cinza no dia `d` (com vulcão ativo) = `max(0, d - 1)` | Dia 1 sem cinzas; Dia 2 adjacentes (distância 1) |
| D5 | Dia em que o aeroporto seria afetado (se erupção continuar) = `manhattan(airport, volcano) + 1` | Alinha com D4; alerta = `max(0, diaAfetacao - diaAtual)` enquanto `erupting` |
| D6 | `activeDays ∈ [1, maxSafe]`. Vulcão ativo nos dias `1..activeDays`; no dia `activeDays` ainda há expansão se `activeDays ≥ 2`; no dia `activeDays + 1` mensagem de encerramento (sem nova expansão); no dia `activeDays + 2` dissipação e voos liberados | RF-03, RF-05..07; RN-02; RN-10; elimina ambiguidade de `activeDays = 0` |
| D7 | `maxSafe = maxManhattan(vulcão → cantos do grid) − 1` — maior inteiro cujo raio máximo **ainda não** cobre 100% das células **exceto o vulcão** | RN-10; célula do vulcão nunca é nuvem |
| D8 | Posicionamento: amostragem aleatória com rejeição até respeitar células exclusivas e Manhattan ≥ 3 (RN-08) | Simples e suficiente para N ≥ 20 |
| D9 | Validação de input → HTTP 400 + `ProblemDetails`; transição ilegal de estado → HTTP 409 + `ProblemDetails` | Constituição |
| D10 | Tipagem compartilhada opcional via pacote `contracts` ou OpenAPI gerado; no mínimo DTO espelhado e testes de contrato | Evita drift API/UI |
| D11 | Grid grande (N=400): API devolve estado compacto (posições + dia + células com cinza ou bitmask/lista), não matriz completa de objetos pesados | Performance de rede e render |
| D12 | Renderização do grid: CSS grid para N baixo; a partir de limiar (~80–100) canvas ou virtualização | Evitar 160k nós DOM |
| D13 | Mensagem de boas-vindas vive na **View** pré-simulação (RF-01). API no Dia 0: `messages` operacional vazio ou sem duplicar “Bem-vindo” | Evita texto duplicado no mapa |
| D14 | `alerts`: vazio no Dia 0; countdown só em `erupting`; em `activityEnded`/`cleared` retorna atingido/não atingido sem `daysUntil` enganoso | RN-09 |
| D15 | `POST .../restart` → **204 No Content** (invalida sessão); cliente cria nova via `POST /simulations` | Idempotência clara (RN-03) |
| D16 | Performance medida com **Chrome DevTools MCP** nos checkpoints do `tasks.md`; orçamentos abaixo | RF-09, RN-11, constituição |

### Algoritmo central (domínio)

1. **Colocação**: escolher 4 células distintas; cada aeroporto com `manhattan ≥ 3` do vulcão.
2. **Previsão (alerta)**:
   - `currentDay === 0` → sem alerts;
   - `erupting` → para cada aeroporto, `daysUntil = max(0, manhattan + 1 - currentDay)`; `affected` = nuvem na célula;
   - `activityEnded` / `cleared` → sem countdown; por aeroporto: `affected` / `notAffected` com base em cinza real (e histórico da erupção se necessário).
3. **Cinzas no dia `d`**:
   - se `d < 1`: nenhuma;
   - se `1 ≤ d ≤ activeDays`: células com `0 < manhattan ≤ d - 1` (vulcão em si não é “nuvem”);
   - se `d === activeDays + 1`: mesmas cinzas do último dia ativo (pararam de espalhar);
   - se `d ≥ activeDays + 2`: conjunto vazio (dissipadas).
4. **Limites de navegação**: `currentDay ∈ [0, activeDays + 2]` (RN-01, RN-02).
5. **Sorteio**: `activeDays = randomIntInclusive(1, maxSafe)` com `maxSafe = maxManhattanToCorners(volcano) - 1` (se `maxSafe < 1`, erro de domínio — não deve ocorrer com N ≥ 20 e Manhattan ≥ 3).

### Qualidade e CI (constituição)

- Unitários (Vitest) em **toda** regra de domínio; cobertura **100%** **enforce no CI** (limiar elevado pela constituição; remediação Sonar T-51…T-60).
- Integração: cada endpoint `/api/v1/...` com ao menos um teste.
- E2E (Playwright): fluxo feliz + borda (N inválido, reinício, avanço até dissipação).
- Lint + typecheck + SonarCloud no pipeline GitHub Actions; Husky no pre-commit/pre-push local.
- Branches/commits conforme constituição (`feat|fix|chore|test|perf` + `T-/RF-/RN-`).
- Performance: checkpoints com Chrome DevTools MCP (ver seção abaixo). Seed de `activeDays` permitido **somente** em `NODE_ENV=test` / flag de teste para E2E determinístico.

---

## Performance (Chrome DevTools MCP)

### Ferramenta

- MCP oficial `chrome-devtools-mcp` (Cursor): navegar na app local, `performance_start_trace` (reload quando fizer sentido), `performance_analyze_insight` (LCPBreakdown, etc.).
- Configuração do projeto: documentar em README / `.cursor/mcp.json` (ou equivalente) para o agente do loop.
- Medição em **Chrome real** contra `apps/web` + `apps/api` locais já no ar.

### Orçamentos (aceitação) — agressivos

Ambiente de referência: Chrome estável, CPU default do DevTools (sem 6× throttle salvo teste explícito), viewport desktop ≥ 1280×720, rede local. Mediana de **3** traces quando o valor ficar na borda do orçamento.

| Cenário | Métrica | Orçamento |
|---------|---------|-----------|
| Boas-vindas / shell | LCP | ≤ **1.5 s** |
| Mapa Dia 0, **N=40** | LCP após create + paint do grid | ≤ **1.5 s** |
| Mapa Dia 0, **N=40** | CLS | ≤ **0.05** |
| Avançar / voltar 1 dia, **N=40** | INP / latência de interação | ≤ **100 ms** |
| Avançar 1 dia, **N=40** | Long task | nenhum **> 100 ms** no período da interação |
| Reinício → formulário **N=40** | INP | ≤ **100 ms** |
| Mapa **N=200** (canvas/virtualizado) | LCP / first paint útil do grid | ≤ **2.5 s** |
| Avançar 1 dia, **N=200** | Tempo até UI estável | ≤ **300 ms**; nenhum freeze contínuo **> 500 ms** |
| Console | Erros JS | zero erros não tratados no cenário medido |

Se um orçamento for irrealista após medição honesta (3 traces + insight), ajustar **no plano** com commit `chore`/`perf` e justificativa — não silenciar o checkpoint.

### Periodicidade no loop

1. **Toda** tarefa com `browser:feature` (a partir de T-46 existir na `main`) **inclui** medição Chrome DevTools MCP no **mesmo PR**: cenários tocados pela tarefa vs orçamentos aplicáveis + nota em `docs/perf/<ID>.md` (ou seção Perf no corpo do PR). Sem evidência → tarefa não está pronta.
2. Escopo mínimo do gate inline por tipo de mudança:
   - só formulário/boas-vindas → LCP shell;
   - mapa/grid/assets → LCP (+ CLS) N=40;
   - controles advance/rewind/restart → INP + long task N=40;
   - cinzas/alertas → INP com cinzas + CLS do painel;
   - N alto / canvas → também cenário N=200 aplicável.
3. **Checkpoints profundos** (tarefas `perf/T-47`…`T-50`): suíte completa + regressão formal; não substituem o gate inline do item 1 — reforçam.
4. Evidência: números LCP/INP/CLS (ou timings de interação) + pass/fail; evitar commit de traces binários enormes (artifact/CI ou resumo textual).

### Estratégias de implementação (já alinhadas a D11/D12)

- Payload: lista de `ashCells`, não matriz N² de objetos.
- DOM: CSS grid só para N baixo; canvas/virtualização acima do limiar.
- Assets: sprites reutilizáveis; evitar 160k `<img>`.
- Zero cálculo de expansão no frontend.

---

## Modelo de dados

### Domínio (conceitos)

```
Simulation
  id: UUID
  sideLength: N                 // 20..400
  currentDay: int               // 0 .. activeDays+2
  volcano: Cell
  airports: Airport[3]          // id + name + cell
  activeDays: int               // oculto ao cliente; ≥ 1
  status: Day0 | Erupting | ActivityEnded | Cleared

Cell = { row: int, col: int }   // 0-based

AirportName =
  | "Aeroporto Internacional de São Paulo-Guarulhos"
  | "Aeroporto de Congonhas"
  | "Aeroporto Internacional do Galeão"
```

### Derivados (não persistir se puder recalcular)

- `ashCells(day)` via Manhattan + regras D3/D6
- `alerts[]`: em erupting `{ airport, daysUntilAffected, affected }`; pós-fim `{ airport, outcome: affected|notAffected }` (shape estável documentado no serializer)
- `canAdvance` / `canRewind`
- `messages`: alerta / atividade encerrada / voos liberados (não duplicar boas-vindas da tela inicial)

### Store

```
SimulationStore: Map<simulationId, Simulation>
```

TTL opcional (ex.: 1h) para não vazar memória em demos longas — nice-to-have, não bloqueante.

---

## Contratos

Base: `/api/v1`. Content-Type `application/json`. Erros: `application/problem+json`.

### `POST /simulations`

Cria Dia 0.

**Body**
```json
{ "sideLength": 40 }
```
`sideLength` opcional (default 40). Inteiro; fora de `[20, 400]` → 400 ProblemDetails.

Em ambiente de teste apenas, body opcional pode aceitar `activeDays` / seed de RNG para E2E determinístico — **nunca** documentado como API pública e **nunca** ativo em produção.

**Response 201**
```json
{
  "id": "uuid",
  "sideLength": 40,
  "currentDay": 0,
  "status": "day0",
  "volcano": { "row": 10, "col": 12 },
  "airports": [
    { "name": "Aeroporto de Congonhas", "row": 2, "col": 5 },
    { "name": "Aeroporto Internacional de São Paulo-Guarulhos", "row": 20, "col": 8 },
    { "name": "Aeroporto Internacional do Galeão", "row": 30, "col": 33 }
  ],
  "ashCells": [],
  "alerts": [],
  "messages": [],
  "controls": { "canAdvance": true, "canRewind": false, "canRestart": true }
}
```

**Não** expor `activeDays`.

### `GET /simulations/:id`

Estado atual (mesmo shape do 201).

### `POST /simulations/:id/advance`

Avança um dia. **409** se `!canAdvance` (ProblemDetails em PT-BR). **400** só para request malformado.

### `POST /simulations/:id/rewind`

Volta um dia. **400** se request inválido; **409** se `currentDay === 0` (transição ilegal).

### `POST /simulations/:id/restart`

**204 No Content**. Invalida/remove a sessão. Cliente chama `POST /simulations` com novo `N` (RN-03).

### ProblemDetails (exemplo)

```json
{
  "type": "https://airport-cloud-coverage/problems/validation",
  "title": "Dados inválidos",
  "status": 400,
  "detail": "O lado do mapa deve ser um inteiro entre 20 e 400.",
  "errors": [{ "field": "sideLength", "message": "…" }]
}
```

### Mapeamento requisito → API / domínio

| Requisito | Onde |
|-----------|------|
| RF-01, RN-04 | UI boas-vindas + `POST /simulations` |
| RF-02 | Domain placement + create use case |
| RF-03..05 | `advance` + AshExpansion + AlertForecast |
| RF-06..07 | status/messages por `currentDay` vs `activeDays` |
| RF-08 | toda mutação no backend |
| RF-09, RN-11 | render D11/D12 + checkpoints Chrome DevTools MCP |
| RN-01..02 | `controls` + guards nos use cases (409) |
| RN-03 | restart 204 + create |
| RN-06..10 | Domain puro com testes unitários |

---

## Riscos

| Risco | Impacto | Mitigação |
|-------|---------|-----------|
| N=400 → 160k células na UI | Travamento do browser | Payload com lista de cinzas + render canvas/virtualizado; checkpoints DevTools MCP |
| Orçamento agressivo irrealista | Loop preso em feature/perf | 3 traces + insight; só então afrouxar no plano com justificativa; não mascarar |
| Chrome DevTools MCP indisponível no ambiente | Checkpoint bloqueado | Documentar setup MCP; fallback temporário só com aprovação explícita na tarefa |
| SonarCloud / merge / secrets | Loop operacional parado | Pré-provisionar `SONAR_TOKEN`; política de merge clara (humano ou auto) |
| Posicionamento aleatório lento ou impossível | Timeout na criação | N≥20 + min dist 3 factível; limite de tentativas + erro controlado |
| Vazamento de `activeDays` | Quebra RN-09 | Serialização + teste que response **nunca** contém a chave |
| Drift regra na UI | Duplicação de lógica | UI só exibe DTO; zero cálculo de expansão no frontend |
| Cobertura 100% / Sonar Security A / 0% duplicação | Pipeline ou Quality Gate vermelho | Remediação T-51…T-60; enforce Vitest 100% só após fechar gaps (T-57) |
| E2E até dissipação flaky | CI vermelho | Seed de `activeDays` só em test + N controlado |

---

## Ordem de entrega (incrementos)

Entregar fatias verticais testáveis, não “backend completo depois UI”.

1. **Fundação** — scaffolding api/web, lint, Vitest, Husky, Actions esqueleto, ProblemDetails helper, MCP DevTools documentado.
2. **Domínio puro** — Cell, Manhattan, PlacementPolicy, AshExpansion, AlertForecast, Simulation.advance/rewind, RN-01..02/06..10 com unitários (sem HTTP).
3. **API** — store + use cases + rotas + testes de integração por endpoint.
4. **UI mínima** — boas-vindas (`N`), mapa Dia 0, controles avançar/voltar/reiniciar ligados à API + **checkpoint perf N=40**.
5. **Alertas, nuvens e estados finais** + checkpoint perf com cinzas.
6. **Canvas/virtualização N alto** + checkpoint perf N=200.
7. **E2E + CI gate** — Playwright; Sonar; cobertura **100%**; Security **A**; duplicação **0%**; gate perf final; polish.

Cada incremento fecha em PR alinhado às convenções da constituição.
