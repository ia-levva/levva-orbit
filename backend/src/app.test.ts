import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'
import app from './app'

// Mock config to avoid requiring real env vars in tests
vi.mock('./config', () => ({
  config: {
    DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
    JWT_SECRET: 'test_secret_that_is_long_enough_32chars',
    PORT: 3001,
    NODE_ENV: 'test',
    FRONTEND_URL: 'http://localhost:5173',
  },
}))

describe('GET /api/v1/health', () => {
  it('should return { status: "ok" } with HTTP 200', async () => {
    const response = await request(app).get('/api/v1/health')

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ status: 'ok' })
  })

  it('should return Content-Type: application/json', async () => {
    const response = await request(app).get('/api/v1/health')

    expect(response.headers['content-type']).toMatch(/application\/json/)
  })
})

describe('Unknown routes', () => {
  it('should return 404 for unknown routes', async () => {
    const response = await request(app).get('/api/v1/unknown-route')

    expect(response.status).toBe(404)
  })
})
