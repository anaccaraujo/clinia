import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Marca from '../components/Marca.jsx'
import { useAuth, CONTAS_DEMO } from '../context/AuthContext.jsx'

// Módulo 0: tela de Login.
export default function Login() {
  const { usuario, entrar } = useAuth()
  const navegar = useNavigate()
  const local = useLocation()

  // Para onde ir depois do login: o módulo que a pessoa tentou abrir
  // (guardado pela RotaProtegida) ou, se não houver, o CRM.
  const destino = local.state?.destino || '/app/crm'

  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')

  // Quem já está logado não precisa ver esta tela.
  if (usuario) return <Navigate to={destino} replace />

  function aoEnviar(evento) {
    evento.preventDefault()
    const resultado = entrar(email, senha)
    if (resultado.ok) {
      navegar(destino, { replace: true })
    } else {
      setErro(resultado.erro)
    }
  }

  function usarConta(conta) {
    setEmail(conta.email)
    setSenha(conta.senha)
    setErro('')
  }

  return (
    <div className="login">
      <div className="login__lado">
        <Marca clara />
        <p className="login__frase">
          O painel onde a sua clínica acompanha leads, anúncios e auditorias.
        </p>
      </div>

      <main className="login__principal">
        <form className="login__caixa" onSubmit={aoEnviar} noValidate>
          <h1>Entrar no painel</h1>
          {local.state?.destino && (
            <p className="login__aviso">Faça login para abrir este módulo.</p>
          )}

          <div className="campo">
            <label htmlFor="login-email">E-mail</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
            />
          </div>
          <div className="campo">
            <label htmlFor="login-senha">Senha</label>
            <input
              id="login-senha"
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          {erro && (
            <p className="campo__erro" role="alert">
              {erro}
            </p>
          )}

          <button type="submit" className="botao botao--coral botao--largo">
            Entrar
          </button>

          <div className="login__demo">
            <p>Contas de demonstração (login simulado):</p>
            {CONTAS_DEMO.map((conta) => (
              <button
                key={conta.email}
                type="button"
                className="login__conta"
                onClick={() => usarConta(conta)}
              >
                <b>{conta.perfil}</b>
                <span>{conta.email}</span>
              </button>
            ))}
          </div>
        </form>
      </main>
    </div>
  )
}
