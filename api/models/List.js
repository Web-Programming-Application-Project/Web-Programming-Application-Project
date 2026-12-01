import { pool } from './db.js'

const COLUMNS = 'id, owner_id, name, share_token, is_hidden, created_at'

const toList = (row) =>
  row
    ? {
      id: row.id,
      ownerId: row.owner_id,
      name: row.name,
      shareToken: row.share_token,
      isHidden: row.is_hidden,
      createdAt: row.created_at
    }
    : null

const createList = async ({ ownerId, name }) => {
  const result = await pool.query(
    `INSERT INTO lists (owner_id, name)
     VALUES ($1, $2)
     RETURNING ${COLUMNS}`,
    [ownerId, name]
  )
  return toList(result.rows[0])
}

const findListsByOwner = async (ownerId) => {
  const result = await pool.query(
    `SELECT ${COLUMNS}
     FROM lists
     WHERE owner_id = $1
     ORDER BY created_at DESC, id DESC`,
    [ownerId]
  )
  return result.rows.map(toList)
}

const findListById = async (id) => {
  const result = await pool.query(
    `SELECT ${COLUMNS} FROM lists WHERE id = $1`,
    [id]
  )
  return toList(result.rows[0])
}

const findListByShareToken = async (token) => {
  const result = await pool.query(
    `SELECT ${COLUMNS} FROM lists WHERE share_token = $1`,
    [token]
  )
  return toList(result.rows[0])
}

const setShareToken = async (id, token) => {
  const result = await pool.query(
    `UPDATE lists
     SET share_token = $2
     WHERE id = $1
     RETURNING ${COLUMNS}`,
    [id, token]
  )
  return toList(result.rows[0])
}

const findListItems = async (listId) => {
  const result = await pool.query(
    `SELECT m.tmdb_id, li.added_at
     FROM list_items li
     JOIN movies m on m.id = li.movie_id
     WHERE li.list_id = $1
     ORDER BY li.added_at DESC, li.id DESC`,
    [listId]
  )
  return result.rows.map((row) => ({ tmdbId: row.tmdb_id, addedAt: row.added_at }))
}

const upsertMovie = async (tmdbId) => {
  const result = await pool.query(
    `INSERT INTO movies (tmdb_id)
     Values ($1)
     ON CONFLICT (tmdb_id) DO UPDATE SET tmdb_id = EXCLUDED.tmdb_id
     RETURNING id`,
    [tmdbId]
  )
  return result.rows[0].id
}

const addListItem = async ({ listId, tmdbId }) => {
  const movieId = await upsertMovie(tmdbId)

  const itemResult = await pool.query(
    `INSERT INTO list_items (list_id, movie_id)
     VALUES ($1, $2)
     ON CONFLICT (list_id, movie_id) DO NOTHING
     RETURNING id`,
    [listId, movieId]
  )
  return {added: itemResult.rowCount > 0}
}

const removeListItem = async ({ listId, tmdbId }) => {
  const result = await pool.query(
    `DELETE FROM list_items li
     USING movies m
     WHERE li.movie_id = m.id
       AND li.list_id = $1
       AND m.tmdb_id = $2`,
    [listId, tmdbId]
  )
  return { removed: result.rowCount > 0 }
}

// siistin tänki

export {
  createList,
  findListsByOwner,
  findListById,
  findListByShareToken,
  setShareToken,
  findListItems,
  upsertMovie,
  addListItem,
  removeListItem,
}
