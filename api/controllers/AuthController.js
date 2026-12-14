import argon2 from 'argon2'
import jwt from 'jsonwebtoken'
import {
  createUser, findByEmail, findByUsername, findByIdentifier, findById, updatePassword, deleteUser
} from '../models/User.js'
import { sendPasswordResetEmail } from '../services/mailer.js'
import { COOKIE_NAME, TOKEN_CLAIMS } from '../config.js'
import validator from 'validator'

// http only turva per ohjeet

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/'
}

const UNIQUE_VIOLATION = '23505'

const trimmed = (value) => (typeof value === 'string' ? value.trim() : '')

const isValidEmail = (email) => validator.isEmail(email) && email.length <= 254

const isValidUsername = (username) =>
  validator.isLength(username, { min: 3, max: 30 }) &&
  validator.isAlphanumeric(username, 'fi-FI', { ignore: '_.-' })

const isValidPassword = (password) =>
  typeof password === 'string' && password.length >= 8 && password.length <= 128

const isValidRegistration = ({ username, email, password }) =>
  isValidUsername(username) && isValidEmail(email) && isValidPassword(password)

const parseRegistration = (body = {}) => {
  const data = {
    username: trimmed(body.username),
    email: trimmed(body.email).toLowerCase(),
    password: body.password
  }
  return isValidRegistration(data) ? data : null
}

const parseLogin = (body = {}) => {
  const identifier = trimmed(body.identifier)
  const { password } = body
  const valid = validator.isLength(identifier, { min: 1, max: 254 }) && isValidPassword(password)
  return valid ? { identifier, password } : null
}

const publicUser = (user) => ({ id: user.id, username: user.username, email: user.email })

// JWT 30 timeoutti
const issueCookie = (res, user) => {
  const token = jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, {
    expiresIn: '30m',
    algorithm: 'HS256',
    ...TOKEN_CLAIMS
  })
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: 30 * 60 * 1000 })
}

// palauttaa virheviestin jos sähköposti tai käyttäjänimi on varattu
const findConflict = async (username, email) => {
  if (await findByEmail(email)) return 'Sähköposti on jo käytössä'
  if (await findByUsername(username)) return 'Käyttäjänimi on jo käytössä'
  return null
}

const handleRegisterError = (error, res, next) => {
  if (error.code === UNIQUE_VIOLATION)
    return res.status(409).json({ error: 'Käyttäjänimi tai sähköposti on jo käytössä' })
  next(error)
}

// salasana argoni
const register = async (req, res, next) => {
  try {
    const data = parseRegistration(req.body)
    if (!data)
      return res.status(400).json({ error: 'Anna kelvollinen käyttäjänimi, sähköposti ja salasana' })

    const conflict = await findConflict(data.username, data.email)
    if (conflict) return res.status(409).json({ error: conflict })

    const passwordHash = await argon2.hash(data.password)
    const user = await createUser({ username: data.username, email: data.email, passwordHash })

    res.status(201).json({ message: 'Käyttäjä luotu', user: publicUser(user) })
  } catch (error) {
    handleRegisterError(error, res, next)
  }
}

// palauttaa käyttäjän jos tunnus ja salasana täsmäävät, muuten null
const authenticate = async (body) => {
  const input = parseLogin(body)
  const user = input ? await findByIdentifier(input.identifier) : null
  const passwordOk = user && await argon2.verify(user.passwordHash, input.password)
  return passwordOk ? user : null
}

// kirjautuminen: email tai username
const login = async (req, res, next) => {
  try {
    const user = await authenticate(req.body)
    if (!user)
      return res.status(401).json({ error: 'Virheellinen tunnus tai salasana' })

    issueCookie(res, user)
    res.json({ user: publicUser(user) })
  } catch (error) {
    next(error)
  }
}


// salasana resetti
const RESET_MINUTES = Number(process.env.PASSWORD_RESET_TTL_MINUTES) || 60
const RESET_CLAIMS = { issuer: TOKEN_CLAIMS.issuer, audience: 'elokuvaprojekti-reset' }
const resetSecret = (user) => process.env.JWT_SECRET + user.passwordHash

const findResetUser = async (token) => {
  const sub = jwt.decode(token)?.sub
  const user = /^\d+$/.test(sub) ? await findById(sub) : null
  if (!user) return null
  try {
    jwt.verify(token, resetSecret(user), { algorithms: ['HS256'], ...RESET_CLAIMS })
    return user
  } catch {
    return null
  }
}

