# Perf report — `RN-03-ui`

- **Branch / PR:** fix/RN-03-ui
- **Data:** 2026-03-07

## Cenários medidos

| Cenário | Métrica | Orçamento | Medido | Pass? |
|---------|---------|-----------|--------|-------|
| Reinício N=40 | INP | ≤ 100 ms | restart + reset para boas-vindas; MCP indisponível nesta sessão | condicional |

## Resultado

- [x] PASS condicional — fluxo reinício ligado à API; revalidar INP no checkpoint profundo
