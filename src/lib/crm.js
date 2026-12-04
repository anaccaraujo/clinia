import { HISTORICO, TOTAL_SEMANAS } from '../data/crm.js'

// Cálculos do dashboard. Todos os KPIs saem daqui, somando o histórico
// semanal das campanhas. Nenhum indicador é digitado à mão: por isso os
// cartões, o gráfico, o funil e a tabela sempre batem entre si.

const ZERO = { leads: 0, clientes: 0, investimento: 0, receita: 0 }

function somar(a, b) {
  return {
    leads: a.leads + b.leads,
    clientes: a.clientes + b.clientes,
    investimento: a.investimento + b.investimento,
    receita: a.receita + b.receita,
  }
}

// Acrescenta os índices derivados a um total.
//   conversão = clientes / leads
//   ROI       = (receita - investimento) / investimento
//   CPL       = investimento / leads (custo por lead)
function comIndices(total) {
  return {
    ...total,
    conversao: total.leads ? total.clientes / total.leads : 0,
    roi: total.investimento ? (total.receita - total.investimento) / total.investimento : null,
    cpl: total.investimento && total.leads ? total.investimento / total.leads : null,
  }
}

function totalDaCampanha(item, inicio, fim) {
  return item.semanas.slice(inicio, fim).reduce(somar, ZERO)
}

// KPIs do período escolhido e do período anterior de mesmo tamanho.
// "extras" são os leads do formulário da Home e os fechamentos feitos
// na tela, que entram no período atual.
export function resumoDoPeriodo(semanas, extras = ZERO) {
  const fim = TOTAL_SEMANAS
  const inicio = fim - semanas
  const atual = HISTORICO.map((h) => totalDaCampanha(h, inicio, fim)).reduce(somar, extras)
  const anterior = HISTORICO.map((h) => totalDaCampanha(h, inicio - semanas, inicio)).reduce(somar, ZERO)
  return { atual: comIndices(atual), anterior: comIndices(anterior) }
}

// Data da segunda-feira de cada semana, para o eixo do gráfico.
function inicioDaSemana(posicao) {
  const hoje = new Date()
  const segunda = new Date(hoje)
  segunda.setDate(hoje.getDate() - ((hoje.getDay() + 6) % 7))
  segunda.setDate(segunda.getDate() - (TOTAL_SEMANAS - 1 - posicao) * 7)
  return segunda
}

// Leads por semana, separados em tráfego pago e orgânico.
export function serieSemanal(semanas, leadsDoSite = 0) {
  const pontos = []
  for (let s = TOTAL_SEMANAS - semanas; s < TOTAL_SEMANAS; s++) {
    const ponto = { inicio: inicioDaSemana(s), Pago: 0, Orgânico: 0 }
    HISTORICO.forEach((h) => {
      ponto[h.campanha.trafego] += h.semanas[s].leads
    })
    pontos.push(ponto)
  }
  // O formulário do site é captação orgânica e cai na semana atual.
  pontos[pontos.length - 1]['Orgânico'] += leadsDoSite
  return pontos
}

// Funil comercial. O primeiro e o último degrau são contagens do
// período; os degraus do meio usam proporções fixas de simulação.
export function funil(total) {
  return [
    { etapa: 'Leads', valor: total.leads },
    { etapa: 'Contatados', valor: Math.round(total.leads * 0.81) },
    { etapa: 'Diagnóstico enviado', valor: Math.round(total.leads * 0.52) },
    { etapa: 'Proposta', valor: Math.round(total.leads * 0.21) },
    { etapa: 'Clientes', valor: total.clientes },
  ]
}

// Tabela de campanhas, com a recomendação do assistente para cada uma.
export function campanhasNoPeriodo(semanas) {
  const fim = TOTAL_SEMANAS
  return HISTORICO.map((h) => {
    const total = comIndices(totalDaCampanha(h, fim - semanas, fim))
    return { ...h.campanha, ...total, recomendacao: recomendar(h.campanha, total) }
  })
}

function recomendar(campanha, total) {
  if (campanha.trafego === 'Orgânico') {
    return { tom: 'bom', texto: 'Manter: gera clientes sem custo de mídia' }
  }
  if (total.roi < 0) {
    return { tom: 'critico', texto: 'Pausar e mover a verba para a campanha de maior ROI' }
  }
  if (total.roi >= 3) {
    return { tom: 'bom', texto: 'Aumentar a verba: retorno alto' }
  }
  return { tom: 'atencao', texto: 'Manter e testar novos criativos' }
}

// Variação entre dois valores, em fração (0.12 = +12%).
export function variacao(atual, anterior) {
  return anterior ? (atual - anterior) / anterior : 0
}
