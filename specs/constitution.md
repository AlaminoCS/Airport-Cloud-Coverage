# Constituição do Projeto

## Stack

### Frontend
- React/Vite
- Tailwind

### Backend
- Node
- Express

### Testes
- Vitest (unitários)
- Playwright (E2E)
- Chrome DevTools MCP (performance / Core Web Vitals em browser real)

### CICD
- GitHub Actions
- Husky
- Deve passar nos testes unitários com **100%** de cobertura (lines, statements, functions e branches no enforce Vitest)
- Deve passar nos testes E2E
- Deve passar nos testes de Lint
- Deve passar nos testes de tipagem
- SonarCloud deve analisar dívida técnica, code smells, vulnerabilidades de segurança e duplicação de código
- No SonarCloud (overall): **Security Rating A** (sem vulnerabilidades que derrubem a nota), cobertura **100%**, densidade de linhas duplicadas **0%**
- Deve passar nos gates de performance definidos no plano (verificação via Chrome DevTools MCP nos checkpoints obrigatórios)

## Arquitetura
- Não pode haver classes anêmicas
- Regra de negócio não vive no endpoint nem no handler HTTP

### Frontend
- Separação em camadas MVVM / Clean Architecture

### Backend
- CleanCode / Hexagonal

## Qualidade
- Toda regra de negócio deve ter teste unitário
- Todo endpoint de negócio da API (`/api/v1/...`) precisa ter ao menos um teste de integração (`GET /health` é operacional e pode ter smoke, sem exigir o mesmo rigor de domínio)
- Erro de validação sempre retorna 400 com `ProblemDetails`
- Transição de estado ilegal (ex.: avançar além do fim da simulação) retorna 409 com `ProblemDetails`
- A UI deve tratar desempenho como requisito: orçamentos do plano são critérios de aceite, não nice-to-have

## Performance
- Orçamentos agressivos (LCP, INP, CLS, tempo de interação do grid e ausência de congelamento longo) vivem no plano técnico e podem ser afinados só com justificativa
- Verificação com **Chrome DevTools MCP** (`performance_start_trace`, insights LCP/INP/CLS e análise correlata) em Chrome real
- **Toda** tarefa `browser:feature` (após o setup MCP estar na `main`) deve incluir gate inline de performance no mesmo PR, além dos checkpoints profundos `perf/*` do `tasks.md`
- Falha de orçamento bloqueia o merge até correção ou ajuste documentado do orçamento no plano
- Não se considera “passou no olho”: sem trace/insight do DevTools MCP, a evidência de performance não conta

## Convenções
- Nomes de classes, funções, arquivos, variáveis e afins devem ser em inglês
- Mensagens de erro e UI devem ser em português do Brasil
- Cada tarefa deve ter uma branch a partir da `main` no formato `{tipo}/{id}` onde:
  - `tipo` ∈ `feat` | `fix` | `chore` | `test` | `perf`
  - `id` ∈ `T-XX` | `RF-XX` | `RN-XX`, com sufixo opcional (`-ui`, `-api`, etc.) quando o mesmo requisito tiver mais de uma fatia
  - Exemplos válidos: `chore/T-01`, `feat/RF-01`, `feat/RF-01-ui`, `fix/RN-08`, `test/T-38`, `perf/T-46`
- Os commits devem seguir o formato `tipo(escopo): descrição com o identificador da tarefa/requisito em português do Brasil`

## Governança
- Se o plano contradiz a constituição, quem muda é o plano
- Se a constituição precisar sofrer alterações, mude em commits separados
