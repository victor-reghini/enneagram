# Enneagram Axes

Mapeamento multidimensional dos 9 tipos do Eneagrama e das 3 variantes instintivas (SP, SO, SX) em **12 eixos simultâneos**.
Especificação original: [`ENNEAGRAM_AXIS_PRO.md`](./ENNEAGRAM_AXIS_PRO.md). Acompanhamento: [`docs/PROJECT.md`](./docs/PROJECT.md).

Stack: Vite + React 19 + TypeScript + Tailwind 3 · Netlify (Functions + Edge Functions) · Neon (Postgres) · Zod · Vitest.

## Rodar localmente

```bash
npm install
npm run dev        # http://localhost:5173 (inclui /api/results, sem precisar do Netlify CLI)
npm test           # 54 testes (motor, simulação, banco de questões, alerta de qualidade, Function /api/results)
npm run audit      # auditoria heurística do banco de 240 itens (ver docs/REVISAO_ITENS.md)
npm run calibrate  # falso alarme x detecção do alerta de qualidade das respostas
npm run simulate   # recalcula as faixas de precisão (Monte Carlo)
npm run db:migrate # aplica docs/neon.sql no Neon (precisa de DATABASE_URL)
npm run og         # regenera public/og-image.png a partir de scripts/og-image.html (usa o Chrome do Mac)
npm run typecheck
npm run build && npm run preview
```

Nenhuma variável de ambiente é necessária. Sem elas o app roda 100% no navegador (Fase 1).
Para testar o celular na mesma rede: `npm run dev -- --host`.

## Como funciona

| Fase | O que faz | Estado |
| --- | --- | --- |
| 1 · Client-first | `localStorage`, resultado no hash da URL (`/results#data=…`), cartões Canvas (9:16 e 1:1), PDF pelo navegador, relatório avançado em modo demo | ✅ |
| 2 · Banco | `POST/GET /api/results` (Netlify Function → Neon), link curto `/r/{id}`, comparação por ID ou por 2 hashes, metatags dinâmicas (Edge Function) | ✅ código pronto e testado com driver simulado · ⏳ falta validar contra um banco Neon real |
| 3 · Stripe | Checkout + webhook | ⛔ fora do escopo por enquanto — ponto de encaixe em `src/lib/premium.ts` |

### Motor psicométrico (`src/lib/psychometrics.ts`)
- 12 eixos independentes: `T1…T9` + `SP, SO, SX`. Likert de 5 pontos (-2…+2) → 0–100% por eixo.
- Itens invertidos (4 de cada 20 por eixo) controlam a tendência a concordar com tudo. Todas as modalidades têm ao menos 1 invertido por eixo (no Rápido, o item da posição 5; ver `docs/REVISAO_ITENS.md`).
- **Tipo principal** = maior pontuação · **Asa** = maior vizinho no anel módulo 9 (empate → sem asa) ·
  **Tri-tipo** = maior de cada centro, ordenado · **Instinto cego** = menor instinto · Badge `4w5 SX/SP`.
- Perfil é marcado como **pouco nítido** quando 1º e 2º tipos ficam a < 5 pontos.
- **Refinamento adaptativo** (`/quiz?refine=1`): depois de um resultado, perguntas extras (itens `reserva`) só dos 3 tipos
  mais prováveis e dos vizinhos do tipo principal. Gera um **novo** resultado (novo id; o link já compartilhado nunca é sobrescrito).
- Modalidades (cumulativas): Rápido 36 (3/eixo) ⊂ Médio 72 (6/eixo) ⊂ Completo 144 (12/eixo). O banco tem **240** itens
  (`src/data/enneagramQuestions.json`); os 96 excedentes (`tier: "reserva"`) ficam para rotação/validação futura.

### Alerta de qualidade das respostas (`src/lib/quality.ts`)
No fim do quiz o app procura respostas "no automático" e, se achar, mostra um aviso no resultado (nunca bloqueia):
- **Uniforme:** uma mesma opção em ≥ 60% das afirmativas (por exemplo "concordo" em tudo ou tudo "neutro").
- **Contraditório:** no mesmo eixo, concordar (ou discordar) ao mesmo tempo da afirmativa e da sua versão invertida.
O resultado guarda só um marcador `q` (máscara de bits, opcional). Ele entra na assinatura de integridade e no HMAC do servidor
só quando existe, então resultados antigos continuam válidos. O refinamento herda o alerta do teste original.

