import { create } from 'zustand'
import api from '@/lib/api'

export const useCouncilStore = create((set) => ({
  shepherds: [],
  churchPastureScore: 0,
  councilBrief: null,
  neglectAlerts: [],
  isLoading: false,

  fetchCouncil: async () => {
    set({ isLoading: true })
    try {
      const org = await api.get('/api/church/organization')
      const shepherds = (org?.members || []).filter(m =>
        ['SHEPHERD', 'LEAD_SHEPHERD'].includes(m.role)
      )
      set({
        shepherds,
        churchPastureScore: org?.pastureScore || 0,
        isLoading: false,
      })
    } catch {
      set({ isLoading: false })
    }
  },

  transferMember: async (memberId, fromFlockId, toFlockId, note) => {
    await api.post(`/api/flocks/${toFlockId}/members`, { memberId })
  },

  fetchNeglectAlerts: async () => {
    set({ neglectAlerts: [] })
  },

  generateCouncilBrief: async () => {
    try {
      const flocks = await api.get('/api/flocks')
      if (flocks?.[0]) {
        const data = await api.post('/api/ai/wool-report', { flockId: flocks[0].id })
        set({ councilBrief: data?.report || '' })
      }
    } catch {
      set({ councilBrief: null })
    }
  },
}))
