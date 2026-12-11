import { pool } from './db.js'

const COLUMNS = 'id, owner_id, name, share_token, is_hidden, created_at, group_id'

const toList = (row) =>
  row
    ? {
      id: row.id,
      ownerId: row.owner_id,
      name: row.name,
      shareToken: row.share_token,
      isHidden: row.is_hidden,
      createdAt: row.created_at,
      groupId: row.group_id
    }
    : null

const createList = async ({ ownerId, name, groupId }) => {
  const result = await pool.query(
    `INSERT INTO lists (owner_id, name, group_id)
     VALUES ($1, $2, $3)
     RETURNING ${COLUMNS}`,
    [ownerId, name, groupId ?? null]
  )
  return toList(result.rows[0])
}

// Ryhmän nimi palautetaan listan mukana, jotta käyttöliittymä voi ryhmitellä ryhmälistat
const toAccessibleList = (row) => {
  const list = toList(row)
  if (!list) return null
  return row.group_name ? { ...list, groupName: row.group_name } : list
}

// Lista palautetaan myös ryhmän listana: kyseisen ryhmän jäsenet voivat katsoa ja muokata listaa
const findAccessibleLists = async (userId) => {
  const result = await pool.query(
    `SELECT l.id, l.owner_id, l.name, l.share_token, l.is_hidden, l.created_at, l.group_id,
            g.name AS group_name
     FROM lists l
     LEFT JOIN groups g ON g.id = l.group_id
     WHERE l.owner_id = $1
        OR l.group_id IN (SELECT group_id FROM group_members WHERE user_id = $1)
     ORDER BY l.created_at DESC, l.id DESC`,
    [userId]
  )
  return result.rows.map(toAccessibleList)
}

// Ryhmän listat: ryhmän jäsenet voivat nähdä ja muokata listoja, joita ryhmälle on luotu
const findListsByGroup = async (groupId) => {
  const result = await pool.query(
    `SELECT ${COLUMNS}
     FROM lists
     WHERE group_id = $1
     ORDER BY created_at DESC, id DESC`,
    [groupId]
  )
  return result.rows.map(toList)
}

// Yksittäinen lista, jonka saatavuus tarkistetaan käyttäjän omistajuudesta
// tai ryhmän jäsenyydestä (lista kuuluu kyseiseen ryhmään)
const findAccessibleList = async (id, userId) => {
  const result = await pool.query(
    `SELECT ${COLUMNS}
     FROM lists
     WHERE id = $1
       AND (owner_id = $2 OR group_id IN (SELECT group_id FROM group_members WHERE user_id = $2))`,
    [id, userId]
  )
  return toList(result.rows[0])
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

export {
  createList,
  findAccessibleLists,
  findListsByGroup,
  findAccessibleList,
  findListById,
  findListByShareToken,
  setShareToken,
  findListItems,
  upsertMovie,
  addListItem,
  removeListItem,
}
