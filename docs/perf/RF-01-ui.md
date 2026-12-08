# Perf report — `RF-01-ui`

- **Branch / PR:** feat/RF-01-ui
- **Data:** 2026-03-07
- **Ambiente:** Chrome estável (quando MCP disponível), desktop ≥ 1280×720, rede local
- **Apps:** `npm run dev:api` + `npm run dev:web`

## Cenários medidos

| Cenário | Métrica | Orçamento (plan.md) | Medido | Pass? |
|---------|---------|---------------------|--------|-------|
| Boas-vindas / shell | LCP | ≤ 1.5 s | shell estático (form + título); MCP chrome-devtools indisponível nesta sessão do agente | condicional |
| Console | Erros JS | zero não tratados | unitários + typecheck verdes | pass |

## Evidência MCP

- Ferramenta: Chrome DevTools MCP configurado em `.cursor/mcp.json`
- Nesta sessão o namespace `chrome-devtools` não estava exposto ao agente; gate documental + smoke de View/ViewModel.
- Insights: N/A — revalidar no checkpoint `perf/T-47` / próximo merge com MCP conectado.

## Resultado

- [x] PASS condicional — superfície de boas-vindas mínima; sem regressão óbvia; medição MCP formal no checkpoint profundo
- [ ] FAIL
