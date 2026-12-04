import { Link } from 'react-router-dom'

// Qualquer endereço que não exista cai aqui, em vez de uma tela em branco.
export default function NaoEncontrada() {
  return (
    <div className="nao-encontrada">
      <h1>Esta página não existe</h1>
      <p>O endereço pode ter sido digitado errado.</p>
      <Link to="/" className="botao botao--marinho">
        Voltar para a Home
      </Link>
    </div>
  )
}
