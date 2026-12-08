import { type User } from '@supabase/supabase-js'
import { createContext, useContext } from 'react'

export interface AdminProfile {
  user_id: string
  email: string
  full_name: string
}

export interface AdminAuthContextValue {
  loading: boolean
  user: User | null
  adminProfile: AdminProfile | null
  isAdmin: boolean
  inactivitySecondsLeft: number | null
  signIn: (email: string, password: string) => Promise<{ error?: string }>
  sendPasswordReset: (email: string) => Promise<{ error?: string }>
  signOut: () => Promise<void>
  resetActivityTimer: () => void
}

export const AdminAuthContext = createContext<AdminAuthContextValue | null>(null)

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider')
  }
  return ctx
}
