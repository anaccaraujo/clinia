import { inteiro, moeda, porcento } from '../../lib/formatos.js'
import { variacao } from '../../lib/crm.js'

// Os 4 cartões de KPI pedidos no guia: leads, conversão, investimento e ROI.
// Cada um mostra o valor do período e a comparação com o período anterior.
export default function Indicadores({ resumo, semanas }) {
  const { atual, anterior } = resumo

  const cartoes = [
    {
      rotulo: 'Leads captados',
      valor: inteiro(atual.leads),
      mudanca: variacao(atual.leads, anterior.leads),
      texto: (m) => porcento(Math.abs(m), 0),
      subirEhBom: true,
    },
    {
      rotulo: 'Taxa de conversão',
      ajuda: 'clientes fechados ÷ leads',
      valor: porcento(atual.conversao),
      mudanca: atual.conversao - anterior.conversao,
      texto: (m) => `${(Math.abs(m) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} p.p.`,
      subirEhBom: true,
    },
    {
      rotulo: 'Investimento em mídia',
      valor: moeda(atual.investimento),
      mudanca: variacao(atual.investimento, anterior.investimento),
      texto: (m) => porcento(Math.abs(m), 0),
      subirEhBom: null, // gastar mais não é bom nem ruim por si só
    },
    {
      rotulo: 'ROI',
      ajuda: '(receita − investimento) ÷ investimento',
      valor: porcento(atual.roi, 0),
      mudanca: atual.roi - anterior.roi,
      texto: (m) => `${Math.round(Math.abs(m) * 100)} p.p.`,
      subirEhBom: true,
    },
  ]

  return (
    <div className="indicadores">
      {cartoes.map((c) => {
        const subiu = c.mudanca >= 0
        const tom = c.subirEhBom === null ? 'neutro' : subiu === c.subirEhBom ? 'bom' : 'ruim'
        return (
          <div key={c.rotulo} className="indicador">
            <p className="indicador__rotulo">{c.rotulo}</p>
            <p className="indicador__valor">{c.valor}</p>
            <p className={`indicador__mudanca indicador__mudanca--${tom}`}>
              <span aria-hidden="true">{subiu ? '▲' : '▼'}</span>{' '}
              {subiu ? 'subiu' : 'caiu'} {c.texto(c.mudanca)}
              <span className="indicador__base"> frente às {semanas} semanas anteriores</span>
            </p>
            {c.ajuda && <p className="indicador__ajuda">{c.ajuda}</p>}
          </div>
        )
      })}
    </div>
  )
}
