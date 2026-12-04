// Ilustração do topo da Home: a agenda de uma clínica enchendo.
// É o resultado que o cliente compra (horários preenchidos), então
// mostramos isso em vez de uma foto genérica.
// Os pacientes aparecem só pelas iniciais: dado de saúde é dado
// sensível na LGPD, e a própria vitrine já demonstra esse cuidado.

const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex']
const HORARIOS = ['08h', '10h', '14h', '16h']

const ORIGENS = {
  instagram: 'Anúncio no Instagram',
  google: 'Busca no Google',
  indicacao: 'Indicação',
}

// Uma linha por horário, uma coluna por dia. null = horário livre.
const GRADE = [
  [['A. M.', 'instagram'], ['R. S.', 'google'], ['L. P.', 'instagram'], ['C. T.', 'indicacao'], ['J. F.', 'google']],
  [['B. O.', 'google'], ['M. A.', 'instagram'], null, ['E. V.', 'instagram'], ['T. N.', 'instagram']],
  [['P. R.', 'indicacao'], ['D. C.', 'instagram'], ['S. L.', 'google'], ['G. B.', 'google'], null],
  [['F. M.', 'instagram'], null, ['V. H.', 'instagram'], ['N. D.', 'indicacao'], ['I. G.', 'google']],
]

const total = GRADE.flat().length
const preenchidos = GRADE.flat().filter(Boolean).length

export default function AgendaSemana() {
  let ordem = 0
  return (
    <figure className="agenda">
      <figcaption className="agenda__titulo">
        <span>Agenda da semana</span>
        <span className="agenda__contagem">
          {preenchidos} de {total} horários preenchidos
        </span>
      </figcaption>

      <div className="agenda__grade" role="img" aria-label={`Exemplo de agenda semanal com ${preenchidos} de ${total} horários preenchidos`}>
        <span />
        {DIAS.map((dia) => (
          <span key={dia} className="agenda__dia">
            {dia}
          </span>
        ))}
        {GRADE.map((linha, i) => (
          <Linha key={HORARIOS[i]} horario={HORARIOS[i]}>
            {linha.map((vaga, j) => {
              if (!vaga) return <span key={j} className="agenda__vaga agenda__vaga--livre">livre</span>
              const atraso = ordem++ * 70
              return (
                <span
                  key={j}
                  className={`agenda__vaga agenda__vaga--${vaga[1]}`}
                  style={{ animationDelay: `${atraso}ms` }}
                >
                  {vaga[0]}
                </span>
              )
            })}
          </Linha>
        ))}
      </div>

      <ul className="agenda__legenda">
        {Object.entries(ORIGENS).map(([chave, rotulo]) => (
          <li key={chave}>
            <i className={`agenda__ponto agenda__ponto--${chave}`} />
            {rotulo}
          </li>
        ))}
      </ul>
      <p className="agenda__nota">Exemplo ilustrativo. Pacientes aparecem só pelas iniciais.</p>
    </figure>
  )
}

function Linha({ horario, children }) {
  return (
    <>
      <span className="agenda__hora">{horario}</span>
      {children}
    </>
  )
}
