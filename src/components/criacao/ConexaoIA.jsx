import { useState } from 'react'
import { removerConexao, salvarConexao } from '../../lib/gemini.js'

// Painel para ligar a IA real (opcional).
// Sem chave, o módulo usa o motor de simulação. Com chave, usa o Gemini.
export default function ConexaoIA({ conexao, aoMudar }) {
  const [chave, setChave] = useState(conexao.chave)
  const [modelo, setModelo] = useState(conexao.modelo)
  const ligada = Boolean(conexao.chave)

  function guardar(evento) {
    evento.preventDefault()
    salvarConexao({ chave, modelo })
    aoMudar()
  }

  function desligar() {
    removerConexao()
    setChave('')
    aoMudar()
  }

  return (
    <details className="conexao">
      <summary>
        <span className={ligada ? 'selo selo--bom' : 'selo selo--atencao'}>
          {ligada ? '✓ IA real conectada (Gemini)' : '◆ Modo simulação'}
        </span>
        <span className="conexao__abrir">{ligada ? 'Alterar conexão' : 'Conectar IA real (opcional)'}</span>
      </summary>

      <form className="conexao__corpo" onSubmit={guardar}>
        <p>
          Com uma chave da Gemini API, o botão Criar envia o prompt estruturado para a IA do
          Google. Sem chave, a copy é gerada pelo motor de simulação do próprio site.
        </p>
        <div className="campo-dupla">
          <div className="campo">
            <label htmlFor="ia-chave">Chave da Gemini API</label>
            <input
              id="ia-chave"
              type="password"
              value={chave}
              onChange={(e) => setChave(e.target.value)}
              autoComplete="off"
            />
          </div>
          <div className="campo">
            <label htmlFor="ia-modelo">Modelo</label>
            <input id="ia-modelo" value={modelo} onChange={(e) => setModelo(e.target.value)} />
          </div>
        </div>
        <p className="tabela__apoio">
          A chave fica salva só neste navegador e é enviada apenas ao Google. Não coloque dados
          de pacientes no prompt.
        </p>
        <div className="conexao__acoes">
          <button type="submit" className="botao botao--marinho botao--compacto" disabled={!chave.trim()}>
            Salvar chave
          </button>
          {ligada && (
            <button type="button" className="botao-texto" onClick={desligar}>
              Remover chave e voltar à simulação
            </button>
          )}
        </div>
      </form>
    </details>
  )
}
