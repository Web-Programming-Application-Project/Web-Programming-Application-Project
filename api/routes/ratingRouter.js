import { Router } from 'express'
import { getRatings, setRating } from '../controllers/RatingController.js'
import requireAuth from '../middleware/requireAuth.js'

const router = Router()

router.use(requireAuth)

router.get('/', getRatings)
router.put('/:tmdbId', setRating)

export default router
