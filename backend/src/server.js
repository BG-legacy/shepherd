import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import session from 'express-session'
import connectPgSimple from 'connect-pg-simple'
import { passport } from './routes/auth.js'
import authRouter from './routes/auth.js'
import usersRouter from './routes/users.js'
import churchRouter from './routes/church.js'
import pulseRouter from './routes/pulse.js'
import postsRouter from './routes/posts.js'
import aiRouter from './routes/ai.js'
import flocksRouter from './routes/flocks.js'
import messagesRouter from './routes/messages.js'
import eventsRouter from './routes/events.js'

const app = express()
const PORT = process.env.PORT || 3001
const PgSession = connectPgSimple(session)

// ─── CORS ────────────────────────────────────────────────

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5174',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
}))

// ─── Body parsing ────────────────────────────────────────

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// ─── Session ─────────────────────────────────────────────

app.use(session({
  store: new PgSession({
    conString: process.env.DATABASE_URL,
    tableName: 'session',
    createTableIfMissing: true,
  }),
  secret: process.env.SESSION_SECRET || 'shepherd-dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    httpOnly: true,
    maxAge: 30 * 24 * 60 * 60 * 1000,
    sameSite: 'lax',
  },
}))

// ─── Passport ────────────────────────────────────────────

app.use(passport.initialize())
app.use(passport.session())

// ─── Routes ──────────────────────────────────────────────

app.use('/auth', authRouter)
app.use('/api/users', usersRouter)
app.use('/api/church', churchRouter)
app.use('/api/pulse', pulseRouter)
app.use('/api/posts', postsRouter)
app.use('/api/ai', aiRouter)
app.use('/api/flocks', flocksRouter)
app.use('/api/messages', messagesRouter)
app.use('/api/events', eventsRouter)

// ─── Health check ────────────────────────────────────────

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// ─── Global error handler ────────────────────────────────

app.use((err, req, res, _next) => {
  console.error('Unhandled error:', err)
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
  })
})

// ─── Start ───────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n  ✦ Shepherd backend running on http://localhost:${PORT}`)
  console.log(`  ✦ Frontend expected at ${process.env.FRONTEND_URL || 'http://localhost:5174'}\n`)
})
