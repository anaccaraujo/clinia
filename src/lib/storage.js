// Persistência leve do MVP usando o LocalStorage do navegador.
//
// Por que existe este arquivo: o LocalStorage pode estar bloqueado
// (aba anônima, navegador restrito). Se isso acontecer, guardamos os
// dados em memória para o site continuar funcionando durante a demo.

const memoria = {}
const PREFIXO = 'clinia.'

export function ler(chave, padrao) {
  try {
    const bruto = window.localStorage.getItem(PREFIXO + chave)
    return bruto === null ? padrao : JSON.parse(bruto)
  } catch {
    return chave in memoria ? memoria[chave] : padrao
  }
}

export function salvar(chave, valor) {
  memoria[chave] = valor
  try {
    window.localStorage.setItem(PREFIXO + chave, JSON.stringify(valor))
  } catch {
    // Sem LocalStorage: o valor fica só na memória desta aba.
  }
}

export function remover(chave) {
  delete memoria[chave]
  try {
    window.localStorage.removeItem(PREFIXO + chave)
  } catch {
    // Nada a fazer.
  }
}

// Apaga os dados criados durante o uso (leads, peças, campanhas, aceites)
// e volta aos exemplos iniciais. O login e a chave da IA são mantidos.
// Serve para deixar o site "zerado" antes de uma apresentação.
const DADOS_DA_DEMO = ['leads', 'crm.estagios', 'crm.retencao', 'pecas', 'campanhas', 'aceites', 'redes']

export function reiniciarDemo() {
  DADOS_DA_DEMO.forEach(remover)
}
