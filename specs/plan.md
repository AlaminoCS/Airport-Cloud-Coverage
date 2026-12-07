# Plano técnico

## Contexto

Plataforma de simulação vulcânica em grid `N×N` (padrão 40) para um operador emitir alertas preventivos. O backend é dono do estado e das regras (posicionamento, duração oculta, expansão ortogonal das cinzas, previsão geométrica). A UI só consome a API e renderiza o mapa/alertas.

Escopo excluído: auth, banco, relatórios e mobile. Estado da simulação vive em memória por sessão.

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

Assets de mapa (`grass`, `airport`, `volcano`, `cloud`) em pasta `UI` (RN-05).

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

Monorepo simples (dois pacotes) ou dois roots no mesmo repositório — preferência: `apps/api` + `apps/web` com scripts na raiz e CI unificado.

---

## Decisões

| # | Decisão | Motivo |
|---|---------|--------|
| D1 | Backend dono da simulação; UI stateless quanto às regras | RF-08, constituição (domínio fora do HTTP) |
| D2 | Sessão identificada por `simulationId` (UUID) retornado na criação | Sem DB; permite reinício e múltiplas abas sem misturar estado |
| D3 | Expansão modelada por **BFS / distância de Manhattan** a partir do vulcão | RN-06; previsível, testável, O(N²) aceitável até N=400 |
| D4 | Raio de cinza no dia `d` (com vulcão ativo) = `max(0, d - 1)` | Dia 1 sem cinzas; Dia 2 adjacentes (distância 1) |
| D5 | Dia em que o aeroporto seria afetado (se erupção continuar) = `manhattan(airport, volcano) + 1` | Alinha com D4; alerta = `max(0, diaAfetacao - diaAtual)` |
| D6 | Duração oculta `activeDays`: vulcão ativo nos dias `1..activeDays`; no dia `activeDays` ainda pode haver expansão se `activeDays ≥ 2`; no dia `activeDays + 1` mensagem de encerramento (sem nova expansão); no dia `activeDays + 2` dissipação e voos liberados | RF-05..07; RN-02 |
| D7 | Sorteio de `activeDays`: inteiro em `[0, maxSafe]`, onde `maxSafe` é o menor valor que **ainda não** permite cobrir 100% das células a partir da posição do vulcão | RN-10 |
| D8 | Posicionamento: amostragem aleatória com rejeição até respeitar células exclusivas e Manhattan ≥ 3 (RN-08) | Simples e suficiente para N ≥ 20 |
| D9 | Erros de validação → HTTP 400 + `ProblemDetails` (RFC 7807) | Constituição |
| D10 | Tipagem compartilhada opcional via pacote `contracts` ou OpenAPI gerado; no mínimo DTO espelhado e testes de contrato | Evita drift API/UI |
| D11 | Grid grande (N=400): API devolve estado compacto (posições + dia + células com cinza ou bitmask/lista), não matriz completa de objetos pesados | Performance de rede e render |
| D12 | Renderização do grid: CSS grid / canvas conforme N; para N alto preferir canvas ou virtualização | Evitar 160k nós DOM |

### Algoritmo central (domínio)

1. **Colocação**: escolher 4 células distintas; cada aeroporto com `manhattan ≥ 3` do vulcão.
2. **Previsão (alerta)**: para cada aeroporto, `daysUntil = max(0, manhattan + 1 - currentDay)` enquanto a simulação ainda “prevê” risco geométrico (alerta independente da duração oculta — RN-09).
3. **Cinzas no dia `d`**:
   - se `d < 1` ou vulcão nunca ativo: nenhuma;
   - se `1 ≤ d ≤ activeDays`: células com `0 < manhattan ≤ d - 1` (vulcão em si não é “nuvem”);
   - se `d === activeDays + 1`: mesmas cinzas do último dia ativo (pararam de espalhar);
   - se `d ≥ activeDays + 2`: conjunto vazio (dissipadas).
4. **Limites de navegação**: `currentDay ∈ [0, activeDays + 2]` (RN-01, RN-02).

> Nota: se `activeDays = 0`, não há erupção efetiva; Dia 1 já pode ser o aviso de encerramento conforme interpretação de D6 — cobrir com teste de borda e mensagem clara na UI.

### Qualidade e CI (constituição)

