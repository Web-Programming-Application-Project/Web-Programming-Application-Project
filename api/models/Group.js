import { pool } from './db.js'

// Kyselyissä groups alias g ja group_members alias gm, jotta joinissa sarakkeet ovat yksiselitteisiä.
const COLUMNS = 'g.id, g.name, g.owner_id, g.is_public, g.created_at'

const toGroup = (row) =>
  row
    ? {
      id: row.id,
      name: row.name,
      ownerId: row.owner_id,
      isPublic: row.is_public,
      memberCount: Number(row.member_count ?? 0),
      createdAt: row.created_at
    }
    : null

const toMembership = (row) =>
  row
    ? {
      groupId: row.group_id,
      userId: row.user_id,
      role: row.role,
      joinedAt: row.joined_at
    }
    : null

const toJoinRequest = (row) =>
  row
    ? {
      id: row.id,
      groupId: row.group_id,
      userId: row.user_id,
      username: row.username,
      status: row.status,
      createdAt: row.created_at
    }
    : null

const createGroup = async ({ ownerId, name, isPublic }) => {
  const result = await pool.query(
    `WITH new_group AS (
       INSERT INTO groups (owner_id, name, is_public)
       VALUES ($1, $2, $3)
       RETURNING id, name, owner_id, is_public, created_at
     ), new_member AS (
       INSERT INTO group_members (group_id, user_id, role)
       SELECT id, $1, 'admin' FROM new_group
     )
     SELECT id, name, owner_id, is_public, created_at, 1 AS member_count
     FROM new_group`,
    [ownerId, name, isPublic]
  )
  return toGroup(result.rows[0])
}

const findGroups = async (userId = null) => {
  const result = await pool.query(
    `SELECT ${COLUMNS},
            COUNT(gm.user_id)::int AS member_count,
            EXISTS (
              SELECT 1 FROM group_members own
              WHERE own.group_id = g.id AND own.user_id = $1
            ) AS is_member
     FROM groups g
     LEFT JOIN group_members gm ON gm.group_id = g.id
     WHERE g.is_public = TRUE
        OR EXISTS (
          SELECT 1 FROM group_members own
          WHERE own.group_id = g.id AND own.user_id = $1
        )
     GROUP BY g.id
     ORDER BY g.created_at DESC, g.id DESC`,
    [userId]
  )
  return result.rows.map((row) => ({ ...toGroup(row), isMember: row.is_member }))
}

const findGroupById = async (id) => {
  const result = await pool.query(
    `SELECT ${COLUMNS}, COUNT(gm.user_id)::int AS member_count
     FROM groups g
     LEFT JOIN group_members gm ON gm.group_id = g.id
     WHERE g.id = $1
     GROUP BY g.id`,
    [id]
  )
  return toGroup(result.rows[0])
}

const findMembership = async (groupId, userId) => {
  const result = await pool.query(
    `SELECT group_id, user_id, role, joined_at
     FROM group_members
     WHERE group_id = $1 AND user_id = $2`,
    [groupId, userId]
  )
  return toMembership(result.rows[0])
}

const findGroupMembers = async (groupId) => {
  const result = await pool.query(
    `SELECT u.id, u.username, gm.role, gm.joined_at
     FROM group_members gm
     JOIN users u ON u.id = gm.user_id
     WHERE gm.group_id = $1
     ORDER BY (gm.role = 'admin') DESC, u.username ASC`,
    [groupId]
  )
  return result.rows.map((row) => ({
    id: row.id,
    username: row.username,
    role: row.role,
    joinedAt: row.joined_at
  }))
}

const createJoinRequest = async ({ groupId, userId }) => {
  const result = await pool.query(
    `INSERT INTO group_join_requests (group_id, user_id)
     VALUES ($1, $2)
     ON CONFLICT (group_id, user_id) DO UPDATE
       SET status = 'pending', created_at = now()
       WHERE group_join_requests.status = 'rejected'
     RETURNING id, group_id, user_id, status, created_at`,
    [groupId, userId]
  )
  return { created: result.rowCount > 0, request: toJoinRequest(result.rows[0]) }
}

const findJoinRequest = async (groupId, userId) => {
  const result = await pool.query(
    `SELECT id, group_id, user_id, status, created_at
     FROM group_join_requests
     WHERE group_id = $1 AND user_id = $2`,
    [groupId, userId]
  )
  return toJoinRequest(result.rows[0])
}

const findJoinRequests = async (groupId) => {
  const result = await pool.query(
    `SELECT r.id, r.group_id, r.user_id, r.status, r.created_at, u.username
     FROM group_join_requests r
     JOIN users u ON u.id = r.user_id
     WHERE r.group_id = $1 AND r.status = 'pending'
     ORDER BY r.created_at ASC, r.id ASC`,
    [groupId]
  )
  return result.rows.map(toJoinRequest)
}

const updateJoinRequest = async ({ groupId, userId, status }) => {
  const result = await pool.query(
    `WITH updated AS (
       UPDATE group_join_requests
       SET status = $3
       WHERE group_id = $1 AND user_id = $2 AND status = 'pending'
       RETURNING group_id, user_id, status
     ), added AS (
       INSERT INTO group_members (group_id, user_id, role)
       SELECT group_id, user_id, 'member' FROM updated WHERE status = 'approved'
       ON CONFLICT (group_id, user_id) DO NOTHING
     )
     SELECT group_id, user_id, status FROM updated`,
    [groupId, userId, status]
  )
  return { updated: result.rowCount > 0, request: toJoinRequest(result.rows[0]) }
}

const removeMember = async ({ groupId, userId }) => {
  const result = await pool.query(
    `DELETE FROM group_members
     WHERE group_id = $1 AND user_id = $2
     RETURNING group_id, user_id`,
    [groupId, userId]
  )
  return { removed: result.rowCount > 0 }
}

const promoteMember = async ({ groupId, userId }) => {
  const result = await pool.query(
    `UPDATE group_members
     SET role = 'admin'
     WHERE group_id = $1 AND user_id = $2 AND role = 'member'
     RETURNING group_id, user_id, role, joined_at`,
    [groupId, userId]
  )
  return { promoted: result.rowCount > 0, membership: toMembership(result.rows[0]) }
}

const renameGroup = async ({ groupId, name }) => {
  const result = await pool.query(
    `WITH updated AS (
       UPDATE groups
       SET name = $2
       WHERE id = $1
       RETURNING id, name, owner_id, is_public, created_at
     )
     SELECT id, name, owner_id, is_public, created_at,
            (SELECT COUNT(*)::int FROM group_members WHERE group_id = updated.id) AS member_count
     FROM updated`,
    [groupId, name]
  )
  return toGroup(result.rows[0])
}

const deleteGroup = async (groupId) => {
  const result = await pool.query(
    `DELETE FROM groups
     WHERE id = $1
     RETURNING id`,
    [groupId]
  )
  return { deleted: result.rowCount > 0 }
}

const countAdmins = async (groupId) => {
  const result = await pool.query(
    `SELECT COUNT(*)::int AS count
     FROM group_members
     WHERE group_id = $1 AND role = 'admin'`,
    [groupId]
  )
  return result.rows[0]?.count ?? 0
}

export {
  createGroup,
  findGroups,
  findGroupById,
  findMembership,
  findGroupMembers,
  createJoinRequest,
  findJoinRequest,
  findJoinRequests,
  updateJoinRequest,
  removeMember,
  promoteMember,
  renameGroup,
  deleteGroup,
  countAdmins
}
