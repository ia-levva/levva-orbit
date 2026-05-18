import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import { config } from './config'
import { errorHandler } from './middleware/error.middleware'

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

// ── Health check ──────────────────────────────────────────────
// Simple endpoint — does NOT use the { data } wrapper by design
app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({ status: 'ok' })
})

// ── Domain routers will be mounted here in subsequent stories ──
// Example (Story 1.2+):
// import authRouter from './modules/auth/auth.routes'
// app.use('/api/v1/auth', authRouter)

// ── Centralized error handler — MUST be last ──────────────────
app.use(errorHandler)

export default app
