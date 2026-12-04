import { Fragment } from 'react'
import { ESTAGIOS } from '../../data/crm.js'
import { porcento } from '../../lib/formatos.js'
import { proximaAcao } from '../../lib/previsao.js'

// Tabela de leads em negociação, ordenada pela chance de fechar.
// Mudar o estágio aqui atualiza os KPIs do topo na hora: quando um
// lead vira "Cliente", sobem os clientes, a conversão e o ROI.
export default function TabelaLeads({ leads, nomeDoPacote, leadAberto, aoAbrir, aoMudarEstagio }) {
  return (
    <div className="tabela-rolagem">
      <table className="tabela">
        <thead>
          <tr>
            <th>Lead</th>
            <th>Origem</th>
            <th>Pacote</th>
            <th>Estágio</th>
            <th>Chance de fechar</th>
            <th aria-label="Análise" />
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => {
            const aberto = leadAberto === lead.id
            const fechado = lead.estagio === 'Cliente'
            return (
              <Fragment key={lead.id}>
                <tr id={`lead-${lead.id}`} className={aberto ? 'tabela__linha--aberta' : undefined}>
                  <td>
                    <b>{lead.nome}</b>
                    {lead.doSite && <span className="etiqueta">Novo do site</span>}
                    <br />
                    <span className="tabela__apoio">{lead.clinica || 'Clínica não informada'}</span>
                  </td>
                  <td>{lead.origem}</td>
                  <td>{nomeDoPacote(lead.pacote)}</td>
                  <td>
                    <select
                      value={lead.estagio}
                      aria-label={`Estágio de ${lead.nome}`}
                      onChange={(e) => aoMudarEstagio(lead.id, e.target.value)}
                    >
                      {ESTAGIOS.map((estagio) => (
                        <option key={estagio}>{estagio}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    {fechado ? (
                      <span className="selo selo--bom">✓ Contrato fechado</span>
                    ) : (
                      <div className="chance">
                        <div className="medidor" aria-hidden="true">
                          <i style={{ width: `${lead.chance * 100}%` }} />
                        </div>
                        <b>{porcento(lead.chance, 0)}</b>
                      </div>
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="botao-texto"
                      aria-expanded={aberto}
                      onClick={() => aoAbrir(aberto ? null : lead.id)}
                    >
                      {aberto ? 'Fechar análise' : 'Ver análise'}
                    </button>
                  </td>
                </tr>

                {aberto && (
                  <tr className="tabela__detalhe">
                    <td colSpan={6}>
                      <div className="analise">
                        <div>
                          <h4>O que pesou na previsão</h4>
                          <ul className="analise__fatores">
                            {lead.fatores.map((fator) => (
                              <li key={fator.nome}>
                                <span
                                  className={
                                    fator.peso > 0
                                      ? 'analise__sinal analise__sinal--sobe'
                                      : fator.peso < 0
                                        ? 'analise__sinal analise__sinal--desce'
                                        : 'analise__sinal'
                                  }
                                >
                                  {fator.peso > 0 ? '▲ aumenta' : fator.peso < 0 ? '▼ reduz' : '• neutro'}
                                </span>
                                {fator.nome}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4>Próxima ação recomendada</h4>
                          <p>
                            {fechado
                              ? 'Iniciar o onboarding e apresentar o painel ao cliente.'
                              : proximaAcao(lead.chance) + '.'}
                          </p>
                          <p className="tabela__apoio">
                            Especialidade: {lead.especialidade}. Contato: {lead.contato || 'no cadastro'}.
                          </p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
