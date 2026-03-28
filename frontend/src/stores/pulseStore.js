import { create } from 'zustand'
import api from '@/lib/api'

export const usePulseStore = create(set => ({
  currentPulse: null,
  pulseHistory: [],
  isSubmitting: false,
  hasSubmittedThisWeek: false,

  submitPulse: async (state, note, voiceUrl) => {
    set({ isSubmitting: true })
    try {
      const data = await api.post('/api/pulse', { state, note, voiceUrl })
      set({
        currentPulse: data,
        isSubmitting: false,
        hasSubmittedThisWeek: true,
      })
      return data
    } catch (err) {
      set({ isSubmitting: false })
      throw err
    }
  },

  fetchHistory: async () => {
    try {
      const data = await api.get('/api/pulse/mine')
      set({ pulseHistory: data || [] })
    } catch {
      set({ pulseHistory: [] })
    }
  },

  checkThisWeek: async () => {
    try {
      const data = await api.get('/api/pulse/mine')
      const now = new Date()
      const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay())
      const thisWeekPulse = (data || []).find(p => new Date(p.weekOf) >= weekStart)
      set({
        hasSubmittedThisWeek: !!thisWeekPulse,
        currentPulse: thisWeekPulse || null,
      })
    } catch {
      set({ hasSubmittedThisWeek: false, currentPulse: null })
    }
  },

  reset: () => set({
    currentPulse: null,
    pulseHistory: [],
    isSubmitting: false,
    hasSubmittedThisWeek: false,
  }),
}))
