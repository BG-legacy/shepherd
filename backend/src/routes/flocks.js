import { Router } from 'express'
import prisma from '../lib/prisma.js'
import { isAuthenticated, isShepherd } from '../middleware/auth.js'

const router = Router()

router.use(isAuthenticated)

router.get('/', async (req, res) => {
  try {
    if (!req.user.orgId) return res.json([])
    const flocks = await prisma.flock.findMany({
      where: { orgId: req.user.orgId },
      include: {
        shepherd: { select: { id: true, displayName: true, avatarUrl: true } },
        members: {
          include: {
            member: { select: { id: true, displayName: true, avatarUrl: true, sheepState: true } },
          },
        },
      },
    })
    res.json(flocks)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/mine', isShepherd, async (req, res) => {
  try {
    const flocks = await prisma.flock.findMany({
      where: { shepherdId: req.user.id },
      include: {
        members: {
          include: {
            member: {
              select: { id: true, displayName: true, avatarUrl: true, sheepState: true, neglectScore: true, lastActiveAt: true },
            },
          },
        },
        assignments: { where: { status: 'ACTIVE' } },
      },
    })
    res.json(flocks)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/', isShepherd, async (req, res) => {
  try {
    const { name, shepherdId } = req.body
    if (!req.user.orgId) return res.status(400).json({ error: 'No organization linked' })

    const flock = await prisma.flock.create({
      data: {
        orgId: req.user.orgId,
        name,
        shepherdId: shepherdId || req.user.id,
      },
    })
    res.status(201).json(flock)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/:flockId/members', isShepherd, async (req, res) => {
  try {
    const { memberId } = req.body
    const member = await prisma.flockMember.create({
      data: {
        flockId: req.params.flockId,
        memberId,
      },
    })
    res.status(201).json(member)
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'Member already in flock' })
    }
    res.status(500).json({ error: err.message })
  }
})

export default router
