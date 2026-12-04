import { ler, salvar } from './storage.js'

// Biblioteca de peças: tudo o que é salvo nos Módulos 3 (copy) e 4
// (criativo). O Gestor de Campanhas (Módulo 5) e a Auditoria (Módulo 6)
// leem esta mesma lista. É o que liga a criação à veiculação.

export function listarPecas(tipo) {
  const pecas = ler('pecas', [])
  return tipo ? pecas.filter((p) => p.tipo === tipo) : pecas
}

export function salvarPeca(peca) {
  const nova = { ...peca, id: `peca-${Date.now()}`, criadoEm: new Date().toISOString() }
  salvar('pecas', [nova, ...ler('pecas', [])])
  return nova
}

export function removerPeca(id) {
  salvar(
    'pecas',
    ler('pecas', []).filter((p) => p.id !== id),
  )
}
