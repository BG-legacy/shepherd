import { create } from 'zustand'
import api from '@/lib/api'

export const useAuthStore = create((set, get) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  checkAuth: async () => {
    try {
      const data = await api.get('/auth/me')
      if (data?.authenticated && data.user) {
        set({ user: data.user, isAuthenticated: true, isLoading: false })
        return data.user
      }
      set({ user: null, isAuthenticated: false, isLoading: false })
      return null
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false })
      return null
    }
  },

  signOut: async () => {
    try {
      await api.post('/auth/signout')
    } catch { /* ignore */ }
    set({ user: null, isAuthenticated: false })
  },

  setUser: (user) => {
    set({ user, isAuthenticated: !!user })
  },

  clearAuth: () => {
    set({ user: null, isAuthenticated: false, isLoading: false })
  },

  fetchProfile: async () => {
    try {
      const user = await api.get('/api/users/me')
      if (user) {
        set({ user: { ...user, orgCode: user.organization?.code, orgName: user.organization?.name } })
        return user
      }
      return null
    } catch {
      return null
    }
  },

  updateProfile: async (updates) => {
    try {
      const user = await api.patch('/api/users/me', updates)
      if (user) {
        const enriched = { ...user, orgCode: user.organization?.code, orgName: user.organization?.name }
        set({ user: enriched })
        return enriched
      }
      return null
    } catch (err) {
      throw err
    }
  },

  acceptCovenant: async () => {
    return get().updateProfile({ covenantAccepted: true })
  },

  completeOnboarding: async () => {
    return get().updateProfile({ onboardingComplete: true })
  },

  resolveRoute: (user) => {
    if (!user) return '/get-started'

    const role = user.role
    const orgCode = user.orgCode || user.organization?.code

    if (role === 'CHURCH_ADMIN') {
      if (user.onboardingComplete && orgCode) {
        return `/church/${orgCode}/dashboard`
      }
      return `/church/onboarding/step-${user.onboardingStep || 1}`
    }

    if (role === 'SHEPHERD') {
      if (!user.covenantAccepted) return '/shepherd/covenant'
      return '/shepherd/flock'
    }

    if (role === 'LEAD_SHEPHERD' || role === 'PASTOR') {
      if (orgCode) return `/church/${orgCode}/dashboard`
      return '/council'
    }

    if (!user.onboardingComplete) {
      return `/onboarding/step-${user.onboardingStep || 1}`
    }

    return '/home'
  },

  resolveChurchRoute: (user) => {
    if (!user) return '/church/signin'

    if (!['CHURCH_ADMIN', 'PASTOR', 'LEAD_SHEPHERD'].includes(user.role)) {
      return '/home'
    }

    if (!user.onboardingComplete) {
      return `/church/onboarding/step-${user.onboardingStep || 1}`
    }

    const code = user.orgCode || user.organization?.code
    if (code) return `/church/${code}/dashboard`

    return '/church/onboarding/step-2'
  },
}))
