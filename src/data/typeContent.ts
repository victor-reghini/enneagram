import type { InstinctId, TypeNumber } from '../types/enneagram';

export interface TypeContent {
  tagline: string;
  desire: string;
  fear: string;
  strengths: string[];
  challenges: string[];
  /** Tipo para onde se move em crescimento (integração) e sob estresse (desintegração). */
  growth: TypeNumber;
  stress: TypeNumber;
  /** Relacionamentos: o que traz / o que precisa receber. */
  gives: string;
  needs: string;
  /** Trabalho: como atua / o que mais o irrita. */
  workStyle: string;
  trigger: string;
}

export const TYPE_CONTENT: Record<TypeNumber, TypeContent> = {
  1: {
    tagline: 'Busca fazer o certo e melhorar o mundo, guiado por um crítico interno exigente.',
    desire: 'Ser íntegro, correto e equilibrado.',
    fear: 'Ser corrupto, defeituoso ou errado.',
    strengths: ['Ética e consistência', 'Atenção a detalhes e qualidade', 'Senso de responsabilidade'],
    challenges: ['Autocrítica e rigidez', 'Ressentimento guardado', 'Dificuldade de relaxar'],
    growth: 7,
    stress: 4,
    gives: 'confiabilidade, coerência e empenho em fazer a coisa certa',
    needs: 'reconhecimento do esforço e permissão para relaxar sem culpa',
    workStyle: 'metódico, exigente com qualidade e prazos, protege padrões e processos',
    trigger: 'trabalho descuidado, improviso sem critério e falta de compromisso com o combinado',
  },
  2: {
    tagline: 'Se realiza cuidando dos outros e sendo necessário, às vezes à custa de si.',
    desire: 'Ser amado e querido.',
    fear: 'Ser indesejado ou dispensável.',
    strengths: ['Empatia e calor humano', 'Generosidade', 'Percepção das necessidades alheias'],
    challenges: ['Dificuldade de pedir e de dizer não', 'Esperar retribuição', 'Negligenciar as próprias necessidades'],
    growth: 4,
    stress: 8,
    gives: 'acolhimento, atenção e gestos concretos de cuidado',
    needs: 'gratidão explícita e abertura para que também receba ajuda',
    workStyle: 'cria vínculos, apoia a equipe e antecipa o que os outros precisam',
    trigger: 'frieza, falta de reconhecimento e ser tratado como apenas mais uma engrenagem',
  },
  3: {
    tagline: 'Orientado a metas, eficiência e imagem de sucesso; energiza quem está ao redor.',
    desire: 'Sentir-se valioso e admirado.',
    fear: 'Ser sem valor fora das próprias conquistas.',
    strengths: ['Foco em resultados', 'Adaptabilidade', 'Capacidade de motivar'],
    challenges: ['Confundir valor com desempenho', 'Evitar emoções difíceis', 'Cuidar demais da imagem'],
    growth: 6,
    stress: 9,
    gives: 'energia, iniciativa e vontade de construir algo junto',
    needs: 'ser valorizado também pelo que é, e não só pelo que entrega',
    workStyle: 'rápido, orientado a metas, bom em vender ideias e destravar entregas',
    trigger: 'lentidão, burocracia sem propósito e exposição a fracasso público',
  },
  4: {
    tagline: 'Busca identidade, profundidade e autenticidade; sente tudo com intensidade.',
    desire: 'Ser único e encontrar seu verdadeiro eu.',
    fear: 'Não ter identidade ou significado próprio.',
    strengths: ['Profundidade emocional', 'Criatividade', 'Autenticidade'],
    challenges: ['Sensação crônica de falta', 'Oscilação de humor', 'Comparação e inveja'],
    growth: 1,
    stress: 2,
    gives: 'presença emocional, profundidade e sensibilidade para o que importa',
    needs: 'ser visto e compreendido, sem ser reduzido ou apressado',
    workStyle: 'criativo, busca significado e acabamento autêntico no que faz',
    trigger: 'trabalho genérico, superficialidade e críticas que soam impessoais',
  },
  5: {
    tagline: 'Observa, analisa e acumula conhecimento; protege seu tempo e sua energia.',
    desire: 'Ser capaz e competente.',
    fear: 'Ser inútil, incapaz ou invadido.',
    strengths: ['Análise profunda', 'Independência', 'Visão sistêmica'],
    challenges: ['Isolamento', 'Distância emocional', 'Adiar a ação por mais informação'],
    growth: 8,
    stress: 7,
    gives: 'lealdade silenciosa, ideias originais e respeito ao espaço do outro',
    needs: 'autonomia, tempo a sós e interações sem cobrança emocional imediata',
    workStyle: 'especialista, independente, entrega após estudar a fundo o problema',
    trigger: 'reuniões sem pauta, cobrança de resposta imediata e invasão de privacidade',
  },
  6: {
    tagline: 'Busca segurança, antecipa riscos e valoriza lealdade; oscila entre confiança e dúvida.',
    desire: 'Ter segurança e apoio.',
    fear: 'Ficar sem apoio ou orientação.',
    strengths: ['Lealdade', 'Prontidão e prevenção', 'Senso crítico'],
    challenges: ['Ansiedade e dúvida', 'Desconfiança', 'Dependência de validação externa'],
    growth: 9,
    stress: 3,
    gives: 'compromisso, cuidado com a segurança do outro e disposição de ficar nas dificuldades',
    needs: 'consistência, transparência e conversas abertas sobre as preocupações',
    workStyle: 'cuidadoso, prevê problemas, forte em times e processos de confiança',
    trigger: 'mudanças bruscas, ambiguidade, promessas não cumpridas e falta de transparência',
  },
  7: {
    tagline: 'Entusiasta de ideias e experiências; foge da dor buscando possibilidades.',
    desire: 'Ser feliz, satisfeito e livre.',
    fear: 'Ficar preso à dor ou à privação.',
    strengths: ['Otimismo e energia', 'Criatividade', 'Visão de possibilidades'],
    challenges: ['Dispersão', 'Evitar o desconforto', 'Dificuldade de compromisso'],
    growth: 5,
    stress: 1,
    gives: 'leveza, aventura e capacidade de ver saída onde parece não haver',
    needs: 'liberdade, variedade e espaço para não se sentir cobrado ou preso',
    workStyle: 'inovador, ótimo em brainstorm e começos; precisa de variedade para manter o ritmo',
    trigger: 'microgerenciamento, rotina rígida e tom pesado ou pessimista',
  },
  8: {
    tagline: 'Forte, direto e protetor; quer controlar o próprio destino e defender os seus.',
    desire: 'Proteger-se e determinar o próprio rumo.',
    fear: 'Ser controlado ou ferido.',
    strengths: ['Liderança e coragem', 'Franqueza', 'Proteção dos mais fracos'],
    challenges: ['Dominar a conversa', 'Esconder vulnerabilidade', 'Excesso de intensidade'],
    growth: 2,
    stress: 5,
    gives: 'proteção, firmeza e presença que transmite segurança',
    needs: 'franqueza, respeito aos limites e espaço seguro para mostrar vulnerabilidade',
    workStyle: 'decidido, assume a linha de frente e cobra resultado direto',
    trigger: 'rodeios, manipulação, falta de posicionamento e tentativas de controle',
  },
  9: {
    tagline: 'Pacificador que busca harmonia; tende a se acomodar e se anular para evitar conflito.',
    desire: 'Ter paz interior e estabilidade.',
    fear: 'Perda, separação e conflito.',
    strengths: ['Mediação e acolhimento', 'Estabilidade', 'Aceitação das diferenças'],
    challenges: ['Procrastinação', 'Anular as próprias prioridades', 'Raiva passiva'],
    growth: 3,
    stress: 6,
    gives: 'tranquilidade, escuta sem julgamento e aceitação genuína',
    needs: 'convite explícito para opinar e tempo para chegar às próprias decisões',
    workStyle: 'conciliador, estável, sustenta o time e acalma tensões',
    trigger: 'pressão, ultimatos, conflito aberto e mudanças repentinas de rumo',
  },
};

export const INSTINCT_CONTENT: Record<InstinctId, { focus: string; looks: string; blind: string }> = {
  SP: {
    focus: 'Conforto, segurança, saúde, recursos e a base prática da vida.',
    looks: 'Cuida de casa, rotina, corpo e finanças; prepara-se para o que pode faltar.',
    blind: 'Ao ignorar a autopreservação, a pessoa pode negligenciar descanso, saúde, dinheiro e rotina prática, vivendo no improviso ou no excesso.',
  },
  SO: {
    focus: 'Grupos, pertencimento, papéis e contribuição para algo maior.',
    looks: 'Percebe a dinâmica social, conecta pessoas e se importa com sua posição no grupo.',
    blind: 'Ao ignorar o social, a pessoa pode se sentir deslocada em grupos, evitar a vida em comunidade e subestimar o peso das relações coletivas.',
  },
  SX: {
    focus: 'Intensidade, química, conexão profunda e atração por estímulos fortes.',
    looks: 'Busca poucas conexões intensas e vive com paixão aquilo que escolhe.',
    blind: 'Ao ignorar o sexual/transmissão, a pessoa pode evitar intensidade, desconfiar de entrega profunda e viver relações mais mornas ou protegidas.',
  },
};
