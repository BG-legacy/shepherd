import { Router } from 'express'
import passport from 'passport'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'
import prisma from '../lib/prisma.js'

const router = Router()

// ─── Passport serialize/deserialize ──────────────────────

passport.serializeUser((user, done) => {
  done(null, user.id)
})

passport.deserializeUser(async (id, done) => {
  try {
    const user = await prisma.user.findUnique({ where: { id } })
    done(null, user)
  } catch (err) {
    done(err, null)
  }
})

// ─── Google OAuth Strategy ───────────────────────────────

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
      scope: ['profile', 'email'],
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const googleId = profile.id
        const email = profile.emails[0].value
        const displayName = profile.displayName
        const avatarUrl = profile.photos?.[0]?.value || null

        let user = await prisma.user.findFirst({
          where: {
            OR: [{ googleId }, { email }],
          },
        })

        if (user) {
          user = await prisma.user.update({
            where: { id: user.id },
            data: {
              lastActiveAt: new Date(),
              googleId,
              avatarUrl: avatarUrl || user.avatarUrl,
            },
          })
          return done(null, user)
        }

        user = await prisma.user.create({
          data: {
            googleId,
            email,
            displayName,
            avatarUrl,
          },
        })

        await prisma.onboardingSession.create({
          data: {
            userId: user.id,
            userType: 'member',
            currentStep: 1,
            totalSteps: 6,
          },
        })

        return done(null, user)
      } catch (err) {
        return done(err, null)
      }
    }
  )
)

// ─── Routes ──────────────────────────────────────────────

router.get('/google', (req, res, next) => {
  const intent = req.query.intent || 'member'
  req.session.authIntent = intent
  req.session.save(() => {
    passport.authenticate('google', {
      scope: ['profile', 'email'],
      prompt: 'select_account',
    })(req, res, next)
  })
})

router.get(
  '/google/callback',
  passport.authenticate('google', { failureRedirect: `${process.env.FRONTEND_URL}/signin?error=auth_failed` }),
  async (req, res) => {
    try {
      const intent = req.session.authIntent || 'member'
      delete req.session.authIntent

      if (intent === 'church' && req.user.role === 'MEMBER') {
        await prisma.user.update({
          where: { id: req.user.id },
          data: {
            role: 'CHURCH_ADMIN',
            joinedVia: 'church',
            onboardingComplete: false,
            onboardingStep: 1,
          },
        })

        const existing = await prisma.onboardingSession.findUnique({
          where: { userId: req.user.id },
        })
        if (existing) {
          await prisma.onboardingSession.update({
            where: { userId: req.user.id },
            data: { userType: 'church', currentStep: 1, totalSteps: 8 },
          })
        } else {
          await prisma.onboardingSession.create({
            data: {
              userId: req.user.id,
              userType: 'church',
              currentStep: 1,
              totalSteps: 8,
            },
          })
        }
      } else {
        await prisma.user.update({
          where: { id: req.user.id },
          data: { joinedVia: intent },
        })
      }

      res.redirect(`${process.env.FRONTEND_URL}/auth/callback?intent=${intent}`)
    } catch (err) {
      console.error('Auth callback error:', err)
      res.redirect(`${process.env.FRONTEND_URL}/signin?error=auth_failed`)
    }
  }
)

router.get('/me', (req, res) => {
  if (req.isAuthenticated()) {
    const { id, email, displayName, avatarUrl, role, mode, onboardingStep, onboardingComplete, joinedVia, lifeStage, carePref, currentlyCarrying, sheepState, orgId, covenantAccepted, covenantAcceptedAt, createdAt, lastActiveAt } = req.user
    return res.json({
      authenticated: true,
      user: { id, email, displayName, avatarUrl, role, mode, onboardingStep, onboardingComplete, joinedVia, lifeStage, carePref, currentlyCarrying, sheepState, orgId, covenantAccepted, covenantAcceptedAt, createdAt, lastActiveAt },
    })
  }
  return res.status(401).json({ authenticated: false })
})

router.post('/signout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Sign out failed' })
    }
    req.session.destroy(() => {
      res.clearCookie('connect.sid')
      res.json({ success: true })
    })
  })
})

export { passport }
export default router
