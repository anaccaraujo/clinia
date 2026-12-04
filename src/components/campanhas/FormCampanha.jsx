import { useState } from 'react'
import Opcoes from '../criacao/Opcoes.jsx'
import { CLIENTES } from '../../data/crm.js'
import { IDADES, REDES, SEGMENTACOES } from '../../data/campanhas.js'
import { auditar } from '../../lib/auditoria.js'

// Formulário de criação e edição de campanha (Módulo 5).
// Integrações: a copy e o criativo vêm da biblioteca (Módulos 3 e 4);
// a prévia da auditoria usa as mesmas regras do Módulo 6.

const NOVA = {
  nome: '',
  clienteId: CLIENTES[1].id,
  copyId: '',
  criativoId: '',
  trafego: 'Pago',
  redes: ['meta'],
  verbaDiaria: 50,
  idadeMin: 18,
  segmentacao: ['interesses', 'localizacao'],
  consentimento: false,
  responsavel: '',
  texto: '',
}

const TRAFEGOS = ['Pago', 'Orgânico']

// Troca os espaços reservados da copy pelo responsável técnico informado.
function aplicarResponsavel(texto, responsavel) {
  if (!responsavel.trim()) return texto
  return texto
    .replaceAll('[nome do profissional], [registro no conselho, ex.: CRM ou CRO]', responsavel.trim())
    .replaceAll('[nome e registro profissional]', responsavel.trim())
}

