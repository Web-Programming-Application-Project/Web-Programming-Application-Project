import { pool } from './db.js'
import { upsertMovie } from './List.js'

// käyttäjän arvosanat tmdb idllä
const findRatingsByUser = async (userId) => {
  const result = await pool.query(
    `SELECT m.tmdb_id, r.rating
     FROM ratings r
     JOIN movies m ON m.id = r.movie_id
     WHERE r.user_id = $1`,
    [userId],
  )
  return Object.fromEntries(
    result.rows.map((row) => [row.tmdb_id, row.rating]),
  )
}

const saveRating = async ({ userId, tmdbId, rating }) => {
  const movieId = await upsertMovie(tmdbId)

  await pool.query(
    `INSERT INTO ratings (user_id, movie_id, rating)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id, movie_id) DO UPDATE SET rating = EXCLUDED.rating`,
    [userId, movieId, rating],
  )
}

export { findRatingsByUser, saveRating }
