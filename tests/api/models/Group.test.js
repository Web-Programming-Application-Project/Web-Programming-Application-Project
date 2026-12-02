import { beforeEach, describe, expect, it, vi } from 'vitest'

const { query } = vi.hoisted(() => ({ query: vi.fn() }))

vi.mock('../../../api/models/db.js', () => ({
  pool: { query }
}))

import {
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
  countAdmins
} from '../../../api/models/Group.js'

beforeEach(() => {
  query.mockReset()
})

describe('createGroup', () => {
  it('inserts the group and its admin membership', async () => {
    query.mockResolvedValue({
      rows: [{
        id: '1',
        name: 'Lokakuvat',
        owner_id: '7',
        is_public: true,
        created_at: '2026-12-02T10:00:00.000Z',
        member_count: 1
      }]
    })

    const group = await createGroup({ ownerId: '7', name: 'Lokakuvat', isPublic: true })

    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO groups'),
      ['7', 'Lokakuvat', true]
    )
    expect(group).toEqual({
      id: '1',
      name: 'Lokakuvat',
      ownerId: '7',
      isPublic: true,
      memberCount: 1,
      createdAt: '2026-12-02T10:00:00.000Z'
    })
  })
})

describe('findGroups', () => {
  it('returns public groups and marks membership', async () => {
    query.mockResolvedValue({
      rows: [{
        id: '1',
        name: 'Lokakuvat',
        owner_id: '7',
        is_public: true,
        created_at: '2026-12-02T10:00:00.000Z',
        member_count: 3,
        is_member: true
      }]
    })

    const groups = await findGroups('7')

    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('FROM groups g'),
      ['7']
    )
    expect(groups).toEqual([{
      id: '1',
      name: 'Lokakuvat',
      ownerId: '7',
      isPublic: true,
      memberCount: 3,
      createdAt: '2026-12-02T10:00:00.000Z',
      isMember: true
    }])
  })
})

describe('findGroupById', () => {
  it('returns a group with its member count', async () => {
    query.mockResolvedValue({
      rows: [{
        id: '1',
        name: 'Lokakuvat',
        owner_id: '7',
        is_public: false,
        created_at: '2026-12-02T10:00:00.000Z',
        member_count: 2
      }]
    })

    await expect(findGroupById(1)).resolves.toEqual({
      id: '1',
      name: 'Lokakuvat',
      ownerId: '7',
      isPublic: false,
      memberCount: 2,
      createdAt: '2026-12-02T10:00:00.000Z'
    })
  })
})

describe('findMembership', () => {
  it('returns the membership row', async () => {
    query.mockResolvedValue({
      rows: [{
        group_id: '1',
        user_id: '7',
        role: 'admin',
        joined_at: '2026-12-02T10:00:00.000Z'
      }]
    })

    await expect(findMembership(1, 7)).resolves.toEqual({
      groupId: '1',
      userId: '7',
      role: 'admin',
      joinedAt: '2026-12-02T10:00:00.000Z'
    })
  })

  it('returns null when the user is not a member', async () => {
    query.mockResolvedValue({ rows: [] })
    await expect(findMembership(1, 7)).resolves.toBeNull()
  })
})

describe('findGroupMembers', () => {
  it('returns members with usernames', async () => {
    query.mockResolvedValue({
      rows: [{
        id: '7',
        username: 'matti',
        role: 'admin',
        joined_at: '2026-12-02T10:00:00.000Z'
      }]
    })

    await expect(findGroupMembers(1)).resolves.toEqual([{
      id: '7',
      username: 'matti',
      role: 'admin',
      joinedAt: '2026-12-02T10:00:00.000Z'
    }])
  })
})

describe('createJoinRequest', () => {
  it('creates a pending request', async () => {
    query.mockResolvedValue({
      rowCount: 1,
      rows: [{
        id: '3',
        group_id: '1',
        user_id: '9',
        status: 'pending',
        created_at: '2026-12-02T10:00:00.000Z'
      }]
    })

    const result = await createJoinRequest({ groupId: 1, userId: 9 })

    expect(result.created).toBe(true)
    expect(result.request).toEqual({
      id: '3',
      groupId: '1',
      userId: '9',
      status: 'pending',
      createdAt: '2026-12-02T10:00:00.000Z'
    })
  })

  it('reports an existing pending request as not created', async () => {
    query.mockResolvedValue({ rowCount: 0, rows: [] })
    await expect(createJoinRequest({ groupId: 1, userId: 9 })).resolves.toEqual({
      created: false,
      request: null
    })
  })
})

describe('findJoinRequest', () => {
  it('returns the request status', async () => {
    query.mockResolvedValue({
      rows: [{
        id: '3',
        group_id: '1',
        user_id: '9',
        status: 'rejected',
        created_at: '2026-12-02T10:00:00.000Z'
      }]
    })

    await expect(findJoinRequest(1, 9)).resolves.toEqual({
      id: '3',
      groupId: '1',
      userId: '9',
      status: 'rejected',
      createdAt: '2026-12-02T10:00:00.000Z'
    })
  })
})

describe('findJoinRequests', () => {
  it('returns pending requests with usernames', async () => {
    query.mockResolvedValue({
      rows: [{
        id: '3',
        group_id: '1',
        user_id: '9',
        status: 'pending',
        created_at: '2026-12-02T10:00:00.000Z',
        username: 'liisa'
      }]
    })

    await expect(findJoinRequests(1)).resolves.toEqual([{
      id: '3',
      groupId: '1',
      userId: '9',
      username: 'liisa',
      status: 'pending',
      createdAt: '2026-12-02T10:00:00.000Z'
    }])
  })
})

describe('updateJoinRequest', () => {
  it('approves a pending request', async () => {
    query.mockResolvedValue({
      rowCount: 1,
      rows: [{ group_id: '1', user_id: '9', status: 'approved' }]
    })

    const result = await updateJoinRequest({ groupId: 1, userId: 9, status: 'approved' })

    expect(result.updated).toBe(true)
    expect(result.request).toEqual({
      groupId: '1',
      userId: '9',
      status: 'approved'
    })
  })

  it('reports a missing request', async () => {
    query.mockResolvedValue({ rowCount: 0, rows: [] })
    await expect(updateJoinRequest({ groupId: 1, userId: 9, status: 'approved' })).resolves.toEqual({
      updated: false,
      request: null
    })
  })
})

describe('removeMember', () => {
  it('removes a member', async () => {
    query.mockResolvedValue({ rowCount: 1, rows: [{ group_id: '1', user_id: '9' }] })
    await expect(removeMember({ groupId: 1, userId: 9 })).resolves.toEqual({ removed: true })
  })
})

describe('countAdmins', () => {
  it('returns the admin count', async () => {
    query.mockResolvedValue({ rows: [{ count: 2 }] })
    await expect(countAdmins(1)).resolves.toBe(2)
  })
})
