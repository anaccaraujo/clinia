// Tela reserva: aparece se um módulo for adicionado à lista de módulos
// (data/modulos.js) antes de ganhar uma tela em App.jsx.
export default function EmConstrucao({ modulo }) {
  return (
    <div className="em-construcao">
      <p className="em-construcao__numero">Módulo {modulo.numero}</p>
      <h1>{modulo.nome}</h1>
      <p>{modulo.resumo}</p>
      <p className="em-construcao__aviso">Esta tela ainda não foi construída.</p>
    </div>
  )
}
