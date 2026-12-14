import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { api } from '../../api.js'
import './MoviePreview.css'

const imageUrl = (path, size) => `https://image.tmdb.org/t/p/${size}${path}`

export default function MoviePreview({ movieId, onClose }) {
  const [movie, setMovie] = useState(null)
  const [error, setError] = useState('')
  const [image, setImage] = useState(null)
  const [showTrailer, setShowTrailer] = useState(false)
  const [reviews, setReviews] = useState([])

  useEffect(() => {
    let cancelled = false

    api(`/movies/${movieId}`)
      .then((data) => {
        if (!cancelled) setMovie(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })

    api(`/movies/${movieId}/reviews`)
      .then((data) => {
        if (!cancelled) setReviews(data.reviews)
      })
      .catch(() => {
        if (!cancelled) setReviews([])
      })

    return () => {
      cancelled = true
    }
  }, [movieId])

  useEffect(() => {
    document.body.classList.add('modal-open')

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.classList.remove('modal-open')
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  const year = movie?.releaseDate?.slice(0, 4)
  const mainImage = image ?? movie?.backdropPath

  return createPortal(
    <>
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby="movie-preview-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose()
        }}
      >
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title fs-5" id="movie-preview-title">
                {movie ? movie.title : 'Elokuva'}
                {year && <span className="text-muted fs-6 ms-2">{year}</span>}
              </h2>
              <button type="button" className="btn-close" aria-label="Sulje" onClick={onClose} autoFocus></button>
            </div>

            <div className="modal-body">
              {error && <p className="alert alert-danger mb-0" role="alert">{error}</p>}

              {!movie && !error && (
                <div className="text-center text-muted py-5">
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Ladataan…
                </div>
              )}

              {movie && (
                <>
                  {showTrailer && movie.trailerKey ? (
                    <div className="ratio ratio-16x9 mb-3">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${movie.trailerKey}?autoplay=1`}
                        title={`${movie.title} traileri`}
                        allow="autoplay; encrypted-media; fullscreen"
                        allowFullScreen
                      ></iframe>
                    </div>
                  ) : (
                    mainImage && (
                      <img
                        className="img-fluid rounded mb-3 movie-preview-backdrop"
                        src={imageUrl(mainImage, 'w780')}
                        alt={movie.title}
                      />
                    )
                  )}

                  {movie.backdrops.length > 0 && (
                    <div className="d-flex gap-2 mb-3 movie-preview-thumbs">
                      {movie.backdrops.map((path) => (
                        <button
                          key={path}
                          type="button"
                          className="movie-preview-thumb"
                          onClick={() => {
                            setImage(path)
                            setShowTrailer(false)
                          }}
                        >
                          <img src={imageUrl(path, 'w300')} alt="" loading="lazy" />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="row g-3">
                    {movie.posterPath && (
                      <div className="col-4 col-md-3">
                        <img
                          className="img-fluid rounded"
                          src={imageUrl(movie.posterPath, 'w342')}
                          alt={`${movie.title} juliste`}
                        />
                      </div>
                    )}

                    <div className="col">
                      {movie.tagline && <p className="fst-italic text-muted">{movie.tagline}</p>}

                      <p className="small text-muted">
                        {movie.genres.join(', ')}
                        {movie.runtime > 0 && ` · ${movie.runtime} min`}
                      </p>

                      <p>{movie.overview || 'Kuvausta ei ole saatavilla.'}</p>

                      {movie.trailerKey && !showTrailer && (
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowTrailer(true)}>
                          <i className="bi bi-play-fill"></i> Katso traileri
                        </button>
                      )}
                    </div>
                  </div>

                  <h3 className="h6 mt-4">Arvostelut</h3>
                  {reviews.length === 0 ? (
                    <p className="text-muted small mb-0">Ei vielä arvosteluja.</p>
                  ) : (
                    <ul className="list-group list-group-flush">
                      {reviews.map((review, index) => (
                        <li key={index} className="list-group-item px-0">
                          <div className="d-flex justify-content-between gap-3">
                            <span>{review.username}</span>
                            <span className="text-muted small text-nowrap">
                              <i className="bi bi-star-fill text-warning"></i> {review.rating}/5
                              <span className="ms-2">{new Date(review.createdAt).toLocaleDateString('fi-FI')}</span>
                            </span>
                          </div>
                          {review.review && (
                            <p className="small text-break mt-2 mb-0">{review.review}</p>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="modal-backdrop fade show" onClick={onClose}></div>
    </>,
    document.body
  )
}
