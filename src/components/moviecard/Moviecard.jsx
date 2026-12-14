import { useAuth } from '../authContext.js'
import AddToListButton from './AddToListButton.jsx'
import RemoveFromListButton from './RemoveFromListButton.jsx'
import './Moviecard.css'

function MoviePoster({ movie, row }) {
  if (!movie.posterPath) {
    return (
      <div className={row ? 'movie-row-poster movie-no-poster' : 'movie-no-poster'}>
        Ei julistetta
      </div>
    )
  }

  return (
    <img
      className={row ? 'movie-row-poster' : 'card-img-top'}
      src={`https://image.tmdb.org/t/p/w500${movie.posterPath}`}
      alt={movie.title}
      loading="lazy"
    />
  )
}

// käyttäjän oma arvosana
function MovieRating({ rating, className }) {
  if (rating === undefined) return null

  return (
    <span className={className}>
      <i className="bi bi-star-fill text-warning"></i> {rating}/5
    </span>
  )
}

const STARS = [1, 2, 3, 4, 5]

function MovieRatingInput({ tmdbId, rating, onRate }) {
  return (
    <span className="movie-rating-input" role="group" aria-label="Arvosana">
      {STARS.map((star) => (
        <button
          key={star}
          type="button"
          className="movie-rating-star"
          aria-label={`${star} tähteä`}
          title={`${star} tähteä`}
          onClick={() => onRate(tmdbId, star)}
        >
          <i className={`bi ${star <= (rating ?? 0) ? 'bi-star-fill text-warning' : 'bi-star'}`}></i>
        </button>
      ))}
    </span>
  )
}

function MovieRowContent({ movie, rating, onRate }) {
  const year = movie.releaseDate?.slice(0, 4)

  return (
    <>
      <MoviePoster movie={movie} row />
      <div className="card-body movie-row-body">
        <h5 className="card-title fs-6 mb-1">{movie.title}</h5>
        <p className="card-text small text-muted mb-0">
          {year}
          {onRate ? (
            <MovieRatingInput tmdbId={movie.id} rating={rating} onRate={onRate} />
          ) : (
            <MovieRating rating={rating} className="ms-2" />
          )}
        </p>
        {movie.overview && (
          <p className="movie-row-overview small text-muted mb-0 mt-2">{movie.overview}</p>
        )}
      </div>
    </>
  )
}

// julkinen ja ryhmien keskiarvo
function MovieAverage({ average }) {
  if (!average) return null

  const { public: all, group } = average

  return (
    <p className="card-text small text-muted mb-0">
      {all.count > 0 && (
        <span><i className="bi bi-star-fill text-warning"></i> {all.avg} ({all.count})</span>
      )}
      {group.count > 0 && (
        <span className="ms-2"><i className="bi bi-people-fill"></i> {group.avg} ({group.count})</span>
      )}
    </p>
  )
}

function MovieCardContent({ movie, rating, average }) {
  const year = movie.releaseDate?.slice(0, 4)

  return (
    <>
      <MoviePoster movie={movie} />
      <div className="card-body">
        <h5 className="card-title fs-6">{movie.title}</h5>
        <p className="card-text small text-muted mb-0">
          {year}
          <MovieRating rating={rating} className="float-end" />
        </p>
        <MovieAverage average={average} />
      </div>
    </>
  )
}

export default function MovieCard({ movie, listId, listName, onRemoved, rating, average, onRate, onSelect, variant = 'card', showActions = true }) {
  const { user } = useAuth()
  const isRow = variant === 'row'
  const content = isRow
    ? <MovieRowContent movie={movie} rating={rating} onRate={onRate} />
    : <MovieCardContent movie={movie} rating={rating} average={average} />

  return (
    <div className={`card movie-card border-0 shadow-sm${isRow ? ' movie-card--row' : ' h-100'}`}>
      {showActions && user && (listId ? (
        <RemoveFromListButton
          movie={movie}
          listId={listId}
          listName={listName}
          onRemoved={onRemoved}
        />
      ) : (
        <AddToListButton movie={movie} />
      ))}
      {onSelect ? (
        <button type="button" className="movie-card-open" onClick={() => onSelect(movie)}>
          {content}
        </button>
      ) : content}
    </div>
  )
}
