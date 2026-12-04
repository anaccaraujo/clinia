// Funções pequenas para mostrar números no padrão brasileiro.

export function moeda(valor) {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  })
}

export function inteiro(valor) {
  return Math.round(valor).toLocaleString('pt-BR')
}

// 0.082 vira "8,2%"
export function porcento(fracao, casas = 1) {
  return (
    (fracao * 100).toLocaleString('pt-BR', {
      minimumFractionDigits: casas,
      maximumFractionDigits: casas,
    }) + '%'
  )
}

export function dataCurta(data) {
  return new Date(data).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}
