import { Router } from 'express'
import { getMovies, getMovie, getGenres, searchMovies, suggestMovies } from '../controllers/MovieController.js'
import { getMovieReviews } from '../controllers/RatingController.js'
import { optionalAuth } from '../middleware/auth.js'

const router = Router()

router.get('/genres', getGenres)
router.get('/search', searchMovies)
router.get('/suggestions', suggestMovies)
router.get('/', getMovies)
router.get('/:id/reviews', optionalAuth, getMovieReviews)
router.get('/:id', getMovie)

export default router
