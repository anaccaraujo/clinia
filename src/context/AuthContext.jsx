import { createContext, useContext, useState } from 'react'
import { ler, salvar, remover } from '../lib/storage'

// Módulo 0: Acesso / Login.
//
// A autenticação é SIMULADA, como o guia permite ("autenticação real ou
// simulada com sessão"). As contas ficam neste arquivo e a sessão é
// guardada no LocalStorage. Em um produto real, a senha nunca ficaria
// no código do navegador: a conferência seria feita em um servidor
// (por exemplo, Supabase Auth ou Firebase Auth).

export const CONTAS_DEMO = [
  {
    email: 'equipe@clinia.com',
    senha: 'clinia123',
    nome: 'Marina Costa',
    perfil: 'Equipe da agência',
  },
  {
    email: 'cliente@clinia.com',
    senha: 'clinia123',
    nome: 'Dr. Rafael Nunes',
    perfil: 'Cliente',
  },
]

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // Ao abrir o site, recupera a sessão salva (se houver).
  const [usuario, setUsuario] = useState(() => ler('sessao', null))

  function entrar(email, senha) {
    const conta = CONTAS_DEMO.find(
      (c) => c.email === email.trim().toLowerCase() && c.senha === senha,
    )
    if (!conta) {
      return {
        ok: false,
        erro: 'E-mail ou senha não conferem. Use uma das contas de demonstração.',
      }
    }
    // A sessão guarda só o necessário. A senha não é gravada.
    const sessao = {
      nome: conta.nome,
      email: conta.email,
      perfil: conta.perfil,
      entrouEm: new Date().toISOString(),
    }
    salvar('sessao', sessao)
    setUsuario(sessao)
    return { ok: true }
  }

  function sair() {
    remover('sessao')
    setUsuario(null)
  }

  return (
    <AuthContext.Provider value={{ usuario, entrar, sair }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
