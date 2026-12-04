import { GRUPOS } from '../../lib/auditoria.js'

// Checklist da auditoria, agrupado por tema (LGPD, ECA Digital etc.).
// Cada item mostra o resultado, a evidência, como corrigir e a base legal.
export default function Checklist({ itens }) {
  return (
    <div className="checklist">
      {GRUPOS.map((grupo) => {
        const doGrupo = itens.filter((i) => i.grupo === grupo)
        const falhas = doGrupo.filter((i) => !i.passou).length
        return (
          <section key={grupo} className="checklist__grupo">
            <h3>
              {grupo}
              <span className="checklist__contagem">
                {falhas === 0 ? 'tudo conforme' : `${falhas} de ${doGrupo.length} com apontamento`}
              </span>
            </h3>
            <ul>
              {doGrupo.map((item) => {
                const tom = item.passou ? 'bom' : item.gravidade === 'bloqueia' ? 'critico' : 'atencao'
                const rotulo = item.passou ? '✓ Conforme' : item.gravidade === 'bloqueia' ? '▲ Bloqueia' : '◆ Alerta'
                return (
                  <li key={item.id} className="checklist__item">
                    <span className={`selo selo--${tom}`}>{rotulo}</span>
                    <div>
                      <b>{item.titulo}</b>
                      {!item.passou && (
                        <>
                          <p>{item.evidencia}.</p>
                          <p>Como corrigir: {item.corrigir}</p>
                        </>
                      )}
                      <p className="tabela__apoio">{item.base}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
