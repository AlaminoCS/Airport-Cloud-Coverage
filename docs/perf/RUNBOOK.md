# Runbook — Chrome DevTools MCP (RF-09 / RN-11)

## 1. Configurar MCP no Cursor

Arquivo do projeto: `.cursor/mcp.json` (servidor `chrome-devtools` via `npx chrome-devtools-mcp@latest`).

No Cursor: Settings → MCP → garantir que o servidor aparece e está conectado. Reinicie o MCP se necessário.

## 2. Subir a aplicação

```bash
npm install
npm run perf:ready   # valida build api + web
npm run dev:api      # :3000
npm run dev:web      # :5173
```

## 3. Medir

1. Navegar até o cenário (boas-vindas, mapa N=40, advance, N=200…).
2. `performance_start_trace` (reload quando fizer sentido para LCP).
3. `performance_analyze_insight` (ex.: LCPBreakdown) e anotar LCP / INP / CLS / long tasks.
4. Comparar com a tabela de orçamentos em `specs/plan.md` (seção Performance).
5. Preencher `docs/perf/TEMPLATE.md` → salvar como `docs/perf/<ID>.md` (ex.: `T-47.md`).

## 4. Regras do loop

- Após T-46 na `main`, **toda** tarefa `browser:feature` inclui gate inline + relatório no mesmo PR.
- Checkpoints profundos: `perf/T-47` … `T-50`.
- Sem evidência DevTools MCP, a tarefa de performance **não** fecha.
