# Enneagram Axes — documentação e acompanhamento

> Fonte da verdade do escopo: [`ENNEAGRAM_AXIS_PRO.md`](../ENNEAGRAM_AXIS_PRO.md).
> Este arquivo registra decisões e o andamento; pode ser importado/espelhado no gestor de projetos.

## Visão
Quiz de Eneagrama que mede **9 tipos + 3 instintos ao mesmo tempo** (12 eixos), no estilo visual do 12axes e na
arquitetura do projeto `temperamentos` (4T): Vite + React + TS + Tailwind, deploy na Netlify.

## Decisões
| # | Decisão | Motivo |
| --- | --- | --- |
| D1 | Vite + React + TS + Tailwind (não Next.js) | Mesma stack do projeto `temperamentos`; permite reaproveitar padrões e o deploy estático + Functions |
| D2 | Estado no `localStorage` + resultado no hash da URL (`#data=`) | Funciona sem backend; link compartilhável sem rede |
| D3 | PDF via impressão do navegador | Sem dependência pesada; atende "PDF direto pelo navegador" |
| D4 | SHA-256 próprio em JS puro | `crypto.subtle` não existe em http (teste no celular via IP da rede) |
| D5 | Stripe adiado | Pedido explícito; paywall em modo demo, encaixe em `src/lib/premium.ts` |
| D6 | Neon (Postgres serverless) com `@neondatabase/serverless` no lugar de Supabase | Pedido do Victor; SQL puro e uma só dependência |
| D7 | Referências 12axes/4temper lidas via Chromium após liberar os hosts na rede | Home reestruturada (modos no hero, passos, significado dos eixos); tema escuro mantido conforme o spec |
| D8 | Precisão = simulação Monte Carlo (`npm run simulate`), não validação | Os ~70/88/98% do spec não eram sustentáveis; UI e testes usam os números simulados |
| D9 | Refinamento cria novo id | Link já compartilhado nunca muda |

## Status por entrega
| Entrega | Status |
| --- | --- |
| Banco de 240 questões, 12 eixos balanceados | ✅ |
| Motor: tipo, asa (anel mód. 9), tri-tipo, instinto cego | ✅ |
| Simulação de precisão + testes de consistência | ✅ |
| Refinamento adaptativo (itens reserva) | ✅ testado no navegador |
| Testes automatizados | ✅ 54 |
| Alerta de respostas muito uniformes/contraditórias (calibrado por simulação, testado no navegador) | ✅ ver README |
| Revisão editorial assistida dos 240 itens (29 reescritos, auditoria `npm run audit`) | ✅ ver `docs/REVISAO_ITENS.md` |
| Linguagem neutra em gênero (20 itens) e 1 invertido por eixo no Rápido (experimento de simulação) | ✅ ver `docs/REVISAO_ITENS.md` |
| PDF pelo navegador verificado (2 páginas A4, sem moldura escura, cartões inteiros) | ✅ corrigido `color-scheme` na impressão |
| Revisão por especialista em Eneagrama/psicometria | ⏳ pendente (sem especialista disponível por ora) |
| Validação com dados reais | ⏳ pendente (sem amostra disponível por ora) |
| Quiz 3 modalidades (36/72/144), progresso salvo, atalhos de teclado | ✅ |
| Resultado + 12 barras agrupadas por centro | ✅ |
| Cartões Canvas 9:16 e 1:1 | ✅ |
| WhatsApp + copiar link + PDF | ✅ |
| Comparador `/compare?a=&b=` (por hash) | ✅ |
| Hash adulterado é rejeitado | ✅ |
| Function `/api/results` (Neon) | 🟡 testada com driver simulado; falta banco real |
| Edge `meta` + `/r/{id}` | 🟡 escrito, não exercitado |
| `netlify.toml` com CSP/HSTS/etc. | 🟡 escrito, falta validar em deploy |
| Stripe (checkout + webhook) | ⛔ adiado |

## Próximos passos
1. Validar localmente (você) → ajustar copy/visual.
2. Criar o site na Netlify (conectar repositório, build `npm run build`, publish `dist`).
3. Criar projeto Neon, `npm run db:migrate`, preencher variáveis (`.env` e Netlify), testar `/r/{id}` e as metatags.
4. Revisão dos 240 itens por alguém da área; planejar coleta com pessoas para validar a precisão de verdade.
5. Monetização (Fase 3).
6. Domínio, `og-image.png`, `sitemap.xml`, analytics.

## Backlog
- [ ] `og-image.png` estática e `sitemap.xml`
- [ ] Gráfico radial dos 9 tipos (eneagrama) na tela de resultado
- [ ] Teste e2e automatizado no CI
- [ ] Tabela de compatibilidade 9×9 escrita à mão (hoje a análise é composta por regras + textos por tipo)
- [ ] Acessibilidade: revisão com leitor de tela
