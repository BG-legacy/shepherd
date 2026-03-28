import { create } from 'zustand'
import api from '@/lib/api'

export const useFlockStore = create((set) => ({
  flock: [],
  flockStats: null,
  crookAlerts: [],
  neglectAlerts: [],
  woolReport: null,
  isLoading: false,

  fetchFlock: async () => {
    set({ isLoading: true })
    try {
      const flocks = await api.get('/api/flocks/mine')
      if (flocks && flocks.length > 0) {
        const firstFlock = flocks[0]
        const members = firstFlock.members?.map(fm => fm.member) || []
        const stats = {
          total: members.length,
          thriving: members.filter(m => m?.sheepState === 'THRIVING').length,
          wandering: members.filter(m => m?.sheepState === 'WANDERING').length,
          lost: members.filter(m => m?.sheepState === 'LOST').length,
          newLamb: members.filter(m => m?.sheepState === 'NEW_LAMB').length,
          pastureScore: firstFlock.pastureScore,
          distributionScore: firstFlock.distributionScore,
          flockId: firstFlock.id,
        }
        set({
          flock: members.filter(Boolean).sort((a, b) => (b.neglectScore || 0) - (a.neglectScore || 0)),
          flockStats: stats,
          isLoading: false,
        })
      } else {
        set({ flock: [], flockStats: null, isLoading: false })
      }
    } catch {
      set({ isLoading: false })
    }
  },

  fetchCrookAlerts: async () => {
    set({ crookAlerts: [] })
  },

  generateCrookDraft: async (memberId, context) => {
    try {
      const data = await api.post('/api/ai/crook-draft', { memberId, context })
      return data?.draft || ''
    } catch {
      return ''
    }
  },

  sendCrookMessage: async (alertId, message) => {
    // Handled via messages API
  },

  dismissAlert: async (alertId) => {
    set(state => ({
      crookAlerts: state.crookAlerts.filter(a => a.id !== alertId),
    }))
  },

  fetchWoolReport: async () => {
    try {
      const flocks = await api.get('/api/flocks/mine')
      if (flocks?.[0]) {
        const data = await api.post('/api/ai/wool-report', { flockId: flocks[0].id })
        set({ woolReport: data?.report || '' })
      }
    } catch {
      set({ woolReport: null })
    }
  },

  fetchNeglectAlerts: async () => {
    set({ neglectAlerts: [] })
  },
}))
