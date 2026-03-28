/**
 * Flock distribution scoring — measures how evenly a shepherd
 * distributes care across their flock.
 */

export function calculateDistributionScore(careActions, flockMembers) {
  if (flockMembers.length === 0) return 100
  if (careActions.length === 0) return 0

  const actionCounts = {}
  flockMembers.forEach(m => { actionCounts[m.id] = 0 })
  careActions.forEach(a => {
    if (a.memberId in actionCounts) {
      actionCounts[a.memberId]++
    }
  })

  const needWeights = {
    lost: 3,
    wandering: 2,
    new_lamb: 1.5,
    thriving: 1,
  }

  const weightedActions = flockMembers.map(m => {
    const need = needWeights[m.sheepState] || 1
    const count = actionCounts[m.id] || 0
    return count / need
  })

  const gini = calculateGini(weightedActions)

  let neglectedLostPenalty = 0
  flockMembers.forEach(m => {
    if ((m.sheepState === 'lost' || m.sheepState === 'wandering') && (actionCounts[m.id] || 0) === 0) {
      neglectedLostPenalty += m.sheepState === 'lost' ? 25 : 15
    }
  })

  const score = Math.round(100 - (gini * 100) - neglectedLostPenalty)
  return Math.max(0, Math.min(100, score))
}

function calculateGini(values) {
  if (values.length === 0) return 0
  const n = values.length
  const sorted = [...values].sort((a, b) => a - b)
  const mean = sorted.reduce((s, v) => s + v, 0) / n

  if (mean === 0) return 1

  let sumOfDiffs = 0
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      sumOfDiffs += Math.abs(sorted[i] - sorted[j])
    }
  }

  return sumOfDiffs / (2 * n * n * mean)
}

export function detectFavorite(careActions, flockMembers) {
  if (careActions.length === 0 || flockMembers.length === 0) {
    return { detected: false, memberId: null, percentage: 0 }
  }

  const counts = {}
  careActions.forEach(a => {
    counts[a.memberId] = (counts[a.memberId] || 0) + 1
  })

  let maxId = null
  let maxCount = 0
  Object.entries(counts).forEach(([id, count]) => {
    if (count > maxCount) {
      maxCount = count
      maxId = id
    }
  })

  const percentage = (maxCount / careActions.length) * 100
  const member = flockMembers.find(m => m.id === maxId)

  if (percentage > 40 && member && member.sheepState === 'thriving') {
    return { detected: true, memberId: maxId, percentage: Math.round(percentage) }
  }

  return { detected: false, memberId: null, percentage: Math.round(percentage) }
}

export function detectNeglect(careActions, flockMembers, dayThreshold = 10) {
  const contactedIds = new Set(careActions.map(a => a.memberId))

  return flockMembers
    .filter(m =>
      (m.sheepState === 'wandering' || m.sheepState === 'lost') &&
      m.daysSinceContact >= dayThreshold &&
      !contactedIds.has(m.id)
    )
    .map(m => ({
      memberId: m.id,
      daysSinceContact: m.daysSinceContact,
      sheepState: m.sheepState,
    }))
}

export function detectCluster(weeklyActions, weeks = 3) {
  if (weeklyActions.length < weeks) {
    return { detected: false, clusteredMemberIds: [] }
  }

  const recentWeeks = weeklyActions.slice(0, weeks)

  const memberSetsPerWeek = recentWeeks.map(week => {
    const ids = new Set(week.map(a => a.memberId))
    return ids
  })

  const intersection = [...memberSetsPerWeek[0]].filter(id =>
    memberSetsPerWeek.every(set => set.has(id))
  )

  if (intersection.length >= 3 && intersection.length <= 5) {
    const allReceivedAll = recentWeeks.every(week => {
      const weekIds = new Set(week.map(a => a.memberId))
      const totalRecipients = weekIds.size
      return totalRecipients <= intersection.length + 1
    })

    if (allReceivedAll) {
      return { detected: true, clusteredMemberIds: intersection }
    }
  }

  return { detected: false, clusteredMemberIds: [] }
}

export function detectGhost(shepherdLastActive, dayThreshold = 7) {
  if (shepherdLastActive === null || shepherdLastActive === undefined) return true

  const lastActive = new Date(shepherdLastActive)
  const now = new Date()
  const diffDays = (now - lastActive) / (1000 * 60 * 60 * 24)

  return diffDays >= dayThreshold
}
