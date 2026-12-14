import { useEffect, useState } from 'react'
import { AuthContext } from './authContext.js'
import { api } from '../api.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  async function login(identifier, password) {
    const data = await api('/auth/login', {
      method: 'POST',
      body: { identifier, password },
    })

    setUser(data.user)
  }

  async function register(username, email, password) {
    await api('/auth/register', {
      method: 'POST',
      body: { username, email, password },
    })
  }

  async function logout() {
    await api('/auth/logout', { method: 'POST' })
    setUser(null)
  }

  async function deleteAccount(password) {
    await api('/auth/account', {
      method: 'DELETE',
      body: { password },
    })
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  )
}
