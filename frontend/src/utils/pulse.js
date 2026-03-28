const EMOJI_STATE_MAP = {
  '😔': 'struggling',
  '😐': 'getting_by',
  '🙂': 'okay',
  '🌟': 'thriving',
}

const STATE_EMOJI_MAP = Object.fromEntries(
  Object.entries(EMOJI_STATE_MAP).map(([k, v]) => [v, k])
)

export function getPulseStateFromEmoji(emoji) {
  const state = EMOJI_STATE_MAP[emoji]
  if (!state) throw new Error(`Unknown pulse emoji: ${emoji}`)
  return state
}

export function getEmojiFromState(state) {
  const emoji = STATE_EMOJI_MAP[state]
  if (!emoji) throw new Error(`Unknown pulse state: ${state}`)
  return emoji
}

export function isConsecutiveStruggling(pulseHistory, count = 3) {
  if (pulseHistory.length < count) return false
  return pulseHistory.slice(0, count).every(p => p.state === 'struggling')
}

export function shouldFireCrook(pulseHistory, daysSincePulse) {
  if (daysSincePulse >= 14) return true
  if (isConsecutiveStruggling(pulseHistory, 3)) return true
  return false
}

export function calculateStreakDays(pulseHistory) {
  if (pulseHistory.length === 0) return 0

  const sorted = [...pulseHistory].sort(
    (a, b) => new Date(b.week_of) - new Date(a.week_of)
  )

  let streak = 7
  for (let i = 1; i < sorted.length; i++) {
    const current = new Date(sorted[i - 1].week_of)
    const previous = new Date(sorted[i].week_of)
    const diffDays = (current - previous) / (1000 * 60 * 60 * 24)

    if (diffDays <= 8) {
      streak += 7
    } else {
      break
    }
  }

  return streak
}

export function checkMilestone(streakDays, existingMilestones) {
  const milestones = [
    { threshold: 180, type: 'day_180', label: '180' },
    { threshold: 90, type: 'day_90', label: '90' },
    { threshold: 30, type: 'day_30', label: '30' },
  ]

  const earned = existingMilestones.map(m => m.milestone_type)

  for (const m of milestones) {
    if (streakDays >= m.threshold && !earned.includes(m.type)) {
      return m.label
    }
  }

  return null
}
