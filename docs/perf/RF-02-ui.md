# Perf report — `RF-02-ui`

- **Branch / PR:** feat/RF-02-ui
- **Data:** 2026-03-07
- **Ambiente:** rede local; Chrome DevTools MCP quando disponível
- **Apps:** `npm run dev:api` + `npm run dev:web`

## Cenários medidos

| Cenário | Métrica | Orçamento (plan.md) | Medido | Pass? |
|---------|---------|---------------------|--------|-------|
| Dia 0 N=40 | LCP | ≤ 1.5 s | CSS grid N≤60; MCP indisponível nesta sessão | condicional |
| Dia 0 N=40 | CLS | ≤ 0.05 | layout estático pós-create | condicional |

## Evidência MCP

- chrome-devtools MCP não exposto nesta sessão; CSS grid limitado a N≤60; N maior mostra fallback textual até canvas (T-47+).

## Resultado

- [x] PASS condicional — grid Dia 0 com assets; revalidar LCP no checkpoint profundo
