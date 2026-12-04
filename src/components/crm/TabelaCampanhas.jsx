import { inteiro, moeda, porcento } from '../../lib/formatos.js'

const ICONE = { bom: '✓', atencao: '◆', critico: '▲' }

// Tabela de campanhas do período, com a recomendação do assistente.
// CPL = custo por lead. Campanhas orgânicas não têm custo de mídia,
// por isso CPL e ROI aparecem como "sem custo".
export default function TabelaCampanhas({ campanhas }) {
  return (
    <div className="tabela-rolagem">
      <table className="tabela">
        <thead>
          <tr>
            <th>Campanha</th>
            <th>Tráfego</th>
            <th className="num">Investimento</th>
            <th className="num">Leads</th>
            <th className="num">CPL</th>
            <th className="num">Clientes</th>
            <th className="num">ROI</th>
            <th>Recomendação do assistente</th>
          </tr>
        </thead>
        <tbody>
          {campanhas.map((c) => (
            <tr key={c.id}>
              <td>
                <b>{c.nome}</b>
                <br />
                <span className="tabela__apoio">{c.canal}</span>
              </td>
              <td>{c.trafego}</td>
              <td className="num">{c.investimento ? moeda(c.investimento) : 'sem custo'}</td>
              <td className="num">{inteiro(c.leads)}</td>
              <td className="num">{c.cpl ? moeda(c.cpl) : 'sem custo'}</td>
              <td className="num">{c.clientes}</td>
              <td className="num">{c.roi === null ? 'sem custo' : porcento(c.roi, 0)}</td>
              <td>
                <span className={`selo selo--${c.recomendacao.tom}`}>
                  {ICONE[c.recomendacao.tom]} {c.recomendacao.texto}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
