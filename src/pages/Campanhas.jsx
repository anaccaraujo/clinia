import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Credenciais from '../components/campanhas/Credenciais.jsx'
import FormCampanha from '../components/campanhas/FormCampanha.jsx'
import PainelCampanhas from '../components/campanhas/PainelCampanhas.jsx'
import { REDES } from '../data/campanhas.js'
import { listarPecas } from '../lib/biblioteca.js'
import {
  alternarRede,
  lerRedes,
  listarAceites,
  listarCampanhas,
  mudarStatus,
  salvarCampanha,
  situacao,
} from '../lib/campanhas.js'

// Módulo 5: Gestor de Campanhas.
// Três blocos: credenciais das redes, painel de anúncios e formulário.

export default function Campanhas() {
  const navegar = useNavigate()
  const local = useLocation()

  const [campanhas, setCampanhas] = useState(listarCampanhas)
  const [redes, setRedes] = useState(lerRedes)
  const [aceites] = useState(listarAceites)
  const [mensagem, setMensagem] = useState('')
  // A Auditoria pode mandar o usuário para cá já editando uma campanha.
  const [editandoId, setEditandoId] = useState(local.state?.editarId ?? null)

  const copies = listarPecas('copy')
  const criativos = listarPecas('criativo')

  // Cada campanha recebe sua situação (parecer, aceite, redes conectadas).
  const comSituacao = campanhas.map((c) => ({ ...c, situacao: situacao(c, aceites, redes) }))
  const editando = campanhas.find((c) => c.id === editandoId)
  const ativas = campanhas.filter((c) => c.status === 'Ativa').length

  function nomesDasRedes(campanha) {
    return campanha.redes.map((id) => REDES.find((r) => r.id === id).nome).join(' e ')
  }

  function ativar(campanha) {
    mudarStatus(campanha.id, 'Ativa')
    setCampanhas(listarCampanhas())
    setMensagem(`Campanha "${campanha.nome}" ativada. Veiculando em ${nomesDasRedes(campanha)}.`)
  }

  function pausar(campanha) {
    mudarStatus(campanha.id, 'Pausada')
    setCampanhas(listarCampanhas())
    setMensagem(`Campanha "${campanha.nome}" pausada. A veiculação foi interrompida.`)
  }

  function salvar(campanha) {
    const salva = salvarCampanha(campanha)
    setCampanhas(listarCampanhas())
    setEditandoId(null)
    setMensagem(
      `Campanha "${salva.nome}" salva e pausada. Ela precisa de parecer favorável e aceite na Auditoria para ser ativada.`,
    )
    document.getElementById('painel-anuncios')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function editar(campanha) {
    setEditandoId(campanha.id)
    setTimeout(() => {
      document.getElementById('form-campanha')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 50)
  }

  return (
    <div className="criacao">
      <header className="crm__topo">
        <div>
          <h1>Gestor de campanhas</h1>
          <p>
            Crie a campanha com as peças da biblioteca, escolha o tráfego e ative. Só vai ao ar o
            que tem parecer favorável e aceite na Auditoria.
          </p>
        </div>
        <p className="campanhas__contagem">
          <b>{ativas}</b> de {campanhas.length} campanhas ativas
        </p>
      </header>

      <Credenciais redes={redes} aoAlternar={(id) => setRedes(alternarRede(id))} />

      <section className="cartao" id="painel-anuncios">
        <div className="cartao__topo">
          <h2>Painel de anúncios</h2>
        </div>
        {/* aria-live: leitores de tela anunciam a mensagem quando ela muda */}
        <p className="campanhas__mensagem" role="status" aria-live="polite">
          {mensagem}
        </p>
        <PainelCampanhas
          campanhas={comSituacao}
          aoAtivar={ativar}
          aoPausar={pausar}
          aoEditar={editar}
          aoAuditar={(c) => navegar('/app/auditoria', { state: { campanhaId: c.id } })}
        />
      </section>

      {/* key: recria o formulário quando muda a campanha em edição */}
      <FormCampanha
        key={editandoId ?? 'nova'}
        inicial={editando}
        copies={copies}
        criativos={criativos}
        aoSalvar={salvar}
        aoCancelar={() => setEditandoId(null)}
      />
    </div>
  )
}
