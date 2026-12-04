import { useEffect, useState } from 'react'
import Opcoes from '../components/criacao/Opcoes.jsx'
import Biblioteca from '../components/criacao/Biblioteca.jsx'
import PreviaCriativo from '../components/criacao/PreviaCriativo.jsx'
import { CLIENTES } from '../data/crm.js'
import { DURACOES, ESTILOS, ETAPAS_FUNIL, MIDIAS, PROPORCOES, SERVICOS } from '../data/criacao.js'
import { gerarCriativo } from '../lib/motorCriativo.js'
import { listarPecas, removerPeca, salvarPeca } from '../lib/biblioteca.js'

// Módulo 4: Criador de Vídeos e Imagens.
//
// Configura a peça (tipo, proporção, duração, objetivo) e gera uma
// prévia simulada, o roteiro de cenas e o prompt para uma IA de mídia.
// Integração com o Módulo 3: pode partir de uma copy salva.

const DURACOES_OPCOES = DURACOES.map((d) => ({ id: d, nome: `${d} s` }))

export default function Criador() {
  const [campos, setCampos] = useState({
    clienteId: CLIENTES[1].id,
    servico: '',
    copyId: '',
    titulo: '',
    cta: '',
    midia: 'Vídeo',
    proporcao: '9:16',
    duracao: 30,
    etapa: 'fundo',
    estilo: 'marinho',
  })
  const [erro, setErro] = useState('')
  const [peca, setPeca] = useState(null)
  const [cena, setCena] = useState(0)
  const [tocando, setTocando] = useState(false)
  const [salva, setSalva] = useState(false)
  const [copiado, setCopiado] = useState(false)
  const [pecas, setPecas] = useState(() => listarPecas('criativo'))
  const [copies] = useState(() => listarPecas('copy'))

  const cliente = CLIENTES.find((c) => c.id === campos.clienteId)

  function mudar(nome, valor) {
    setCampos({ ...campos, [nome]: valor })
  }

  // Ao escolher uma copy salva, o formulário herda cliente, serviço e título.
  // A chamada fica em branco para usar a versão curta, que cabe na peça.
  function usarCopy(id) {
    const copy = copies.find((c) => c.id === id)
    if (!copy) return mudar('copyId', '')
    setCampos({
      ...campos,
      copyId: id,
      clienteId: copy.clienteId,
      servico: copy.servico,
      titulo: copy.titulo,
      cta: '',
    })
  }

  function criar(evento) {
    evento.preventDefault()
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
    setPeca({ ...pedido, ...gerarCriativo(pedido) })
    setCena(0)
    setTocando(false)
    setSalva(false)
    setCopiado(false)
  }

  // "Reproduzir prévia": avança uma cena a cada 1,4 segundo.
  useEffect(() => {
    if (!tocando || !peca) return
    if (cena >= peca.cenas.length - 1) {
      setTocando(false)
      return
    }
    const espera = setTimeout(() => setCena(cena + 1), 1400)
    return () => clearTimeout(espera)
  }, [tocando, cena, peca])

  function reproduzir() {
    setCena(0)
    setTocando(true)
  }

  function salvar() {
    const etapa = ETAPAS_FUNIL.find((e) => e.id === peca.etapa)
    salvarPeca({
      tipo: 'criativo',
      clienteId: peca.clienteId,
      clinica: peca.clinica,
      especialidade: peca.especialidade,
      servico: peca.servico,
      copyId: peca.copyId,
      midia: peca.midia,
      proporcao: peca.proporcao,
      duracao: peca.midia === 'Vídeo' ? peca.duracao : null,
      etapa: peca.etapa,
      estilo: peca.estilo,
      titulo: peca.titulo,
      cta: peca.cta,
      cenas: peca.cenas,
      resumo:
        `${peca.midia.toLowerCase()} ${peca.proporcao}` +
        (peca.midia === 'Vídeo' ? ` de ${peca.duracao} s` : '') +
        `, ${etapa.nome.toLowerCase()}`,
      origem: 'Simulação',
    })
    setSalva(true)
    setPecas(listarPecas('criativo'))
  }

  async function copiarPrompt() {
    try {
      await navigator.clipboard.writeText(peca.promptMidia)
      setCopiado(true)
    } catch {
      setCopiado(false)
    }
  }

  function remover(id) {
    removerPeca(id)
    setPecas(listarPecas('criativo'))
  }

  const video = campos.midia === 'Vídeo'

  return (
    <div className="criacao">
      <header className="crm__topo">
        <div>
          <h1>Criador de vídeos e imagens</h1>
          <p>
            Configure a peça e clique em Criar para ver a prévia, o roteiro de cenas e o prompt
            para a IA de mídia.
          </p>
        </div>
      </header>

      <div className="criacao__colunas">
        <form className="cartao criacao__form" onSubmit={criar} noValidate>
          {copies.length > 0 && (
            <div className="campo">
              <label htmlFor="cri-copy">Partir de uma copy salva (opcional)</label>
              <select id="cri-copy" value={campos.copyId} onChange={(e) => usarCopy(e.target.value)}>
                <option value="">Não usar copy salva</option>
                {copies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.clinica}: {c.titulo}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="campo-dupla">
            <div className="campo">
              <label htmlFor="cri-cliente">Cliente</label>
              <select
                id="cri-cliente"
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
              <label htmlFor="cri-servico">Serviço divulgado</label>
              <input
                id="cri-servico"
                list="cri-servicos"
                value={campos.servico}
                onChange={(e) => mudar('servico', e.target.value)}
                placeholder={SERVICOS[cliente.especialidade]?.[0]}
                aria-invalid={Boolean(erro)}
              />
              <datalist id="cri-servicos">
                {(SERVICOS[cliente.especialidade] ?? []).map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
              {erro && <p className="campo__erro">{erro}</p>}
            </div>
          </div>

          <Opcoes legenda="Tipo de peça" nome="midia" opcoes={MIDIAS} valor={campos.midia} aoMudar={(v) => mudar('midia', v)} />
          <Opcoes
            legenda="Tamanho e formato"
            nome="proporcao"
            opcoes={PROPORCOES}
            valor={campos.proporcao}
            aoMudar={(v) => mudar('proporcao', v)}
          />
          {video && (
            <Opcoes
              legenda="Duração do vídeo"
              nome="duracao"
              opcoes={DURACOES_OPCOES}
              valor={campos.duracao}
              aoMudar={(v) => mudar('duracao', v)}
            />
          )}
          <Opcoes
            legenda="Objetivo da peça no funil"
            nome="etapa"
            opcoes={ETAPAS_FUNIL.map((e) => ({ id: e.id, nome: e.nome, uso: e.onde }))}
            valor={campos.etapa}
            aoMudar={(v) => mudar('etapa', v)}
          />
          <Opcoes legenda="Estilo visual" nome="estilo" opcoes={ESTILOS} valor={campos.estilo} aoMudar={(v) => mudar('estilo', v)} />

          <div className="campo-dupla">
            <div className="campo">
              <label htmlFor="cri-titulo">Texto principal na tela</label>
              <input
                id="cri-titulo"
                value={campos.titulo}
                onChange={(e) => mudar('titulo', e.target.value)}
                placeholder="usa o nome do serviço"
              />
            </div>
            <div className="campo">
              <label htmlFor="cri-cta">Chamada para ação</label>
              <input
                id="cri-cta"
                value={campos.cta}
                onChange={(e) => mudar('cta', e.target.value)}
                placeholder="definida pelo objetivo"
              />
            </div>
          </div>

          <div className="campo">
            <label htmlFor="cri-motor">Conexão com IA e APIs</label>
            <select id="cri-motor" defaultValue="simulacao">
              <option value="simulacao">Simulação local (ativa)</option>
              <option disabled>API de imagem generativa (não conectada neste MVP)</option>
              <option disabled>API de vídeo generativo (não conectada neste MVP)</option>
            </select>
            <p className="tabela__apoio">
              O MVP gera a prévia, o roteiro e o prompt. O arquivo final sairia de uma API de mídia
              generativa, usando o prompt criado aqui.
            </p>
          </div>

          <button type="submit" className="botao botao--coral botao--largo">
            Criar
          </button>
        </form>

        <section className="criacao__resultado" aria-live="polite">
          {!peca && (
            <div className="criacao__vazio">
              <h2>A prévia aparece aqui</h2>
              <p>Configure a peça e clique em Criar.</p>
            </div>
          )}

          {peca && (
            <>
              <div className="cartao previa">
                <PreviaCriativo peca={peca} cena={cena} />
                <div className="previa__lado">
                  <h2>
                    {peca.midia} {peca.proporcao}
                    {peca.midia === 'Vídeo' && `, ${peca.duracao} s`}
                  </h2>
                  <p className="tabela__apoio">
                    {peca.clinica}, {peca.servico}
                  </p>

                  {peca.midia === 'Vídeo' && (
                    <>
                      <button
                        type="button"
                        className="botao botao--contorno botao--compacto"
                        onClick={reproduzir}
                        disabled={tocando}
                      >
                        {tocando ? 'Reproduzindo…' : 'Reproduzir prévia'}
                      </button>
                      <ol className="cenas">
                        {peca.cenas.map((c, i) => (
                          <li key={c.nome}>
                            <button
                              type="button"
                              className={i === cena ? 'cenas__cena cenas__cena--ativa' : 'cenas__cena'}
                              aria-pressed={i === cena}
                              onClick={() => {
                                setTocando(false)
                                setCena(i)
                              }}
                            >
                              <b>
                                {c.inicio} a {c.fim} s, {c.nome.toLowerCase()}
                              </b>
                              <span>{c.direcao}</span>
                            </button>
                          </li>
                        ))}
                      </ol>
                    </>
                  )}
                  {peca.midia === 'Imagem' && <p>{peca.cenas[0].direcao}</p>}

                  <button
                    type="button"
                    className="botao botao--marinho botao--compacto"
                    onClick={salvar}
                    disabled={salva}
                  >
                    {salva ? 'Salvo na biblioteca' : 'Salvar na biblioteca'}
                  </button>
                </div>
              </div>

              <details className="cartao prompt" open>
                <summary>Prompt para a IA de mídia</summary>
                <p className="texto-gerado">{peca.promptMidia}</p>
                <button type="button" className="botao-texto" onClick={copiarPrompt}>
                  {copiado ? 'Prompt copiado' : 'Copiar prompt'}
                </button>
              </details>
            </>
          )}
        </section>
      </div>

      <Biblioteca
        titulo="Criativos salvos"
        pecas={pecas}
        vazio="Nenhum criativo salvo ainda. Crie uma peça e clique em Salvar na biblioteca."
        aoRemover={remover}
      />
    </div>
  )
}
