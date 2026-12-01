import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../../api/models/Rating.js', () => ({
  findRatingsByUser: vi.fn(),
  saveRating: vi.fn(),
}))

import { findRatingsByUser, saveRating } from '../../../api/models/Rating.js'
import {
  getRatings,
  setRating,
} from '../../../api/controllers/RatingController.js'

const run = async (handler, req) => {
  const res = { status: vi.fn().mockReturnThis(), json: vi.fn() }
  await handler(req, res, vi.fn())
  return res
}

const rate = (tmdbId, rating) =>
  run(setRating, { params: { tmdbId }, body: { rating }, user: { id: 7 } })

beforeEach(() => {
  vi.resetAllMocks()
})

describe('getRatings', () => {
  it('ratings', async () => {
    findRatingsByUser.mockResolvedValue({ 603: 9 })

    const res = await run(getRatings, { user: { id: 7 } })

    expect(res.json).toHaveBeenCalledWith({ ratings: { 603: 9 } })
  })
})

describe('setRating', () => {
  it('save', async () => {
    const res = await rate('603', 4)

    expect(saveRating).toHaveBeenCalledWith({
      userId: 7,
      tmdbId: 603,
      rating: 4,
    })
    expect(res.status).toHaveBeenCalledWith(200)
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
})
