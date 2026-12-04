import { ETAPAS_FUNIL, PROPORCOES } from '../data/criacao.js'

// Motor do Criador de Vídeos e Imagens (Módulo 4).
//
// Não gera o arquivo de imagem ou vídeo de verdade: isso exigiria uma
// API de mídia generativa paga. Em vez disso (como os slides permitem,
// "simulação funcional com mocks"), ele produz:
//  1. o roteiro de cenas da peça, coerente com os filtros;
//  2. o prompt pronto para colar em uma IA de imagem ou vídeo;
//  3. os dados para a prévia desenhada na tela.

// O que cada cena mostra, conforme a etapa do funil.
const ROTEIROS = {
  topo: [
    { nome: 'Gancho', tela: '{titulo}', direcao: 'Profissional olhando para a câmera, em ambiente claro da clínica.' },
    { nome: 'Informação útil', tela: 'O que é {s}', direcao: 'Explicação simples, com imagens do consultório.' },
    { nome: 'Para quem é', tela: 'Quando procurar atendimento', direcao: 'Lista de 3 situações comuns, uma por vez na tela.' },
    { nome: 'Convite', tela: '{cta}', direcao: 'Logotipo da clínica e convite para seguir o perfil.' },
  ],
  meio: [
    { nome: 'Gancho', tela: '{titulo}', direcao: 'Recepção da clínica, com a equipe recebendo quem chega.' },
    { nome: 'Como funciona', tela: 'O passo a passo de {s}', direcao: 'Três etapas do atendimento, com texto na tela.' },
    { nome: 'Diferencial', tela: 'Atendimento com hora marcada', direcao: 'Detalhes do espaço e dos equipamentos.' },
    { nome: 'Convite', tela: '{cta}', direcao: 'Logotipo da clínica e convite para salvar o vídeo.' },
  ],
  fundo: [
    { nome: 'Gancho', tela: '{titulo}', direcao: 'Profissional olhando para a câmera, plano próximo.' },
    { nome: 'Oferta', tela: 'Avaliação de {s}', direcao: 'Condição do mês escrita na tela, sem promessa de resultado.' },
    { nome: 'Como agendar', tela: 'Agende pelo WhatsApp', direcao: 'Tela do celular mostrando a conversa de agendamento.' },
    { nome: 'Chamada final', tela: '{cta}', direcao: 'Logotipo, telefone e nome do responsável técnico.' },
  ],
}

// Fração da duração total que cada cena ocupa.
const TEMPOS = [0.2, 0.35, 0.25, 0.2]

const CHAMADA_PADRAO = { topo: 'Siga para mais dicas', meio: 'Salve este vídeo', fundo: 'Agende sua avaliação' }

function minuscula(texto) {
  return texto.charAt(0).toLowerCase() + texto.slice(1)
}

export function gerarCriativo(pedido) {
  const etapa = ETAPAS_FUNIL.find((e) => e.id === pedido.etapa)
  const proporcao = PROPORCOES.find((p) => p.id === pedido.proporcao)
  const titulo = pedido.titulo.trim() || pedido.servico
  const cta = pedido.cta.trim() || CHAMADA_PADRAO[pedido.etapa]
  const preencher = (modelo) =>
    modelo.replace('{titulo}', titulo).replace('{cta}', cta).replace('{s}', minuscula(pedido.servico))

  let cenas
  if (pedido.midia === 'Vídeo') {
    let inicio = 0
    cenas = ROTEIROS[pedido.etapa].map((cena, i) => {
      // A última cena termina exatamente na duração escolhida.
      const fim = i === TEMPOS.length - 1 ? pedido.duracao : Math.round(inicio + pedido.duracao * TEMPOS[i])
      const pronta = { nome: cena.nome, tela: preencher(cena.tela), direcao: cena.direcao, inicio, fim }
      inicio = fim
      return pronta
    })
  } else {
    // Imagem: uma cena só, com título e chamada.
    cenas = [{ nome: 'Imagem única', tela: titulo, direcao: 'Foto do ambiente da clínica com espaço livre para o texto.' }]
  }

  const promptMidia = [
    pedido.midia === 'Vídeo'
      ? `Vídeo de ${pedido.duracao} segundos, proporção ${proporcao.id}, para ${proporcao.uso}.`
      : `Imagem na proporção ${proporcao.id}, para ${proporcao.uso}.`,
    `Cliente: ${pedido.clinica} (${pedido.especialidade}). Serviço: ${pedido.servico}.`,
    `Objetivo: ${etapa.nome.toLowerCase()} (${etapa.onde}), ou seja, ${etapa.descricao}.`,
    `Texto principal na tela: "${titulo}". Chamada: "${cta}".`,
    `Estilo visual: ${pedido.estilo}, limpo, com bastante espaço vazio.`,
    'Restrições: não mostrar rostos de pacientes reais; não usar "antes e depois"; não prometer resultado; incluir o nome do responsável técnico.',
    pedido.midia === 'Vídeo' &&
      'Cenas: ' + cenas.map((c) => `${c.inicio} a ${c.fim} s, ${c.nome.toLowerCase()} ("${c.tela}")`).join('; ') + '.',
  ]
    .filter(Boolean)
    .join('\n')

  return { titulo, cta, cenas, promptMidia }
}
