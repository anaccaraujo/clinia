// Opções dos formulários de criação (Módulos 3 e 4).
// Ficam em um arquivo só para os dois módulos usarem os mesmos nomes.

// ---------- Módulo 3: Copy ----------
export const TIPOS_TEXTO = [
  { id: 'post', nome: 'Post orgânico', pedido: 'um post orgânico para o feed do Instagram' },
  { id: 'story', nome: 'Story', pedido: 'uma sequência de 3 telas de Story' },
  { id: 'reels', nome: 'Roteiro de Reels', pedido: 'um roteiro de Reels de 30 segundos' },
  { id: 'anuncio', nome: 'Anúncio pago', pedido: 'um anúncio pago para Instagram e Facebook' },
]

export const OBJETIVOS = [
  { id: 'trafego', nome: 'Tráfego', descricao: 'levar pessoas para o site ou perfil da clínica' },
  { id: 'conversao', nome: 'Conversão', descricao: 'gerar agendamentos' },
  { id: 'engajamento', nome: 'Engajamento', descricao: 'gerar comentários, salvamentos e compartilhamentos' },
]

export const GATILHOS = [
  { id: 'escassez', nome: 'Escassez' },
  { id: 'urgencia', nome: 'Urgência' },
  { id: 'prova', nome: 'Prova social' },
  { id: 'autoridade', nome: 'Autoridade' },
]

// Sugestões de serviço para cada especialidade (aparecem ao digitar).
export const SERVICOS = {
  'Clínica médica': ['Check-up anual', 'Consulta de rotina', 'Vacinação'],
  Odontologia: ['Clareamento dental', 'Implante dentário', 'Aparelho ortodôntico'],
  'Dermatologia e estética': ['Limpeza de pele', 'Tratamento de acne', 'Consulta dermatológica'],
  Fisioterapia: ['Pilates clínico', 'Reabilitação de joelho', 'Fisioterapia para coluna'],
  Psicologia: ['Psicoterapia individual', 'Terapia de casal', 'Avaliação psicológica'],
}

// ---------- Módulo 4: Criador ----------
export const MIDIAS = ['Imagem', 'Vídeo']

export const PROPORCOES = [
  { id: '9:16', nome: '9:16', uso: 'Stories e Reels', largura: 9, altura: 16 },
  { id: '1:1', nome: '1:1', uso: 'Feed', largura: 1, altura: 1 },
  { id: '4:5', nome: '4:5', uso: 'Feed vertical', largura: 4, altura: 5 },
]

export const DURACOES = [15, 30, 60]

export const ETAPAS_FUNIL = [
  { id: 'topo', nome: 'Atração', onde: 'topo do funil', descricao: 'apresentar a clínica a quem ainda não a conhece' },
  { id: 'meio', nome: 'Retenção', onde: 'meio do funil', descricao: 'mostrar como funciona o atendimento' },
  { id: 'fundo', nome: 'Conversão', onde: 'fundo do funil', descricao: 'levar ao agendamento' },
]

export const ESTILOS = [
  { id: 'claro', nome: 'Claro' },
  { id: 'marinho', nome: 'Marinho' },
  { id: 'coral', nome: 'Coral' },
]
