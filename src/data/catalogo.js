// Catálogo de produtos e serviços da agência (Módulo 1).
// Preços fictícios, usados só para a demonstração do MVP.

export const PACOTES = [
  {
    id: 'essencial',
    nome: 'Essencial',
    preco: 1490,
    paraQuem: 'Para o consultório que ainda não tem presença constante nas redes.',
    itens: [
      '12 posts por mês com texto gerado por IA e revisado',
      'Perfil da clínica no Google atualizado',
      'Relatório mensal de alcance e contatos',
    ],
  },
  {
    id: 'crescimento',
    nome: 'Crescimento',
    preco: 2990,
    destaque: true,
    paraQuem: 'Para a clínica que quer encher a agenda com anúncios.',
    itens: [
      'Tudo do Essencial',
      'Tráfego pago no Instagram e no Google',
      'Reels e Stories prontos para publicar',
      'CRM com dashboard de leads e conversão',
      'Auditoria de cada campanha antes de ir ao ar',
    ],
  },
  {
    id: 'premium',
    nome: 'Premium',
    preco: 5490,
    paraQuem: 'Para clínicas com várias especialidades ou mais de uma unidade.',
    itens: [
      'Tudo do Crescimento',
      'Previsão de agendamentos e de risco de perda de pacientes',
      'Campanhas em Instagram, Google, TikTok e LinkedIn',
      'Auditoria contínua de LGPD e publicidade em saúde',
    ],
  },
]

export const SERVICOS_AVULSOS = [
  { nome: 'Diagnóstico de presença digital', preco: 0 },
  { nome: 'Página de agendamento on-line', preco: 890 },
  { nome: 'Pacote de 8 Reels', preco: 1200 },
  { nome: 'Auditoria de LGPD de uma campanha', preco: 450 },
]

export const ESPECIALIDADES = [
  'Clínica médica',
  'Odontologia',
  'Dermatologia e estética',
  'Fisioterapia',
  'Psicologia',
  'Outra',
]

export function formatarPreco(valor) {
  if (valor === 0) return 'Grátis'
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  })
}