- Unitários (Vitest) em **toda** regra de domínio; cobertura ≥ 90%.
- Integração: **cada** endpoint com ao menos um teste.
- E2E (Playwright): fluxo feliz + borda (N inválido, reinício, avanço até dissipação).
- Lint + typecheck + SonarCloud no pipeline GitHub Actions; Husky no pre-commit/pre-push local.
- Branches: `feat/RF-0X`, `fix/RN-0X`, `chore/...`; commits `tipo(escopo): descrição … RF-0X`.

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
  activeDays: int               // oculto ao cliente
  status: Day0 | Erupting | ActivityEnded | Cleared

Cell = { row: int, col: int }   // 0-based

AirportName =
  | "Aeroporto Internacional de São Paulo-Guarulhos"
  | "Aeroporto de Congonhas"
  | "Aeroporto Internacional do Galeão"
```

### Derivados (não persistir se puder recalcular)

- `ashCells(day)` via Manhattan + regras D3/D6
- `alerts[]`: `{ airport, daysUntilAffected, affected: boolean }`
- `canAdvance` / `canRewind`
- `uiMessages`: boas-vindas / alerta preventivo / atividade encerrada / voos liberados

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
  "messages": ["Bem-vindo…"],
  "controls": { "canAdvance": true, "canRewind": false, "canRestart": true }
}
```

**Não** expor `activeDays`.

### `GET /simulations/:id`

Estado atual (mesmo shape do 201).

### `POST /simulations/:id/advance`

Avança um dia. 409/400 se `!canAdvance` (ProblemDetails em PT-BR).

### `POST /simulations/:id/rewind`

Volta um dia. 400 se `currentDay === 0`.

### `POST /simulations/:id/restart`

Encerra a sessão atual (ou marca invalidada). Cliente em seguida chama `POST /simulations` com novo `N` (RN-03). Alternativa aceitável: `restart` aceita `sideLength` e devolve nova simulação no mesmo recurso — preferir **criar nova** para idempotência clara.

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
| RN-01..02 | `controls` + guards nos use cases |
| RN-03 | restart + create |
| RN-06..10 | Domain puro com testes unitários |

---

## Riscos

| Risco | Impacto | Mitigação |
|-------|---------|-----------|
| N=400 → 160k células na UI | Travamento do browser | Payload com lista de cinzas + render canvas/virtualizado; não montar 160k `<img>` |
| Interpretação ambígua de `activeDays = 0` e dia exato das mensagens RF-06/07 | Aceite flaky | Fixar D6 com testes de exemplo (tabela dia × status × cinzas); ajustar só via spec se produto discordar |
| Posicionamento aleatório lento ou impossível | Timeout na criação | Com N≥20 e 4 pontos + min dist 3 é factível; limite de tentativas + erro 500 controlado se esgotar (improvável) |
| Vazamento de `activeDays` | Quebra RN-09 | Revisar serialização; teste que response **nunca** contém a chave; E2E não asserta duração |
| Drift regra na UI | Duplicação de lógica | UI só exibe DTO; zero cálculo de expansão no frontend |
| Cobertura Sonar / 90% | Pipeline vermelho | Domínio pequeno e puro primeiro; handlers finos |
| Grid assets / performance | UX ruim | Sprites em `UI`; tile reutilizável; medir com N=40 e N=200 cedo |

---

## Ordem de entrega (incrementos)

Entregar fatias verticais testáveis, não “backend completo depois UI”.

1. **Fundação** — scaffolding api/web, lint, Vitest, Husky, Actions esqueleto, ProblemDetails helper.
2. **Domínio puro** — Cell, Manhattan, PlacementPolicy, AshExpansion, AlertForecast, Simulation.advance/rewind, RN-01..02/06..10 com unitários (sem HTTP).
3. **API** — store + use cases + rotas + testes de integração por endpoint.
4. **UI mínima** — boas-vindas (`N`), mapa Dia 0, controles avançar/voltar/reiniciar ligados à API.
5. **Alertas e mensagens** — painel preventivo + estados de encerramento/dissipação.
6. **E2E + CI gate** — Playwright fluxo principal; Sonar; cobertura ≥ 90%; polish visual (assets).

Cada incremento fecha em PR `feat/RF-0X` (ou chore de infra) alinhado às convenções da constituição.
