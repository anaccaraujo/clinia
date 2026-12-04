// Lista única dos módulos operacionais (2 a 6 do guia do professor).
// O menu superior da Home, o menu lateral do painel e as rotas do App
// leem esta mesma lista. Assim não existe link quebrado: se um módulo
// está aqui, ele aparece nos menus e tem rota.

export const MODULOS = [
  {
    numero: 2,
    rota: 'crm',
    nome: 'CRM e Dashboard',
    nomeCurto: 'CRM',
    resumo:
      'Reúne os dados de pacientes e campanhas e prevê quem tem mais chance de agendar.',
  },
  {
    numero: 3,
    rota: 'copy',
    nome: 'Copy e ideias de anúncios',
    nomeCurto: 'Copy',
    resumo:
      'Escreve posts, roteiros de Reels e anúncios a partir do objetivo, do gatilho e da oferta.',
  },
  {
    numero: 4,
    rota: 'criador',
    nome: 'Criador de vídeos e imagens',
    nomeCurto: 'Criador',
    resumo:
      'Monta as peças visuais no formato certo: Story e Reels em 9:16, feed em 1:1.',
  },
  {
    numero: 5,
    rota: 'campanhas',
    nome: 'Gestor de campanhas',
    nomeCurto: 'Campanhas',
    resumo:
      'Publica no orgânico ou no pago e liga e pausa cada campanha com um clique.',
  },
  {
    numero: 6,
    rota: 'auditoria',
    nome: 'Auditoria e conformidade',
    nomeCurto: 'Auditoria',
    resumo:
      'Confere LGPD, ECA Digital e regras de publicidade em saúde. Sem parecer favorável, a campanha não vai ao ar.',
  },
]
