import jwt from 'jsonwebtoken'
import { findById } from '../models/User.js'
import { COOKIE_NAME, TOKEN_CLAIMS } from '../config.js'

const resolveUser = async (req) => {
  const token = req.cookies?.[COOKIE_NAME]
  if (!token) return { error: 'Kirjautuminen vaaditaan' }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
      ...TOKEN_CLAIMS
    })

    const user = await findById(payload.sub)
    if (!user) return { error: 'Käyttäjää ei löydy' }

    return { user: { id: user.id, username: user.username, email: user.email } }
  } catch {
    return { error: 'Istunto ei ole voimassa' }
  }
}

const requireAuth = async (req, res, next) => {
  const { user, error } = await resolveUser(req)
  if (!user) return res.status(401).json({ error })

  req.user = user
  next()
}

const optionalAuth = async (req, _res, next) => {
  const { user } = await resolveUser(req)
  if (user) req.user = user

  next()
}

const requirePageAuth = async (req, res, next) => {
  const { user } = await resolveUser(req)
  if (!user) return res.redirect('/login')

  req.user = user
  next()
}

export { requireAuth, optionalAuth, requirePageAuth }
