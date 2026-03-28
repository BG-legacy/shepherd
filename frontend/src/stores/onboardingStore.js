import { create } from 'zustand'
import api from '@/lib/api'

const LOCAL_SESSION_KEY = 'shepherd_local_onboarding'

function loadLocalSession() {
  try {
    const raw = localStorage.getItem(LOCAL_SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

function saveLocalSession(session) {
  try {
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(session))
  } catch { /* ignore */ }
}

function createLocalSession() {
  const session = {
    id: 'local_' + Date.now(),
    userId: 'guest',
    currentStep: 1,
    churchName: null,
    churchCode: null,
    orgId: null,
    answers: {},
    step1Done: false,
    step2Done: false,
    step3Done: false,
    step4Done: false,
    step5Done: false,
    step6Done: false,
    step7Done: false,
    step8Done: false,
    startedAt: new Date().toISOString(),
  }
  saveLocalSession(session)
  return session
}

function isLocalSession(session) {
  return typeof session?.id === 'string' && session.id.startsWith('local_')
}

export const useOnboardingStore = create((set, get) => ({
  session: null,
  isLoading: false,
  isSaving: false,
  error: null,

  initLocalSession: () => {
    const existing = loadLocalSession()
    const session = existing || createLocalSession()
    set({ session })
    return session
  },

  fetchSession: async (userId) => {
    if (!userId || userId === 'guest') {
      const existing = loadLocalSession()
      const session = existing || createLocalSession()
      set({ session, isLoading: false })
      return session
    }

    set({ isLoading: true, error: null })
    try {
      const data = await api.get('/api/church/onboarding')
      if (data) {
        set({ session: data, isLoading: false })
        return data
      }
      set({ session: null, isLoading: false })
      return null
    } catch {
      set({ isLoading: false })
      return null
    }
  },

  createSession: async (userId) => {
    if (!userId || userId === 'guest') {
      const session = createLocalSession()
      set({ session, isLoading: false })
      return session
    }

    set({ isLoading: true, error: null })
    try {
      const data = await api.get('/api/church/onboarding')
      set({ session: data, isLoading: false })
      return data
    } catch (err) {
      set({ isLoading: false, error: err.message })
      return null
    }
  },

  updateStep: async (stepNum, updates = {}) => {
    const { session } = get()
    if (!session) return

    const nextStep = Math.min(stepNum + 1, 8)

    if (isLocalSession(session)) {
      const updated = {
        ...session,
        [`step${stepNum}Done`]: true,
        currentStep: nextStep,
        ...updates,
        answers: { ...(session.answers || {}), ...(updates.answers || {}) },
      }
      saveLocalSession(updated)
      set({ session: updated })
      return updated
    }

    set({ isSaving: true, error: null })
    try {
      const data = await api.patch('/api/church/onboarding', {
        currentStep: nextStep,
        answers: { ...(session.answers || {}), ...(updates.answers || {}) },
      })
      set({ session: data, isSaving: false })
      return data
    } catch (err) {
      set({ isSaving: false, error: err.message })
      throw err
    }
  },

  saveAnswers: async (answers) => {
    const { session } = get()
    if (!session) return

    if (isLocalSession(session)) {
      const merged = { ...(session.answers || {}), ...answers }
      const updated = { ...session, answers: merged }
      saveLocalSession(updated)
      set({ session: updated })
      return
    }

    try {
      const merged = { ...(session.answers || {}), ...answers }
      const data = await api.patch('/api/church/onboarding', { answers: merged })
      if (data) set({ session: data })
    } catch { /* silent autosave */ }
  },

  markComplete: async () => {
    const { session } = get()
    if (!session) return

    if (isLocalSession(session)) {
      const updated = {
        ...session,
        step8Done: true,
        completedAt: new Date().toISOString(),
      }
      saveLocalSession(updated)
      set({ session: updated, isSaving: false })
      return updated
    }

    set({ isSaving: true })
    try {
      const data = await api.patch('/api/church/onboarding', {
        completedAt: new Date().toISOString(),
      })
      set({ session: data, isSaving: false })
      return data
    } catch (err) {
      set({ isSaving: false, error: err.message })
      throw err
    }
  },

  createOrganization: async (orgData) => {
    set({ isSaving: true, error: null })
    try {
      const data = await api.post('/api/church/organization', {
        name: orgData.name,
        city: orgData.city,
        state: orgData.state,
        timezone: orgData.timezone,
      })
      set({ isSaving: false })

      const { session } = get()
      if (session && isLocalSession(session)) {
        const updated = { ...session, orgId: data.id, churchCode: data.code, churchName: orgData.name }
        saveLocalSession(updated)
        set({ session: updated })
      }

      return data
    } catch {
      const code = orgData.name.replace(/[^A-Z0-9]/gi, '').slice(0, 5).toUpperCase() + (Math.floor(Math.random() * 9) + 1)
      const localOrg = {
        id: 'local_org_' + Date.now(),
        name: orgData.name,
        code,
        slug: orgData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        plan: 'FREE',
        onboardingComplete: false,
      }
      const { session } = get()
      if (session && isLocalSession(session)) {
        const updated = { ...session, orgId: localOrg.id, churchCode: localOrg.code, churchName: orgData.name }
        saveLocalSession(updated)
        set({ session: updated })
      }
      set({ isSaving: false })
      return localOrg
    }
  },

  createFlock: async (flockData) => {
    set({ isSaving: true, error: null })
    try {
      const data = await api.post('/api/flocks', flockData)
      set({ isSaving: false })
      return data
    } catch {
      const localFlock = { id: 'local_flock_' + Date.now(), ...flockData }
      set({ isSaving: false })
      return localFlock
    }
  },

  createInviteToken: async (tokenData) => {
    set({ isSaving: true, error: null })
    try {
      const data = await api.post('/api/church/invite', tokenData)
      set({ isSaving: false })
      return data
    } catch {
      const localToken = {
        id: 'local_token_' + Date.now(),
        ...tokenData,
        token: 'local_' + Math.random().toString(36).slice(2),
      }
      set({ isSaving: false })
      return localToken
    }
  },

  reset: () => {
    try { localStorage.removeItem(LOCAL_SESSION_KEY) } catch { /* ignore */ }
    set({ session: null, isLoading: false, isSaving: false, error: null })
  },
}))
