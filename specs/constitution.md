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

### CICD
- GitHub Actions
- Husky
- Deve passar nos testes unitários no mínimo 90% de cobertura
- Deve passar nos testes E2E
- Deve passar nos testes de Lint
- Deve passar nos teste de tipagem
- SonarCloud deve analisar dívida técnica, code smells, vulnerabilidades de segurança e duplicação de código

## Arquitetura
- Não pode haver classes anêmicas
- Regra de negócio não vive no endpoint nem no handler HTTP

### Frontend
- Separação em camadas MVVM / Clean Archtecture

### Backend
- CleanCode / Hexagonal

## Qualidade
- Toda regra de negócio deve ter teste unitário
- Todo endpoint precisa ter ao menos um teste de integração
- Erro de validação sempre retorna 400 com `ProblemDetails`

## Convenções
- Nomes de classes, funções, arquivos, variáveis e afins devem ser em inglês
- Mensagens de erro e UI devem ser em português do Brasil.
- Cada tarefa deve ter uma branch a partir da main que possa ser rastreada pelo tipo da tarefa (`feat`, `fix`, `chore`) seguida de um `/` e então a identificação da task (`RF-01`, `RN-03`)
- Os commits devem seguir o formato `tipo(escopo): descrição com o identificador do requisito em português do Brasil`

## Governança
- Se o plano contradiz a constituição, quem muda é o plano
- Se a constituição precisar sofrer alterações, mude em commits separado.