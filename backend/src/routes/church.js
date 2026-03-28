import { Router } from 'express'
import crypto from 'crypto'
import prisma from '../lib/prisma.js'
import { isAuthenticated, isChurchAdmin } from '../middleware/auth.js'

const router = Router()

router.use(isAuthenticated)
router.use(isChurchAdmin)

function generateCode() {
  return crypto.randomBytes(3).toString('hex').toUpperCase()
}

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

router.post('/organization', async (req, res) => {
  try {
    const { name, city, state, timezone } = req.body
    const code = generateCode()
    const slug = slugify(name) + '-' + code.toLowerCase()

    const org = await prisma.organization.create({
      data: { name, code, slug, city, state, timezone },
    })

    await prisma.user.update({
      where: { id: req.user.id },
      data: { orgId: org.id },
    })

    res.status(201).json(org)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/organization', async (req, res) => {
  try {
    if (!req.user.orgId) return res.status(404).json({ error: 'No organization linked' })
    const org = await prisma.organization.findUnique({
      where: { id: req.user.orgId },
      include: { members: { select: { id: true, displayName: true, email: true, role: true, sheepState: true } } },
    })
    res.json(org)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.patch('/organization', async (req, res) => {
  try {
    if (!req.user.orgId) return res.status(404).json({ error: 'No organization linked' })
    const allowed = [
      'name', 'city', 'state', 'timezone', 'bio', 'attendanceRange',
      'worshipStyle', 'womenInLeadership', 'lgbtqAffirming', 'primaryLanguage',
      'settings', 'serviceTimes', 'onboardingComplete',
    ]
    const updates = {}
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key]
    }

    const org = await prisma.organization.update({
      where: { id: req.user.orgId },
      data: updates,
    })
    res.json(org)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/onboarding', async (req, res) => {
  try {
    const session = await prisma.onboardingSession.findUnique({
      where: { userId: req.user.id },
    })
    if (!session) {
      return res.json({ currentStep: 1, totalSteps: 8, answers: {} })
    }
    res.json(session)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.patch('/onboarding', async (req, res) => {
  try {
    const { currentStep, answers, completedAt } = req.body
    const updates = {}
    if (currentStep !== undefined) updates.currentStep = currentStep
    if (answers !== undefined) updates.answers = answers
    if (completedAt !== undefined) updates.completedAt = completedAt

    if (currentStep) {
      updates[`step${currentStep - 1}Done`] = true
    }

    const session = await prisma.onboardingSession.upsert({
      where: { userId: req.user.id },
      update: updates,
      create: {
        userId: req.user.id,
        userType: 'church',
        totalSteps: 8,
        ...updates,
      },
    })
    res.json(session)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/invite', async (req, res) => {
  try {
    const { email, role, flockId } = req.body
    if (!req.user.orgId) return res.status(400).json({ error: 'No organization linked' })

    const token = crypto.randomBytes(32).toString('hex')
    const invite = await prisma.inviteToken.create({
      data: {
        orgId: req.user.orgId,
        createdBy: req.user.id,
        email,
        role: role || 'MEMBER',
        token,
        flockId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    })
    res.status(201).json(invite)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
