import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { dataCurta } from '../../lib/formatos.js'

// Gráfico de colunas empilhadas: leads por semana, pago x orgânico.
// Feito com a biblioteca Recharts (lista de ferramentas permitidas).
// As duas cores foram testadas para leitores com daltonismo.
const SERIES = [
  { chave: 'Pago', cor: '#0A93A0' },
  { chave: 'Orgânico', cor: '#E8553F' },
]

export default function GraficoLeads({ dados }) {
  const pontos = dados.map((p) => ({ ...p, rotulo: dataCurta(p.inicio) }))

  return (
    <section className="cartao">
      <div className="cartao__topo">
        <h2>Leads por semana</h2>
        <ul className="legenda">
          {SERIES.map((s) => (
            <li key={s.chave}>
              <i style={{ background: s.cor }} />
              Tráfego {s.chave.toLowerCase()}
            </li>
          ))}
        </ul>
      </div>

      <div className="grafico">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={pontos} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} maxBarSize={24}>
            <CartesianGrid vertical={false} stroke="#E3EDEF" />
            <XAxis
              dataKey="rotulo"
              tickLine={false}
              axisLine={{ stroke: '#D2E2E5' }}
              tick={{ fontSize: 12, fill: '#48626F' }}
            />
            <YAxis
              width={34}
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: '#48626F' }}
            />
            <Tooltip content={<Dica />} cursor={{ fill: 'rgba(11, 42, 60, 0.06)' }} />
            {SERIES.map((s, i) => (
              <Bar
                key={s.chave}
                dataKey={s.chave}
                stackId="leads"
                fill={s.cor}
                stroke="#ffffff"
                strokeWidth={2}
                radius={i === SERIES.length - 1 ? [4, 4, 0, 0] : 0}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Os mesmos números em tabela, para quem não consegue ler o gráfico. */}
      <details className="tabela-do-grafico">
        <summary>Ver os números em tabela</summary>
        <table>
          <thead>
            <tr>
              <th>Semana de</th>
              <th>Pago</th>
              <th>Orgânico</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {pontos.map((p) => (
              <tr key={p.rotulo}>
                <td>{p.rotulo}</td>
                <td>{p.Pago}</td>
                <td>{p['Orgânico']}</td>
                <td>{p.Pago + p['Orgânico']}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  )
}

// Caixa que aparece ao passar o mouse sobre uma coluna.
function Dica({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const total = payload.reduce((soma, item) => soma + item.value, 0)
  return (
    <div className="dica">
      <p className="dica__titulo">Semana de {label}</p>
      {payload.map((item) => (
        <p key={item.dataKey}>
          <i style={{ background: item.fill }} />
          <b>{item.value}</b> {item.dataKey.toLowerCase()}
        </p>
      ))}
      <p className="dica__total">
        <b>{total}</b> leads no total
      </p>
    </div>
  )
}
