import { PROPORCOES } from '../../data/criacao.js'

// Prévia SIMULADA da peça, desenhada com HTML e CSS na proporção
// escolhida. Não é o arquivo final: mostra como o texto se encaixa no
// formato (9:16, 1:1 ou 4:5) e, no vídeo, o que aparece em cada cena.
export default function PreviaCriativo({ peca, cena }) {
  const proporcao = PROPORCOES.find((p) => p.id === peca.proporcao)
  const video = peca.midia === 'Vídeo'
  const atual = peca.cenas[cena]

  return (
    <div
      className={`peca peca--${peca.estilo} peca--${peca.proporcao.replace(':', 'x')}`}
      style={{ aspectRatio: `${proporcao.largura} / ${proporcao.altura}` }}
    >
      <i className="peca__forma" aria-hidden="true" />

      {video && (
        <div className="peca__progresso" aria-hidden="true">
          {peca.cenas.map((c, i) => (
            <i key={c.nome} className={i <= cena ? 'peca__trecho peca__trecho--visto' : 'peca__trecho'} />
          ))}
        </div>
      )}

      <p className="peca__clinica">{peca.clinica}</p>
      <p className="peca__titulo">{atual.tela}</p>

      {!video && <span className="peca__cta">{peca.cta}</span>}
      {video && (
        <span className="peca__tempo">
          {atual.nome}: {atual.inicio} a {atual.fim} s
        </span>
      )}
      <span className="peca__aviso">Prévia simulada</span>
    </div>
  )
}
