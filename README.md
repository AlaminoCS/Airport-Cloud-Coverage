# Uma breve história antes de saber sobre esse repo

Em março de 2021, durante uma entrevista para uma vaga de emprego, recebi o desafio de criar uma plataforma de simulação de nuvens de cinza vulcânuca sobre um grid geográfico com três aeroportos. O sistema deveria sortear a localidade dos aeroportos e do vulcão e simular as cinzas se espalhando por toda a área geográfica (o `terrain` com o `gridmap`) até chegar nos aeroportos, informando em quanto tempo os aeroportos seriam afetados pelas nuvens.

Na época, o desafio era usar `React` e `Node`, duas tecnologias que eu não conhecia. Passei um final de semana inteiro estudando e desenvolvendo a plataforma, caprichei na experiência que era o meu forte e entreguei. Dois dias depois recebi o e-mail com a aprovação. Foram bons anos ao lado de pessoas formidáveis. Muitas águas rolaram, projetos se encerram, tecnologias morrem na velocidade que outras nascem e então surgiu a IA. Meu primeiro contato foi com o `ChatGPT` em 2024. 

Fiquei encantado, passava horas conversando sobre diversas assuntos com a IA e vi como isso seria útil para pesquisas. Bastava perguntar algo, comparar com o material disponível na internet e tirar minhas próprias conclusões. Acredite se quiser, até então eu não tinha pensado em usar o ChatGPT pra escrever código, até que veio a ideia de mandar meu código e pedir pra ele sugerir melhorias. Fiquei pasmo. 

Na época o cliente estava precisando aumentar a cobertura de testes unitários de um projeto legado. Usei o ChatGPT pra me auxiliar na missão e depois de alguns meses tínhamos cumprido a meta estipulada pela empresa, adiantando em uns três meses a expectativa.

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
