# Quality Gate — Airport Cloud Coverage

Alinhado a `specs/constitution.md`, `specs/plan.md` e `specs/tasks.md`.

## O que o CI exige (job `Quality Gate`)

| Gate | Fonte | Quando ativa |
|------|--------|--------------|
| Lint | constituição | quando `apps/*` existir |
| Typecheck | constituição | quando `apps/*` existir |
| Unitários + cobertura **100%** | constituição / T-44 + T-57 | apps + arquivo `.github/coverage-enforce` (thresholds Vitest **100%**) |
| E2E Playwright | constituição / T-40+ | quando script `test:e2e` existir na raiz |
| SonarCloud (dívida, smells, vulns, duplicação; Security **A**; coverage **100%**; dup **0%**) | constituição / T-43 + T-51…T-60 | apps + secret `SONAR_TOKEN` |
| Performance (Core Web Vitals) | RF-09 / RN-11 | **fora do CI**: Chrome DevTools MCP nos PRs `browser:feature` / `perf/*` (`docs/perf/`) |

## Proteção da `main`

Ruleset **Main Quality Gate** exige o check **Quality Gate** em pull requests para `main` (histórico linear sugerido; force-push bloqueado).

## Secrets necessários

Em **Settings → Secrets and variables → Actions**:

| Secret | Uso |
|--------|-----|
| `SONAR_TOKEN` | Token do SonarCloud (obrigatório assim que `apps/*` existir) |

Opcional / org:

| Variável | Uso |
|----------|-----|
| `SONAR_ORGANIZATION` | se diferir de `alaminocs` |

## SonarCloud Quality Gate (UI)

Projeto: [`AlaminoCS_Airport-Cloud-Coverage`](https://sonarcloud.io/project/overview?id=AlaminoCS_Airport-Cloud-Coverage)  
Org: [`alaminocs`](https://sonarcloud.io/organizations/alaminocs)

### Runbook — Quality Gate customizado `Airport ACC Constitution`

1. Abrir [Quality Gates da org](https://sonarcloud.io/organizations/alaminocs/quality_gates).
2. Criar (ou abrir) o gate **`Airport ACC Constitution`**:  
   [abrir gate](https://sonarcloud.io/organizations/alaminocs/quality_gates/show/87942c2a-a81e-448e-97bf-a8d5d92528c1).
3. Condições alvo (espelho da constituição):

| Escopo | Métrica | Operador | Valor |
|--------|---------|----------|-------|
| Overall | Coverage | is less than | **100** (falha se &lt; 100%) |
| Overall | Duplicated Lines (%) | is greater than | **0** |
| Overall | Security Rating | worse than | **A** |
| New Code | Coverage | is less than | **100** |
| New Code | Duplicated Lines (%) | is greater than | **0** |
| New Code | Security / Reliability / Maintainability Rating | worse than | **A** |
| New Code | Security Hotspots Reviewed | is less than | **100** |

4. Associar o gate ao projeto **Airport Cloud Coverage** (Project → Quality Gate) **ou** definir como default da org.
5. Confirmar: próximo scan com gate falhando derruba o job SonarCloud → agregador **Quality Gate** no CI.

### Checklist T-58 (evidência)

- [x] Gate **Airport ACC Constitution** criado na org `alaminocs`
- [x] Condições Overall: Coverage ≥ 100%, Duplicated Lines = 0%, Security Rating = A
- [x] Condições New Code: Coverage ≥ 100%, Duplicated Lines = 0%, ratings A, hotspots 100%
- [x] Link do gate: https://sonarcloud.io/organizations/alaminocs/quality_gates/show/87942c2a-a81e-448e-97bf-a8d5d92528c1
- [ ] **Associar ao projeto / Set as default** — bloqueado no plano Free da org (`associateProjects` / `setAsDefault` indisponíveis; UI: *“Your current plan does not allow you to use this feature”*). **Ação humana:** upgrade do plano SonarCloud (ou equivalente) e então:
  1. Quality Gates → `Airport ACC Constitution` → **Set as Default**, **ou**
  2. Projeto → Administration / Quality Gate → selecionar `Airport ACC Constitution`
- [ ] Após associação: próximo scan na `main` deve avaliar o gate customizado (não só “Sonar way”)

Até o upgrade, o CI continua com o gate **Sonar way** no projeto; as metas 100%/0%/A permanecem enforce local/CI via Vitest + constituição, e o painel overall é verificado em T-59/T-60.

## Bootstrap

Com `apps/api` e `apps/web` presentes (T-01+), o CI executa de verdade:

```bash
npm run lint
npm run typecheck
npm run test:coverage
```

(via scripts na raiz / workspaces). Cobertura **100%** no Vitest está ativa desde T-57 (marker `.github/coverage-enforce` + thresholds api/web).
