import { pool } from './db.js'
import { upsertMovie } from './List.js'

// ryhmäarvosana näkyy, jos katsoja on jossain valitussa ryhmässä
const GROUP_VISIBLE = `r.visibility = 'group' AND EXISTS (
  SELECT 1 FROM rating_groups rg
  JOIN group_members gm ON gm.group_id = rg.group_id
  WHERE rg.user_id = r.user_id AND rg.movie_id = r.movie_id AND gm.user_id = $2
)`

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

// käyttäjän omat arvostelutekstit tmdb idllä
const findReviewTextsByUser = async (userId) => {
  const result = await pool.query(
    `SELECT m.tmdb_id, r.review
     FROM ratings r
     JOIN movies m ON m.id = r.movie_id
     WHERE r.user_id = $1 AND r.review IS NOT NULL AND btrim(r.review) <> ''`,
    [userId],
  )
  return Object.fromEntries(
    result.rows.map((row) => [row.tmdb_id, row.review]),
  )
}

const saveRating = async ({ userId, tmdbId, rating, visibility, groupIds, review }) => {
  const movieId = await upsertMovie(tmdbId)

  await pool.query(
    `INSERT INTO ratings (user_id, movie_id, rating, visibility, review)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (user_id, movie_id)
     DO UPDATE SET rating = EXCLUDED.rating,
                   visibility = EXCLUDED.visibility,
                   review = EXCLUDED.review`,
    [userId, movieId, rating, visibility, review || null],
  )

  await pool.query(
    'DELETE FROM rating_groups WHERE user_id = $1 AND movie_id = $2',
    [userId, movieId],
  )

  await pool.query(
    `INSERT INTO rating_groups (user_id, movie_id, group_id)
     SELECT $1, $2, UNNEST($3::bigint[])`,
    [userId, movieId, visibility === 'group' ? groupIds : []],
  )
}

// julkiset arvostelut + ryhmät joissa katsoja on mukana
const findReviewsByMovie = async (tmdbId, viewerId = null) => {
  const result = await pool.query(
    `SELECT u.username, r.rating, r.review, r.created_at
     FROM ratings r
     JOIN users u ON u.id = r.user_id
     JOIN movies m ON m.id = r.movie_id
     WHERE m.tmdb_id = $1
       AND (r.visibility = 'public' OR (${GROUP_VISIBLE}))
     ORDER BY r.created_at DESC`,
    [tmdbId, viewerId],
  )
  return result.rows.map((row) => ({
    username: row.username,
    rating: row.rating,
    review: row.review ?? '',
    createdAt: row.created_at,
  }))
}

const toAverage = (avg, count) => ({ avg: Number(avg ?? 0), count })

const findAveragesByMovies = async (tmdbIds, viewerId = null) => {
  const result = await pool.query(
    `SELECT m.tmdb_id,
            ROUND(AVG(r.rating) FILTER (WHERE r.visibility = 'public'), 1) AS public_avg,
            (COUNT(*) FILTER (WHERE r.visibility = 'public'))::int AS public_count,
            ROUND(AVG(r.rating) FILTER (WHERE ${GROUP_VISIBLE}), 1) AS group_avg,
            (COUNT(*) FILTER (WHERE ${GROUP_VISIBLE}))::int AS group_count
     FROM ratings r
     JOIN movies m ON m.id = r.movie_id
     WHERE m.tmdb_id = ANY($1::int[])
     GROUP BY m.tmdb_id`,
    [tmdbIds, viewerId],
  )
  return Object.fromEntries(
    result.rows.map((row) => [
      row.tmdb_id,
      {
        public: toAverage(row.public_avg, row.public_count),
        group: toAverage(row.group_avg, row.group_count),
      },
    ]),
  )
}

export {
  findRatingsByUser,
  findReviewTextsByUser,
  saveRating,
  findReviewsByMovie,
  findAveragesByMovies,
}
