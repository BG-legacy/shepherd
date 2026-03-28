import { create } from 'zustand'
import api from '@/lib/api'

export const useChurchStore = create((set, get) => ({
  organization: null,
  members: [],
  flocks: [],
  shepherds: [],
  reports: [],
  alerts: [],
  invitations: [],
  transfers: [],
  isLoading: false,

  fetchOrganization: async (code) => {
    try {
      const data = await api.get('/api/church/organization')
      if (data) set({ organization: data })
      return data
    } catch {
      return null
    }
  },

  fetchMembers: async () => {
    set({ isLoading: true })
    try {
      const data = await api.get('/api/church/organization')
      set({ members: data?.members || [], isLoading: false })
    } catch {
      set({ members: [], isLoading: false })
    }
  },

  fetchFlocks: async () => {
    try {
      const data = await api.get('/api/flocks')
      set({ flocks: data || [] })
    } catch {
      set({ flocks: [] })
    }
  },

  fetchShepherds: async () => {
    try {
      const data = await api.get('/api/church/organization')
      const shepherds = (data?.members || []).filter(m =>
        ['SHEPHERD', 'LEAD_SHEPHERD'].includes(m.role)
      )
      set({ shepherds })
    } catch {
      set({ shepherds: [] })
    }
  },

  fetchAlerts: async () => {
    set({ alerts: [] })
  },

  fetchTransfers: async () => {
    set({ transfers: [] })
  },

  fetchInvitations: async () => {
    try {
      set({ invitations: [] })
    } catch {
      set({ invitations: [] })
    }
  },

  inviteShepherd: async (memberId, orgId, message) => {
    const invite = await api.post('/api/church/invite', {
      email: memberId,
      role: 'SHEPHERD',
    })
    return invite
  },

  initiateTransfer: async ({ memberId, fromFlockId, toFlockId, reason, handoffNote }) => {
    await api.post('/api/messages', {
      recipientId: memberId,
      content: `Transfer note: ${handoffNote || reason || 'Care team update'}`,
      messageType: 'CHECK_IN',
    })
  },

  completeTransfer: async (transferId) => {
    // Transfer completion handled via backend
  },

  updateSettings: async (orgId, settings) => {
    const data = await api.patch('/api/church/organization', { settings })
    set({ organization: data })
  },

  getDashboardStats: async () => {
    try {
      const org = await api.get('/api/church/organization')
      const memberList = org?.members || []
      return {
        totalMembers: memberList.length,
        thriving: memberList.filter(m => m.sheepState === 'THRIVING').length,
        wandering: memberList.filter(m => m.sheepState === 'WANDERING').length,
        lost: memberList.filter(m => m.sheepState === 'LOST').length,
        newLamb: memberList.filter(m => m.sheepState === 'NEW_LAMB').length,
        shepherdCount: memberList.filter(m => ['SHEPHERD', 'LEAD_SHEPHERD'].includes(m.role)).length,
        openAlerts: 0,
        escalatedAlerts: 0,
        weeklyPulses: 0,
        pulseRate: 0,
      }
    } catch {
      return { totalMembers: 0, thriving: 0, wandering: 0, lost: 0, newLamb: 0, shepherdCount: 0, openAlerts: 0, escalatedAlerts: 0, weeklyPulses: 0, pulseRate: 0 }
    }
  },
}))
