// Ponto de encaixe da monetização (Fase 3 — NÃO implementada ainda).
//
// Hoje o relatório avançado é liberado para todos ("Modo de demonstração").
// Quando o Stripe for ligado: implementar /api/create-checkout-session e
// /api/stripe-webhook (netlify/functions), checar o pagamento aqui e devolver
// `false` para quem ainda não pagou. O restante da UI já consulta só estas duas funções.

export const isDemoMode = (): boolean => true;

export const isAdvancedReportUnlocked = (_resultId: string): boolean => {
  void _resultId;
  return true;
};
