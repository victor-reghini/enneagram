# Revisão do banco de 240 itens

> **Escopo e limite:** esta é uma revisão editorial e estrutural feita por IA, com auditoria automática reproduzível.
> **Não é validação psicométrica nem substitui um especialista em Eneagrama/psicometria.** Ela corrige defeitos de
> redação e documenta o que ainda precisa de olhar humano.

## Como foi feita
1. Leitura item a item dos 240 textos, eixo por eixo, procurando: pergunta dupla, termos absolutos, itens que medem
   outro tipo (validade discriminante), quase-duplicatas e frases longas.
2. Auditoria automática: `npm run audit` (`src/lib/questionAudit.ts`) e guarda de regressão em
   `src/lib/__tests__/questionBank.test.ts` (6 testes).
3. As edições de redação (49 itens) mexeram só no **texto**: id, eixo, polaridade e modalidade ficaram iguais, então a
   simulação (`npm run simulate`) não é afetada por elas, pois nunca lê o texto. A única mudança estrutural foi a troca de
   modalidade descrita no achado 1 (feita depois de um experimento de simulação).

> A auditoria lexical é um detector fraco. Ela não pegou, por exemplo, a quase-duplicata T3 #47 × T7 #122, que só a
> leitura revelou. Por isso a leitura continua sendo a parte principal.

## Resultado
| Verificação | Antes | Depois |
| --- | --- | --- |
| Possíveis perguntas duplas (heurística; a leitura achou mais) | 9 | 0 |
| Itens com termo absoluto ("nunca", "toda", "em nenhuma situação") | 21 | 16 (mantidos após leitura: o termo faz parte do construto) |
| Item mais longo | 101 caracteres | 95 |
| Sobreposições entre eixos corrigidas na leitura | #44, #47, #114, #137, #176, #177 | as que restam estão em "Achados", item 1 |
| Testes | 37 | 43 |

