import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api.js'
import MovieCard from '../components/moviecard/Moviecard.jsx'

export default function SharedListpage() {
  const { token } = useParams()
  const [result, setResult] = useState({ list: null, movies: [], loading: true, error: '' })

  useEffect(() => {
    let cancelled = false

    setResult({ list: null, movies: [], loading: true, error: '' })

    api(`/shared/${encodeURIComponent(token)}`)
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
  }, [token])

  const { list, movies, loading, error } = result

  if (loading) {
    return (
      <div className="container py-4">
        <div className="text-center text-muted py-5">
          <div className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></div>
          Ladataan listaa…
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container py-4 text-center">
        <p className="alert alert-danger mt-4" role="alert">{error}</p>
        <Link to="/" className="btn btn-outline-secondary btn-sm">
          Siirry etusivulle
        </Link>
      </div>
    )
  }

  return (
    <div className="container py-4">
      <p className="text-muted small mb-1">Jaettu lista · vain katselu</p>
      <h1 className="h3 mb-1">{list.name}</h1>
      <p className="text-muted mb-4">{movies.length} elokuvaa</p>

      {movies.length === 0 ? (
        <p className="text-muted">Lista on tyhjä.</p>
      ) : (
        <div className="d-flex flex-column gap-2 mb-4">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} variant="row" showActions={false} />
          ))}
        </div>
      )}
    </div>
  )
}
