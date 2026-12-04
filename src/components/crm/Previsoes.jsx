import { moeda, porcento } from '../../lib/formatos.js'
import { PESOS_LEAD, PESOS_CHURN, acaoDeRetencao, proximaAcao } from '../../lib/previsao.js'

// Bloco de Análise Preditiva: o que o assistente de IA recomenda fazer hoje.
//  1. Insight calculado sobre a base histórica.
//  2. Leads com maior chance de fechar (previsão de conversão).
//  3. Clientes com risco de cancelar (alerta de churn).
export default function Previsoes({ insight, leads, clientesEmRisco, receitaEmRisco, aoAbrirLead, aoRegistrarContato }) {
  const melhores = leads.filter((l) => l.estagio !== 'Cliente').slice(0, 3)

  return (
    <section className="previsoes">
      <div className="previsoes__topo">
        <h2>Análise preditiva</h2>
        <p className="previsoes__insight">
          Leads que assistem a 3 ou mais vídeos fecham contrato{' '}
          <b>{insight.vezes.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} vezes mais</b> (
          {porcento(insight.taxaEngajados)} contra {porcento(insight.taxaDemais)}), segundo os{' '}
          {insight.total.toLocaleString('pt-BR')} leads já encerrados. Recomendação: priorizar Reels
          na nutrição de leads frios.
        </p>
      </div>

      <div className="previsoes__colunas">
        <div>
          <h3>Maior chance de fechar</h3>
          <ul className="previsoes__lista">
            {melhores.map((lead) => (
              <li key={lead.id}>
                <div className="previsoes__linha">
                  <span>
                    <b>{lead.nome}</b>, {lead.clinica}
                  </span>
                  <b className="previsoes__numero">{porcento(lead.chance, 0)}</b>
                </div>
                <div className="medidor medidor--claro" aria-hidden="true">
                  <i style={{ width: `${lead.chance * 100}%` }} />
                </div>
                <p>{proximaAcao(lead.chance)}.</p>
                <button type="button" className="previsoes__botao" onClick={() => aoAbrirLead(lead.id)}>
                  Ver análise do lead
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3>Risco de cancelamento</h3>
          <p className="previsoes__resumo">
            {clientesEmRisco.length === 0
              ? 'Nenhum cliente com alerta em aberto.'
              : `${moeda(receitaEmRisco)} por mês em risco, em ${clientesEmRisco.length} cliente(s).`}
          </p>
          <ul className="previsoes__lista">
            {clientesEmRisco.map((cliente) => (
              <li key={cliente.id}>
                <div className="previsoes__linha">
                  <span>
                    <b>{cliente.clinica}</b>
                  </span>
                  <b className="previsoes__numero">{porcento(cliente.risco, 0)}</b>
                </div>
                <p>
                  Principal sinal: {cliente.motivo.toLowerCase()}. {acaoDeRetencao(cliente)}.
                </p>
                <button
                  type="button"
                  className="previsoes__botao"
                  onClick={() => aoRegistrarContato(cliente.id)}
                >
                  Registrar contato de retenção
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <details className="previsoes__metodo">
        <summary>Como a previsão é calculada</summary>
        <p>
          Cada sinal de comportamento tem um peso. Os pesos são somados e convertidos em uma
          probabilidade de 0 a 100% (função logística). Neste MVP os pesos foram definidos à mão;
          em produção seriam aprendidos com o histórico real da agência.
        </p>
        <div className="previsoes__pesos">
          <div>
            <h4>Chance de fechar</h4>
            <ul>
              <li>Cada vídeo assistido: +{PESOS_LEAD.video}</li>
              <li>Cada visita à página de pacotes: +{PESOS_LEAD.visita}</li>
              <li>Respondeu no WhatsApp: +{PESOS_LEAD.whatsapp}</li>
              <li>Cada dia sem contato: {PESOS_LEAD.diaSemContato}</li>
              <li>
                Origem: de {PESOS_LEAD.origem.TikTok} (TikTok) a +{PESOS_LEAD.origem['Formulário do site']}{' '}
                (formulário do site)
              </li>
            </ul>
          </div>
          <div>
            <h4>Risco de cancelar</h4>
            <ul>
              <li>Cada dia sem abrir o painel: +{PESOS_CHURN.diaSemAcesso}</li>
              <li>Pagamento atrasado: +{PESOS_CHURN.pagamentoAtrasado}</li>
              <li>Cada chamado em aberto: +{PESOS_CHURN.chamado}</li>
              <li>Cada ponto de queda nos leads: +{PESOS_CHURN.quedaLeads}</li>
              <li>Cada mês de contrato: {PESOS_CHURN.mesContrato}</li>
            </ul>
          </div>
        </div>
      </details>
    </section>
  )
}
