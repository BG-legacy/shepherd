export function isAuthenticated(req, res, next) {
  if (req.isAuthenticated()) return next()
  return res.status(401).json({ error: 'Not authenticated' })
}

export function isChurchAdmin(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'Not authenticated' })
  }
  if (req.user.role !== 'CHURCH_ADMIN') {
    return res.status(403).json({ error: 'Forbidden: church admin role required' })
  }
  return next()
}

export function isShepherd(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'Not authenticated' })
  }
  const allowed = ['SHEPHERD', 'LEAD_SHEPHERD', 'PASTOR', 'CHURCH_ADMIN']
  if (!allowed.includes(req.user.role)) {
    return res.status(403).json({ error: 'Forbidden: shepherd role required' })
  }
  return next()
}
