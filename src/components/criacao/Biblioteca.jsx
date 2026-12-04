import { dataCurta } from '../../lib/formatos.js'

// Lista das peças salvas (copies ou criativos).
// O Gestor de Campanhas (Módulo 5) escolhe as peças a partir desta lista.
export default function Biblioteca({ titulo, pecas, vazio, aoRemover }) {
  return (
    <section className="cartao">
      <div className="cartao__topo">
        <h2>
          {titulo} <span className="biblioteca__total">{pecas.length}</span>
        </h2>
      </div>

      {pecas.length === 0 ? (
        <p className="biblioteca__vazio">{vazio}</p>
      ) : (
        <ul className="biblioteca">
          {pecas.map((peca) => (
            <li key={peca.id}>
              <div>
                <b>{peca.titulo}</b>
                <p className="tabela__apoio">
                  {peca.clinica}, {peca.resumo}. Salva em {dataCurta(peca.criadoEm)}, origem:{' '}
                  {peca.origem}.
                </p>
                {peca.texto && (
                  <details>
                    <summary>Ver texto</summary>
                    <p className="texto-gerado">{peca.texto}</p>
                  </details>
                )}
              </div>
              <button type="button" className="botao-texto" onClick={() => aoRemover(peca.id)}>
                Remover
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
