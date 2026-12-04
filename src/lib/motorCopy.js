import { GATILHOS, OBJETIVOS, TIPOS_TEXTO } from '../data/criacao.js'

// Motor de copy do Módulo 3.
//
// Tem duas funções:
//  1. montarPrompt: transforma o formulário em um prompt estruturado.
//     É o texto enviado à IA real (Gemini) quando há chave configurada.
//  2. gerarCopySimulada: gera a copy sem IA externa, combinando blocos
//     de texto conforme os filtros. É a "simulação estruturada" que o
//     guia permite quando não há chave de API.
//
// Textos entre [colchetes] são dados que só a clínica tem (nome do
// profissional, número de pacientes). O motor nunca inventa esses dados.

const REGRAS =
  'Regras obrigatórias: não prometa resultado; não use "antes e depois"; não use termos sensacionalistas; identifique o profissional responsável; escreva em português do Brasil, com linguagem simples.'

const FORMATO = {
  post: 'título, texto de até 3 parágrafos curtos, chamada para ação e 3 hashtags.',
  story: '3 telas numeradas, com uma frase curta em cada e uma chamada para ação na última.',
  reels: 'roteiro com 4 trechos (tempo, fala e o que aparece na tela) e a legenda do vídeo.',
  anuncio: 'título de até 40 caracteres, texto principal, descrição e nome do botão.',
}

export function montarPrompt(pedido) {
  const tipo = TIPOS_TEXTO.find((t) => t.id === pedido.tipo)
  const objetivo = OBJETIVOS.find((o) => o.id === pedido.objetivo)
  const gatilhos = GATILHOS.filter((g) => pedido.gatilhos.includes(g.id)).map((g) => g.nome.toLowerCase())

  return [
    'Você é redator de marketing para a área de saúde no Brasil.',
    `Tarefa: escrever ${tipo.pedido} para ${pedido.clinica} (${pedido.especialidade}).`,
    `Serviço divulgado: ${pedido.servico}.`,
    `Objetivo: ${objetivo.nome.toLowerCase()} (${objetivo.descricao}).`,
    gatilhos.length
      ? `Gatilhos mentais a usar: ${gatilhos.join(', ')}.`
      : 'Não use gatilhos de pressão.',
    pedido.oferta && `Preço ou oferta: ${pedido.oferta}.`,
    pedido.condicao && `Condição ou garantia: ${pedido.condicao}.`,
    pedido.instrucoes && `Instruções extras: ${pedido.instrucoes}.`,
    REGRAS,
    `Formato da resposta: ${FORMATO[pedido.tipo]}`,
  ]
    .filter(Boolean)
    .join('\n')
}

// ---------- Blocos de texto da simulação ----------

// {s} = serviço em minúsculas, {S} = serviço como foi digitado, {c} = clínica
const GANCHOS = {
  trafego: ['{S}: 3 dúvidas que todo paciente tem', 'Como funciona {s} na prática', 'Antes de marcar {s}, leia isto'],
  conversao: [
    'Está adiando {s}? Dá para resolver esta semana',
    '{S} com avaliação marcada em poucos minutos',
    'Agende {s} na {c}',
  ],
  engajamento: [
    'Verdade ou mito sobre {s}?',
    'Qual é a sua maior dúvida sobre {s}?',
    'O que você gostaria de saber sobre {s}?',
  ],
}

const ABERTURAS = {
  trafego: [
    'Muita gente adia {s} por falta de informação. Na {c}, a primeira conversa serve para explicar cada etapa, sem pressa e sem termos difíceis.',
    'Na {c}, você entende como funciona {s} antes de decidir qualquer coisa: o que é feito, quanto tempo leva e quais cuidados vêm depois.',
  ],
  conversao: [
    'Na {c}, você agenda {s} pelo WhatsApp e sai da avaliação com um plano claro: o que será feito, em quanto tempo e por quanto.',
    'Marcar {s} na {c} leva poucos minutos. Você escolhe o horário e recebe a confirmação no celular.',
  ],
  engajamento: [
    'Toda semana chegam perguntas sobre {s} aqui na {c}. Escolhemos as mais comuns para responder nos comentários.',
    'Na {c}, {s} é um dos assuntos que mais geram dúvida. Mande a sua: as respostas viram conteúdo aqui no perfil.',
  ],
}

