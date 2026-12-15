import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import {
  register, login, me, logout, changePassword, deleteAccount, requestPasswordReset, confirmPasswordReset
} from '../controllers/AuthController.js'
import { requireAuth } from '../middleware/auth.js'

// routeja

const router = Router()

const resetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Liikaa pyyntöjä, yritä myöhemmin uudelleen' }
})

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Liian monta kirjautumisyritystä, yritä myöhemmin uudelleen' }
})

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Liian monta rekisteröitymistä, yritä myöhemmin uudelleen' }
})

router.post('/register', registerLimiter, register)
router.post('/login', loginLimiter, login)
router.get('/me', requireAuth, me)
router.post('/logout', logout)
router.patch('/password', requireAuth, changePassword)
router.delete('/account', requireAuth, deleteAccount)
router.post('/password-reset/request', resetLimiter, requestPasswordReset)
router.post('/password-reset/confirm', resetLimiter, confirmPasswordReset)

export default router
