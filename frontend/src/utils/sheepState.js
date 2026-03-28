/**
 * Sheep state calculation — determines a member's care status
 * based on pulse history, contact recency, and tenure.
 */

export function calculateSheepState(pulseHistory, daysSinceContact, daysSincePulse, opts = {}) {
  const { daysOld = 999 } = opts

  if (daysOld < 30) return 'new_lamb'

  const recentPulses = pulseHistory.slice(0, 3)

  if (daysSincePulse > 14) return 'lost'
  if (isConsecutiveState(recentPulses, 'struggling', 3)) return 'lost'

  if (isConsecutiveState(recentPulses, 'getting_by', 2)) return 'wandering'
  if (daysSincePulse > 7) return 'wandering'
  if (daysSinceContact > 10 && !isLatestPulsePositive(recentPulses)) return 'wandering'

  if (recentPulses.length > 0) {
    const latest = recentPulses[0].state
    if ((latest === 'okay' || latest === 'thriving') && daysSincePulse < 7) {
      return 'thriving'
    }
  }

  return 'wandering'
}

function isConsecutiveState(pulses, state, count) {
  if (pulses.length < count) return false
  return pulses.slice(0, count).every(p => p.state === state)
}

function isLatestPulsePositive(pulses) {
  if (pulses.length === 0) return false
  const latest = pulses[0].state
  return latest === 'okay' || latest === 'thriving'
}

export function calculateNeglectScore(daysSinceContact, daysSincePulse, currentState, daysSinceActivity) {
  const contactWeight = 0.4
  const pulseWeight = 0.3
  const activityWeight = 0.2
  const baseWeight = 0.1

  const contactScore = Math.min(daysSinceContact / 30, 1) * 100
  const pulseScore = Math.min(daysSincePulse / 21, 1) * 100
  const activityScore = Math.min(daysSinceActivity / 30, 1) * 100

  let rawScore = (contactScore * contactWeight) +
                 (pulseScore * pulseWeight) +
                 (activityScore * activityWeight) +
                 (10 * baseWeight)

  const stateMultipliers = {
    lost: 2,
    wandering: 1.5,
    new_lamb: 1,
    thriving: 0.5,
  }
  const multiplier = stateMultipliers[currentState] || 1

  const finalScore = Math.round(rawScore * multiplier)
  return Math.max(0, Math.min(100, finalScore))
}

export function getNeglectAlertLevel(neglectScore) {
  if (neglectScore >= 100) return 'escalate'
  if (neglectScore >= 90) return 'critical'
  if (neglectScore >= 70) return 'alert'
  if (neglectScore >= 50) return 'nudge'
  if (neglectScore >= 30) return 'watch'
  return 'none'
}
