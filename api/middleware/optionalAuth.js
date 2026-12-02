import jwt from 'jsonwebtoken'
import { findById } from '../models/User.js'
import { COOKIE_NAME, TOKEN_CLAIMS } from '../config.js'

// Asettaa req.userin jos evästeessä on kelvollinen JWT, muttei estä anonyymi pyyntöä.
const optionalAuth = async (req, _res, next) => {
  try {
    const token = req.cookies?.[COOKIE_NAME]
    if (!token) return next()

    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
      ...TOKEN_CLAIMS
    })

    const user = await findById(payload.sub)
    if (user) req.user = { id: user.id, username: user.username, email: user.email }
  } catch {
    // Virheellinen tai vanhentunut token tulkitaan anonyymiksi.
  }

  next()
}

export default optionalAuth
