// Grupo de opções em formato de botões.
// Por baixo são campos comuns de formulário (radio ou checkbox), então
// funcionam com teclado e leitor de tela.
//   multiplo = false: escolhe uma opção (valor é um id)
//   multiplo = true:  escolhe várias (valor é uma lista de ids)
export default function Opcoes({ legenda, nome, opcoes, valor, aoMudar, multiplo = false }) {
  function alternar(id) {
    if (!multiplo) return aoMudar(id)
    aoMudar(valor.includes(id) ? valor.filter((v) => v !== id) : [...valor, id])
  }

  return (
    <fieldset className="opcoes">
      <legend>{legenda}</legend>
      <div className="opcoes__lista">
        {opcoes.map((opcao) => {
          const id = opcao.id ?? opcao
          const marcado = multiplo ? valor.includes(id) : valor === id
          return (
            <label key={id} className="opcoes__item">
              <input
                type={multiplo ? 'checkbox' : 'radio'}
                name={nome}
                checked={marcado}
                onChange={() => alternar(id)}
              />
              <span>
                {opcao.nome ?? opcao}
                {opcao.uso && <small> {opcao.uso}</small>}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
