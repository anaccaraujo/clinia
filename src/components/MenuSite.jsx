import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import Marca from './Marca.jsx'
import { MODULOS } from '../data/modulos.js'
import { useAuth } from '../context/AuthContext.jsx'

// Menu superior da Home (Módulo 1).
// Traz os links diretos para os 5 módulos operacionais, como o guia pede.
// Quem clicar sem estar logado passa pelo Login e depois cai no módulo.
export default function MenuSite({ aoVerPacotes }) {
  const { usuario } = useAuth()
  const [aberto, setAberto] = useState(false)

  return (
    <header className="menu-site">
      <div className="menu-site__faixa largura">
        <Marca />

        <button
          type="button"
          className="menu-site__botao-celular"
          aria-expanded={aberto}
          aria-controls="menu-principal"
          onClick={() => setAberto(!aberto)}
        >
          {aberto ? 'Fechar' : 'Menu'}
        </button>

        <nav
          id="menu-principal"
          className={aberto ? 'menu-site__nav menu-site__nav--aberto' : 'menu-site__nav'}
          aria-label="Principal"
        >
          <button
            type="button"
            className="menu-site__link"
            onClick={() => {
              setAberto(false)
              aoVerPacotes()
            }}
          >
            Pacotes
          </button>
          {MODULOS.map((modulo) => (
            <NavLink key={modulo.rota} to={`/app/${modulo.rota}`} className="menu-site__link">
              {modulo.nomeCurto}
            </NavLink>
          ))}
          {usuario ? (
            <Link to="/app/crm" className="botao botao--marinho botao--compacto">
              Abrir painel
            </Link>
          ) : (
            <Link to="/login" className="botao botao--marinho botao--compacto">
              Entrar
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
