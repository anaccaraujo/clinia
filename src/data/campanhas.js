// Opções e dados iniciais dos Módulos 5 (Gestor) e 6 (Auditoria).
// Tudo fictício, para a demonstração.

export const REDES = [
  { id: 'meta', nome: 'Meta', detalhe: 'Instagram e Facebook' },
  { id: 'google', nome: 'Google', detalhe: 'Busca e YouTube' },
  { id: 'tiktok', nome: 'TikTok', detalhe: 'TikTok Ads' },
  { id: 'linkedin', nome: 'LinkedIn', detalhe: 'LinkedIn Ads' },
]

// Como o público da campanha é escolhido. As três últimas opções
// envolvem dados pessoais e são conferidas pela Auditoria.
export const SEGMENTACOES = [
  { id: 'interesses', nome: 'Interesses gerais' },
  { id: 'localizacao', nome: 'Cidade ou bairro' },
  { id: 'listaPacientes', nome: 'Lista de pacientes da clínica' },
  { id: 'dadosSaude', nome: 'Dados de saúde' },
  { id: 'rastreamento', nome: 'Rastreamento individual' },
]

export const IDADES = [
  { id: 18, nome: '18 anos ou mais' },
  { id: 16, nome: '16 anos ou mais' },
  { id: 13, nome: '13 anos ou mais' },
]

export const TERMO_RESPONSABILIDADE =
  'Li o parecer e os alertas desta campanha. Declaro que as informações do anúncio são verdadeiras e assumo a responsabilidade pela veiculação.'

// Contas de anúncio: duas já conectadas, duas não.
export const REDES_INICIAIS = {
  meta: { conectada: true, conta: 'clinia.agencia', desde: '2026-10-05T12:00:00.000Z' },
  google: { conectada: true, conta: 'ads-clinia', desde: '2026-10-05T12:10:00.000Z' },
  tiktok: { conectada: false },
  linkedin: { conectada: false },
}

// Três campanhas de exemplo, uma para cada situação da Auditoria:
//  1. aprovada, com aceite registrado e no ar;
//  2. reprovada (várias infrações, de propósito, para a demonstração);
//  3. aprovada com alerta, aguardando o aceite do operador.
export const CAMPANHAS_INICIAIS = [
  {
    id: 'camp-1',
    nome: 'Clareamento: avaliação de dezembro',
    clienteId: 'c02',
    clinica: 'Odonto Juazeiro',
    trafego: 'Pago',
    redes: ['meta', 'google'],
    verbaDiaria: 60,
    idadeMin: 18,
    segmentacao: ['interesses', 'localizacao'],
    consentimento: false,
    responsavel: 'Dra. Lia Moraes, CRO-PI 0000',
    texto:
      'Clareamento dental: agende sua avaliação\n\nNa Odonto Juazeiro, você agenda clareamento dental pelo WhatsApp e sai da avaliação com um plano claro: o que será feito, em quanto tempo e por quanto.\n\nCondição: avaliação por R$ 90.\n\nChame no WhatsApp e agende sua avaliação.\n\nResponsável técnico: Dra. Lia Moraes, CRO-PI 0000.',
    status: 'Ativa',
    criadoEm: '2026-11-20T13:00:00.000Z',
    atualizadoEm: '2026-11-20T13:00:00.000Z',
  },
  {
    id: 'camp-2',
    nome: 'Acne: campanha de verão',
    clienteId: 'c03',
    clinica: 'Derma Cajuína',
    trafego: 'Pago',
    redes: ['meta', 'tiktok'],
    verbaDiaria: 80,
    idadeMin: 16,
    segmentacao: ['listaPacientes', 'dadosSaude', 'rastreamento'],
    consentimento: false,
    responsavel: '',
    texto:
      'ACNE NUNCA MAIS! Resultado garantido em 7 dias\n\nSabemos que você sofre com acne. Na Derma Cajuína, o tratamento é 100% eficaz e sem dor. Veja o antes e depois das nossas pacientes.\n\nÚltimas vagas: só até sexta-feira.\n\nResponsável técnico: [nome e registro profissional].',
    status: 'Pausada',
    criadoEm: '2026-12-01T14:00:00.000Z',
    atualizadoEm: '2026-12-01T14:00:00.000Z',
  },
  {
    id: 'camp-3',
    nome: 'Pilates clínico: turmas de janeiro',
    clienteId: 'c04',
    clinica: 'Fisio Cerrado',
    trafego: 'Orgânico',
    redes: ['meta'],
    verbaDiaria: 0,
    idadeMin: 18,
    segmentacao: [],
    consentimento: false,
    responsavel: 'Dr. Hugo Sena, CREFITO-14 0000',
    texto:
      'Como funciona o pilates clínico na prática\n\nNa Fisio Cerrado, você entende como funciona o pilates clínico antes de decidir qualquer coisa: o que é feito, quanto tempo leva e quais cuidados vêm depois.\n\nAs vagas desta condição são limitadas à agenda do mês.\n\nToque no link da bio e veja como funciona.\n\nResponsável técnico: Dr. Hugo Sena, CREFITO-14 0000.',
    status: 'Pausada',
    criadoEm: '2026-12-02T15:00:00.000Z',
    atualizadoEm: '2026-12-02T15:00:00.000Z',
  },
]

// O aceite da campanha 1 já vem registrado.
export const ACEITES_INICIAIS = [
  {
    id: 'aceite-1',
    campanhaId: 'camp-1',
    campanha: 'Clareamento: avaliação de dezembro',
    versao: '2026-11-20T13:00:00.000Z',
    operador: 'Marina Costa',
    email: 'equipe@clinia.com',
    parecer: 'Favorável',
    alertas: 0,
    data: '2026-11-20T13:20:00.000Z',
  },
]
