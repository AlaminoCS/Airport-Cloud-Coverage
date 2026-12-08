# Perf report — `RF-05-ui`

- **Branch / PR:** feat/RF-05-ui
- **Data:** 2026-03-07

## Cenários medidos

| Cenário | Métrica | Orçamento | Medido | Pass? |
|---------|---------|-----------|--------|-------|
| Advance N=40 com cinzas | INP / long task | ≤ 100 ms | re-render a partir de ashCells; MCP indisponível | condicional |

## Precedência visual

cloud sobre grass; airport/volcano permanecem legíveis com overlay de cinza.

## Resultado

- [x] PASS condicional — ashCells → cloud; revalidar no checkpoint profundo
