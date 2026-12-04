import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

// Fontes instaladas pelo npm e servidas junto com o site.
// Nenhum dado do visitante vai para servidores de terceiros.
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/instrument-sans'
import './styles.css'

// HashRouter usa endereços como site.com/#/app/crm.
// Vantagem: funciona em hospedagem estática (GitHub Pages, Netlify,
// Vercel) sem configurar redirecionamento no servidor, e recarregar
// a página nunca dá erro 404.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </HashRouter>
  </React.StrictMode>,
)
