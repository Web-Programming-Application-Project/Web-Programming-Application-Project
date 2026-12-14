import { useEffect, useState } from 'react'
import { api } from '../api.js'
import { useAuth } from '../components/authContext.js'

// julkiset ja ryhmien keskiarvot
export function useAverages(movies) {
  const { user } = useAuth()
  const [averages, setAverages] = useState({})

  useEffect(() => {
    if (movies.length === 0) return

    let cancelled = false
    const ids = movies.map((movie) => movie.id).join(',')

    api(`/ratings/averages?ids=${ids}`)
      .then((data) => {
        if (!cancelled) setAverages(data.averages)
      })
      .catch(() => {
        if (!cancelled) setAverages({})
      })

    return () => {
      cancelled = true
    }
  }, [movies, user])

  return averages
}