Mantidos de propósito: pares espelho dentro do mesmo eixo (por exemplo #162 × #165 em T9), que existem para o item invertido, e
#6 (T1) × #151 (T8), que são opostos intencionais: raiva contida contra raiva aberta.

## O que foi reescrito: qualidade da redação (29 itens)
| Id | Eixo | Antes | Depois | Motivo |
| --- | --- | --- | --- | --- |
| 6 | T1 | Seguro minha raiva e ela escapa como irritação contida ou tom de correção. | Costumo segurar minha raiva, e ela aparece como irritação contida. | Pergunta dupla (raiva contida + tom de correção): um só construto. |
| 17 | T1 | Me enxergo como alguém íntegro, e essa imagem é muito importante para mim. | Preciso sentir que estou agindo de forma íntegra, mesmo quando ninguém está vendo. | Pergunta dupla e sobreposição com T3 (#42, imagem). Agora é o lado privado da integridade. |
| 25 | T2 (inv.) | Passo dias sem ajudar ninguém, cuidando só das minhas coisas, e isso me deixa tranquilo. | Ficar dias sem ajudar ninguém não me incomoda. | Pergunta dupla (cuidar só do seu + ficar tranquilo) e termo marcado por gênero. |
| 44 | T3 | Fico inquieto quando não estou fazendo algo produtivo. | Quando não estou avançando em algo concreto, sinto que estou perdendo tempo. | Sobreposição com T1 (#7, não relaxar) e T7; foca na ideia de tempo produtivo. |
| 47 | T3 | Evito me demorar em sentimentos difíceis; prefiro agir e seguir em frente. | Diante de um sentimento difícil, deixo para depois e foco no que preciso entregar. | Quase idêntico a T7 (#122): T3 foge pelo fazer, T7 foge pelo prazer. |
| 65 | T4 (inv.) | Raramente me comparo com os outros; pouco me importa o que lhes falta ou sobra. | Raramente me comparo com outras pessoas. | Item invertido com duas ideias; simplificado. |
| 75 | T4 (inv.) | Meu humor é estável e raramente me afeta de forma profunda. | Meu humor é estável, sem grandes altos e baixos. | Pergunta dupla no item invertido; espelha #71. |
| 80 | T4 (inv.) | Não me vejo como alguém dramático ou intenso em nenhuma situação. | Não me considero uma pessoa intensa. | Absoluto ("em nenhuma situação") quase ninguém endossa: efeito de piso. |
| 100 | T5 (inv.) | Divido toda a minha agenda e o meu espaço com os outros sem me incomodar. | Divido minha agenda e meu espaço com os outros sem me incomodar. | Absoluto ("toda a minha agenda"). |
| 104 | T6 | Antes de decisões importantes sinto ansiedade e peço a opinião de outras pessoas. | Antes de decisões importantes, busco a opinião de pessoas em quem confio. | Pergunta dupla (ansiedade + pedir opinião); a ansiedade já é medida em #109 e #118. |
| 114 | T6 | Gosto de saber quais são as regras e o que esperam de mim. | Fico mais à vontade quando sei exatamente o que esperam de mim e com quem posso contar. | Sobreposição com T1 (regras): o foco passa a ser segurança e apoio, típico de T6. |
| 119 | T6 | Prefiro grupos e causas com os quais me identifico e nos quais posso confiar. | Prefiro fazer parte de grupos e causas nos quais posso confiar. | Pergunta dupla (identificação + confiança). |
| 129 | T7 | Sou animado e divertido e gosto de contagiar o ambiente. | Gosto de contagiar o ambiente com animação e bom humor. | Três ideias em uma frase; sem termo marcado por gênero. |
| 137 | T7 | Gosto de planejar com antecedência viagens, festas e aventuras. | Gosto de ter uma viagem, festa ou aventura por vir para me empolgar. | Planejar com antecedência colidia com SP (#184); agora mede a antecipação de prazer. |
| 144 | T8 | Não gosto de depender dos outros, e mostrar vulnerabilidade me desconforta. | Não gosto de depender dos outros. | Pergunta dupla; a vulnerabilidade já é medida em #156. |
| 165 | T9 (inv.) | Sei com clareza o que quero e digo sem rodeios. | Sei com clareza o que eu quero, mesmo quando os outros querem algo diferente. | Item invertido com duas ideias ("dizer sem rodeios" é traço de T8). |
| 176 | T9 | As pessoas me veem como alguém tranquilo e acolhedor. | As pessoas me descrevem como alguém sereno e de convivência fácil. | Quase igual a T2 (#39, "acolhedor"): palavras diferentes para construtos diferentes. |
| 177 | T9 | Costumo minimizar a importância das minhas próprias prioridades. | Fico tão confortável seguindo a corrente que esqueço de definir o que eu quero para mim. | Sobreposição com T2 (#37, deixar as próprias necessidades para depois). |
| 178 | T9 | Tenho dificuldade de começar, mas depois que começo avanço com constância. | Levo tempo para entrar em ação, mesmo no que é importante para mim. | Pergunta dupla (dificuldade de começar + constância depois). |
| 185 | SP (inv.) | Posso ignorar comida, sono e conforto por muito tempo sem que isso me afete. | Faz pouca diferença para mim dormir mal, comer mal ou passar frio. | Quase duplicava #200 e tinha frase longa com absoluto. |
| 205 | SO (inv.) | Evito grupos e prefiro não pertencer a nada nem depender de ninguém. | Prefiro não pertencer a grupos nem a comunidades. | Três ideias em uma frase (evitar grupos, não pertencer, não depender). |
| 215 | SO (inv.) | Prefiro passar o tempo sozinho a conviver em grupo, e isso nunca me incomoda. | Prefiro passar o tempo sozinho a conviver em grupo. | Pergunta dupla com absoluto ("nunca me incomoda"). |
| 221 | SX | Busco intensidade e conexão profunda com poucas pessoas, em vez de contato amplo. | Busco conexões intensas e profundas nas minhas relações. | Misturava intensidade com "poucas pessoas", o que confunde SX com introversão. |
| 224 | SX | Quando algo me interessa, me dedico por inteiro e meu foco se estreita naquela pessoa, tema ou causa. | Quando algo me fascina, meu foco se estreita e me dedico por inteiro. | Item mais longo do banco (101 caracteres), com lista de objetos. |
| 225 | SX (inv.) | Prefiro relações leves, sem intensidade, e raramente me envolvo a fundo. | Raramente me envolvo a fundo com alguém ou com algo. | Duplicava #230 (relações leves/sem intensidade); agora cada invertido tem uma ideia. |
| 228 | SX | Conversa superficial me incomoda; prefiro conversas intensas, a dois. | Prefiro conversas intensas a dois a rodas de conversa animadas. | Pergunta dupla. |
| 230 | SX (inv.) | Não me atrai intensidade; prefiro uma estabilidade morna. | Prefiro relações estáveis e tranquilas a relações intensas. | Pergunta dupla; diferenciado de #225. |
| 231 | SX | Sinto ciúme ou competição quando alguém importante para mim dá atenção a outra pessoa. | Sinto ciúme quando alguém importante para mim dá atenção a outra pessoa. | Pergunta dupla (ciúme ou competição). |
| 240 | SX (inv.) | Não me sinto movido por desejo ou intensidade em nenhuma relação. | Nas minhas relações, desejo e intensidade têm pouco peso. | Absoluto ("em nenhuma relação"). |

## Linguagem neutra em gênero (20 itens reescritos)
Cerca de 20 itens estavam no masculino para quem responde ("me sinto seguro", "fico satisfeito", "ser compreendido").
Reescritos de forma neutra, sem mudar o construto. Ficaram como estão os adjetivos que não dependem do gênero de quem
responde (epicenos como "responsável", "especial", "indispensável", ou adjetivos de um lugar, como "ambiente seguro").

| Id | Eixo | Antes | Depois |
| --- | --- | --- | --- |
| 26 | T2 | Adapto meu jeito à pessoa com quem estou para ser querido por ela. | Adapto meu jeito à pessoa com quem estou para que ela goste de mim. |
| 53 | T3 | Sinto orgulho quando sou reconhecido por aquilo que entrego. | Sinto orgulho quando reconhecem aquilo que entrego. |
| 55 | T3 (inv.) | Fico satisfeito mesmo quando ninguém fica sabendo do que eu fiz. | Sinto satisfação mesmo quando ninguém fica sabendo do que eu fiz. |
| 73 | T4 | Já me afastei de alguém por sentir que não seria compreendido. | Já me afastei de alguém por sentir que essa pessoa não me compreenderia. |
| 79 | T4 | Prefiro ser compreendido a fundo por poucos a ser aceito na superfície por muitos. | Prefiro que poucos me compreendam a fundo a que muitos me aceitem só na superfície. |
| 81 | T5 | Preciso de bastante tempo sozinho para recarregar a energia. | Preciso de bastante tempo a sós para recarregar a energia. |
| 83 | T5 | Me sinto mais seguro quando tenho informação e conhecimento sobre o que está acontecendo. | Sinto mais segurança quando tenho informação e conhecimento sobre o que está acontecendo. |
| 96 | T5 | Prefiro ser visto como competente a ser visto como simpático. | Prefiro transmitir competência a transmitir simpatia. |
| 102 | T6 | Preciso confiar em alguém ou em algo (pessoa, grupo, sistema) para me sentir seguro. | Preciso confiar em alguém ou em algo (pessoa, grupo, sistema) para sentir segurança. |
| 120 | T6 (inv.) | Não preciso de garantias para me sentir tranquilo. | Não preciso de garantias para ter tranquilidade. |
| 138 | T7 | Me sinto mal quando percebo que estou limitado ou preso. | Me incomoda perceber que minhas opções estão limitadas ou que estou sem saída. |
| 194 | SP | Dinheiro e recursos me deixam mais calmo e protegido. | Ter dinheiro e recursos me traz calma e sensação de proteção. |
| 196 | SP | Antes de sair, confiro clima, trajeto e logística para ficar tranquilo. | Antes de sair, confiro clima, trajeto e logística para ter tranquilidade. |
| 198 | SP | Me sinto mais seguro quando a rotina e os recursos são previsíveis. | Sinto mais segurança quando a rotina e os recursos são previsíveis. |
| 200 | SP (inv.) | Ignoro minhas necessidades básicas quando estou ocupado com outras coisas. | Ignoro minhas necessidades básicas quando tenho outras coisas na cabeça. |
| 201 | SO | Me importa saber qual é o meu lugar no grupo e como sou visto por ele. | Me importa saber qual é o meu lugar no grupo e como o grupo me vê. |
| 207 | SO | Pertencer e ser aceito por um grupo é essencial para mim. | Sentir que um grupo me aceita é essencial para mim. |
| 211 | SO | Me incomoda me sentir excluído de uma roda ou de um evento. | Me incomoda ficar de fora de uma roda ou de um evento. |
| 215 | SO (inv.) | Prefiro passar o tempo sozinho a conviver em grupo. | Prefiro passar o tempo a sós a conviver em grupo. |
| 220 | SO (inv.) | Pouco me importa ser aceito ou não por determinada turma. | Pouco me importa se determinada turma me aceita ou não. |

## Invertidos na modalidade Rápida (decidido, estrutural)
**Problema:** a modalidade Rápida (36 itens) não tinha nenhum item invertido. Os invertidos ficam nas posições 5, 10, 15 e 20
de cada eixo, e as posições 1 a 3 formam o Rápido. O README afirmava que os invertidos controlam a tendência a concordar
com tudo, o que só valia para Médio e Completo.

**Experimento** (`scripts/experiment-rapido-reversed.ts`, 6000 respondentes sintéticos, mesma semente): trocar, em cada eixo,
o item da posição 3 (positivo) pelo da posição 5 (invertido) no Rápido. Médio e Completo não mudam, pois os conjuntos
acumulados são os mesmos.

| Tendência a concordar (σ) | Tipo exato A → B | Dois mais prováveis A → B | Instinto dominante A → B |
| --- | --- | --- | --- |
| 0,4 | 41,6 → 42,0% | 64,2 → 65,3% | 74,7 → 74,9% |
| 0,8 | 40,8 → 42,0% | 62,9 → 64,1% | 73,7 → 75,2% |
| 1,2 | 40,0 → 39,8% | 60,1 → 61,4% | 72,0 → 73,7% |

A = antes (0 invertidos), B = depois (1 invertido por eixo). A diferença está dentro do ruído da simulação, com leve ganho
na maioria das células: no modelo, itens invertidos têm a mesma informação, e a troca não custa precisão.

**Decisão:** aplicada. Trocas feitas: #3, #23, #43, #63, #83, #103, #123, #143, #163, #183, #203 e #223 passam de Rápido
para Médio, e #5, #25, #45, #65, #85, #105, #125, #145, #165, #185, #205 e #225 (invertidos) passam de Médio para Rápido.
Efeito nos números: Rápido foi de 41,9% / 64,7% para 42,4% / 66,0% (tipo exato / dois mais prováveis). A Home e o README
foram ajustados (dois mais prováveis 65 → 66%, com refinamento ~59 → ~60%).

**Limite do modelo:** itens invertidos são mais difíceis de ler na vida real (efeito de redação negativa), e a simulação não
captura isso. O ganho real é conceitual (escala balanceada em todas as modalidades) e possibilita detectar respostas "concordo
em tudo" no futuro; hoje o app ainda não mostra esse alerta.

## Achados que **não** foram alterados (decisão sua ou de um especialista)
1. **Sobreposição natural entre tipos vizinhos** que não dá para eliminar sem empobrecer o construto: T2 × T3 (reconhecimento:
   #24, #36, #53), T2 × T9 (anular-se: #27, #162, #172) e T1 × T6 (regras: #9, #114). São o motivo de o tipo exato ficar
   em ~42–62% na simulação: o motor soma tudo e confia na diferença entre eixos.
2. **SX e "poucas pessoas".** Os itens #228, #235 e #237 ainda ligam instinto sexual a relações a dois ou a uma pessoa
   central. É uma leitura comum do subtipo, mas confunde SX com introversão (T4/T5). Vale decidir com um especialista
   se isso é desejado.
3. **Pares de dupla ideia que são o próprio construto**, mantidos: #107 e #108 (T6: questionar e buscar autoridade;
   confiar e desconfiar) e #85 (T5: pensamentos e sentimentos pessoais).
4. **Originalidade.** Os itens foram escritos para este projeto e não reproduzem o RHETI. Não comparei com nenhuma lista
   protegida; uma checagem editorial contra instrumentos publicados continua pendente.
5. **Sem dados reais.** Nenhuma propriedade empírica (consistência interna, discriminação por item, estrutura fatorial)
   pôde ser medida. É o que a coleta com pessoas deve responder.

## Próximos passos sugeridos
- Revisão por especialista dos 49 textos reescritos e dos achados 1 a 2.
- Mostrar um alerta de "respostas muito uniformes" (agora possível em todas as modalidades).
- Coleta piloto (50 a 100 pessoas) para medir alfa de Cronbach por eixo, correlação item-total e itens que "vazam" para outros eixos.
