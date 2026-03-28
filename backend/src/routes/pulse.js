import { Router } from 'express'
import prisma from '../lib/prisma.js'
import { isAuthenticated } from '../middleware/auth.js'

const router = Router()

router.use(isAuthenticated)

router.post('/', async (req, res) => {
  try {
    const { state, note, voiceUrl } = req.body
    if (!req.user.orgId) return res.status(400).json({ error: 'No organization linked' })

    const now = new Date()
    const weekOf = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay())

    const pulse = await prisma.pulse.upsert({
      where: {
        memberId_weekOf: { memberId: req.user.id, weekOf },
      },
      update: { state, note, voiceUrl },
      create: {
        memberId: req.user.id,
        orgId: req.user.orgId,
        state,
        note,
        voiceUrl,
        weekOf,
      },
    })
    res.status(201).json(pulse)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/mine', async (req, res) => {
  try {
    const pulses = await prisma.pulse.findMany({
      where: { memberId: req.user.id },
      orderBy: { weekOf: 'desc' },
      take: 12,
    })
    res.json(pulses)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/flock/:flockId', async (req, res) => {
  try {
    const { flockId } = req.params
    const weekOf = req.query.weekOf ? new Date(req.query.weekOf) : undefined

    const members = await prisma.flockMember.findMany({
      where: { flockId },
      select: { memberId: true },
    })
    const memberIds = members.map((m) => m.memberId)

    const where = { memberId: { in: memberIds } }
    if (weekOf) where.weekOf = weekOf

    const pulses = await prisma.pulse.findMany({
      where,
      include: { member: { select: { id: true, displayName: true, avatarUrl: true, sheepState: true } } },
      orderBy: { weekOf: 'desc' },
    })
    res.json(pulses)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
