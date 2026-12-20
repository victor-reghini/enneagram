# Revisão do banco de 240 itens

> **Escopo e limite:** esta é uma revisão editorial e estrutural feita por IA, com auditoria automática reproduzível.
> **Não é validação psicométrica nem substitui um especialista em Eneagrama/psicometria.** Ela corrige defeitos de
> redação e documenta o que ainda precisa de olhar humano.

## Como foi feita
1. Leitura item a item dos 240 textos, eixo por eixo, procurando: pergunta dupla, termos absolutos, itens que medem
   outro tipo (validade discriminante), quase-duplicatas e frases longas.
2. Auditoria automática: `npm run audit` (`src/lib/questionAudit.ts`) e guarda de regressão em
   `src/lib/__tests__/questionBank.test.ts` (6 testes).
3. Só **texto** foi alterado. Id, eixo, polaridade e modalidade ficaram iguais, então as faixas de precisão da simulação
   (`npm run simulate`) continuam valendo sem refazer: a simulação nunca lê o texto.

> A auditoria lexical é um detector fraco. Ela não pegou, por exemplo, a quase-duplicata T3 #47 × T7 #122, que só a
> leitura revelou. Por isso a leitura continua sendo a parte principal.

## Resultado
| Verificação | Antes | Depois |
| --- | --- | --- |
| Possíveis perguntas duplas (heurística; a leitura achou mais) | 9 | 0 |
| Itens com termo absoluto ("nunca", "toda", "em nenhuma situação") | 21 | 16 (mantidos após leitura: o termo faz parte do construto) |
| Item mais longo | 101 caracteres | 95 |
| Sobreposições entre eixos corrigidas na leitura | #44, #47, #114, #137, #176, #177 | as que restam estão em "Achados", item 3 |
| Testes | 37 | 43 |

Mantidos de propósito: pares espelho dentro do mesmo eixo (por exemplo #162 × #165 em T9), que existem para o item invertido, e
#6 (T1) × #151 (T8), que são opostos intencionais: raiva contida contra raiva aberta.

## O que foi reescrito (29 itens)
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

## Achados que **não** foram alterados (decisão sua ou de um especialista)
1. **A modalidade Rápida (36 itens) não tem nenhum item invertido.** Os invertidos ficam nas posições 5, 10, 15 e 20 de
   cada eixo (Médio tem 12; Completo, 24). Efeito no resultado: pequeno, porque a tendência a concordar com tudo desloca
   todos os eixos juntos e o tipo é o maior valor, então a ordem quase não muda. Mas sem invertidos não dá para detectar
   quem respondeu "concordo" em tudo. O README diz que os invertidos "controlam a tendência a concordar"; isso vale para
   Médio e Completo, não para Rápido. Para corrigir é preciso mover itens de modalidade, o que muda a simulação: refazer
   `npm run simulate` e os números da Home. Um teste (`questionBank.test.ts`) trava essa mudança de propósito.
2. **Linguagem marcada por gênero.** Cerca de 20 itens usam formas no masculino para quem responde ("me sinto seguro",
   "fico inquieto", "me sinto compreendido": #26, 53, 55, 73, 79, 81, 83, 96, 102, 120, 138, 183, 188, 194, 196, 198,
   200, 201, 207, 211, 220). Opções: reescrever de forma neutra ("sinto segurança quando…") ou perguntar o tratamento
   preferido no início do teste. Não mexi porque muda o tom de muitos itens de uma vez.
3. **Sobreposição natural entre tipos vizinhos** que não dá para eliminar sem empobrecer o construto: T2 × T3 (reconhecimento:
   #24, #36, #53), T2 × T9 (anular-se: #27, #162, #172) e T1 × T6 (regras: #9, #114). São o motivo de o tipo exato ficar
   em ~42–62% na simulação: o motor soma tudo e confia na diferença entre eixos.
4. **SX e "poucas pessoas".** Os itens #228, #235 e #237 ainda ligam instinto sexual a relações a dois ou a uma pessoa
   central. É uma leitura comum do subtipo, mas confunde SX com introversão (T4/T5). Vale decidir com um especialista
   se isso é desejado.
5. **Pares de dupla ideia que são o próprio construto**, mantidos: #107 e #108 (T6: questionar e buscar autoridade;
   confiar e desconfiar) e #85 (T5: pensamentos e sentimentos pessoais).
6. **Originalidade.** Os itens foram escritos para este projeto e não reproduzem o RHETI. Não comparei com nenhuma lista
   protegida; uma checagem editorial contra instrumentos publicados continua pendente.
7. **Sem dados reais.** Nenhuma propriedade empírica (consistência interna, discriminação por item, estrutura fatorial)
   pôde ser medida. É o que a coleta com pessoas deve responder.

## Próximos passos sugeridos
- Revisão por especialista dos 29 textos novos e dos achados 1 a 4.
- Decidir sobre a linguagem neutra em gênero.
- Coleta piloto (50 a 100 pessoas) para medir alfa de Cronbach por eixo, correlação item-total e itens que "vazam" para outros eixos.
