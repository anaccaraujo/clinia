import { useState } from 'react'
import Opcoes from '../components/criacao/Opcoes.jsx'
import ConexaoIA from '../components/criacao/ConexaoIA.jsx'
import Biblioteca from '../components/criacao/Biblioteca.jsx'
import { CLIENTES } from '../data/crm.js'
import { GATILHOS, OBJETIVOS, SERVICOS, TIPOS_TEXTO } from '../data/criacao.js'
import { gerarCopySimulada, montarPrompt } from '../lib/motorCopy.js'
import { gerarComGemini, lerConexao } from '../lib/gemini.js'
import { listarPecas, removerPeca, salvarPeca } from '../lib/biblioteca.js'

// Módulo 3: Copy, Story e Ideias de Anúncios (IA).
//
// Fluxo: formulário > prompt estruturado > geração > salvar na biblioteca.
// A geração usa o Gemini quando há chave; senão, o motor de simulação.
// Se o Gemini falhar, a tela avisa e mostra a simulação (a demo não para).

export default function Copy() {
  const [campos, setCampos] = useState({
    clienteId: CLIENTES[1].id,
    servico: '',
    tipo: 'post',
    objetivo: 'conversao',
    gatilhos: ['autoridade'],
    oferta: '',
    condicao: '',
    instrucoes: '',
  })
  const [erro, setErro] = useState('')
  const [versao, setVersao] = useState(0)
  const [gerando, setGerando] = useState(false)
  const [resultado, setResultado] = useState(null)
  const [salvas, setSalvas] = useState([]) // posições das variações já salvas
  const [copiada, setCopiada] = useState(null)
  const [conexao, setConexao] = useState(lerConexao)
  const [pecas, setPecas] = useState(() => listarPecas('copy'))

  // Integração com o Módulo 2: os clientes vêm do CRM.
  const cliente = CLIENTES.find((c) => c.id === campos.clienteId)

  function mudar(nome, valor) {
    setCampos({ ...campos, [nome]: valor })
  }

  async function criar(proximaVersao) {
    if (!campos.servico.trim()) {
      setErro('Informe o serviço que será divulgado.')
      return
    }
    setErro('')

    const pedido = {
      ...campos,
      servico: campos.servico.trim(),
      clinica: cliente.clinica,
      especialidade: cliente.especialidade,
    }
    const prompt = montarPrompt(pedido)
    const simulada = () => gerarCopySimulada(pedido, proximaVersao)
    let novo

    if (conexao.chave) {
      setGerando(true)
      try {
        const texto = await gerarComGemini(prompt, conexao)
        const primeiraLinha = texto.split('\n').find((linha) => linha.trim()) ?? pedido.servico
        novo = {
          origem: 'Gemini',
          variacoes: [{ titulo: primeiraLinha.replace(/[#*]/g, '').trim(), texto, cta: '' }],
        }
      } catch (falha) {
        novo = {
          origem: 'Simulação',
          aviso: `A IA real não respondeu (${falha.message}). O texto abaixo veio do motor de simulação.`,
          variacoes: simulada(),
        }
      }
      setGerando(false)
    } else {
      novo = { origem: 'Simulação', variacoes: simulada() }
    }

    setResultado({ ...novo, prompt, pedido })
    setVersao(proximaVersao)
    setSalvas([])
    setCopiada(null)
  }

  function salvar(variacao, posicao) {
    const { pedido } = resultado
    salvarPeca({
      tipo: 'copy',
      clienteId: pedido.clienteId,
      clinica: pedido.clinica,
      especialidade: pedido.especialidade,
      servico: pedido.servico,
      formato: pedido.tipo,
      objetivo: pedido.objetivo,
      resumo: TIPOS_TEXTO.find((t) => t.id === pedido.tipo).nome.toLowerCase(),
      titulo: variacao.titulo,
      texto: variacao.texto,
      cta: variacao.cta,
      origem: resultado.origem,
    })
    setSalvas([...salvas, posicao])
    setPecas(listarPecas('copy'))
  }

  async function copiar(texto, posicao) {
    try {
      await navigator.clipboard.writeText(texto)
      setCopiada(posicao)
    } catch {
      setCopiada(null) // navegador bloqueou: o texto continua na tela para copiar à mão
    }
  }

  function remover(id) {
    removerPeca(id)
    setPecas(listarPecas('copy'))
  }

  return (
    <div className="criacao">
      <header className="crm__topo">
        <div>
          <h1>Copy e ideias de anúncios</h1>
          <p>
            Preencha o briefing e clique em Criar. A copy salva na biblioteca fica disponível
            para o Criador, o Gestor de campanhas e a Auditoria.
          </p>
        </div>
      </header>

      <ConexaoIA conexao={conexao} aoMudar={() => setConexao(lerConexao())} />

      <div className="criacao__colunas">
        <form
          className="cartao criacao__form"
          onSubmit={(e) => {
            e.preventDefault()
            criar(0)
          }}
          noValidate
        >
          <div className="campo-dupla">
            <div className="campo">
              <label htmlFor="copy-cliente">Cliente</label>
              <select
                id="copy-cliente"
                value={campos.clienteId}
                onChange={(e) => mudar('clienteId', e.target.value)}
              >
                {CLIENTES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.clinica}
                  </option>
                ))}
              </select>
              <p className="tabela__apoio">{cliente.especialidade}</p>
            </div>
            <div className="campo">
              <label htmlFor="copy-servico">Serviço divulgado</label>
              <input
                id="copy-servico"
                list="copy-servicos"
                value={campos.servico}
                onChange={(e) => mudar('servico', e.target.value)}
                placeholder={SERVICOS[cliente.especialidade]?.[0]}
                aria-invalid={Boolean(erro)}
              />
              <datalist id="copy-servicos">
                {(SERVICOS[cliente.especialidade] ?? []).map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
              {erro && <p className="campo__erro">{erro}</p>}
            </div>
          </div>

          <Opcoes
            legenda="Tipo de texto"
            nome="tipo"
            opcoes={TIPOS_TEXTO}
            valor={campos.tipo}
            aoMudar={(v) => mudar('tipo', v)}
          />
          <Opcoes
            legenda="Objetivo do anúncio"
            nome="objetivo"
            opcoes={OBJETIVOS}
            valor={campos.objetivo}
            aoMudar={(v) => mudar('objetivo', v)}
          />
          <Opcoes
            legenda="Gatilhos mentais (pode marcar vários)"
            nome="gatilhos"
            opcoes={GATILHOS}
            valor={campos.gatilhos}
            aoMudar={(v) => mudar('gatilhos', v)}
            multiplo
          />

          <div className="campo-dupla">
            <div className="campo">
              <label htmlFor="copy-oferta">Preço ou oferta</label>
              <input
                id="copy-oferta"
                value={campos.oferta}
                onChange={(e) => mudar('oferta', e.target.value)}
                placeholder="avaliação por R$ 90"
              />
            </div>
            <div className="campo">
              <label htmlFor="copy-condicao">Condição ou garantia</label>
              <input
                id="copy-condicao"
                value={campos.condicao}
                onChange={(e) => mudar('condicao', e.target.value)}
                placeholder="parcelamento em até 6 vezes"
              />
            </div>
          </div>

          <div className="campo">
            <label htmlFor="copy-instrucoes">Prompt: instruções extras para a IA</label>
            <textarea
              id="copy-instrucoes"
              rows={3}
              value={campos.instrucoes}
              onChange={(e) => mudar('instrucoes', e.target.value)}
              placeholder="tom acolhedor, falar com mães de crianças pequenas"
            />
            <p className="tabela__apoio">
              As instruções entram no prompt estruturado. A IA real as segue; o motor de simulação
              usa só os campos acima.
            </p>
          </div>

          <button type="submit" className="botao botao--coral botao--largo" disabled={gerando}>
            {gerando ? 'Criando…' : 'Criar'}
          </button>
        </form>

        <section className="criacao__resultado" aria-live="polite">
          {!resultado && (
            <div className="criacao__vazio">
              <h2>A copy aparece aqui</h2>
              <p>Escolha o cliente, informe o serviço e clique em Criar.</p>
            </div>
          )}

          {resultado && (
            <>
              <div className="criacao__origem">
                <span className={resultado.origem === 'Gemini' ? 'selo selo--bom' : 'selo selo--atencao'}>
                  {resultado.origem === 'Gemini' ? '✓ Gerado pelo Gemini' : '◆ Gerado pelo motor de simulação'}
                </span>
                <button
                  type="button"
                  className="botao-texto"
                  onClick={() => criar(versao + 1)}
                  disabled={gerando}
                >
                  Gerar outra versão
                </button>
              </div>

              {resultado.aviso && (
                <p className="aviso" role="alert">
                  {resultado.aviso}
                </p>
              )}

              {resultado.variacoes.map((variacao, i) => (
                <article key={i} className="cartao variacao">
                  <h2>{variacao.titulo}</h2>
                  <p className="texto-gerado">{variacao.texto}</p>
                  <div className="variacao__acoes">
                    <button
                      type="button"
                      className="botao botao--marinho botao--compacto"
                      onClick={() => salvar(variacao, i)}
                      disabled={salvas.includes(i)}
                    >
                      {salvas.includes(i) ? 'Salva na biblioteca' : 'Salvar na biblioteca'}
                    </button>
                    <button
                      type="button"
                      className="botao-texto"
                      onClick={() => copiar(`${variacao.titulo}\n\n${variacao.texto}`, i)}
                    >
                      {copiada === i ? 'Texto copiado' : 'Copiar texto'}
                    </button>
                  </div>
                </article>
              ))}

              <details className="cartao prompt">
                <summary>Ver o prompt estruturado</summary>
                <p className="texto-gerado">{resultado.prompt}</p>
                <button type="button" className="botao-texto" onClick={() => copiar(resultado.prompt, 'prompt')}>
                  {copiada === 'prompt' ? 'Prompt copiado' : 'Copiar prompt'}
                </button>
              </details>

              <p className="tabela__apoio">
                Em saúde, a publicidade não pode prometer resultado. Antes de ir ao ar, toda peça
                passa pela Auditoria (módulo 6).
              </p>
            </>
          )}
        </section>
      </div>

      <Biblioteca
        titulo="Copies salvas"
        pecas={pecas}
        vazio="Nenhuma copy salva ainda. Crie uma e clique em Salvar na biblioteca."
        aoRemover={remover}
      />
    </div>
  )
}
