# Airport Cloud Coverage

Este é um desafio técnico que recebi em 2021. O desafio é criar uma plataforma de UI que tem uma grid de 40x40 que servirá como um mapa que identifica posições de três aeroportos e um vulcão. O sistema deve colocar de forma aleatória no `gridmap` os três aeroportos sendo eles "Aeroporto Internacional de São Paulo-Guarulhos", "Aeroporto de Congonhas" e "Aeroporto Internacional do Galeão" e o vulcão. O sistema começa com o dia zero buscando a data atual do servidor e será identificado como Dia 0. No Dia 1 o vulcão entra em erupção (ainda sem cinzas no mapa). No Dia 2, as cinzas aparecem pela primeira vez nos quadrantes ortogonalmente adjacentes ao vulcão. Nos dias seguintes, as nuvens se espalham para os grids imediatamente ao lado (N/S/L/O), tomando cada vez mais o espaço do grid enquanto a atividade vulcânica permanecer ativa. A plataforma deve alertar, de forma preventiva, em quantos dias cada aeroporto seria tomado pelas nuvens se a erupção continuar — permitindo medidas cabíveis. A duração real da erupção é desconhecida do operador e pode ser curta o bastante para que nem todos (ou nenhum) aeroporto seja de fato atingido.

## Problema
Um vulcão que entra em erupção espalha nuvens de cinzas por toda a região, dia após dia, até impedir a visibilidade de modo a prejudicar os voos que partem dos aeroportos da região.

## Objetivo
Uma vez que o vulcão entra em erupção, precisamos prever quantos dias os aeroportos da região seriam afetados para mandar um alerta preventivo e ordem de fechamento. O operador não sabe por quanto tempo o vulcão ficará ativo; o alerta existe para prevenir. Uma erupção pode ser “pequena” e encerrar antes de cobrir os aeroportos.

## Usuários
- Operador de mapa geográfico que monitora a região pra emitir alertas climáticos e de atividades vulcânicas.

## Histórias
- Como "operador", quero visualizar o mapa geográfico e identificar a localização dos aeroportos e vulcão
- Como "operador", quero ter uma visão geral do vulcão entrando em erupção e ver a plataforma marcar o dia como "Dia 1"
- Como "operador", quero ver no "Dia 2" as nuvens de cinza nos quadrantes imediatamente ao lado do vulcão (N/S/L/O)
- Como "operador", quero ver as nuvens de cinza se espalharem nos quadrantes imediatamente ao lado das nuvens geradas no dia anterior
- Como "operador", quero que a plataforma me diga quantos dias faltam para cada aeroporto ser afetado (alerta preventivo)
- Como "operador", quero ter botões que avançam e voltam no tempo, um dia de cada vez, para simular as cinzas se espalhando pelo mapa

## Requisitos funcionais
- RF-01: o "sistema" começa com uma mensagem de boas vindas à plataforma e um pedido do tamanho do lado do mapa (inteiro `N`), com padrão 40 (mapa 40x40).
- RF-02: o "sistema" monta o gridmap com os quadrantes definidos (`N`x`N`) e os três aeroportos e um vulcão dispostos aleatoriamente no mapa, cada um ocupando um quadrante exclusivo. Esse será o "Dia 0". O sistema ainda deve contar com um grupo de botões que avança ou volta no tempo, sendo que no "Dia 0" o botão de voltar deve ficar desabilitado. O sistema deve sortear quanto tempo o vulcão ficará ativo, mas essa informação deverá ficar escondida do operador.
- RF-03: quando o "usuário" clicar no botão que avança a data para o "Dia 1" o vulcão entra em erupção e uma mensagem de alerta preventiva informa quantos dias faltam para cada aeroporto ser afetado pelas cinzas (contagem regressiva relativa ao dia atual). No "Dia 1" ainda não tem cinzas no céu.
- RF-04: quando o "usuário" clicar no botão que avança a data para o "Dia 2", os quadrantes ortogonalmente adjacentes ao vulcão (N/S/L/O) devem ter nuvens que representam as cinzas oriundas da erupção. A mensagem de alerta é atualizada com a contagem regressiva de quanto tempo falta para cada aeroporto ser afetado.
- RF-05: conforme o "usuário" avança, as nuvens se espalham para cada quadrante ortogonalmente adjacente (N/S/L/O) onde já havia nuvem no dia anterior, enquanto a atividade vulcânica estiver ativa.
- RF-06: quando o vulcão cessar a atividade o "sistema" deve mostrar mensagem informando que a atividade vulcânica encerrou e as nuvens param de se espalhar. Aeroportos ainda não cobertos por nuvem não são afetados na prática (erupção pode ser “pequena”).
- RF-07: no dia imediatamente após o encerramento da atividade vulcânica, as nuvens se dissipam e o "sistema" informa que os voos estão novamente liberados.
- RF-08: o backend é o dono da simulação (sorteio da duração, posicionamento, expansão das nuvens, previsão do alerta e validações); a UI consome a API.

