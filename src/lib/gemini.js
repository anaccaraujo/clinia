import { ler, remover, salvar } from './storage.js'

// Conexão opcional com a IA real (Google Gemini API).
//
// SEGURANÇA: neste MVP a chave fica no LocalStorage do navegador de quem
// a digitou e é enviada só para o servidor do Google. Isso serve para
// uma demonstração. Em um produto real, a chave ficaria em um servidor
// (back-end) e o site chamaria esse servidor, porque qualquer chave
// colocada no navegador pode ser lida por quem usa o site.
//
// LGPD: o prompt é enviado ao Google. Não coloque dados de pacientes.

const MODELO_PADRAO = 'gemini-2.5-flash'

export function lerConexao() {
  return ler('gemini', { chave: '', modelo: MODELO_PADRAO })
}

export function salvarConexao(conexao) {
  salvar('gemini', { chave: conexao.chave.trim(), modelo: conexao.modelo.trim() || MODELO_PADRAO })
}

export function removerConexao() {
  remover('gemini')
}

// Envia o prompt ao Gemini e devolve o texto gerado.
// Se algo falhar (chave errada, sem internet, modelo inexistente),
// lança um erro; a tela então usa o motor de simulação no lugar.
export async function gerarComGemini(prompt, conexao) {
  const endereco = `https://generativelanguage.googleapis.com/v1beta/models/${conexao.modelo}:generateContent`

  // Desiste depois de 20 segundos para a demo não ficar travada.
  const controle = new AbortController()
  const relogio = setTimeout(() => controle.abort(), 20000)

  try {
    const resposta = await fetch(endereco, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': conexao.chave },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      signal: controle.signal,
    })

    if (!resposta.ok) {
      throw new Error(`o servidor respondeu com o código ${resposta.status}`)
    }

    const dados = await resposta.json()
    const texto = dados.candidates?.[0]?.content?.parts?.map((parte) => parte.text).join('')
    if (!texto) throw new Error('a resposta veio vazia')
    return texto.trim()
  } catch (erro) {
    if (erro.name === 'AbortError') throw new Error('a resposta demorou mais de 20 segundos')
    if (erro instanceof TypeError) throw new Error('não foi possível conectar; confira a internet')
    throw erro
  } finally {
    clearTimeout(relogio)
  }
}
