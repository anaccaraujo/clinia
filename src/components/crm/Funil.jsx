import { inteiro, porcento } from '../../lib/formatos.js'

// Funil comercial: quantos leads chegam a cada etapa até virar cliente.
// Barras horizontais em HTML e CSS (não precisa de biblioteca).
export default function Funil({ etapas }) {
  const maximo = etapas[0].valor

  return (
    <section className="cartao">
      <div className="cartao__topo">
        <h2>Funil comercial</h2>
      </div>
      <ol className="funil">
        {etapas.map((etapa, i) => (
          <li key={etapa.etapa}>
            <div className="funil__rotulo">
              <span>{etapa.etapa}</span>
              {i > 0 && (
                <small>{porcento(etapa.valor / etapas[i - 1].valor, 0)} da etapa anterior</small>
              )}
            </div>
            <div className="funil__trilho">
              <div className="funil__barra" style={{ width: `${(etapa.valor / maximo) * 100}%` }} />
              <b>{inteiro(etapa.valor)}</b>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
