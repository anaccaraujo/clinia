import { useEffect, useState } from 'react'
import { ler, salvar } from '../lib/storage.js'
import { PACOTES, ESPECIALIDADES } from '../data/catalogo.js'

// Formulário de captura de lead (o CTA principal da Home).
//
// Integração entre módulos: cada pedido é salvo na lista "leads" do
// LocalStorage. O CRM (Módulo 2) lê essa mesma lista, e a Auditoria
// (Módulo 6) usa o registro de consentimento gravado aqui.

const TEXTO_CONSENTIMENTO =
  'Autorizo a ClinIA a usar estes dados para entrar em contato sobre o diagnóstico. Posso pedir a exclusão a qualquer momento.'

const VAZIO = { nome: '', clinica: '', especialidade: ESPECIALIDADES[0], contato: '', aceite: false }

export default function FormularioLead({ pacoteEscolhido }) {
  const [campos, setCampos] = useState({ ...VAZIO, pacote: pacoteEscolhido })
  const [erros, setErros] = useState({})
  const [enviado, setEnviado] = useState(null)

  // Quando a pessoa clica em "Quero o pacote X" no catálogo,
  // o formulário já vem com esse pacote selecionado.
  useEffect(() => {
    setCampos((atual) => ({ ...atual, pacote: pacoteEscolhido }))
  }, [pacoteEscolhido])

  function mudar(evento) {
    const { name, value, type, checked } = evento.target
    setCampos({ ...campos, [name]: type === 'checkbox' ? checked : value })
  }

  function enviar(evento) {
    evento.preventDefault()

    const novosErros = {}
    if (!campos.nome.trim()) novosErros.nome = 'Informe seu nome.'
    if (!campos.contato.trim()) novosErros.contato = 'Informe um WhatsApp ou e-mail para retorno.'
    // LGPD: sem consentimento registrado, o dado não é coletado.
    if (!campos.aceite) novosErros.aceite = 'Marque a autorização para enviarmos o diagnóstico.'
    setErros(novosErros)
    if (Object.keys(novosErros).length > 0) return

    const agora = new Date().toISOString()
    const lead = {
      id: `lead-${Date.now()}`,
      nome: campos.nome.trim(),
      clinica: campos.clinica.trim(),
      especialidade: campos.especialidade,
      contato: campos.contato.trim(),
      pacote: campos.pacote,
      origem: 'Formulário do site',
      criadoEm: agora,
      consentimento: { aceito: true, texto: TEXTO_CONSENTIMENTO, data: agora },
    }
    salvar('leads', [...ler('leads', []), lead])
    setEnviado(lead)
    setCampos({ ...VAZIO, pacote: campos.pacote })
  }

  if (enviado) {
    return (
      <div className="formulario formulario--enviado" role="status">
        <h3>Pedido registrado, {enviado.nome.split(' ')[0]}.</h3>
        <p>
          Nossa equipe entra em contato em até 1 dia útil pelo contato informado
          ({enviado.contato}).
        </p>
        <button type="button" className="botao botao--contorno" onClick={() => setEnviado(null)}>
          Enviar outro pedido
        </button>
      </div>
    )
  }

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <div className="campo">
        <label htmlFor="lead-nome">Seu nome</label>
        <input
          id="lead-nome"
          name="nome"
          value={campos.nome}
          onChange={mudar}
          autoComplete="name"
          aria-invalid={Boolean(erros.nome)}
        />
        {erros.nome && <p className="campo__erro">{erros.nome}</p>}
      </div>

      <div className="campo">
        <label htmlFor="lead-clinica">Nome da clínica ou consultório</label>
        <input id="lead-clinica" name="clinica" value={campos.clinica} onChange={mudar} />
      </div>

      <div className="campo-dupla">
        <div className="campo">
          <label htmlFor="lead-especialidade">Especialidade</label>
          <select
            id="lead-especialidade"
            name="especialidade"
            value={campos.especialidade}
            onChange={mudar}
          >
            {ESPECIALIDADES.map((e) => (
              <option key={e}>{e}</option>
            ))}
          </select>
        </div>
        <div className="campo">
          <label htmlFor="lead-pacote">Pacote de interesse</label>
          <select id="lead-pacote" name="pacote" value={campos.pacote} onChange={mudar}>
            {PACOTES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
            <option value="indefinido">Ainda não sei</option>
          </select>
        </div>
      </div>

      <div className="campo">
        <label htmlFor="lead-contato">WhatsApp ou e-mail</label>
        <input
          id="lead-contato"
          name="contato"
          value={campos.contato}
          onChange={mudar}
          aria-invalid={Boolean(erros.contato)}
        />
        {erros.contato && <p className="campo__erro">{erros.contato}</p>}
      </div>

      <div className="campo">
        <label className="campo__aceite">
          <input type="checkbox" name="aceite" checked={campos.aceite} onChange={mudar} />
          <span>{TEXTO_CONSENTIMENTO}</span>
        </label>
        {erros.aceite && <p className="campo__erro">{erros.aceite}</p>}
      </div>

      <button type="submit" className="botao botao--coral botao--largo">
        Pedir diagnóstico gratuito
      </button>
    </form>
  )
}
