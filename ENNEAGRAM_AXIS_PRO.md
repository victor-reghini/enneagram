# INSTRUÇÕES DE ENGENHARIA: ENNEAGRAM AXIS PRO

Você atuará como Arquiteto de Software e Engenheiro Front-end Sênior. Sua tarefa é desenvolver a aplicação web "EnneaAxes: Mapeamento Multidimensional dos 9 Tipos e Variantes Instintivas", seguindo a arquitetura visual de múltiplos eixos do 12axes (https://12axes.vercel.app/).

---

## 1. DESIGN SYSTEM E ESTÉTICA (REFERÊNCIA 12axes)
- **Tema:** Dark mode com visual técnico e minimalista (tons de ardósia e grafite `#0f172a`, cartões `#1e293b`).
- **Estrutura das Barras (12 Eixos Simultâneos):**
  * Agrupamento visual por centros:
    - Centro Instintivo (Tipos 8, 9, 1): Acentos em Vermelho / Terracota.
    - Centro Emocional (Tipos 2, 3, 4): Acentos em Verde / Esmeralda.
    - Centro Racional (Tipos 5, 6, 7): Acentos em Azul / Ciano.
    - Centro dos Instintos (SP, SO, SX): Acentos em Roxo / Âmbar / Magenta.
  * Barras horizontais indicando a pontuação percentual (0% a 100%) com rótulos perfeitamente alinhados e micro-animações CSS.

---

## 2. ARQUITETURA RESILIENTE E ENTREGA INCREMENTAL
Construa o sistema modularizado para que ele funcione imediatamente, mesmo com variáveis de ambiente ausentes:

1. **Fase 1 (Client-First / Armazenamento Local):**
   - Estado retido no `localStorage`.
   - Se o banco não estiver configurado, serializa o vetor com os 12 eixos em Base64 no hash da URL (`/results#data={base64}`). A tela de resultados lê o hash e monta o painel sem depender de nenhuma chamada de rede.
   - Gerador de imagens client-side via HTML5 Canvas (Stories 9:16 e Feed 1:1).
   - Exportação de dossiê resumido em PDF diretamente pelo navegador.
   - Paywall Simulado: Modo de demonstração ativo caso a Stripe não esteja conectada, liberando o relatório avançado imediatamente para validação do fluxo.

2. **Fase 2 (Banco de Dados Serverless):**
   - Conexão configurável via Netlify Function com Supabase/PostgreSQL. Se as credenciais existirem, salva os dados e gera rota com ID limpo (`/r/{id}`).
   - Modo de Comparação entre Usuários: Compara perfis por ID do banco ou decodificando dois hashes na URL (`/compare?a={hashA}&b={hashB}`).

3. **Fase 3 (Gateway Stripe Plug-and-Play):**
   - Endpoints `/api/create-checkout-session` e `/api/stripe-webhook` com verificação de assinatura via `stripe.webhooks.constructEvent`.
   - Caso as variáveis da Stripe não existam no ambiente, o sistema desativa silenciosamente a cobrança e opera no Modo Demo da Fase 1.

---

## 3. INFRAESTRUTURA NETLIFY E SEGURANÇA
- **Stack:** Next.js 14+ (App Router) ou Vite + React com TypeScript e Tailwind CSS.
- **Hospedagem:** Netlify com Edge Functions para metatags dinâmicas.
- **Segurança no `netlify.toml`:**
  * Headers CSP rígidos (apenas `'self'` e `https://js.stripe.com`).
  * `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`.
  * Esquemas Zod para validar payloads de submissão do formulário.
  * Assinatura criptográfica dos resultados para impedir alterações locais nas pontuações.

---

## 4. MOTOR PSICOMÉTRICO E MODALIDADES DO QUIZ
- **Base Teórica:** RHETI (Riso-Hudson Enneagram Type Indicator) e Teoria das Variantes Instintivas de Claudio Naranjo.
- **Estrutura de 12 Eixos Independentes:**
  * 9 eixos para os Tipos 1 ao 9.
  * 3 eixos para as variantes: Autopreservação (SP), Social (SO) e Sexual/Transmissão (SX).
- **Lógica de Resolução Algorítmica:**
  * Cálculo do Tipo Principal (maior score).
  * Resolução de Asas: Comparação entre os vizinhos imediatos $T_{n-1}$ e $T_{n+1}$ no anel cíclico módulo 9.
  * Identificação do Tri-Tipo: Maior pontuação em cada um dos três centros.
  * Identificação do Instinto Cego: Menor pontuação entre as três variantes instintivas.
- **Modalidades de Teste:**
  * **Rápido:** 36 afirmativas (3 por tipo/instinto) | ~5-6 min | ~70% de precisão (triagem inicial).
  * **Médio:** 72 afirmativas (6 por tipo/instinto) | ~10-12 min | ~88% de precisão (definição confiável de tipo e asa).
  * **Completo:** 144 afirmativas (12 por tipo/instinto) | ~22-25 min | ~98% de precisão (resolução exata de Tri-Tipo e instinto cego).
- **Banco de Questões:** Crie o arquivo `src/data/enneagramQuestions.json` contendo no mínimo 240 itens balanceados.

---

## 5. COMPARTILHAMENTO, EXPORTAÇÃO E COMPARAÇÃO
- **Canvas Exporter:** Gerador de cartões 9:16 (Stories) e 1:1 (Feed/WhatsApp) com o gráfico de barras dos 12 eixos agrupados por cor e badge central do tipo dominante (ex: `4w5 SX/SP`).
- **Botão WhatsApp:** Texto automático com link: *"Meu resultado no EnneaAxes: Tipo [X] com asa [Y] | Subtipo [Z]. Compare seus eixos com os meus: [LINK]"*.
- **Comparador de Personalidades:** Rota `/compare` cruzando dois perfis e gerando uma análise de sinergia afetiva e pontos de atrito no trabalho.

Construa a aplicação com separação clara de responsabilidades, componentes reutilizáveis e código TypeScript tipado.