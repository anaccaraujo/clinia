// Motor de Auditoria e Conformidade (Módulo 6).
//
// COMO FUNCIONA: cada regra é uma função que examina a campanha (texto,
// público, segmentação) e devolve a evidência encontrada, ou null se a
// campanha passou. Não é uma IA: são regras explícitas, e por isso o
// parecer é sempre explicável ("reprovou por causa desta frase").
//
// GRAVIDADE:
//   'bloqueia' -> a campanha recebe parecer Desfavorável e não pode ir ao ar
//   'alerta'   -> não bloqueia, mas o operador precisa ler e dar o aceite
//
// IMPORTANTE: as referências legais abaixo foram escritas para o MVP
// acadêmico. Confiram cada número de lei e artigo na fonte oficial
// antes de apresentar; este motor não substitui um parecer jurídico.

// Tira acentos e maiúsculas para a busca não depender da digitação.
function simplificar(texto) {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

// Procura no texto o primeiro termo da lista e devolve o trecho como
// foi escrito (com acentos e maiúsculas), para servir de evidência.
function achar(texto, termos) {
  const limpo = simplificar(texto)
  const termo = termos.find((t) => limpo.includes(t))
  if (!termo) return null
  const inicio = limpo.indexOf(termo)
  return `Trecho encontrado: "${texto.normalize('NFC').slice(inicio, inicio + termo.length)}"`
}

const CONDICOES =
  'acne|diabetes|depressao|ansiedade|obesidade|sobrepeso|insonia|calvicie|celulite|manchas|hipertensao|dor|dores'

export const REGRAS = [
  // ---------------- LGPD ----------------
  {
    id: 'lgpd-saude',
    grupo: 'LGPD',
    gravidade: 'bloqueia',
    titulo: 'Não segmenta o público por dados de saúde',
    base: 'LGPD (Lei 13.709/2018), art. 5º, II e art. 11: dado de saúde é dado pessoal sensível.',
    corrigir: 'Remova "Dados de saúde" da segmentação. Use interesses gerais e localização.',
    testar: (c) => (c.segmentacao.includes('dadosSaude') ? 'Segmentação marcada: dados de saúde' : null),
  },
  {
    id: 'lgpd-consentimento',
    grupo: 'LGPD',
    gravidade: 'bloqueia',
    titulo: 'Usa a lista de pacientes só com consentimento registrado',
    base: 'LGPD, art. 7º, I e art. 8º: o consentimento precisa ser específico e comprovável.',
    corrigir: 'Confirme o consentimento dos pacientes para marketing ou retire a lista da segmentação.',
    testar: (c) =>
      c.segmentacao.includes('listaPacientes') && !c.consentimento
        ? 'Lista de pacientes usada sem consentimento confirmado'
        : null,
  },
  {
    id: 'lgpd-coleta',
    grupo: 'LGPD',
    gravidade: 'bloqueia',
    titulo: 'Não pede dados pessoais em comentário público',
    base: 'LGPD, art. 6º, III e VII: princípios da necessidade e da segurança.',
    corrigir: 'Peça o contato por mensagem privada ou formulário, nunca nos comentários.',
    testar: (c) =>
      achar(c.texto, ['comente seu cpf', 'informe seu cpf', 'comente seu telefone', 'telefone nos comentarios', 'comente seu numero']),
  },

  // ---------------- ECA Digital ----------------
  {
    id: 'eca-pago',
    grupo: 'ECA Digital',
    gravidade: 'bloqueia',
    titulo: 'Anúncio pago não é direcionado a menores de 18 anos',
    base: 'ECA Digital (Lei 15.211/2025): veda o perfilamento de crianças e adolescentes para publicidade.',
    corrigir: 'Mude a idade mínima do público para 18 anos.',
    testar: (c) =>
      c.trafego === 'Pago' && c.idadeMin < 18 ? `Público a partir de ${c.idadeMin} anos em tráfego pago` : null,
  },
  {
    id: 'eca-apelo',
    grupo: 'ECA Digital',
    gravidade: 'bloqueia',
    titulo: 'Texto sem apelo direto a crianças',
    base: 'CDC (Lei 8.078/1990), art. 37, §2º: é abusiva a publicidade que se aproveita da criança; ECA (Lei 8.069/1990).',
    corrigir: 'Fale com os pais ou responsáveis, não com a criança.',
    testar: (c) => achar(c.texto, ['criancada', 'galerinha', 'garotada', 'peca para seus pais', 'peca pra sua mae', 'peca para sua mae']),
  },
  {
    id: 'eca-organico',
    grupo: 'ECA Digital',
    gravidade: 'alerta',
    titulo: 'Conteúdo orgânico adequado para adolescentes',
    base: 'ECA Digital (Lei 15.211/2025) e ECA (Lei 8.069/1990): proteção integral.',
    corrigir: 'Revise se o tema é adequado para menores ou restrinja o público a 18 anos.',
    testar: (c) =>
      c.trafego === 'Orgânico' && c.idadeMin < 18 ? `Conteúdo aberto a partir de ${c.idadeMin} anos` : null,
  },

  // ---------------- Privacidade e anti-stalking ----------------
  {
    id: 'priv-rastreamento',
    grupo: 'Privacidade e anti-stalking',
    gravidade: 'bloqueia',
    titulo: 'Não rastreia pessoas nem usa localização precisa',
    base: 'Código Penal, art. 147-A (perseguição, Lei 14.132/2021) e LGPD, art. 6º, III.',
    corrigir: 'Remova "Rastreamento individual". Segmente por cidade ou bairro, nunca por pessoa.',
    testar: (c) => (c.segmentacao.includes('rastreamento') ? 'Segmentação marcada: rastreamento individual' : null),
  },
  {
    id: 'priv-exposicao',
    grupo: 'Privacidade e anti-stalking',
    gravidade: 'bloqueia',
    titulo: 'Texto não revela que a clínica monitora quem lê',
    base: 'LGPD, art. 6º, I e VI: finalidade e transparência no uso dos dados.',
    corrigir: 'Reescreva sem dizer o que a clínica "sabe" ou "viu" sobre a pessoa.',
    testar: (c) =>
      achar(c.texto, ['sabemos que voce', 'vimos que voce', 'notamos que voce', 'voce pesquisou', 'voce visitou', 'voce esteve']),
  },

  // ---------------- Publicidade em saúde ----------------
  {
    id: 'saude-promessa',
    grupo: 'Publicidade em saúde',
    gravidade: 'bloqueia',
    titulo: 'Sem promessa de resultado',
    base: 'Resolução CFM nº 2.336/2023 e códigos de ética dos conselhos de saúde; CDC, art. 37, §1º (publicidade enganosa).',
    corrigir: 'Troque a promessa por informação: o que é o procedimento e como é a avaliação.',
    testar: (c) =>
      achar(c.texto, [
        'resultado garantido',
        'garantia de resultado',
        'garantimos',
        '100%',
        'cura definitiva',
        'cura garantida',
        'nunca mais',
        'para sempre',
        'sem dor',
        'milagr',
      ]),
  },
  {
    id: 'saude-responsavel',
    grupo: 'Publicidade em saúde',
    gravidade: 'bloqueia',
    titulo: 'Responsável técnico identificado, sem campos em branco',
    base: 'Resolução CFM nº 2.336/2023 e normas dos conselhos: o anúncio identifica o profissional e seu registro.',
    corrigir: 'Informe o responsável técnico na campanha e preencha os trechos entre colchetes.',
    testar: (c) => {
      if (/\[[^\]]+\]/.test(c.texto)) return 'O texto ainda tem campos entre colchetes para preencher'
      if (!simplificar(c.texto).includes('responsavel tecnico')) return 'O texto não cita o responsável técnico'
      return null
    },
  },
  {
    id: 'saude-antes-depois',
    grupo: 'Publicidade em saúde',
    gravidade: 'alerta',
    titulo: 'Imagens de "antes e depois" dentro das regras do conselho',
    base: 'Regras do conselho da especialidade (por exemplo, Resolução CFM nº 2.336/2023 e normas do CFO).',
    corrigir: 'Só use com caráter educativo, autorização do paciente e sem prometer o mesmo resultado.',
    testar: (c) => achar(c.texto, ['antes e depois', 'antes/depois', 'antes x depois']),
  },

  // ---------------- Diretrizes das plataformas ----------------
  {
    id: 'plat-atributos',
    grupo: 'Diretrizes das plataformas',
    gravidade: 'bloqueia',
    titulo: 'Texto não afirma a condição de saúde de quem lê',
    base: 'Padrões de Publicidade da Meta: atributos pessoais (o anúncio não pode supor a condição de saúde do leitor).',
    corrigir: 'Fale do serviço, não da pessoa. Ex.: "Tratamento de acne" em vez de "Você tem acne".',
    testar: (c) => {
      const padrao = new RegExp(
        `voce (que )?(tem|sofre (com|de)|esta com|convive com|luta contra) (a |o |as |os )?(${CONDICOES})`,
      )
      const achado = simplificar(c.texto).match(padrao)
      if (!achado) return null
      return `Trecho encontrado: "${c.texto.normalize('NFC').slice(achado.index, achado.index + achado[0].length)}"`
    },
  },
  {
    id: 'plat-sensacionalismo',
    grupo: 'Diretrizes das plataformas',
    gravidade: 'alerta',
    titulo: 'Sem sensacionalismo nem excesso de maiúsculas',
    base: 'Políticas de anúncios da Meta, do Google e do TikTok sobre conteúdo sensacionalista.',
    corrigir: 'Use frases informativas e maiúsculas só no início das frases.',
    testar: (c) => {
      const termo = achar(c.texto, ['urgente', 'ultima chance', 'imperdivel', 'chocante', 'inacreditavel'])
      if (termo) return termo
      const palavrasEmCaixaAlta = c.texto.match(/\b[A-ZÀ-Ú]{4,}\b/g) ?? []
      return palavrasEmCaixaAlta.length >= 3 ? `Palavras em maiúsculas: ${palavrasEmCaixaAlta.slice(0, 3).join(', ')}` : null
    },
  },
  {
    id: 'plat-urgencia',
    grupo: 'Diretrizes das plataformas',
    gravidade: 'alerta',
    titulo: 'Urgência e escassez só com condição verdadeira',
    base: 'CDC, art. 37, §1º: prazo ou escassez falsos tornam a publicidade enganosa.',
    corrigir: 'Confirme que a condição é real e informe a data de validade no anúncio.',
    testar: (c) => achar(c.texto, ['ultimas vagas', 'vagas limitadas', 'sao limitadas', 'so ate', 'somente hoje', 'so hoje']),
  },
]

export const GRUPOS = [...new Set(REGRAS.map((r) => r.grupo))]

// Roda todas as regras e emite o parecer.
//   Desfavorável: pelo menos uma regra de bloqueio falhou.
//   Favorável: nenhuma regra de bloqueio falhou (pode haver alertas).
export function auditar(campanha) {
  const itens = REGRAS.map((regra) => {
    const evidencia = regra.testar(campanha)
    return { ...regra, passou: evidencia === null, evidencia }
  })
  const bloqueios = itens.filter((i) => !i.passou && i.gravidade === 'bloqueia')
  const alertas = itens.filter((i) => !i.passou && i.gravidade === 'alerta')
  return { itens, bloqueios, alertas, parecer: bloqueios.length ? 'Desfavorável' : 'Favorável' }
}
