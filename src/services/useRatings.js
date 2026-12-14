import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { useAuth } from '../components/authContext.js'

// käyttäjän arvosanat
export function useRatings() {
  const { user } = useAuth()
  const [ratings, setRatings] = useState({})
  const [reviews, setReviews] = useState({})

  useEffect(() => {
    let cancelled = false

    api('/ratings')
      .then((data) => {
        if (!cancelled) {
          setRatings(data.ratings)
          setReviews(data.reviews ?? {})
        }
      })
      .catch(() => {
        // ei kirjautunut / virhe
        if (!cancelled) {
          setRatings({})
          setReviews({})
        }
      })

    return () => {
      cancelled = true
    }
  }, [user])

  async function rate(tmdbId, rating, visibility, groupIds, review = '') {
    await api(`/ratings/${tmdbId}`, {
      method: 'PUT',
      body: { rating, visibility, groupIds, review },
    })
    setRatings((current) => ({ ...current, [tmdbId]: rating }))
    setReviews((current) => ({ ...current, [tmdbId]: review }))
  }

  return {
    ratings: user ? ratings : {},
    reviews: user ? reviews : {},
    rate,
  }
}
