// Supabase has been removed from this project.
// All data access now goes through the Express backend API.
// See src/lib/api.js for the fetch wrapper.
//
// This file exists only to prevent import errors in components
// that haven't been migrated yet. It will be removed once
// all Supabase references are cleaned up.

export const supabase = {
  auth: {
    getSession: async () => ({ data: { session: null } }),
    getUser: async () => ({ data: { user: null } }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    signInWithOAuth: async () => ({ error: new Error('Supabase removed — use Express backend') }),
    signOut: async () => {},
    refreshSession: async () => ({ data: { session: null }, error: null }),
  },
  from: () => ({
    select: () => ({ eq: () => ({ single: async () => ({ data: null, error: null }), data: null }), data: null }),
    insert: () => ({ select: () => ({ single: async () => ({ data: null, error: null }) }), catch: () => ({}) }),
    update: () => ({ eq: () => ({ select: () => ({ single: async () => ({ data: null, error: null }) }) }) }),
    delete: () => ({ eq: async () => ({ error: null }) }),
  }),
}
