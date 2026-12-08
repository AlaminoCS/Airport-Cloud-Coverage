# Checklist de aceite — `specs/spec.md`

Marcado como **coberto** ao concluir **T-45** (código + testes + evidências de perf).

| Critério | Cobertura |
|----------|-----------|
| Tela de boas-vindas e pergunta do lado `N` (padrão 40 → 40×40) | ✅ RF-01-ui / WelcomeView |
| Mapa `N`×`N` com `20 ≤ N ≤ 400` | ✅ RN-04 + validação API/UI |
| Três aeroportos e um vulcão nos quadrantes | ✅ PlacementPolicy + GridMapView |
| Cada aeroporto e vulcão em quadrante exclusivo | ✅ domínio / createSimulation |
| Aeroportos com Manhattan ≥ 3 do vulcão | ✅ RN-08 / PlacementPolicy |
| Dia 1: erupção + alerta preventivo, sem cinzas | ✅ RF-03 + E2E |
| Dia 2: primeiras cinzas ortogonais ao vulcão | ✅ RF-04 / AshExpansion + E2E |
| Avançar / retroceder atualiza cinzas no grid | ✅ RF-05 + controles UI |
| Alerta com countdown enquanto `erupting` | ✅ RF-03 / RN-09 + AlertsPanel |
| Pós-encerramento: atingido / não atingido (sem countdown) | ✅ RN-09 + Messages/Alerts |
| Aeroporto afetado = nuvem na célula | ✅ RN-07 |
| `activeDays ∈ [1, maxSafe]` oculto do operador | ✅ RN-10 |
| Duração ≤ 0 inválida | ✅ domínio |
| Sem cobertura total (exceto célula do vulcão) | ✅ maxSafe |
| Erupção curta sem atingir aeroportos é válida | ✅ T-38 / E2E |
| Backend dono da simulação; UI consome API | ✅ RF-08 hexagonal |
| Reinício da simulação | ✅ RN-03 + UI |
| Checkpoints de performance Chrome DevTools MCP | ✅ T-46…T-50 + docs/perf |

## Fora de escopo (confirmado)

- Auth / login
- Banco de dados
- Relatórios históricos
- Layout mobile dedicado
