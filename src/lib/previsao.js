// Análise preditiva do CRM (Módulo 2).
//
// O QUE É: dois modelos de pontuação no formato de uma regressão
// logística. Cada sinal de comportamento tem um peso; somamos os pesos
// e a função sigmoide transforma a soma em uma probabilidade de 0 a 100%.
//
// O QUE NÃO É: um modelo treinado. Em um produto real, os pesos seriam
// aprendidos com o histórico de clientes da agência. Aqui eles foram
// definidos à mão para a demonstração, e ficam visíveis na tela
// ("Como a previsão é calculada") para que a previsão seja explicável.

function sigmoide(z) {
  return 1 / (1 + Math.exp(-z))
}

// ---------- Modelo 1: chance de um lead virar cliente ----------

export const PESOS_LEAD = {
  base: -2.4,
  video: 0.42, // por vídeo assistido (conta até 6)
  visita: 0.3, // por visita à página de pacotes (conta até 5)
  whatsapp: 0.9, // respondeu no WhatsApp
  diaSemContato: -0.09, // por dia sem contato (conta até 14)
  origem: {
    Indicação: 1.1,
    'Formulário do site': 1.6,
    Google: 0.5,
    LinkedIn: 0.3,
    Instagram: 0.1,
    TikTok: -0.4,
  },
}

export function preverConversao(lead) {
  const p = PESOS_LEAD
  const videos = Math.min(lead.videos, 6)
  const visitas = Math.min(lead.visitasPacotes, 5)
  const dias = Math.min(lead.diasSemContato, 14)

  // Cada fator guarda quanto ele empurrou a previsão para cima ou para baixo.
  const fatores = [
    { nome: `Assistiu a ${lead.videos} vídeo(s)`, peso: videos * p.video },
    { nome: `Visitou a página de pacotes ${lead.visitasPacotes} vez(es)`, peso: visitas * p.visita },
    {
      nome: lead.respondeuWhatsApp ? 'Respondeu no WhatsApp' : 'Ainda não respondeu no WhatsApp',
      peso: lead.respondeuWhatsApp ? p.whatsapp : 0,
    },
    { nome: `Origem: ${lead.origem}`, peso: p.origem[lead.origem] ?? 0 },
    { nome: `${lead.diasSemContato} dia(s) sem contato`, peso: dias * p.diaSemContato },
  ]

  const soma = fatores.reduce((total, f) => total + f.peso, p.base)
  return { chance: sigmoide(soma), fatores }
}

// Recomendação de próxima ação, de acordo com a chance prevista.
export function proximaAcao(chance) {
  if (chance >= 0.6) return 'Ligar hoje e enviar a proposta'
  if (chance >= 0.35) return 'Enviar o diagnóstico e convidar para uma demonstração'
  return 'Manter em nutrição com conteúdo em vídeo'
}

// ---------- Modelo 2: risco de um cliente cancelar (churn) ----------

export const PESOS_CHURN = {
  base: -2.8,
  diaSemAcesso: 0.07, // por dia sem abrir o painel (conta até 30)
  pagamentoAtrasado: 1.3,
  chamado: 0.5, // por chamado de suporte aberto (conta até 3)
  quedaLeads: 0.04, // por ponto percentual de queda nos leads (conta até 50)
  mesContrato: -0.03, // por mês de contrato: cliente antigo cancela menos (até 24)
}

export function preverChurn(cliente) {
  const p = PESOS_CHURN
  const queda = Math.min(Math.max(-cliente.variacaoLeads, 0), 50)

  const fatores = [
    {
      nome: `${cliente.diasSemAcesso} dia(s) sem abrir o painel`,
      peso: Math.min(cliente.diasSemAcesso, 30) * p.diaSemAcesso,
    },
    { nome: 'Pagamento atrasado', peso: cliente.pagamentoAtrasado ? p.pagamentoAtrasado : 0 },
    {
      nome: `${cliente.chamadosAbertos} chamado(s) de suporte em aberto`,
      peso: Math.min(cliente.chamadosAbertos, 3) * p.chamado,
    },
    { nome: `Leads caíram ${queda}% no mês`, peso: queda * p.quedaLeads },
  ]
  const fidelidade = Math.min(cliente.mesesContrato, 24) * p.mesContrato

  const soma = fatores.reduce((total, f) => total + f.peso, p.base + fidelidade)
  const risco = sigmoide(soma)

  // O motivo mostrado na tela é o fator que mais pesou.
  const principal = [...fatores].sort((a, b) => b.peso - a.peso)[0]

  return {
    risco,
    nivel: risco >= 0.5 ? 'Alto' : risco >= 0.25 ? 'Médio' : 'Baixo',
    motivo: risco >= 0.25 ? principal.nome : 'Sem sinais de alerta',
    fatores,
  }
}

export function acaoDeRetencao(previsao) {
  if (previsao.nivel === 'Alto') return 'Ligar esta semana e apresentar um plano de recuperação'
  if (previsao.nivel === 'Médio') return 'Enviar o relatório de resultados e agendar uma conversa'
  return 'Manter o acompanhamento mensal'
}

// ---------- Insight: o que o histórico ensina ----------
// Compara a taxa de fechamento de quem viu 3 ou mais vídeos com a de
// quem viu menos. O número é calculado, não digitado.
export function insightDeVideo(historico) {
  const taxa = (grupo) => grupo.filter((l) => l.fechou).length / grupo.length
  const engajados = historico.filter((l) => l.videos >= 3)
  const demais = historico.filter((l) => l.videos < 3)
  const taxaEngajados = taxa(engajados)
  const taxaDemais = taxa(demais)
  return { taxaEngajados, taxaDemais, vezes: taxaEngajados / taxaDemais, total: historico.length }
}
