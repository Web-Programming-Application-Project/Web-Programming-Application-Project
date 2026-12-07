import express from 'express'
import cookieParser from 'cookie-parser'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import csrfProtection from '../../../api/middleware/csrf.js'

// testataan vain csrf middlewarea.
const app = express()
app.use(cookieParser())
app.use(csrfProtection)
app.get('/api/ping', (_req, res) => res.json({ ok: true }))
app.post('/api/ping', (_req, res) => res.json({ ok: true }))

// lue tokenin arvo "set-cookie" otsikosta
const tokenFrom = (res) => {
  const cookie = res.headers['set-cookie'].find((c) => c.startsWith('csrf_token='))
  return cookie.slice('csrf_token='.length, cookie.indexOf(';'))
}

// laitetaan muuttuja päälle vain tämän testin ajaksi ja palautetaan
// sen jälkeen vanha tilanne takaisin
const withEnv = async (name, value, run) => {
  const previous = process.env[name]
  process.env[name] = value
  try {
    return await run()
  } finally {
    if (previous === undefined) delete process.env[name]
    else process.env[name] = previous
  }
}

// tehdään ensin tavallinen pyyntö, niin saadaan token samalla lailla
// kuin frontti tekee käydessään sivulla ensimmäistä kertaa
const agentWithToken = async () => {
  const agent = request.agent(app)
  const res = await agent.get('/api/ping')
  return { agent, token: tokenFrom(res) }
}

// lähetetään muutospyyntö
const postPing = (agent, headers) => {
  const req = agent.post('/api/ping')
  Object.entries(headers).forEach(([name, value]) => req.set(name, value))
  return req
}

describe('csrf token', () => {
  it('sends a token cookie with every response', async () => {
    const res = await request(app).get('/api/ping').expect(200)
    expect(tokenFrom(res)).toBeTruthy()
  })

  it('blocks POST without a token', async () => {
    await request(app).post('/api/ping').expect(403)
  })

  it('blocks POST with the wrong token', async () => {
    const { agent } = await agentWithToken()
    await postPing(agent, { 'X-CSRF-Token': 'wrong-token' }).expect(403)
  })

  it('allows POST with the right token', async () => {
    const { agent, token } = await agentWithToken()
    await postPing(agent, { 'X-CSRF-Token': token }).expect(200)
  })
})

describe('csrf origin checks', () => {
  it('blocks POST from an untrusted origin even with a token', async () => {
    const { agent, token } = await agentWithToken()

    await postPing(agent, {
      Origin: 'https://attacker.example',
      'X-CSRF-Token': token
    }).expect(403)
  })

  it('allows POST from the same origin with the right token', async () => {
    const { agent, token } = await agentWithToken()

    // muutetaan Host-otsakkeeksi samaksi kuin Origin, kuten tuotannossa
    await postPing(agent, {
      Host: '127.0.0.1:3000',
      Origin: 'http://127.0.0.1:3000',
      'X-CSRF-Token': token
    }).expect(200)
  })

  it('allows POST from the frontend origin in APP_BASE_URL (vite proxy)', async () => {
    // kehityksessä: Origin = sivuston osoite (5173), Host = backendin osoite (3000)
    await withEnv('APP_BASE_URL', 'http://localhost:5173', async () => {
      const { agent, token } = await agentWithToken()

      await postPing(agent, {
        Origin: 'http://localhost:5173',
        'X-CSRF-Token': token
      }).expect(200)
    })
  })

  it('allows POST from an origin listed in CSRF_ALLOWED_ORIGINS', async () => {
    await withEnv('CSRF_ALLOWED_ORIGINS', 'http://lan.example:5173', async () => {
      const { agent, token } = await agentWithToken()

      await postPing(agent, {
        Origin: 'http://lan.example:5173',
        'X-CSRF-Token': token
      }).expect(200)
    })
  })

  it('still blocks other origins when allowed origins are configured', async () => {
    await withEnv('APP_BASE_URL', 'http://localhost:5173', async () => {
      const { agent, token } = await agentWithToken()

      await postPing(agent, {
        Origin: 'https://attacker.example',
        'X-CSRF-Token': token
      }).expect(403)
    })
  })
})
