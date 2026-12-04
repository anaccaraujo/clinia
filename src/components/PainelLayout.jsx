import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import Marca from './Marca.jsx'
import { MODULOS } from '../data/modulos.js'
import { useAuth } from '../context/AuthContext.jsx'
import { reiniciarDemo } from '../lib/storage.js'

// Moldura do painel interno: menu lateral + área do módulo aberto.
// O <Outlet /> é onde o React Router desenha a tela do módulo escolhido.
// Os números do menu são os números dos módulos no guia do professor.
export default function PainelLayout() {
  const { usuario, sair } = useAuth()
  const navegar = useNavigate()
  const [aberto, setAberto] = useState(false)

  function aoSair() {
    sair()
    navegar('/')
  }

  // Volta os dados aos exemplos iniciais e recarrega a tela.
  function aoReiniciar() {
    reiniciarDemo()
    window.location.reload()
  }

  return (
    <div className="painel">
      <aside className="painel__lateral">
        <div className="painel__topo">
          <Marca clara />
          <button
            type="button"
            className="painel__botao-celular"
            aria-expanded={aberto}
            aria-controls="menu-painel"
            onClick={() => setAberto(!aberto)}
          >
            {aberto ? 'Fechar' : 'Módulos'}
          </button>
        </div>

        <div
          id="menu-painel"
          className={aberto ? 'painel__menu painel__menu--aberto' : 'painel__menu'}
        >
          <nav aria-label="Módulos">
            <Link to="/" className="painel__link">
              <span className="painel__numero">1</span>
              Home e Catálogo
            </Link>
            {MODULOS.map((modulo) => (
              <NavLink
                key={modulo.rota}
                to={`/app/${modulo.rota}`}
                className="painel__link"
                onClick={() => setAberto(false)}
              >
                <span className="painel__numero">{modulo.numero}</span>
                {modulo.nome}
              </NavLink>
            ))}
          </nav>

          <div className="painel__usuario">
            <p className="painel__usuario-nome">{usuario.nome}</p>
            <p className="painel__usuario-perfil">{usuario.perfil}</p>
            <button type="button" className="painel__sair" onClick={aoSair}>
              Sair
            </button>
            <button type="button" className="painel__reiniciar" onClick={aoReiniciar}>
              Reiniciar dados da demonstração
            </button>
          </div>
        </div>
      </aside>

      <main className="painel__conteudo">
        <Outlet />
      </main>
    </div>
  )
}
