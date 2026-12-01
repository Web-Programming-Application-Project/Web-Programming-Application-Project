import { useAuth } from '../authContext.js'
import AddToListButton from './AddToListButton.jsx'
import MovieActionsMenu from './MovieActionsMenu.jsx'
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

function MovieRowContent({ movie }) {
  const year = movie.releaseDate?.slice(0, 4)

  return (
    <>
      <MoviePoster movie={movie} row />
      <div className="card-body movie-row-body">
        <h5 className="card-title fs-6 mb-1">{movie.title}</h5>
        <p className="card-text small text-muted mb-0">
          {year}
          {movie.voteAverage > 0 && (
            <span className="ms-2">
              <i className="bi bi-star-fill text-warning"></i> {movie.voteAverage.toFixed(1)}
            </span>
          )}
        </p>
        {movie.overview && (
          <p className="movie-row-overview small text-muted mb-0 mt-2">{movie.overview}</p>
        )}
      </div>
    </>
  )
}

function MovieCardContent({ movie }) {
  const year = movie.releaseDate?.slice(0, 4)

  return (
    <>
      <MoviePoster movie={movie} />
      <div className="card-body">
        <h5 className="card-title fs-6">{movie.title}</h5>
        <p className="card-text small text-muted mb-0">
          {year}
          {movie.voteAverage > 0 && (
            <span className="float-end">
              <i className="bi bi-star-fill text-warning"></i> {movie.voteAverage.toFixed(1)}
            </span>
          )}
        </p>
      </div>
    </>
  )
}

export default function MovieCard({ movie, listId, listName, onRemoved, onSelect, variant = 'card', showActions = true }) {
  const { user } = useAuth()
  const isRow = variant === 'row'
  const content = isRow ? <MovieRowContent movie={movie} /> : <MovieCardContent movie={movie} />

  return (
    <div className={`card movie-card border-0 shadow-sm${isRow ? ' movie-card--row' : ' h-100'}`}>
      {showActions && user && (listId ? (
        <MovieActionsMenu movie={movie} listId={listId} listName={listName} onRemoved={onRemoved} />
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
