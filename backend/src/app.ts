import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import { config } from './config'
import { errorHandler } from './middleware/error.middleware'
import authRouter from './modules/auth/auth.routes'
import usersRouter from './modules/users/users.routes'
import squadsRouter from './modules/squads/squads.routes'

// Import types augmentation so req.user is available globally
import './types'

const app = express()

// ── Security headers ──────────────────────────────────────────
app.use(helmet())

// ── CORS ─────────────────────────────────────────────────────
app.use(
  cors({
    origin: config.FRONTEND_URL,
    credentials: true,
  }),
)

// ── Body parser ───────────────────────────────────────────────
app.use(express.json())

// ── Cookie parser ─────────────────────────────────────────────
app.use(cookieParser())

// ── Health check ──────────────────────────────────────────────
// Simple endpoint — does NOT use the { data } wrapper by design
app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({ status: 'ok' })
})

// ── Domain routers ────────────────────────────────────────────
app.use('/api/v1/auth', authRouter)
app.use('/api/v1/users', usersRouter)
app.use('/api/v1/squads', squadsRouter)

// ── Centralized error handler — MUST be last ──────────────────
app.use(errorHandler)

export default app
