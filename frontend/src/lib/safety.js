import { containsCrisisLanguage } from '@/utils/moderation'
import { buildCrisisResponse, getCrisisResources } from '@/utils/safety'

export function checkAndBuildCrisisResponse(text) {
  if (containsCrisisLanguage(text)) {
    return {
      isCrisis: true,
      ...buildCrisisResponse(),
      resources: getCrisisResources(),
    }
  }
  return { isCrisis: false }
}