const FRASES_GATILHO = {
  escassez: 'As vagas desta condição são limitadas à agenda do mês.',
  urgencia: 'A condição vale só até o fim desta semana.',
  prova: 'Mais de [número real] pacientes já fizeram {s} na {c}.',
  autoridade: 'Atendimento com [nome do profissional], [registro no conselho, ex.: CRM ou CRO].',
}

const CHAMADAS = {
  trafego: 'Toque no link da bio e veja como funciona.',
  conversao: 'Chame no WhatsApp e agende sua avaliação.',
  engajamento: 'Comente sua dúvida e salve este post para consultar depois.',
}

const BOTOES = { trafego: 'Saiba mais', conversao: 'Enviar mensagem', engajamento: 'Saiba mais' }

// Títulos curtos para anúncio pago (as plataformas cortam títulos longos).
const TITULOS_ANUNCIO = {
  trafego: '{S}: como funciona',
  conversao: '{S}: agende sua avaliação',
  engajamento: '{S}: tire suas dúvidas',
}

function minuscula(texto) {
  return texto.charAt(0).toLowerCase() + texto.slice(1)
}

function etiqueta(texto) {
  return '#' + texto.normalize('NFD').replace(/[^a-zA-Z0-9]/g, '').toLowerCase()
}

// Gera uma variação. "versao" escolhe qual gancho e qual abertura usar,
// então cada clique em "Gerar outra versão" produz um texto diferente.
function montarVariacao(pedido, versao) {
  const preencher = (modelo) =>
    modelo
      .replaceAll('{S}', pedido.servico)
      .replaceAll('{s}', minuscula(pedido.servico))
      .replaceAll('{c}', pedido.clinica)

  const ganchos = GANCHOS[pedido.objetivo]
  const aberturas = ABERTURAS[pedido.objetivo]
  const gancho = preencher(ganchos[versao % ganchos.length])
  const abertura = preencher(aberturas[versao % aberturas.length])
  // Percorre GATILHOS (e não a ordem dos cliques) para o texto sair sempre na mesma ordem.
  const gatilhos = GATILHOS.filter((g) => pedido.gatilhos.includes(g.id)).map((g) =>
    preencher(FRASES_GATILHO[g.id]),
  )
  const oferta = [pedido.oferta && `Condição: ${pedido.oferta}.`, pedido.condicao && `${pedido.condicao}.`]
    .filter(Boolean)
    .join(' ')
  const chamada = CHAMADAS[pedido.objetivo]
  const responsavel = 'Responsável técnico: [nome e registro profissional].'
  const hashtags = [pedido.servico, pedido.especialidade, 'Teresina'].map(etiqueta).join(' ')
  const meio = [...gatilhos, oferta].filter(Boolean).join(' ')

  let linhas
  if (pedido.tipo === 'post') {
    linhas = [abertura, meio, chamada, responsavel, hashtags]
  } else if (pedido.tipo === 'story') {
    linhas = [
      `Tela 1: ${gancho}`,
      `Tela 2: ${abertura}`,
      `Tela 3: ${[meio, chamada].filter(Boolean).join(' ')} (figurinha de link)`,
      responsavel,
    ]
  } else if (pedido.tipo === 'reels') {
    linhas = [
      `0 a 3 s | Gancho, olhando para a câmera: "${gancho}"`,
      `3 a 12 s | Explicação: ${abertura}`,
      `12 a 22 s | ${meio || 'Mostre o espaço da clínica e a equipe em atendimento.'}`,
      `22 a 30 s | Chamada: ${chamada}`,
      `Legenda: ${gancho}. ${chamada} ${responsavel} ${hashtags}`,
    ]
  } else {
    const titulo = preencher(TITULOS_ANUNCIO[pedido.objetivo])
    linhas = [
      `Título (${titulo.length} caracteres): ${titulo}`,
      `Texto principal: ${[abertura, meio].filter(Boolean).join(' ')}`,
      `Descrição: ${pedido.clinica}, ${pedido.especialidade.toLowerCase()} em Teresina. ${responsavel}`,
      `Botão: ${BOTOES[pedido.objetivo]}`,
    ]
  }

  return { titulo: gancho, texto: linhas.filter(Boolean).join('\n\n'), cta: chamada }
}

export function gerarCopySimulada(pedido, versao = 0) {
  return [montarVariacao(pedido, versao), montarVariacao(pedido, versao + 1)]
}
