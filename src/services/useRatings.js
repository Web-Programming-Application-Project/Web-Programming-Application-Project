import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { useAuth } from '../components/authContext.js'

// käyttäjän arvosanat
export function useRatings() {
  const { user } = useAuth()
  const [ratings, setRatings] = useState({})

  useEffect(() => {
    let cancelled = false

    api('/ratings')
      .then((data) => {
        if (!cancelled) setRatings(data.ratings)
      })
      .catch(() => {
        // ei kirjautunut / virhe
        if (!cancelled) setRatings({})
      })

    return () => {
      cancelled = true
    }
  }, [user])

  async function rate(tmdbId, rating, visibility, groupIds) {
    await api(`/ratings/${tmdbId}`, {
      method: 'PUT',
      body: { rating, visibility, groupIds },
    })
    setRatings((current) => ({ ...current, [tmdbId]: rating }))
  }

  return { ratings: user ? ratings : {}, rate }
}
