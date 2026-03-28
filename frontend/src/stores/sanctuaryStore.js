import { create } from 'zustand'
import { persist } from 'zustand/middleware'

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

export const useSanctuaryStore = create(
  persist(
    (set, get) => ({
      sessionToken: null,
      sessionId: null,

      entryPath: null,
      shepherdName: null,

      messages: [],
      exchangeCount: 0,

      isGenerating: false,
      crisisDetected: false,
      offeredShepherd: false,
      shepherdOfferDismissedAt: null,
      shepherdMatch: null,

      setEntryPath: (path) => set({ entryPath: path }),

      setShepherdName: (name) => set({ shepherdName: name }),

      initSession: () => {
        const token = generateUUID()
        const firstMessage = {
          id: generateUUID(),
          role: 'assistant',
          content: "This is a safe space. Say anything — I won't judge you, preach to you, or share what you tell me. What's on your heart?",
          timestamp: Date.now(),
        }
        set({
          sessionToken: token,
          sessionId: generateUUID(),
          messages: [firstMessage],
          exchangeCount: 0,
          isGenerating: false,
          crisisDetected: false,
          offeredShepherd: false,
          shepherdOfferDismissedAt: null,
          shepherdMatch: null,
        })
        return token
      },

      addMessage: (message) =>
        set((state) => ({
          messages: [...state.messages, { ...message, id: message.id || generateUUID() }],
        })),

      updateMessage: (id, updates) =>
        set((state) => ({
          messages: state.messages.map((m) => (m.id === id ? { ...m, ...updates } : m)),
        })),

      incrementExchangeCount: () =>
        set((state) => ({ exchangeCount: state.exchangeCount + 1 })),

      setIsGenerating: (val) => set({ isGenerating: val }),

      setCrisisDetected: (val) => set({ crisisDetected: val }),

      setOfferedShepherd: () =>
        set({ offeredShepherd: true, shepherdOfferDismissedAt: null }),

      dismissShepherdOffer: () =>
        set({ shepherdOfferDismissedAt: Date.now() }),

      shouldShowShepherdOffer: () => {
        const { offeredShepherd, shepherdOfferDismissedAt, exchangeCount } = get()
        if (offeredShepherd) return false
        if (exchangeCount < 3) return false
        if (shepherdOfferDismissedAt) {
          const daysSince = (Date.now() - shepherdOfferDismissedAt) / 86400000
          if (daysSince < 7) return false
        }
        return true
      },

      setShepherdMatch: (shepherd) => set({ shepherdMatch: shepherd }),

      clearSession: () => {
        set({
          sessionToken: null,
          sessionId: null,
          entryPath: null,
          shepherdName: null,
          messages: [],
          exchangeCount: 0,
          isGenerating: false,
          crisisDetected: false,
          offeredShepherd: false,
          shepherdOfferDismissedAt: null,
          shepherdMatch: null,
        })
        try {
          localStorage.removeItem('sanctuary-session')
        } catch {
          // localStorage may not be available
        }
      },
    }),
    {
      name: 'sanctuary-session',
      partialize: (state) => ({
        sessionToken: state.sessionToken,
        sessionId: state.sessionId,
        entryPath: state.entryPath,
        shepherdName: state.shepherdName,
        messages: state.messages,
        exchangeCount: state.exchangeCount,
        offeredShepherd: state.offeredShepherd,
        shepherdOfferDismissedAt: state.shepherdOfferDismissedAt,
        shepherdMatch: state.shepherdMatch,
      }),
    }
  )
)
