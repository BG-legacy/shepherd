import api from './api'

export async function moderateContent(content, contentType) {
  try {
    const data = await api.post('/api/ai/moderate', { content, contentType })
    return data || {
      approved: false,
      crisisFlag: false,
      requiresHumanReview: true,
      confidence: 'low',
      reason: 'Moderation service unavailable',
    }
  } catch {
    return {
      approved: false,
      crisisFlag: false,
      requiresHumanReview: true,
      confidence: 'low',
      reason: 'Moderation service unavailable',
    }
  }
}
