import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

// Bloqueia os módulos internos para quem não fez login.
// Guarda o endereço que a pessoa tentou abrir (state.destino) para
// levá-la direto para lá depois que ela entrar.
export default function RotaProtegida({ children }) {
  const { usuario } = useAuth()
  const local = useLocation()

  if (!usuario) {
    return <Navigate to="/login" replace state={{ destino: local.pathname }} />
  }
  return children
}
