import { Router } from 'express'
import prisma from '../lib/prisma.js'
import { isAuthenticated } from '../middleware/auth.js'

const router = Router()

router.use(isAuthenticated)

router.get('/', async (req, res) => {
  try {
    if (!req.user.orgId) return res.json([])
    const events = await prisma.event.findMany({
      where: { orgId: req.user.orgId, startsAt: { gte: new Date() } },
      include: { rsvps: true },
      orderBy: { startsAt: 'asc' },
    })
    res.json(events)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/', async (req, res) => {
  try {
    if (!req.user.orgId) return res.status(400).json({ error: 'No organization linked' })
    const { title, eventType, description, startsAt, endsAt, location, isOnline, capacity, audience, flockIds } = req.body

    const event = await prisma.event.create({
      data: {
        orgId: req.user.orgId,
        createdBy: req.user.id,
        title,
        eventType: eventType || 'general',
        description,
        startsAt: new Date(startsAt),
        endsAt: endsAt ? new Date(endsAt) : null,
        location,
        isOnline: isOnline || false,
        capacity,
        audience: audience || 'everyone',
        flockIds: flockIds || [],
      },
    })
    res.status(201).json(event)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/:eventId/rsvp', async (req, res) => {
  try {
    const { status } = req.body
    const rsvp = await prisma.eventRsvp.upsert({
      where: {
        eventId_memberId: {
          eventId: req.params.eventId,
          memberId: req.user.id,
        },
      },
      update: { status },
      create: {
        eventId: req.params.eventId,
        memberId: req.user.id,
        status,
      },
    })
    res.json(rsvp)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
