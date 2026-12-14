import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../../api/models/Rating.js', () => ({
  findRatingsByUser: vi.fn(),
  findReviewTextsByUser: vi.fn(),
  saveRating: vi.fn(),
  findReviewsByMovie: vi.fn(),
  findAveragesByMovies: vi.fn(),
}))

vi.mock('../../../api/models/Group.js', () => ({
  findMembership: vi.fn(),
}))

import {
  findRatingsByUser,
  findReviewTextsByUser,
  saveRating,
  findReviewsByMovie,
  findAveragesByMovies,
} from '../../../api/models/Rating.js'
import { findMembership } from '../../../api/models/Group.js'
import {
  getRatings,
  setRating,
  getMovieReviews,
  getAverages,
} from '../../../api/controllers/RatingController.js'

const run = async (handler, req) => {
  const res = { status: vi.fn().mockReturnThis(), json: vi.fn() }
  await handler(req, res, vi.fn())
  return res
}

const rate = (tmdbId, rating, extra = { visibility: 'private' }) =>
  run(setRating, {
    params: { tmdbId },
    body: { rating, ...extra },
    user: { id: 7 },
  })

beforeEach(() => {
  vi.resetAllMocks()
})

describe('getRatings', () => {
  it('ratings and review texts', async () => {
    findRatingsByUser.mockResolvedValue({ 603: 9 })
    findReviewTextsByUser.mockResolvedValue({ 603: 'Erinomainen elokuva.' })

    const res = await run(getRatings, { user: { id: 7 } })

    expect(res.json).toHaveBeenCalledWith({
      ratings: { 603: 9 },
      reviews: { 603: 'Erinomainen elokuva.' },
    })
  })
})

describe('setRating', () => {
  it('save', async () => {
    const res = await rate('603', 4)

    expect(saveRating).toHaveBeenCalledWith({
      userId: 7,
      tmdbId: 603,
      rating: 4,
      visibility: 'private',
      groupIds: [],
      review: '',
    })
    expect(res.status).toHaveBeenCalledWith(200)
  })

  it('saves review text', async () => {
    const res = await rate('603', 5, {
      visibility: 'public',
      review: '  Hyvä elokuva, hyvä tarina.  ',
    })

    expect(saveRating).toHaveBeenCalledWith({
      userId: 7,
      tmdbId: 603,
      rating: 5,
      visibility: 'public',
      groupIds: [],
      review: 'Hyvä elokuva, hyvä tarina.',
    })
    expect(res.json).toHaveBeenCalledWith({
      rating: 5,
      visibility: 'public',
      review: 'Hyvä elokuva, hyvä tarina.',
    })
  })

  it('rejects a review over 500 words', async () => {
    const res = await rate('603', 5, {
      visibility: 'private',
      review: Array.from({ length: 501 }, (_, index) => `sana${index}`).join(' '),
    })

    expect(res.status).toHaveBeenCalledWith(400)
    expect(saveRating).not.toHaveBeenCalled()
  })

  it('invalid rating', async () => {
    // alle 1, yli 5 tai 0 niin ei tallennu
    const zero = await rate('603', 0)
    const tooHigh = await rate('603', 6)
    const text = await rate('603', '5')

    expect(zero.status).toHaveBeenCalledWith(400)
    expect(tooHigh.status).toHaveBeenCalledWith(400)
    expect(text.status).toHaveBeenCalledWith(400)
    expect(saveRating).not.toHaveBeenCalled()
  })

  it('invalid id', async () => {
    const res = await rate('abc', 5)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(saveRating).not.toHaveBeenCalled()
  })

  it('invalid visibility', async () => {
    const missing = await rate('603', 4, {})
    const unknown = await rate('603', 4, { visibility: 'friends' })

    expect(missing.status).toHaveBeenCalledWith(400)
    expect(unknown.status).toHaveBeenCalledWith(400)
    expect(saveRating).not.toHaveBeenCalled()
  })
})

describe('setRating groups', () => {
  it('group needs groups', async () => {
    const res = await rate('603', 4, { visibility: 'group', groupIds: [] })

    expect(res.status).toHaveBeenCalledWith(400)
    expect(saveRating).not.toHaveBeenCalled()
  })

  it('group member only', async () => {
    findMembership.mockResolvedValueOnce({ role: 'member' }).mockResolvedValueOnce(null)

    const res = await rate('603', 4, { visibility: 'group', groupIds: [1, 2] })

    expect(res.status).toHaveBeenCalledWith(403)
    expect(saveRating).not.toHaveBeenCalled()
  })

  it('save to groups', async () => {
    findMembership.mockResolvedValue({ role: 'member' })

    const res = await rate('603', 4, { visibility: 'group', groupIds: ['1', 2] })

    expect(saveRating).toHaveBeenCalledWith({
      userId: 7,
      tmdbId: 603,
      rating: 4,
      visibility: 'group',
      groupIds: [1, 2],
      review: '',
    })
    expect(res.status).toHaveBeenCalledWith(200)
  })
})

describe('getMovieReviews', () => {
  it('reviews', async () => {
    const reviews = [{
      username: 'matti',
      rating: 4,
      review: 'Hyvä elokuva.',
      createdAt: '2026-12-14',
    }]
    findReviewsByMovie.mockResolvedValue(reviews)

    const res = await run(getMovieReviews, { params: { id: '603' } })

    expect(findReviewsByMovie).toHaveBeenCalledWith(603, null)
    expect(res.json).toHaveBeenCalledWith({ reviews })
  })

  it('invalid id', async () => {
    const res = await run(getMovieReviews, { params: { id: 'abc' } })

    expect(res.status).toHaveBeenCalledWith(400)
    expect(findReviewsByMovie).not.toHaveBeenCalled()
  })
})

describe('getAverages', () => {
  it('averages', async () => {
    findAveragesByMovies.mockResolvedValue({})

    await run(getAverages, { query: { ids: '603,abc,604' }, user: { id: 7 } })

    expect(findAveragesByMovies).toHaveBeenCalledWith([603, 604], 7)
  })
})
