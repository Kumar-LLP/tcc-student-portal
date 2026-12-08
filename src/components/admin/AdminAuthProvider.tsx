import { type Session, type User } from '@supabase/supabase-js'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AdminAuthContext, type AdminProfile } from '../../hooks/useAdminAuth'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'

const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000 // 15 minutes
const WARNING_WINDOW_MS = 60 * 1000 // Warn in final 60 seconds

async function fetchAdminRecord(userId: string): Promise<AdminProfile | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('admins')
    .select('user_id, email, full_name')
    .eq('user_id', userId)
    .maybeSingle()

  if (error || !data) return null
  return data as AdminProfile
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [user, setUser] = useState<User | null>(null)
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null)
  const [inactivitySecondsLeft, setInactivitySecondsLeft] = useState<number | null>(null)
  const lastActivityRef = useRef<number>(0)

  const applySession = useCallback(async (session: Session | null) => {
    if (!session?.user) {
      setUser(null)
      setAdminProfile(null)
      setLoading(false)
      return
    }

    const profile = await fetchAdminRecord(session.user.id)
    if (!profile) {
      await supabase?.auth.signOut()
      setUser(null)
      setAdminProfile(null)
      setLoading(false)
      return
    }

    lastActivityRef.current = Date.now()
    setUser(session.user)
    setAdminProfile(profile)
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (active) void applySession(data.session)
    })

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) void applySession(session)
    })

    return () => {
      active = false
      subscription.subscription.unsubscribe()
    }
  }, [applySession])

  const signOut = useCallback(async () => {
    setInactivitySecondsLeft(null)
    if (supabase) {
      await supabase.auth.signOut()
    }
    setUser(null)
    setAdminProfile(null)
  }, [])

  const resetActivityTimer = useCallback(() => {
    lastActivityRef.current = Date.now()
    setInactivitySecondsLeft(null)
  }, [])

  useEffect(() => {
    if (!adminProfile) return
    lastActivityRef.current = Date.now()

    const bump = () => {
      lastActivityRef.current = Date.now()
      setInactivitySecondsLeft(null)
    }

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'] as const
    for (const ev of events) {
      window.addEventListener(ev, bump, { passive: true })
    }

    const timer = window.setInterval(() => {
      const elapsed = Date.now() - lastActivityRef.current
      const remaining = INACTIVITY_TIMEOUT_MS - elapsed
      if (remaining <= 0) {
        void signOut()
      } else if (remaining <= WARNING_WINDOW_MS) {
        setInactivitySecondsLeft(Math.ceil(remaining / 1000))
      } else {
        setInactivitySecondsLeft(null)
      }
    }, 1000)

    return () => {
      window.clearInterval(timer)
      for (const ev of events) {
        window.removeEventListener(ev, bump)
      }
    }
  }, [adminProfile, signOut])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        error:
          'Supabase environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) are not configured yet.',
      }
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error) return { error: error.message }
    if (!data.user) return { error: 'Login failed. No user returned.' }

    const profile = await fetchAdminRecord(data.user.id)
    if (!profile) {
      await supabase.auth.signOut()
      return { error: 'This account does not have admin privileges in the admins table.' }
    }

    lastActivityRef.current = Date.now()
    setUser(data.user)
    setAdminProfile(profile)
    return {}
  }, [])

  const sendPasswordReset = useCallback(async (email: string) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        error: 'Supabase must be configured to send password reset emails.',
      }
    }

    const redirectTo = `${window.location.origin}/admin/login`
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo })
    if (error) return { error: error.message }
    return {}
  }, [])

  return (
    <AdminAuthContext.Provider
      value={{
        loading,
        user,
        adminProfile,
        isAdmin: Boolean(user && adminProfile),
        inactivitySecondsLeft,
        signIn,
        sendPasswordReset,
        signOut,
        resetActivityTimer,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  )
}
