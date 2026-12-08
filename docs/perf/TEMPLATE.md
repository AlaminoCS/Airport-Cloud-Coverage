# Perf report — `<ID>`

- **Branch / PR:**
- **Data:**
- **Ambiente:** Chrome estável, desktop ≥ 1280×720, rede local, CPU default
- **Apps:** `npm run dev:api` + `npm run dev:web`

## Cenários medidos

| Cenário | Métrica | Orçamento (plan.md) | Medido | Pass? |
|---------|---------|---------------------|--------|-------|
| Boas-vindas / shell | LCP | ≤ 1.5 s | | |
| Dia 0 N=40 | LCP | ≤ 1.5 s | | |
| Dia 0 N=40 | CLS | ≤ 0.05 | | |
| Advance/rewind N=40 | INP | ≤ 100 ms | | |
| Advance N=40 | Long task | ≤ 100 ms | | |
| Reinício N=40 | INP | ≤ 100 ms | | |
| N=200 (se aplicável) | LCP / first paint útil | ≤ 2.5 s | | |
| Advance N=200 | UI estável | ≤ 300 ms; freeze ≤ 500 ms | | |
| Console | Erros JS | zero não tratados | | |

Na borda do orçamento: mediana de **3** traces.

## Evidência MCP

- Ferramenta: Chrome DevTools MCP (`performance_start_trace`, `performance_analyze_insight`)
- Insights usados (LCPBreakdown / INP / CLS):
- Notas:

## Resultado

- [ ] PASS — orçamentos aplicáveis verdes
- [ ] FAIL — bloquear merge até correção ou ajuste documentado no `plan.md`
