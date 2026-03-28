import { Router } from 'express'
import anthropic from '../lib/anthropic.js'
import prisma from '../lib/prisma.js'
import { isAuthenticated, isShepherd } from '../middleware/auth.js'

const router = Router()

router.use(isAuthenticated)

// ─── Simple in-memory rate limiter ───────────────────────

const rateLimits = new Map()

function checkRateLimit(userId) {
  const now = Date.now()
  const entry = rateLimits.get(userId)
  if (!entry || now > entry.resetAt) {
    rateLimits.set(userId, { count: 1, resetAt: now + 3600000 })
    return true
  }
  if (entry.count >= 60) return false
  entry.count++
  return true
}

function rateLimitMiddleware(req, res, next) {
  if (!checkRateLimit(req.user.id)) {
    return res.status(429).json({ error: 'Rate limit exceeded. Try again in an hour.' })
  }
  next()
}

router.use(rateLimitMiddleware)

// ─── Listening Room (streaming) ──────────────────────────

router.post('/listening-room', async (req, res) => {
  try {
    const { messages, entryPath } = req.body

    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')

    const stream = await anthropic.messages.stream({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: `You are the Listening Room shepherd — a compassionate, theologically literate pastoral AI. You speak warmly, draw on scripture naturally (not performatively), and always prioritize presence over advice. You reference the Psalms, the prophets, and the words of Jesus when appropriate. You never minimize someone's pain. You never give clinical diagnoses. You always affirm the person's courage in showing up. Entry path: ${entryPath || 'unknown'}.`,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    })

    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta?.text) {
        res.write(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`)
      }
    }

    res.write('data: [DONE]\n\n')
    res.end()
  } catch (err) {
    console.error('Listening room error:', err)
    if (!res.headersSent) {
      res.status(500).json({ error: 'AI service unavailable' })
    } else {
      res.write(`data: ${JSON.stringify({ error: 'Stream interrupted' })}\n\n`)
      res.end()
    }
  }
})

// ─── Crook Draft ─────────────────────────────────────────

router.post('/crook-draft', isShepherd, async (req, res) => {
  try {
    const { memberId, context } = req.body

    const member = await prisma.user.findUnique({ where: { id: memberId } })
    const recentPulses = await prisma.pulse.findMany({
      where: { memberId },
      orderBy: { weekOf: 'desc' },
      take: 4,
    })

    const contextStr = `Member: ${member?.displayName}. Sheep state: ${member?.sheepState}. Recent pulses: ${recentPulses.map((p) => `${p.state} (${p.weekOf.toISOString().split('T')[0]})`).join(', ')}. Additional context: ${context || 'none'}`

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 256,
      system: `You are a shepherd's assistant helping write a gentle, personal outreach message (called a "crook"). The message should feel warm, not clinical. Reference specific things when possible. Keep it under 3 sentences. Context: ${contextStr}`,
      messages: [{ role: 'user', content: 'Write a crook message for this member.' }],
    })

    res.json({ draft: response.content[0].text })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ─── Wool Report ─────────────────────────────────────────

router.post('/wool-report', isShepherd, async (req, res) => {
  try {
    const { flockId, weekOf } = req.body

    const flock = await prisma.flock.findUnique({
      where: { id: flockId },
      include: {
        members: {
          include: {
            member: { select: { id: true, displayName: true, sheepState: true } },
          },
        },
      },
    })

    const memberIds = flock.members.map((m) => m.memberId)
    const week = weekOf ? new Date(weekOf) : new Date()

    const pulses = await prisma.pulse.findMany({
      where: { memberId: { in: memberIds }, weekOf: { gte: new Date(week.getTime() - 7 * 86400000) } },
    })

    const careActions = await prisma.shepherdCareAction.findMany({
      where: { flockId, weekOf: { gte: new Date(week.getTime() - 7 * 86400000) } },
    })

    const dataSummary = `Flock: ${flock.name}. Members: ${flock.members.map((m) => `${m.member.displayName} (${m.member.sheepState})`).join(', ')}. Pulses this week: ${pulses.length}. Care actions this week: ${careActions.length}.`

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 512,
      system: `You are generating a "Wool Report" — a weekly summary for a shepherd about their flock. Be warm, specific, actionable. Highlight who needs attention and celebrate wins. Data: ${dataSummary}`,
      messages: [{ role: 'user', content: 'Generate the wool report for this week.' }],
    })

    res.json({ report: response.content[0].text })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ─── Content Moderation ──────────────────────────────────

router.post('/moderate', async (req, res) => {
  try {
    const { content, contentType } = req.body

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 256,
      system: 'You are a content moderator for a faith-based community app. Evaluate the content for safety. Respond ONLY with JSON: { "approved": boolean, "crisisFlag": boolean, "requiresHumanReview": boolean, "reason": string }. Approve wholesome, faith-related content. Flag crisis language (self-harm, abuse). Reject hate speech or explicit content.',
      messages: [{ role: 'user', content: `Content type: ${contentType}. Content: ${content}` }],
    })

    const parsed = JSON.parse(response.content[0].text)
    res.json(parsed)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ─── Shepherd Matching ───────────────────────────────────

router.post('/match-shepherd', async (req, res) => {
  try {
    const { userId } = req.body
    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user?.orgId) return res.status(400).json({ error: 'User has no organization' })

    const shepherds = await prisma.user.findMany({
      where: {
        orgId: user.orgId,
        role: { in: ['SHEPHERD', 'LEAD_SHEPHERD'] },
      },
      select: { id: true, displayName: true, lifeStage: true, carePref: true },
    })

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 256,
      system: `Match a member to the best shepherd. Respond ONLY with JSON: { "shepherdId": string, "confidence": number, "rationale": string }. Member: ${user.displayName}, life stage: ${user.lifeStage}, care preference: ${user.carePref}. Available shepherds: ${JSON.stringify(shepherds)}`,
      messages: [{ role: 'user', content: 'Match this member to the best shepherd.' }],
    })

    const parsed = JSON.parse(response.content[0].text)
    res.json(parsed)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
