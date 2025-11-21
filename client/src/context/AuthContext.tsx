import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import api from '@/lib/axios'
import { getToken, removeToken, saveToken } from '@/lib/auth'

export type AuthUser = {
  id: number
  username: string
  email: string
  created_at?: string
}

type AuthContextValue = {
  user: AuthUser | null
  loading: boolean
  setUser: React.Dispatch<React.SetStateAction<AuthUser | null>>
  login: (token: string) => Promise<void>
  logout: () => void
  fetchMe: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchMe = useCallback(async () => {
    const token = getToken()

    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const { data } = await api.get<{ user: AuthUser }>('/auth/me')
      setUser(data.user)
    } catch (error) {
      console.error('Failed to fetch user', error)
      removeToken()
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  const login = useCallback(
    async (token: string) => {
      saveToken(token)
      await fetchMe()
    },
    [fetchMe]
  )

  const logout = useCallback(() => {
    removeToken()
    setUser(null)
  }, [])

  useEffect(() => {
    fetchMe()
  }, [fetchMe])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      setUser,
      login,
      logout,
      fetchMe,
    }),
    [user, loading, login, logout, fetchMe]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

