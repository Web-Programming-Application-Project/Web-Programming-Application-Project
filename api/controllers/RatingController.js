import {
  findRatingsByUser,
  saveRating,
  findReviewsByMovie,
  findAveragesByMovies,
} from '../models/Rating.js'
import { findMembership } from '../models/Group.js'
import { parseId } from './ListController.js'

const VISIBILITIES = ['private', 'group', 'public']
const MAX_AVERAGE_IDS = 50

// arvosanat 1-5 jne
const parseRating = (value) =>
  Number.isInteger(value) && value >= 1 && value <= 5 ? value : null

const parseVisibility = (value) => (VISIBILITIES.includes(value) ? value : null)

const parseGroupIds = (value) => {
  if (!Array.isArray(value)) return []
  const ids = value.map(parseId)
  return ids.includes(null) ? null : [...new Set(ids)]
}

const isMemberOfAll = async (groupIds, userId) => {
  const memberships = await Promise.all(
    groupIds.map((groupId) => findMembership(groupId, userId)),
  )
  return memberships.every(Boolean)
}

const getRatings = async (req, res, next) => {
  try {
    const ratings = await findRatingsByUser(req.user.id)
    res.status(200).json({ ratings })
  } catch (error) {
    next(error)
  }
}

const readRating = (req) => ({
  tmdbId: parseId(req.params.tmdbId),
  rating: parseRating(req.body?.rating),
  visibility: parseVisibility(req.body?.visibility),
  groupIds: parseGroupIds(req.body?.groupIds),
})

const findInputError = ({ tmdbId, rating, visibility, groupIds }) => {
  if (!tmdbId)
    return { status: 400, message: 'Anna kelvollinen elokuvan tunniste / tmdb id' }
  if (rating === null)
    return { status: 400, message: 'Arvosanan pitää olla 1–5' }
  if (!visibility) return { status: 400, message: 'Virheellinen näkyvyys' }
  if (groupIds === null) return { status: 400, message: 'Virheellinen ryhmä' }
  return null
}

const findGroupError = async ({ visibility, groupIds }, userId) => {
  if (visibility !== 'group') return null
  if (groupIds.length === 0)
    return { status: 400, message: 'Valitse vähintään yksi ryhmä' }
  if (!(await isMemberOfAll(groupIds, userId)))
    return { status: 403, message: 'Et kuulu valittuun ryhmään' }
  return null
}

const setRating = async (req, res, next) => {
  try {
    const input = readRating(req)
    const error =
      findInputError(input) ?? (await findGroupError(input, req.user.id))
    if (error) return res.status(error.status).json({ error: error.message })

    await saveRating({ userId: req.user.id, ...input })
    res.status(200).json({ rating: input.rating, visibility: input.visibility })
  } catch (error) {
    next(error)
  }
}

const getMovieReviews = async (req, res, next) => {
  try {
    const tmdbId = parseId(req.params.id)
    if (!tmdbId)
      return res
        .status(400)
        .json({ error: 'Anna kelvollinen elokuvan tunniste / tmdb id' })

    const reviews = await findReviewsByMovie(tmdbId, req.user?.id ?? null)
    res.status(200).json({ reviews })
  } catch (error) {
    next(error)
  }
}

const getAverages = async (req, res, next) => {
  try {
    const ids = String(req.query.ids ?? '')
      .split(',')
      .map(parseId)
      .filter(Boolean)
      .slice(0, MAX_AVERAGE_IDS)

    const averages = await findAveragesByMovies(ids, req.user?.id ?? null)
    res.status(200).json({ averages })
  } catch (error) {
    next(error)
  }
}

export { getRatings, setRating, getMovieReviews, getAverages }
