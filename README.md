# Airport Cloud Coverage

Plataforma de simulação de nuvens de cinza vulcânica sobre um grid geográfico com aeroportos. O backend é dono da simulação; a UI consome a API.

## Monorepo

| Pacote | Caminho | Papel |
|--------|---------|--------|
| `@airport-cloud-coverage/api` | `apps/api` | Node / Express (Hexagonal) |
| `@airport-cloud-coverage/web` | `apps/web` | React / Vite / Tailwind (MVVM) |

Requisitos: **Node.js ≥ 22**.

## Como rodar (scaffold)

```bash
npm install
```

### API (`apps/api`)

```bash
npm run dev:api
# GET http://localhost:3000/health → { "status": "ok" }
```

Camadas hexagonais (ainda vazias): `domain/`, `application/`, `adapters/http/`, `adapters/persistence/`.

### Web (`apps/web`)

```bash
npm run dev:web
# http://localhost:5173 — shell “Airport Cloud Coverage / Em construção”
```

Em desenvolvimento, o Vite faz **proxy** de `/api` → `http://localhost:3000`. Opcionalmente use `VITE_API_BASE_URL` (ex.: vazio/`''` para relative `/api`, ou `http://localhost:3000` direto). A API libera CORS para `http://localhost:5173` (override via `WEB_ORIGIN`).

Camadas MVVM: `views/`, `viewmodels/`, `infrastructure/api/`, `ui/assets/`.

## Qualidade

```bash
npm run lint
npm run typecheck   # tsc --noEmit (api) + tsc -b (web)
npm run test
npm run test:coverage
npm run test:e2e    # Playwright (sobe api+web; seed VITE_E2E)
```

No CI (T-42), o job **E2E Playwright** do Quality Gate executa `npm run test:e2e` e, em falha, publica artifacts `playwright-report` / `test-results`.

Ver `docs/QUALITY_GATE.md` e `specs/constitution.md`. O CI (GitHub Actions) agrega lint, typecheck, testes, SonarCloud e política de performance no job **Quality Gate**.

### SonarCloud (T-43)

- Config: `sonar-project.properties` + job **SonarCloud** no workflow.
- Secret do repositório (Settings → Secrets): `SONAR_TOKEN` — **nunca** commitado.
- Quality Gate da conta SonarCloud deve espelhar a constituição (cobertura ≥ 90%, sem vulns blocker/critical, etc.).

Loop de entrega: executar as tarefas de `specs/tasks.md` em ordem até **T-45**, uma PR por tarefa, sem pausar entre elas (regra `.cursor/rules/task-loop.mdc`).

## Performance (Chrome DevTools MCP)

Orçamentos agressivos em `specs/plan.md`. Medição oficial com **Chrome DevTools MCP** (não “no olho”).

1. Configurar MCP: `.cursor/mcp.json` (servidor `chrome-devtools`).
2. Runbook: `docs/perf/RUNBOOK.md`.
3. Template de relatório: `docs/perf/TEMPLATE.md` → `docs/perf/<ID>.md`.
4. Consolidado do gate final: [`docs/perf/FINAL.md`](docs/perf/FINAL.md) (T-50).
5. Pré-check local (não substitui o MCP):

```bash
npm run perf:ready
```

## Specs

- `specs/constitution.md` — regras inegociáveis
- `specs/spec.md` — requisitos do desafio
- `specs/plan.md` — arquitetura e contratos
- `specs/tasks.md` — ordem de entrega (loop)