Calibração (`npm run calibrate`, respondentes simulados): falso alarme **< 1%** em respondentes que seguem o modelo, em todas as modalidades
(inclusive nas respostas do refinamento); detecção de **100%** de quem concorda com tudo, discorda de tudo ou responde sempre "neutro".
Limites honestos:
- Quem responde **ao acaso** quase não é detectado (0 a 1%): respostas aleatórias não geram contradição sistemática.
- Quem tem uma tendência forte a concordar (σ=0,8 no modelo) recebe o alerta em ~10% dos casos. É esperado, pois essas pessoas de fato
  concordam com afirmativas opostas e o resultado delas é menos confiável.
- Os limites foram ajustados no mesmo modelo simulado usado para a precisão; com pessoas reais as taxas serão diferentes.

### Segurança e integridade
- `netlify.toml`: CSP restrita a `'self'` (+ `js.stripe.com`, reservado), `X-Frame-Options: DENY`, `nosniff`, HSTS.
  `style-src 'unsafe-inline'` é necessário porque as barras usam largura/cor inline.
- Zod valida o payload do quiz, o hash da URL e o corpo da função.
- **Assinatura dos resultados** (`src/lib/validation.ts`): o hash da URL leva um SHA-256 de integridade. Isso barra edição
  casual da URL, **mas o sal é público** — não impede quem lê o código de forjar. A garantia forte é o **HMAC no servidor**
  (`RESULT_SIGNING_SECRET`) para resultados gravados no banco.

## Fase 2 — ligar o banco (Neon, opcional)
1. Crie um projeto no [Neon](https://neon.tech) e copie a connection string.
2. Local: `cp .env.example .env`, preencha `DATABASE_URL` (e `RESULT_SIGNING_SECRET`, uma string longa aleatória) e rode `npm run db:migrate`.
3. Netlify: defina as mesmas variáveis em *Site configuration → Environment variables*.
4. O `.env` é ignorado pelo git. **Nunca** coloque connection string em docs, tarefas ou commits; ela só é lida em `netlify/functions/results.ts` e `scripts/migrate.mjs`.

Sem `DATABASE_URL` a Function responde `{saved:false, reason:"database_not_configured"}` e o app cai no link por hash.

## Estrutura
```
src/data/        axes.ts (eixos, cores, modalidades) · typeContent.ts (textos) · enneagramQuestions.json
src/lib/         psychometrics · validation (zod + assinatura + base64) · storage · share · canvasExporter · compare · hash (SHA-256)
src/components/  AxisBars · LikertScale · Layout
src/pages/       Home · Quiz · Results · Compare
netlify/         functions/results.ts (Neon) · edge-functions/meta.ts
scripts/         simulate.ts (precisão) · migrate.mjs (banco)
docs/            PROJECT.md · neon.sql
.gestor.json     vínculo com o gestor de projetos (slug + id, sem segredos)
```

## Precisão (simulada, não validada com pessoas)
`npm run simulate` gera respondentes sintéticos (ruído por item, tendência a concordar, variação de perfil) e mede quanto o
motor recupera o perfil latente. Resultado (4000 por célula, semente fixa):

| Modalidade | Tipo exato | Entre os 2 mais prováveis | Com refinamento (tipo exato) |
| --- | --- | --- | --- |
| Rápido (36) | ~42% | ~66% | ~60% |
| Médio (72) | ~52% | ~74% | ~65% |
| Completo (144) | ~62% | ~84% | ~70% |

Os números dependem dos parâmetros de ruído escolhidos; são uma referência de **consistência do instrumento**, não acurácia
contra a realidade. `src/lib/__tests__/simulation.test.ts` falha se a UI divergir da simulação em mais de 4 p.p.
Os ~70/88/98% do spec original não se sustentaram. Validar de verdade exige coleta com pessoas e um critério externo.

## Limites conhecidos
- O banco de questões é original (não reproduz o RHETI, que é protegido). Passou por revisão editorial assistida por IA (`docs/REVISAO_ITENS.md`), **não** por um especialista: isso ainda é necessário.
- A Function `results.ts` foi testada com driver simulado; a Edge Function `meta.ts` e o banco real ainda não foram exercitados.
- CSP/HSTS do `netlify.toml` só podem ser confirmados em deploy.
- `Salvar PDF` usa a impressão do navegador (Salvar como PDF) com estilo de impressão claro.
