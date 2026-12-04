import { Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Auditoria from './pages/Auditoria.jsx'
import Campanhas from './pages/Campanhas.jsx'
import Copy from './pages/Copy.jsx'
import Criador from './pages/Criador.jsx'
import Crm from './pages/Crm.jsx'
import EmConstrucao from './pages/EmConstrucao.jsx'
import NaoEncontrada from './pages/NaoEncontrada.jsx'
import PainelLayout from './components/PainelLayout.jsx'
import RotaProtegida from './components/RotaProtegida.jsx'
import { MODULOS } from './data/modulos.js'

// Mapa de rotas do site.
//
//  /            Módulo 1: Home e Catálogo (pública)
//  /login       Módulo 0: Login
//  /app/...     Módulos 2 a 6 (só com login)
//
// TELAS liga a rota de cada módulo à sua tela. Um módulo que ainda não
// tem tela própria mostra "Em construção".
const TELAS = {
  crm: Crm,
  copy: Copy,
  criador: Criador,
  campanhas: Campanhas,
  auditoria: Auditoria,
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      <Route
        path="/app"
        element={
          <RotaProtegida>
            <PainelLayout />
          </RotaProtegida>
        }
      >
        <Route index element={<Navigate to="crm" replace />} />
        {MODULOS.map((modulo) => {
          const Tela = TELAS[modulo.rota]
          return (
            <Route
              key={modulo.rota}
              path={modulo.rota}
              element={Tela ? <Tela /> : <EmConstrucao modulo={modulo} />}
            />
          )
        })}
      </Route>

      <Route path="*" element={<NaoEncontrada />} />
    </Routes>
  )
}
