import { Router } from 'express'
import { getRatings, setRating, getAverages } from '../controllers/RatingController.js'
import { requireAuth, optionalAuth } from '../middleware/auth.js'

const router = Router()

router.get('/averages', optionalAuth, getAverages)

router.use(requireAuth)

router.get('/', getRatings)
router.put('/:tmdbId', setRating)

export default router
