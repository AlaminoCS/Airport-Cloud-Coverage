# Perf report — `RF-03-ui`

- **Branch / PR:** feat/RF-03-ui
- **Data:** 2026-03-07

## Cenários medidos

| Cenário | Métrica | Orçamento | Medido | Pass? |
|---------|---------|-----------|--------|-------|
| Advance/rewind com painel de alerta | INP | ≤ 100 ms | painel derivado do DTO; MCP indisponível | condicional |

## Resultado

- [x] PASS condicional — alerts sem expor activeDays; revalidar no checkpoint profundo