const createResetLink = (user) => {
  const token = jwt.sign({ sub: String(user.id) }, resetSecret(user), {
    expiresIn: `${RESET_MINUTES}m`,
    algorithm: 'HS256',
    ...RESET_CLAIMS
  })
  const baseUrl = process.env.APP_BASE_URL || 'http://localhost:5173'
  return `${baseUrl}/reset-password?token=${token}`
}

const requestPasswordReset = async (req, res, next) => {
  try {
    const email = trimmed(req.body?.email).toLowerCase()
    if (!isValidEmail(email))
      return res.status(400).json({ error: 'Anna kelvollinen sähköposti' })

    const user = await findByEmail(email)
    if (user) {
      sendPasswordResetEmail(user.email, createResetLink(user), RESET_MINUTES)
        .catch((error) => console.error('Salasanan palautusviestin lähetys epäonnistui', error))
    }

    res.json({ message: 'Jos sähköposti on rekisteröity, saat pian salasanan palautuslinkin' })
  } catch (error) {
    next(error)
  }
}

const parseResetConfirm = (body) => {
  const { token, password } = body ?? {}
  return typeof token === 'string' && isValidPassword(password) ? { token, password } : null
}

const confirmPasswordReset = async (req, res, next) => {
  try {
    const data = parseResetConfirm(req.body)
    if (!data)
      return res.status(400).json({ error: 'Anna kelvollinen salasana (8–128 merkkiä)' })

    const user = await findResetUser(data.token)
    if (!user)
      return res.status(400).json({ error: 'Palautuslinkki on virheellinen tai vanhentunut' })

    await updatePassword(user.id, await argon2.hash(data.password))
    res.json({ message: 'Salasana vaihdettu' })
  } catch (error) {
    next(error)
  }
}

const parsePasswordChange = ({ currentPassword, newPassword } = {}) => {
  if (typeof currentPassword !== 'string') return null
  if (!isValidPassword(newPassword) || currentPassword.length === 0) return null

  return { currentPassword, newPassword }
}

const changePassword = async (req, res, next) => {
  try {
    const data = parsePasswordChange(req.body)
    if (!data)
      return res.status(400).json({ error: 'Anna nykyinen salasana ja uusi salasana (8–128 merkkiä)' })

    const user = await findById(req.user.id)
    if (!user) return res.status(401).json({ error: 'Istunto ei ole voimassa' })

    const matches = await argon2.verify(user.passwordHash, data.currentPassword)
    if (!matches) return res.status(400).json({ error: 'Nykyinen salasana on väärä' })

    await updatePassword(user.id, await argon2.hash(data.newPassword))
    res.json({ message: 'Salasana vaihdettu' })
  } catch (error) {
    next(error)
  }
}

// tilin poisto vaatii salasanan vahvistuksen
const parseAccountDeletion = ({ password } = {}) =>
  typeof password === 'string' && password.length > 0 ? { password } : null

// tarkistaa salasanan ja palauttaa joko käyttäjän tai virheen
const authorizeAccountDeletion = async (req) => {
  const data = parseAccountDeletion(req.body)
  if (!data) return { status: 400, error: 'Anna salasana tilin poistamiseksi' }

  const user = await findById(req.user.id)
  if (!user) return { status: 401, error: 'Istunto ei ole voimassa' }

  const matches = await argon2.verify(user.passwordHash, data.password)
  if (!matches) return { status: 400, error: 'Salasana on väärä' }

  return { user }
}

const deleteAccount = async (req, res, next) => {
  try {
    const { user, status, error: message } = await authorizeAccountDeletion(req)
    if (!user) return res.status(status).json({ error: message })

    const { deleted } = await deleteUser(user.id)
    if (!deleted) return res.status(404).json({ error: 'Käyttäjää ei löydy' })

    res.clearCookie(COOKIE_NAME, cookieOptions)
    res.status(204).end()
  } catch (error) {
    next(error)
  }
}

const me = (req, res) => res.json({ user: req.user })

const logout = (req, res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions)
  res.status(204).end()
}

export {
  register,
  login,
  me,
  logout,
  changePassword,
  deleteAccount,
  requestPasswordReset,
  confirmPasswordReset
}
