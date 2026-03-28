import { Router } from 'express'
import prisma from '../lib/prisma.js'
import { isAuthenticated } from '../middleware/auth.js'

const router = Router()

router.use(isAuthenticated)

router.get('/', async (req, res) => {
  try {
    if (!req.user.orgId) return res.json([])
    const posts = await prisma.post.findMany({
      where: { orgId: req.user.orgId, moderationStatus: 'APPROVED' },
      include: {
        author: { select: { id: true, displayName: true, avatarUrl: true } },
        reactions: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })
    res.json(posts)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/', async (req, res) => {
  try {
    const { content, postType, isAnonymous, linkedPostId } = req.body
    if (!req.user.orgId) return res.status(400).json({ error: 'No organization linked' })

    const post = await prisma.post.create({
      data: {
        authorId: req.user.id,
        orgId: req.user.orgId,
        content,
        postType: postType || 'UPDATE',
        isAnonymous: isAnonymous || false,
        linkedPostId,
        moderationStatus: 'PENDING',
      },
    })
    res.status(201).json(post)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/:postId/react', async (req, res) => {
  try {
    const { type } = req.body
    const reaction = await prisma.reaction.upsert({
      where: {
        postId_userId_type: {
          postId: req.params.postId,
          userId: req.user.id,
          type: type || 'PRAYER',
        },
      },
      update: {},
      create: {
        postId: req.params.postId,
        userId: req.user.id,
        type: type || 'PRAYER',
      },
    })
    res.json(reaction)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
