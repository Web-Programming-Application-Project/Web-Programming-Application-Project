import 'dotenv/config'
import express from 'express'
import path from 'path'
import { fileURLToPath } from 'url'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import csrfProtection from './middleware/csrf.js'
import errorHandler from './middleware/errorHandler.js'
import { requirePageAuth } from './middleware/auth.js'
import testRouter from './routes/testRouter.js'
import authRouter from './routes/authRouter.js'
import movieRouter from './routes/movieRouter.js'
import listRouter from './routes/listRouter.js'
import sharedRouter from './routes/sharedRouter.js'
import ratingRouter from './routes/ratingRouter.js'
import groupRouter from './routes/groupRouter.js'


const app = express()

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const frontendDist = path.join(__dirname, '..', 'dist')

// x forward stuffia
app.set('trust proxy', 1)

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: false }))
app.use(cookieParser())

// csrf suojaus kaikille reiteille serveri laittaa tokenin evästeeseen
// vaatii sen mukana x csrf token otsikossa kaikissa muutoksissa
app.use(csrfProtection)

app.use('/api/tests', testRouter)
app.use('/api/auth', authRouter)
app.use('/api/movies', movieRouter)
app.use('/api/lists', listRouter)
app.use('/api/shared', sharedRouter)
app.use('/api/ratings', ratingRouter)
app.use('/api/groups', groupRouter)


// healtti dblle
app.get('/api/health', async (req, res) => {
  try {
    const { pool } = await import('./models/db.js')
    await pool.query('SELECT 1')
    res.status(200).json({
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString()
    })
  } catch {
    res.status(500).json({
      status: 'unhealthy',
      database: 'disconnected',
      error: 'Tietokantayhteys epäonnistui',
      timestamp: new Date().toISOString()
    })
  }
})

app.use('/api', (req, res, next) => {
  const error = new Error('Reittiä ei löydy')
  error.status = 404
  next(error)
})

app.get(['/lists', '/lists/:id', '/groups', '/groups/:id', '/profile'], requirePageAuth)

app.use(express.static(frontendDist))

app.get(/.*/, (req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'))
})

app.use(errorHandler)

export default app
