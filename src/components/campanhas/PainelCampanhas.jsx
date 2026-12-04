import { REDES } from '../../data/campanhas.js'
import { moeda } from '../../lib/formatos.js'

// Painel de anúncios (Módulo 5): lista as campanhas com o botão Ativar.
//
// Integração com o Módulo 6: o botão Ativar só funciona quando a
// campanha tem parecer Favorável e aceite registrado. É o "tráfego
// bloqueado até readequação" pedido nos slides.
export default function PainelCampanhas({ campanhas, aoAtivar, aoPausar, aoEditar, aoAuditar }) {
  return (
    <ul className="campanhas">
      {campanhas.map((c) => {
        const ativa = c.status === 'Ativa'
        const redes = c.redes.map((id) => REDES.find((r) => r.id === id).nome).join(', ')
        const favoravel = c.situacao.auditoria.parecer === 'Favorável'

        return (
          <li key={c.id} className={ativa ? 'campanha campanha--ativa' : 'campanha'}>
            <div className="campanha__dados">
              <h3>{c.nome}</h3>
              <p className="tabela__apoio">
                {c.clinica}. Tráfego {c.trafego.toLowerCase()} em {redes}
                {c.trafego === 'Pago' && `, ${moeda(c.verbaDiaria)} por dia`}.
              </p>
              <div className="campanha__selos">
                <span className={ativa ? 'selo selo--bom' : 'selo selo--neutro'}>
                  {ativa ? '● Ativa' : '❙❙ Pausada'}
                </span>
                <span className={favoravel ? 'selo selo--bom' : 'selo selo--critico'}>
                  {favoravel ? '✓ Parecer favorável' : '▲ Parecer desfavorável'}
                </span>
              </div>
              {!ativa && c.situacao.impedimento && <p className="campanha__motivo">{c.situacao.impedimento}</p>}
            </div>

            <div className="campanha__acoes">
              {ativa ? (
                <button type="button" className="botao botao--contorno botao--compacto" onClick={() => aoPausar(c)}>
                  Pausar
                </button>
              ) : (
                <button
                  type="button"
                  className="botao botao--coral botao--compacto"
                  onClick={() => aoAtivar(c)}
                  disabled={!c.situacao.podeAtivar}
                >
                  Ativar
                </button>
              )}
              <button type="button" className="botao-texto" onClick={() => aoAuditar(c)}>
                Ver auditoria
              </button>
              <button type="button" className="botao-texto" onClick={() => aoEditar(c)}>
                Editar
              </button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
