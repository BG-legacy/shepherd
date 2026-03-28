import { Router } from 'express'
import prisma from '../lib/prisma.js'
import { isAuthenticated } from '../middleware/auth.js'

const router = Router()

router.use(isAuthenticated)

router.get('/', async (req, res) => {
  try {
    const messages = await prisma.message.findMany({
      where: {
        OR: [{ senderId: req.user.id }, { recipientId: req.user.id }],
      },
      include: {
        sender: { select: { id: true, displayName: true, avatarUrl: true } },
        recipient: { select: { id: true, displayName: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    })
    res.json(messages)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/', async (req, res) => {
  try {
    const { recipientId, content, messageType, crisisFlag } = req.body
    const message = await prisma.message.create({
      data: {
        senderId: req.user.id,
        recipientId,
        content,
        messageType: messageType || 'TEXT',
        crisisFlag: crisisFlag || false,
      },
    })
    res.status(201).json(message)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.patch('/:messageId/read', async (req, res) => {
  try {
    const message = await prisma.message.update({
      where: { id: req.params.messageId, recipientId: req.user.id },
      data: { isRead: true },
    })
    res.json(message)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
