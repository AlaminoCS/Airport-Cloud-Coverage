# Quality Gate — Airport Cloud Coverage

Alinhado a `specs/constitution.md`, `specs/plan.md` e `specs/tasks.md`.

## O que o CI exige (job `Quality Gate`)

| Gate | Fonte | Quando ativa |
|------|--------|--------------|
| Lint | constituição | quando `apps/*` existir |
| Typecheck | constituição | quando `apps/*` existir |
| Unitários + cobertura ≥ 90% | constituição / T-44 | apps + arquivo `.github/coverage-enforce` |
| E2E Playwright | constituição / T-40+ | quando script `test:e2e` existir na raiz |
| SonarCloud (dívida, smells, vulns, duplicação) | constituição / T-43 | apps + secret `SONAR_TOKEN` |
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

Criar projeto ligado a `AlaminoCS/Airport-Cloud-Coverage` e Quality Gate customizado com, no mínimo:

1. Coverage ≥ **90%**
2. New/overall **Vulnerabilities** = 0 (blocker/critical)
3. **Reliability** rating ≥ A (ou 0 bugs blocker)
4. **Security Hotspots** revisados / rating aceitável
5. **Duplicated Lines (%)** ≤ 3% (ajustar se necessário com evidência)
6. Fail o Quality Gate → falha o job SonarCloud → falha o agregador **Quality Gate**

## Bootstrap

Com `apps/api` e `apps/web` presentes (T-01+), o CI executa de verdade:

```bash
npm run lint
npm run typecheck
npm run test:coverage
```

(via scripts na raiz / workspaces). O modo scaffold (só detect + performance-policy) só aplicava antes das apps existirem. Cobertura ≥ 90% continua **sem** enforce até T-44 (`.github/coverage-enforce`).
