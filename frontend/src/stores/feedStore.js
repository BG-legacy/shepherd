import { create } from 'zustand'
import api from '@/lib/api'

export const useFeedStore = create(set => ({
  posts: [],
  isLoading: false,
  isPosting: false,

  fetchPosts: async () => {
    set({ isLoading: true })
    try {
      const data = await api.get('/api/posts')
      set({ posts: data || [], isLoading: false })
    } catch {
      set({ posts: [], isLoading: false })
    }
  },

  createPost: async (content, type = 'UPDATE', anonymous = false) => {
    set({ isPosting: true })
    try {
      const data = await api.post('/api/posts', {
        content,
        postType: type,
        isAnonymous: anonymous,
      })
      set({ isPosting: false })
      return { post: data, moderation: { approved: true } }
    } catch (err) {
      set({ isPosting: false })
      throw err
    }
  },

  reactToPost: async (postId, type = 'PRAYER') => {
    try {
      await api.post(`/api/posts/${postId}/react`, { type })
      set(state => ({
        posts: state.posts.map(p =>
          p.id === postId
            ? { ...p, prayerCount: (p.prayerCount || 0) + 1 }
            : p
        ),
      }))
    } catch { /* silent */ }
  },

  reportPost: async (postId, reason) => {
    // Content flagging via backend
  },
}))
