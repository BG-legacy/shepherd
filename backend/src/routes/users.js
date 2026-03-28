import { Router } from 'express'
import prisma from '../lib/prisma.js'
import { isAuthenticated } from '../middleware/auth.js'

const router = Router()

router.use(isAuthenticated)

router.get('/me', async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        organization: { select: { id: true, code: true, name: true, onboardingComplete: true } },
      },
    })
    if (!user) return res.status(404).json({ error: 'User not found' })
    res.json(user)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/me/onboarding', async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        onboardingComplete: true,
        onboardingStep: true,
        role: true,
        orgId: true,
        organization: { select: { code: true } },
      },
    })
    if (!user) return res.status(404).json({ error: 'User not found' })
    res.json({
      onboardingComplete: user.onboardingComplete,
      onboardingStep: user.onboardingStep,
      role: user.role,
      orgId: user.orgId,
      orgCode: user.organization?.code || null,
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.patch('/me', async (req, res) => {
  try {
    const allowed = [
      'displayName', 'avatarUrl', 'lifeStage', 'carePref',
      'currentlyCarrying', 'onboardingStep', 'onboardingComplete',
      'covenantAccepted', 'mode',
    ]
    const updates = {}
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key]
    }
    if (updates.covenantAccepted) {
      updates.covenantAcceptedAt = new Date()
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: updates,
      include: {
        organization: { select: { id: true, code: true, name: true, onboardingComplete: true } },
      },
    })
    res.json(user)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