export default function FormCampanha({ inicial, copies, criativos, aoSalvar, aoCancelar }) {
  const [campos, setCampos] = useState(inicial ?? NOVA)
  const [erros, setErros] = useState({})
  const editando = Boolean(inicial)

  function mudar(nome, valor) {
    setCampos({ ...campos, [nome]: valor })
  }

  // Escolher uma copy traz o texto e o cliente dela.
  function usarCopy(id) {
    const copy = copies.find((c) => c.id === id)
    if (!copy) return mudar('copyId', '')
    setCampos({
      ...campos,
      copyId: id,
      clienteId: copy.clienteId,
      nome: campos.nome || `${copy.servico}: ${copy.clinica}`,
      texto: `${copy.titulo}\n\n${copy.texto}`,
    })
  }

  // O texto que será auditado: já com o responsável técnico aplicado.
  const final = { ...campos, texto: aplicarResponsavel(campos.texto, campos.responsavel) }
  const previa = campos.texto.trim() ? auditar(final) : null

  function enviar(evento) {
    evento.preventDefault()
    const novos = {}
    if (!campos.nome.trim()) novos.nome = 'Dê um nome à campanha.'
    if (!campos.texto.trim()) novos.texto = 'Escolha uma copy salva ou escreva o texto do anúncio.'
    if (campos.redes.length === 0) novos.redes = 'Escolha pelo menos uma rede.'
    setErros(novos)
    if (Object.keys(novos).length) return

    const cliente = CLIENTES.find((c) => c.id === campos.clienteId)
    aoSalvar({
      ...final,
      nome: campos.nome.trim(),
      clinica: cliente.clinica,
      verbaDiaria: campos.trafego === 'Pago' ? Number(campos.verbaDiaria) || 0 : 0,
      // Sem a lista de pacientes, não há consentimento a registrar.
      consentimento: campos.segmentacao.includes('listaPacientes') && campos.consentimento,
    })
    if (!editando) setCampos(NOVA)
  }

  return (
    <form className="cartao criacao__form" id="form-campanha" onSubmit={enviar} noValidate>
      <div className="cartao__topo">
        <h2>{editando ? `Editar: ${inicial.nome}` : 'Nova campanha'}</h2>
        {editando && (
          <button type="button" className="botao-texto" onClick={aoCancelar}>
            Cancelar edição
          </button>
        )}
      </div>

      <div className="campo">
        <label htmlFor="camp-copy">Copy da biblioteca</label>
        <select id="camp-copy" value={campos.copyId} onChange={(e) => usarCopy(e.target.value)}>
          <option value="">{copies.length ? 'Escolher uma copy salva' : 'Nenhuma copy salva (crie no módulo 3)'}</option>
          {copies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.clinica}: {c.titulo}
            </option>
          ))}
        </select>
      </div>

      <div className="campo-dupla">
        <div className="campo">
          <label htmlFor="camp-nome">Nome da campanha</label>
          <input
            id="camp-nome"
            value={campos.nome}
            onChange={(e) => mudar('nome', e.target.value)}
            aria-invalid={Boolean(erros.nome)}
          />
          {erros.nome && <p className="campo__erro">{erros.nome}</p>}
        </div>
        <div className="campo">
          <label htmlFor="camp-cliente">Cliente</label>
          <select id="camp-cliente" value={campos.clienteId} onChange={(e) => mudar('clienteId', e.target.value)}>
            {CLIENTES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.clinica}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="campo">
        <label htmlFor="camp-criativo">Criativo da biblioteca (opcional)</label>
        <select id="camp-criativo" value={campos.criativoId} onChange={(e) => mudar('criativoId', e.target.value)}>
          <option value="">{criativos.length ? 'Sem criativo' : 'Nenhum criativo salvo (crie no módulo 4)'}</option>
          {criativos.map((c) => (
            <option key={c.id} value={c.id}>
              {c.clinica}: {c.titulo} ({c.resumo})
            </option>
          ))}
        </select>
      </div>

      <Opcoes legenda="Tipo de tráfego" nome="trafego" opcoes={TRAFEGOS} valor={campos.trafego} aoMudar={(v) => mudar('trafego', v)} />

      <div>
        <Opcoes
          legenda="Redes"
          nome="redes"
          opcoes={REDES.map((r) => ({ id: r.id, nome: r.nome }))}
          valor={campos.redes}
          aoMudar={(v) => mudar('redes', v)}
          multiplo
        />
        {erros.redes && <p className="campo__erro">{erros.redes}</p>}
      </div>

      <div className="campo-dupla">
        {campos.trafego === 'Pago' && (
          <div className="campo">
            <label htmlFor="camp-verba">Verba diária (R$)</label>
            <input
              id="camp-verba"
              type="number"
              min="0"
              step="10"
              value={campos.verbaDiaria}
              onChange={(e) => mudar('verbaDiaria', e.target.value)}
            />
          </div>
        )}
        <div className="campo">
          <label htmlFor="camp-idade">Idade mínima do público</label>
          <select id="camp-idade" value={campos.idadeMin} onChange={(e) => mudar('idadeMin', Number(e.target.value))}>
            {IDADES.map((i) => (
              <option key={i.id} value={i.id}>
                {i.nome}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Opcoes
        legenda="Como o público é escolhido"
        nome="segmentacao"
        opcoes={SEGMENTACOES}
        valor={campos.segmentacao}
        aoMudar={(v) => mudar('segmentacao', v)}
        multiplo
      />

      {campos.segmentacao.includes('listaPacientes') && (
        <div className="campo">
          <label className="campo__aceite">
            <input
              type="checkbox"
              checked={campos.consentimento}
              onChange={(e) => mudar('consentimento', e.target.checked)}
            />
            <span>
              A clínica tem o consentimento registrado dos pacientes para receber comunicação de
              marketing.
            </span>
          </label>
        </div>
      )}

      <div className="campo">
        <label htmlFor="camp-responsavel">Responsável técnico (nome e registro no conselho)</label>
        <input
          id="camp-responsavel"
          value={campos.responsavel}
          onChange={(e) => mudar('responsavel', e.target.value)}
          placeholder="Dra. Ana Lima, CRO-PI 0000"
        />
        <p className="tabela__apoio">Preenche automaticamente os trechos entre colchetes da copy.</p>
      </div>

      <div className="campo">
        <label htmlFor="camp-texto">Texto do anúncio</label>
        <textarea
          id="camp-texto"
          rows={8}
          value={campos.texto}
          onChange={(e) => mudar('texto', e.target.value)}
          aria-invalid={Boolean(erros.texto)}
        />
        {erros.texto && <p className="campo__erro">{erros.texto}</p>}
      </div>

      {previa && (
        <div className={previa.parecer === 'Favorável' ? 'previa-auditoria previa-auditoria--bom' : 'previa-auditoria previa-auditoria--critico'}>
          <b>
            {previa.parecer === 'Favorável'
              ? `✓ Prévia da auditoria: favorável${previa.alertas.length ? `, com ${previa.alertas.length} alerta(s)` : ''}`
              : `▲ Prévia da auditoria: desfavorável, ${previa.bloqueios.length} item(ns) a corrigir`}
          </b>
          {previa.bloqueios.length > 0 && (
            <ul>
              {previa.bloqueios.map((b) => (
                <li key={b.id}>
                  {b.titulo}. {b.corrigir}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <button type="submit" className="botao botao--coral botao--largo">
        {editando ? 'Salvar alterações' : 'Criar campanha'}
      </button>
    </form>
  )
}
