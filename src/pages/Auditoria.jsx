import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Checklist from '../components/auditoria/Checklist.jsx'
import Registros from '../components/auditoria/Registros.jsx'
import { TERMO_RESPONSABILIDADE } from '../data/campanhas.js'
import { useAuth } from '../context/AuthContext.jsx'
import { lerRedes, listarAceites, listarCampanhas, registrarAceite, situacao } from '../lib/campanhas.js'
import { ler } from '../lib/storage.js'

// Módulo 6: Auditoria e Conformidade.
//
// Para a campanha escolhida: roda o checklist automático, emite o
// parecer (Favorável ou Desfavorável), mostra os alertas e registra o
// aceite do termo de responsabilidade. Sem parecer favorável e aceite,
// o Gestor de Campanhas (Módulo 5) não deixa ativar.

export default function Auditoria() {
  const { usuario } = useAuth()
  const navegar = useNavigate()
  const local = useLocation()

  const [campanhas] = useState(listarCampanhas)
  const [aceites, setAceites] = useState(listarAceites)
  const [redes] = useState(lerRedes)
  // O Gestor pode mandar o usuário para cá com uma campanha já escolhida.
  const [escolhidaId, setEscolhidaId] = useState(local.state?.campanhaId ?? campanhas[0]?.id)
  const [marcado, setMarcado] = useState(false)

  const consentimentos = ler('leads', []).filter((lead) => lead.consentimento?.aceito)

  const lista = campanhas.map((c) => ({ ...c, situacao: situacao(c, aceites, redes) }))
  const campanha = lista.find((c) => c.id === escolhidaId)

  function escolher(id) {
    setEscolhidaId(id)
    setMarcado(false)
  }

  function aceitar() {
    registrarAceite(campanha, usuario, campanha.situacao.auditoria)
    setAceites(listarAceites())
    setMarcado(false)
  }

  if (!campanha) {
    return (
      <div className="criacao">
        <header className="crm__topo">
          <h1>Auditoria e conformidade</h1>
        </header>
        <p>Nenhuma campanha para auditar. Crie uma no Gestor de campanhas.</p>
      </div>
    )
  }

  const { auditoria, aceite } = campanha.situacao
  const favoravel = auditoria.parecer === 'Favorável'

  return (
    <div className="criacao">
      <header className="crm__topo">
        <div>
          <h1>Auditoria e conformidade</h1>
          <p>
            Cada campanha é conferida contra regras de LGPD, ECA Digital, privacidade, publicidade
            em saúde e diretrizes das plataformas antes de ir ao ar.
          </p>
        </div>
      </header>

      <div className="auditoria">
        <nav className="auditoria__lista" aria-label="Campanhas">
          {lista.map((c) => {
            const ok = c.situacao.auditoria.parecer === 'Favorável'
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={c.id === escolhidaId}
                className={c.id === escolhidaId ? 'auditoria__campanha auditoria__campanha--ativa' : 'auditoria__campanha'}
                onClick={() => escolher(c.id)}
              >
                <b>{c.nome}</b>
                <span className="tabela__apoio">{c.clinica}</span>
                <span className={ok ? 'selo selo--bom' : 'selo selo--critico'}>
                  {ok ? (c.situacao.aceite ? '✓ Favorável, liberada' : '✓ Favorável, falta o aceite') : '▲ Desfavorável'}
                </span>
              </button>
            )
          })}
        </nav>

        <div className="auditoria__detalhe">
          <section className={favoravel ? 'parecer parecer--favoravel' : 'parecer parecer--desfavoravel'}>
            <p className="parecer__rotulo">Parecer da auditoria</p>
            <h2>
              <span aria-hidden="true">{favoravel ? '✓' : '▲'}</span> {auditoria.parecer}
            </h2>
            <p>
              {favoravel
                ? auditoria.alertas.length
                  ? `Nenhuma infração que bloqueie a campanha. Há ${auditoria.alertas.length} alerta(s) para ler antes do aceite.`
                  : 'Campanha em conformidade com todas as regras conferidas.'
                : `Tráfego bloqueado: ${auditoria.bloqueios.length} item(ns) precisam de correção` +
                  (auditoria.alertas.length ? `, além de ${auditoria.alertas.length} alerta(s).` : '.')}
            </p>

            {!favoravel && (
              <button
                type="button"
                className="botao botao--marinho botao--compacto"
                onClick={() => navegar('/app/campanhas', { state: { editarId: campanha.id } })}
              >
                Corrigir no Gestor de campanhas
              </button>
            )}

            {favoravel && aceite && (
              <p className="parecer__aceite">
                Aceite registrado por {aceite.operador} em{' '}
                {new Date(aceite.data).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}.
                A campanha está liberada para ativação no Gestor.
              </p>
            )}

            {favoravel && !aceite && (
              <div className="parecer__termo">
                <label className="campo__aceite">
                  <input type="checkbox" checked={marcado} onChange={(e) => setMarcado(e.target.checked)} />
                  <span>{TERMO_RESPONSABILIDADE}</span>
                </label>
                <button
                  type="button"
                  className="botao botao--coral botao--compacto"
                  disabled={!marcado}
                  onClick={aceitar}
                >
                  Registrar aceite e liberar a campanha
                </button>
                <p className="tabela__apoio">
                  O aceite fica registrado em nome de {usuario.nome} ({usuario.email}).
                </p>
              </div>
            )}
          </section>

          <section className="cartao">
            <div className="cartao__topo">
              <h2>Campanha analisada</h2>
              <p className="tabela__apoio">
                Tráfego {campanha.trafego.toLowerCase()}, público a partir de {campanha.idadeMin} anos
              </p>
            </div>
            <p className="texto-gerado auditoria__texto">{campanha.texto}</p>
          </section>

          <section className="cartao">
            <div className="cartao__topo">
              <h2>Checklist automático</h2>
              <p className="tabela__apoio">{auditoria.itens.length} regras conferidas</p>
            </div>
            <Checklist itens={auditoria.itens} />
            <p className="tabela__apoio checklist__nota">
              Triagem automática por regras, feita para o MVP. Não substitui a revisão de um
              profissional jurídico.
            </p>
          </section>
        </div>
      </div>

      <Registros aceites={aceites} consentimentos={consentimentos} />
    </div>
  )
}
