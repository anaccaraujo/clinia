import { preverConversao } from '../lib/previsao.js'

// Dados SIMULADOS do CRM (Módulo 2).
// Tudo aqui é fictício e serve para popular o dashboard na demonstração.
// Em um produto real, estes dados viriam de um banco (ex.: Supabase) e
// das APIs das plataformas de anúncio.

// Gerador de números "aleatórios" com semente fixa: sempre produz a
// mesma sequência, então o dashboard mostra os mesmos números em
// qualquer computador (importante para a demo não mudar na hora).
function criarSorteio(semente) {
  let estado = semente
  return function sortear() {
    estado = (estado + 0x6d2b79f5) | 0
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ---------- Campanhas da própria agência (para captar clínicas) ----------
// leadsSemana, investSemana e taxaFechamento são as médias de cada
// campanha; o histórico semanal abaixo é gerado a partir delas.
export const CAMPANHAS = [
  { id: 'google-busca', nome: 'Busca: marketing para clínicas', canal: 'Google', trafego: 'Pago', investSemana: 1200, leadsSemana: 22, taxaFechamento: 0.11, ticket: 2990 },
  { id: 'reels-agenda', nome: 'Reels: agenda cheia em 90 dias', canal: 'Instagram', trafego: 'Pago', investSemana: 900, leadsSemana: 24, taxaFechamento: 0.06, ticket: 2990 },
  { id: 'linkedin-gestores', nome: 'Gestores de clínicas', canal: 'LinkedIn', trafego: 'Pago', investSemana: 500, leadsSemana: 5, taxaFechamento: 0.09, ticket: 5490 },
  { id: 'tiktok-bastidores', nome: 'Bastidores da agência', canal: 'TikTok', trafego: 'Pago', investSemana: 300, leadsSemana: 10, taxaFechamento: 0.012, ticket: 1490 },
  { id: 'insta-educativo', nome: 'Conteúdo educativo: LGPD na saúde', canal: 'Instagram', trafego: 'Orgânico', investSemana: 0, leadsSemana: 9, taxaFechamento: 0.05, ticket: 1490 },
  { id: 'indicacoes', nome: 'Programa de indicação', canal: 'Indicação', trafego: 'Orgânico', investSemana: 0, leadsSemana: 3, taxaFechamento: 0.3, ticket: 2990 },
]

export const TOTAL_SEMANAS = 24

// Histórico semanal de cada campanha. A posição 23 é a semana atual.
export const HISTORICO = CAMPANHAS.map((campanha, indice) => {
  const sortear = criarSorteio(100 + indice)
  let acumulado = 0
  const semanas = Array.from({ length: TOTAL_SEMANAS }, (_, semana) => {
    // A agência cresce: há 24 semanas o volume era 72% do atual.
    const crescimento = 0.72 + 0.28 * (semana / (TOTAL_SEMANAS - 1))
    const variacao = 0.85 + sortear() * 0.3
    const leads = Math.round(campanha.leadsSemana * crescimento * variacao)

    // Clientes fechados: acumula a taxa e libera um cliente a cada
    // número inteiro, para o total bater com a taxa média.
    acumulado += leads * campanha.taxaFechamento
    const clientes = Math.floor(acumulado)
    acumulado -= clientes

    const investimento = Math.round(campanha.investSemana * (0.9 + sortear() * 0.2))
    // Receita = primeira mensalidade de cada cliente fechado (conta conservadora).
    return { leads, clientes, investimento, receita: clientes * campanha.ticket }
  })
  return { campanha, semanas }
})

// ---------- Leads em negociação ----------
export const ESTAGIOS = ['Novo', 'Contatado', 'Diagnóstico enviado', 'Proposta', 'Cliente']

export const LEADS = [
  { id: 'l01', nome: 'Dra. Helena Prado', clinica: 'Clínica Aurora', especialidade: 'Dermatologia e estética', origem: 'Google', pacote: 'crescimento', estagio: 'Proposta', videos: 5, visitasPacotes: 4, respondeuWhatsApp: true, diasSemContato: 1 },
  { id: 'l02', nome: 'Dr. Caio Moura', clinica: 'Odonto Jatobá', especialidade: 'Odontologia', origem: 'Instagram', pacote: 'crescimento', estagio: 'Diagnóstico enviado', videos: 4, visitasPacotes: 2, respondeuWhatsApp: true, diasSemContato: 2 },
  { id: 'l03', nome: 'Lívia Sampaio', clinica: 'Fisio Parnaíba', especialidade: 'Fisioterapia', origem: 'Indicação', pacote: 'essencial', estagio: 'Contatado', videos: 1, visitasPacotes: 1, respondeuWhatsApp: true, diasSemContato: 3 },
  { id: 'l04', nome: 'Dr. Otávio Reis', clinica: 'Instituto Buriti', especialidade: 'Clínica médica', origem: 'LinkedIn', pacote: 'premium', estagio: 'Proposta', videos: 3, visitasPacotes: 5, respondeuWhatsApp: true, diasSemContato: 4 },
  { id: 'l05', nome: 'Bruna Teles', clinica: 'Espaço Ipê Saúde', especialidade: 'Psicologia', origem: 'Instagram', pacote: 'essencial', estagio: 'Novo', videos: 2, visitasPacotes: 0, respondeuWhatsApp: false, diasSemContato: 1 },
  { id: 'l06', nome: 'Dr. Samuel Brito', clinica: 'Sorriso Carnaúba', especialidade: 'Odontologia', origem: 'Google', pacote: 'crescimento', estagio: 'Contatado', videos: 0, visitasPacotes: 2, respondeuWhatsApp: false, diasSemContato: 6 },
  { id: 'l07', nome: 'Renata Queiroz', clinica: 'Pediatria Babaçu', especialidade: 'Clínica médica', origem: 'TikTok', pacote: 'essencial', estagio: 'Novo', videos: 3, visitasPacotes: 0, respondeuWhatsApp: false, diasSemContato: 2 },
  { id: 'l08', nome: 'Dr. Ivan Leal', clinica: 'Clínica Poti', especialidade: 'Clínica médica', origem: 'Google', pacote: 'premium', estagio: 'Diagnóstico enviado', videos: 2, visitasPacotes: 3, respondeuWhatsApp: true, diasSemContato: 9 },
  { id: 'l09', nome: 'Marcela Dantas', clinica: 'Vitral Psicologia', especialidade: 'Psicologia', origem: 'Instagram', pacote: 'essencial', estagio: 'Contatado', videos: 6, visitasPacotes: 1, respondeuWhatsApp: false, diasSemContato: 5 },
  { id: 'l10', nome: 'Dr. Fábio Lacerda', clinica: 'Derma Caju', especialidade: 'Dermatologia e estética', origem: 'TikTok', pacote: 'crescimento', estagio: 'Novo', videos: 1, visitasPacotes: 0, respondeuWhatsApp: false, diasSemContato: 12 },
  { id: 'l11', nome: 'Paula Arruda', clinica: 'Clínica Mandacaru', especialidade: 'Fisioterapia', origem: 'Indicação', pacote: 'crescimento', estagio: 'Diagnóstico enviado', videos: 2, visitasPacotes: 3, respondeuWhatsApp: true, diasSemContato: 1 },
  { id: 'l12', nome: 'Dr. Nuno Farias', clinica: 'Centro Oiti', especialidade: 'Odontologia', origem: 'LinkedIn', pacote: 'crescimento', estagio: 'Novo', videos: 0, visitasPacotes: 1, respondeuWhatsApp: false, diasSemContato: 13 },
]

// ---------- Clientes ativos (clínicas que já contrataram) ----------
// variacaoLeads: mudança percentual nos leads da clínica em relação ao mês anterior.
export const CLIENTES = [
  { id: 'c01', clinica: 'Clínica Angico', especialidade: 'Clínica médica', pacote: 'premium', mesesContrato: 14, diasSemAcesso: 1, variacaoLeads: 12, chamadosAbertos: 0, pagamentoAtrasado: false },
  { id: 'c02', clinica: 'Odonto Juazeiro', especialidade: 'Odontologia', pacote: 'crescimento', mesesContrato: 8, diasSemAcesso: 3, variacaoLeads: 5, chamadosAbertos: 0, pagamentoAtrasado: false },
  { id: 'c03', clinica: 'Derma Cajuína', especialidade: 'Dermatologia e estética', pacote: 'crescimento', mesesContrato: 3, diasSemAcesso: 21, variacaoLeads: -32, chamadosAbertos: 2, pagamentoAtrasado: true },
  { id: 'c04', clinica: 'Fisio Cerrado', especialidade: 'Fisioterapia', pacote: 'essencial', mesesContrato: 5, diasSemAcesso: 16, variacaoLeads: -18, chamadosAbertos: 1, pagamentoAtrasado: false },
  { id: 'c05', clinica: 'Instituto Pequi', especialidade: 'Clínica médica', pacote: 'premium', mesesContrato: 20, diasSemAcesso: 2, variacaoLeads: 8, chamadosAbertos: 0, pagamentoAtrasado: false },
  { id: 'c06', clinica: 'Sorriso Timon', especialidade: 'Odontologia', pacote: 'essencial', mesesContrato: 2, diasSemAcesso: 26, variacaoLeads: -40, chamadosAbertos: 1, pagamentoAtrasado: true },
  { id: 'c07', clinica: 'Clínica Sete Cidades', especialidade: 'Clínica médica', pacote: 'crescimento', mesesContrato: 11, diasSemAcesso: 6, variacaoLeads: -4, chamadosAbertos: 0, pagamentoAtrasado: false },
  { id: 'c08', clinica: 'Espaço Bacuri', especialidade: 'Psicologia', pacote: 'essencial', mesesContrato: 7, diasSemAcesso: 12, variacaoLeads: -22, chamadosAbertos: 2, pagamentoAtrasado: false },
  { id: 'c09', clinica: 'Pediatria Delta', especialidade: 'Clínica médica', pacote: 'crescimento', mesesContrato: 16, diasSemAcesso: 4, variacaoLeads: 2, chamadosAbertos: 1, pagamentoAtrasado: false },
  { id: 'c10', clinica: 'Clínica Rio Longá', especialidade: 'Dermatologia e estética', pacote: 'premium', mesesContrato: 9, diasSemAcesso: 9, variacaoLeads: -10, chamadosAbertos: 0, pagamentoAtrasado: false },
]

// ---------- Base histórica: 2.000 leads já encerrados ----------
// Usada para o insight "quem vê mais vídeos fecha mais". Cada lead
// recebe sinais sorteados e "fecha" ou não conforme a chance do modelo.
// CALIBRAGEM: o modelo pontua leads em negociação ativa. Na base
// completa, a maioria dos leads nunca chega a negociar, então a chance
// é reduzida para a média geral ficar próxima da conversão do dashboard.
const ORIGENS = ['Google', 'Instagram', 'Instagram', 'TikTok', 'LinkedIn', 'Indicação']
const CALIBRAGEM = 0.2

export const HISTORICO_LEADS = (() => {
  const sortear = criarSorteio(7)
  return Array.from({ length: 2000 }, () => {
    const lead = {
      videos: Math.floor(sortear() * 7),
      visitasPacotes: Math.floor(sortear() * 5),
      respondeuWhatsApp: sortear() < 0.45,
      diasSemContato: Math.floor(sortear() * 10),
      origem: ORIGENS[Math.floor(sortear() * ORIGENS.length)],
    }
    return { ...lead, fechou: sortear() < preverConversao(lead).chance * CALIBRAGEM }
  })
})()
