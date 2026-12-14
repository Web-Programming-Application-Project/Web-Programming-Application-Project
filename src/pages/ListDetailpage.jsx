import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api.js'
import MovieCard from '../components/moviecard/Moviecard.jsx'
import RatingDialog from '../components/moviecard/RatingDialog.jsx'
import ShareListButton from '../components/list/ShareListButton.jsx'
import { useRatings } from '../services/useRatings.js'

const backLink = (list) => (
  list?.groupId
    ? { to: `/groups/${list.groupId}`, label: 'Takaisin ryhmään' }
    : { to: '/lists', label: 'Omat listat' }
)

export default function ListDetailpage() {
  const { id } = useParams()
  const { ratings, reviews, rate } = useRatings()
  const [result, setResult] = useState({ list: null, movies: [], loading: true, error: '' })
  const [pending, setPending] = useState(null)

  useEffect(() => {
    let cancelled = false

    setResult((current) => ({ ...current, loading: true, error: '' }))

    api(`/lists/${id}`)
      .then((data) => {
        if (!cancelled) {
          setResult({ list: data.list, movies: data.movies ?? [], loading: false, error: '' })
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setResult({ list: null, movies: [], loading: false, error: err.message })
        }
      })

    return () => {
      cancelled = true
    }
  }, [id])

  const { list, movies, loading, error } = result
  const back = backLink(list)

  function handleRemoved(tmdbId) {
    setResult((current) => ({
      ...current,
      movies: current.movies.filter((movie) => movie.id !== tmdbId)
    }))
  }

  function handleRate(tmdbId, value) {
    setPending({ movie: movies.find((movie) => movie.id === tmdbId), rating: value })
  }

  return (
    <div className="container py-4">
      <Link to={back.to} className="small text-decoration-none">
        <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>
        {back.label}
      </Link>

      {loading ? (
        <div className="text-center text-muted py-5">
          <div className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></div>
          Ladataan listaa…
        </div>
      ) : error ? (
        <p className="alert alert-danger mt-4" role="alert">{error}</p>
      ) : (
        <>
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mt-3 mb-4">
            <div>
              <h1 className="h3 mb-1">{list.name}</h1>
              <p className="text-muted mb-0">{movies.length} elokuvaa</p>
            </div>
            <ShareListButton listId={list.id} />
          </div>

          {movies.length === 0 ? (
            <p className="text-muted">
              Lista on tyhjä. Lisää elokuvia etusivun tai haun plussapainikkeella.
            </p>
          ) : (
            <div className="d-flex flex-column gap-2 mb-4">
              {movies.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  listId={list.id}
                  listName={list.name}
                  onRemoved={handleRemoved}
                  rating={ratings[movie.id]}
                  onRate={handleRate}
                  variant="row"
                />
              ))}
            </div>
          )}
        </>
      )}

      {pending && (
        <RatingDialog
          movie={pending.movie}
          rating={pending.rating}
          initialReview={reviews[pending.movie.id] ?? ''}
          onSave={(visibility, groupIds, review) =>
            rate(pending.movie.id, pending.rating, visibility, groupIds, review)
          }
          onClose={() => setPending(null)}
        />
      )}
    </div>
  )
}
