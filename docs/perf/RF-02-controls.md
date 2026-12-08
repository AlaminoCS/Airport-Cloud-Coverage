# Perf report — `RF-02-controls`

- **Branch / PR:** feat/RF-02-controls
- **Data:** 2026-03-07

## Cenários medidos

| Cenário | Métrica | Orçamento | Medido | Pass? |
|---------|---------|-----------|--------|-------|
| Advance/rewind N=40 | INP | ≤ 100 ms | botões + re-fetch DTO; MCP indisponível nesta sessão | condicional |

## Resultado

- [x] PASS condicional — controles ligados à API; revalidar INP no checkpoint profundo
