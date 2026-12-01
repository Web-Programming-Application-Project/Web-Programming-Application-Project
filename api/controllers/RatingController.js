import { findRatingsByUser, saveRating } from '../models/Rating.js'
import { parseId } from './ListController.js'

// arvosanat 1-5 jne
const parseRating = (value) =>
  Number.isInteger(value) && value >= 1 && value <= 5 ? value : null

const getRatings = async (req, res, next) => {
  try {
    const ratings = await findRatingsByUser(req.user.id)
    res.status(200).json({ ratings })
  } catch (error) {
    next(error)
  }
}

const setRating = async (req, res, next) => {
  try {
    const tmdbId = parseId(req.params.tmdbId)
    const rating = parseRating(req.body?.rating)

    if (!tmdbId)
      return res
        .status(400)
        .json({ error: 'Anna kelvollinen elokuvan tunniste / tmdb id' })
    if (rating === null)
      return res.status(400).json({ error: 'Arvosanan pitää olla 1–5' })

    await saveRating({ userId: req.user.id, tmdbId, rating })
    res.status(200).json({ rating })
  } catch (error) {
    next(error)
  }
}

export { getRatings, setRating }
