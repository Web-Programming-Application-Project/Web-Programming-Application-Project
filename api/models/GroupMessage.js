import { pool } from './db.js'

const toMessage = (row) =>
  row
    ? {
      id: row.id,
      groupId: row.group_id,
      userId: row.user_id,
      username: row.username,
      content: row.content,
      createdAt: row.created_at
    }
    : null

const findGroupMessages = async (groupId, { before = null, limit = 50 } = {}) => {
  const result = await pool.query(
    `SELECT m.id, m.group_id, m.user_id, u.username, m.content, m.created_at
     FROM group_messages m
     JOIN users u ON u.id = m.user_id
     WHERE m.group_id = $1
       AND ($2::bigint IS NULL OR m.id < $2)
     ORDER BY m.id DESC
     LIMIT $3`,
    [groupId, before, limit]
  )
  // Kysely palauttaa uusimmat ensin, mutta käyttöliittymä näyttää viestit vanhimmasta uusimpaan.
  return result.rows.map(toMessage).reverse()
}

const createGroupMessage = async ({ groupId, userId, content }) => {
  const result = await pool.query(
    `WITH inserted AS (
       INSERT INTO group_messages (group_id, user_id, content)
       VALUES ($1, $2, $3)
       RETURNING id, group_id, user_id, content, created_at
     )
     SELECT inserted.id, inserted.group_id, inserted.user_id, u.username,
            inserted.content, inserted.created_at
     FROM inserted
     JOIN users u ON u.id = inserted.user_id`,
    [groupId, userId, content]
  )
  return toMessage(result.rows[0])
}

export { findGroupMessages, createGroupMessage }
