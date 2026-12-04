import { useMemo, useState } from 'react'
import Indicadores from '../components/crm/Indicadores.jsx'
import GraficoLeads from '../components/crm/GraficoLeads.jsx'
import Funil from '../components/crm/Funil.jsx'
import Previsoes from '../components/crm/Previsoes.jsx'
import TabelaLeads from '../components/crm/TabelaLeads.jsx'
import TabelaClientes from '../components/crm/TabelaClientes.jsx'
import TabelaCampanhas from '../components/crm/TabelaCampanhas.jsx'
import { CLIENTES, HISTORICO_LEADS, LEADS } from '../data/crm.js'
import { PACOTES } from '../data/catalogo.js'
import { campanhasNoPeriodo, funil, resumoDoPeriodo, serieSemanal } from '../lib/crm.js'
import { insightDeVideo, preverChurn, preverConversao } from '../lib/previsao.js'
import { ler, salvar } from '../lib/storage.js'

// Módulo 2: CRM com IA e Dashboard.
//
// Esta página só junta os dados e guarda o que o usuário muda na tela.
// As contas ficam em lib/crm.js e lib/previsao.js; cada bloco visual
// fica em um componente de components/crm/.

const PERIODOS = [4, 8, 12]

function pacote(id) {
  return PACOTES.find((p) => p.id === id)
}
function nomeDoPacote(id) {
  return pacote(id)?.nome ?? 'A definir'
}

// Converte um pedido do formulário da Home para o formato do CRM.
function leadDoSite(pedido) {
  const dias = Math.floor((Date.now() - new Date(pedido.criadoEm).getTime()) / 86400000)
  return {
    ...pedido,
    estagio: 'Novo',
    videos: 0,
    visitasPacotes: 1, // a pessoa passou pela página de pacotes para pedir o diagnóstico
    respondeuWhatsApp: false,
    diasSemContato: dias,
    doSite: true,
  }
}

export default function Crm() {
  const [semanas, setSemanas] = useState(12)
  const [aba, setAba] = useState('leads')
  const [leadAberto, setLeadAberto] = useState(null)

  // O que o usuário muda na tela fica salvo no LocalStorage.
  const [estagios, setEstagios] = useState(() => ler('crm.estagios', {}))
  const [contatos, setContatos] = useState(() => ler('crm.retencao', {}))

  // Integração com o Módulo 1: pedidos feitos no formulário da Home.
  const pedidosDoSite = useMemo(() => ler('leads', []).map(leadDoSite).reverse(), [])

  // Leads com a previsão de conversão, do mais provável ao menos provável.
  const leads = [...pedidosDoSite, ...LEADS]
    .map((lead) => ({
      ...lead,
      estagioInicial: lead.estagio,
      estagio: estagios[lead.id] ?? lead.estagio,
      ...preverConversao(lead),
    }))
    .sort((a, b) => b.chance - a.chance)

  // Clientes com a previsão de churn, do maior risco ao menor.
  const clientes = CLIENTES.map((c) => ({
    ...c,
    mensalidade: pacote(c.pacote).preco,
    contatoEm: contatos[c.id],
    ...preverChurn(c),
  })).sort((a, b) => b.risco - a.risco)

  const emRisco = clientes.filter((c) => c.nivel !== 'Baixo' && !c.contatoEm)
  const receitaEmRisco = emRisco.reduce((soma, c) => soma + c.mensalidade, 0)

  // Leads do site e contratos fechados na tela entram nos KPIs do período.
  const fechadosNaTela = leads.filter((l) => l.estagio === 'Cliente' && l.estagioInicial !== 'Cliente')
  const extras = {
    leads: pedidosDoSite.length,
    clientes: fechadosNaTela.length,
    investimento: 0,
    receita: fechadosNaTela.reduce((soma, l) => soma + (pacote(l.pacote)?.preco ?? PACOTES[0].preco), 0),
  }

  const resumo = resumoDoPeriodo(semanas, extras)
  const insight = useMemo(() => insightDeVideo(HISTORICO_LEADS), [])

  function mudarEstagio(id, estagio) {
    const novo = { ...estagios, [id]: estagio }
    setEstagios(novo)
    salvar('crm.estagios', novo)
  }

  function registrarContato(id) {
    const novo = { ...contatos, [id]: new Date().toISOString() }
    setContatos(novo)
    salvar('crm.retencao', novo)
  }

  function abrirLead(id) {
    setAba('leads')
    setLeadAberto(id)
    // Espera a tabela aparecer e rola até a linha do lead.
    setTimeout(() => {
      document.getElementById(`lead-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 50)
  }

  const abas = [
    { id: 'leads', nome: 'Leads', total: leads.length },
    { id: 'clientes', nome: 'Clientes', total: clientes.length },
    { id: 'campanhas', nome: 'Campanhas', total: campanhasNoPeriodo(semanas).length },
  ]

  return (
    <div className="crm">
      <header className="crm__topo">
        <div>
          <h1>CRM e Dashboard</h1>
          <p>
            Dados simulados para demonstração. Os pedidos feitos no formulário da Home entram
            aqui como leads.
          </p>
        </div>
        <div className="periodo" role="group" aria-label="Período analisado">
          {PERIODOS.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={semanas === p}
              className={semanas === p ? 'periodo__opcao periodo__opcao--ativa' : 'periodo__opcao'}
              onClick={() => setSemanas(p)}
            >
              {p} semanas
            </button>
          ))}
        </div>
      </header>

      <Indicadores resumo={resumo} semanas={semanas} />

      <div className="crm__graficos">
        <GraficoLeads dados={serieSemanal(semanas, pedidosDoSite.length)} />
        <Funil etapas={funil(resumo.atual)} />
      </div>

      <Previsoes
        insight={insight}
        leads={leads}
        clientesEmRisco={emRisco}
        receitaEmRisco={receitaEmRisco}
        aoAbrirLead={abrirLead}
        aoRegistrarContato={registrarContato}
      />

      <section className="cartao">
        <div className="abas" role="tablist" aria-label="Tabelas do CRM">
          {abas.map((a) => (
            <button
              key={a.id}
              type="button"
              role="tab"
              aria-selected={aba === a.id}
              className={aba === a.id ? 'abas__aba abas__aba--ativa' : 'abas__aba'}
              onClick={() => setAba(a.id)}
            >
              {a.nome} <span>{a.total}</span>
            </button>
          ))}
        </div>

        {aba === 'leads' && (
          <TabelaLeads
            leads={leads}
            nomeDoPacote={nomeDoPacote}
            leadAberto={leadAberto}
            aoAbrir={setLeadAberto}
            aoMudarEstagio={mudarEstagio}
          />
        )}
        {aba === 'clientes' && (
          <TabelaClientes
            clientes={clientes}
            nomeDoPacote={nomeDoPacote}
            aoRegistrarContato={registrarContato}
          />
        )}
        {aba === 'campanhas' && <TabelaCampanhas campanhas={campanhasNoPeriodo(semanas)} />}
      </section>
    </div>
  )
}