## Regra de negócio
- RN-01: O "sistema" não permite voltar no tempo para antes do "Dia 0".
- RN-02: O "sistema" não permite avançar no tempo para depois do dia seguinte ao encerramento da atividade vulcânica onde se avisa que os voos estão liberados e as nuvens foram dissipadas.
- RN-03: O "operador" pode clicar num botão que reinicia a simulação podendo novamente escolher o tamanho do lado do grid.
- RN-04: O número informado pelo usuário é o lado do mapa: valor `N` gera mapa `N`x`N`. Mínimo `N = 20` (20x20) e máximo `N = 400` (400x400). Padrão `N = 40`.
- RN-05: As imagens que serão usadas para formar o gridmap, assim como os aeroportos, vulcão e nuvens estarão na pasta `UI`.
- RN-06: Adjacência e expansão usam apenas 4 direções (Norte, Sul, Leste, Oeste); diagonais não contam.
- RN-07: Um aeroporto é considerado afetado somente quando a nuvem de cinza ocupa a célula do próprio aeroporto.
- RN-08: A distância mínima entre cada aeroporto e o vulcão é de 3 quadrantes na mesma métrica ortogonal (4 direções / Manhattan no grid).
- RN-09: O alerta é preventivo e baseado na geometria do mapa (dias até a nuvem alcançar a célula do aeroporto se a erupção continuar). A duração real sorteada do vulcão permanece oculta; o operador age sobre o risco hipotético, não sobre a duração verdadeira.
- RN-10: A duração sorteada do vulcão não pode ser negativa e não pode ser longa o bastante para cobrir o mapa inteiro de nuvens.

## Casos de borda
- O sistema só aceita números inteiros para definir o lado `N` do grid
- O sistema deve criar grids quadrados (`N`x`N`) — mesmo valor nos eixos horizontal e vertical
- `N < 20` ou `N > 400` é inválido
- Erupção curta: as nuvens param ao cessar a atividade mesmo que nenhum aeroporto tenha sido atingido

## Fora do escopo
- Cadastro e login de usuários
- Banco de dados
- Relatórios de simulações
- Visualização e formato mobile

## Critérios de aceite
- Tela de boas vindas e pergunta do lado `N` da simulação (padrão 40 → 40x40)
- Mapa `N`x`N` com `20 ≤ N ≤ 400`
- Três aeroportos e um vulcão dispostos nos quadrantes
- Cada aeroporto e vulcão deve ocupar um quadrante exclusivo
- Os aeroportos não podem ficar a uma distância inferior a 3 quadrantes do vulcão (métrica ortogonal)
- Dia 1: erupção e alerta preventivo, sem cinzas no mapa
- Dia 2: primeiras cinzas nos adjacentes ortogonais ao vulcão
- Os botões de avançar e retroceder data devem mostrar o avanço (e o estado) das nuvens de cinza sobre o gridmap
- O sistema deve alertar e atualizar a contagem regressiva de quanto tempo falta para cada aeroporto ser afetado
- Aeroporto afetado = nuvem na célula do aeroporto
- O sistema deve sortear por quanto tempo o vulcão ficará ativo e esconder esse número
- O vulcão não pode receber um número negativo
- O vulcão não pode ficar ativo por dias suficientes que deixem todo o mapa coberto de nuvens
- Encerrar a atividade antes de atingir aeroportos é válido (“pequena erupção”)
- Backend dono da simulação; UI consome API
- O sistema deve permitir que o usuário reinicie a simulação

## Decisões de requisitos (clarificadas)
| # | Decisão |
|---|--------|
| 1 | Primeiras cinzas no Dia 2; Dia 1 = erupção + alerta, sem cinzas |
| 2 | Vizinhança 4 direções (N/S/L/O) |
| 3 | Alerta preventivo/geométrico; duração oculta; erupção pode não atingir aeroportos |
| 4 | Afetado = nuvem na célula do aeroporto |
| 5 | Backend dono da simulação |
| 6 | Entrada `N` → mapa `N`x`N`; `20 ≤ N ≤ 400` |
| 7 | Alerta com contagem regressiva relativa ao dia atual |
