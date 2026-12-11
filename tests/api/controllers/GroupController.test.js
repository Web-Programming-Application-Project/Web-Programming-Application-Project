import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../../api/models/Group.js', () => ({
  createGroup: vi.fn(),
  findGroups: vi.fn(),
  findGroupById: vi.fn(),
  findMembership: vi.fn(),
  findGroupMembers: vi.fn(),
  createJoinRequest: vi.fn(),
  findJoinRequest: vi.fn(),
  findJoinRequests: vi.fn(),
  updateJoinRequest: vi.fn(),
  removeMember: vi.fn(),
  countAdmins: vi.fn()
}))

vi.mock('../../../api/models/List.js', () => ({
  findListsByGroup: vi.fn()
}))

import {
  createGroup as createGroupModel,
  findGroups,
  findGroupById,
  findMembership,
  findGroupMembers,
  createJoinRequest as createJoinRequestModel,
  findJoinRequest,
  findJoinRequests,
  updateJoinRequest as updateJoinRequestModel,
  removeMember as removeMemberModel,
  countAdmins
} from '../../../api/models/Group.js'
import { findListsByGroup } from '../../../api/models/List.js'
import {
  getGroups,
  createGroup,
  getGroup,
  requestToJoin,
  getJoinRequests,
  updateJoinRequest,
  leaveGroup,
  removeMember
} from '../../../api/controllers/GroupController.js'

const USER = { id: '7' }

const group = {
  id: '1',
  name: 'Lokakuvat',
  ownerId: '7',
  isPublic: true,
  memberCount: 2,
  createdAt: '2026-12-02T10:00:00.000Z'
}

const membership = {
  groupId: '1',
  userId: '7',
  role: 'admin',
  joinedAt: '2026-12-02T10:00:00.000Z'
}

const makeRes = () => ({
  status: vi.fn().mockReturnThis(),
  json: vi.fn(),
  end: vi.fn()
})

const run = async (handler, req) => {
  const res = makeRes()
  const next = vi.fn()
  await handler(req, res, next)
  return { res, next }
}

beforeEach(() => {
  vi.resetAllMocks()
})

describe('getGroups', () => {
  it('returns groups for an anonymous user', async () => {
    findGroups.mockResolvedValue([group])

    const { res } = await run(getGroups, {})

    expect(findGroups).toHaveBeenCalledWith(null)
    expect(res.json).toHaveBeenCalledWith({ groups: [group] })
  })
})

describe('createGroup', () => {
  it('creates a group and makes the creator an admin', async () => {
    createGroupModel.mockResolvedValue(group)

    const { res } = await run(createGroup, {
      body: { name: '  Lokakuvat  ', isPublic: false },
      user: USER
    })

    expect(createGroupModel).toHaveBeenCalledWith({
      ownerId: '7',
      name: 'Lokakuvat',
      isPublic: false
    })
    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.json).toHaveBeenCalledWith({ group })
  })

  it('rejects an empty name', async () => {
    const { res } = await run(createGroup, { body: { name: '   ' }, user: USER })

    expect(res.status).toHaveBeenCalledWith(400)
    expect(createGroupModel).not.toHaveBeenCalled()
  })

  it('rejects an invalid isPublic value', async () => {
    const { res } = await run(createGroup, {
      body: { name: 'Lokakuvat', isPublic: 'maybe' },
      user: USER
    })

    expect(res.status).toHaveBeenCalledWith(400)
    expect(createGroupModel).not.toHaveBeenCalled()
  })
})

describe('getGroup', () => {
  it('returns full content and group lists to a member', async () => {
    const lists = [{ id: '15', ownerId: '7', name: 'Ryhmän lista', groupId: '1' }]
    findGroupById.mockResolvedValue(group)
    findMembership.mockResolvedValue(membership)
    findGroupMembers.mockResolvedValue([{ id: '7', username: 'matti', role: 'admin' }])
    findJoinRequests.mockResolvedValue([])
    findListsByGroup.mockResolvedValue(lists)

    const { res } = await run(getGroup, { params: { id: '1' }, user: USER })

    expect(findListsByGroup).toHaveBeenCalledWith(1)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({
      group,
      membership,
      members: [{ id: '7', username: 'matti', role: 'admin' }],
      joinRequests: [],
      lists
    })
  })

  it('returns only public metadata to a non-member', async () => {
    findGroupById.mockResolvedValue(group)
    findMembership.mockResolvedValue(null)
    findJoinRequest.mockResolvedValue({ status: 'pending' })

    const { res } = await run(getGroup, { params: { id: '1' }, user: { id: '9' } })

    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({
      group: {
        id: '1',
        name: 'Lokakuvat',
        isPublic: true,
        memberCount: 2,
        createdAt: '2026-12-02T10:00:00.000Z'
      },
      membership: null,
      joinRequest: { status: 'pending' }
    })
    expect(findGroupMembers).not.toHaveBeenCalled()
    expect(findListsByGroup).not.toHaveBeenCalled()
  })
})

describe('getGroup access', () => {
  it('hides a private group from an anonymous user', async () => {
    findGroupById.mockResolvedValue({ ...group, isPublic: false })

    const { res } = await run(getGroup, { params: { id: '1' } })

    expect(res.status).toHaveBeenCalledWith(404)
    expect(findMembership).not.toHaveBeenCalled()
  })

  it('rejects an invalid id', async () => {
    const { res } = await run(getGroup, { params: { id: 'abc' } })

    expect(res.status).toHaveBeenCalledWith(400)
    expect(findGroupById).not.toHaveBeenCalled()
  })
})

describe('requestToJoin', () => {
  it('creates a join request', async () => {
    findGroupById.mockResolvedValue(group)
    findMembership.mockResolvedValue(null)
    createJoinRequestModel.mockResolvedValue({ created: true })

    const { res } = await run(requestToJoin, { params: { id: '1' }, user: { id: '9' } })

    expect(createJoinRequestModel).toHaveBeenCalledWith({ groupId: 1, userId: '9' })
    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.json).toHaveBeenCalledWith({ requested: true })
  })

  it('rejects a duplicate request', async () => {
    findGroupById.mockResolvedValue(group)
    findMembership.mockResolvedValue(null)
    createJoinRequestModel.mockResolvedValue({ created: false })

    const { res } = await run(requestToJoin, { params: { id: '1' }, user: { id: '9' } })

    expect(res.status).toHaveBeenCalledWith(409)
  })

  it('rejects a request from an existing member', async () => {
    findGroupById.mockResolvedValue(group)
    findMembership.mockResolvedValue(membership)

    const { res } = await run(requestToJoin, { params: { id: '1' }, user: USER })

    expect(res.status).toHaveBeenCalledWith(409)
    expect(createJoinRequestModel).not.toHaveBeenCalled()
  })
})

describe('getJoinRequests', () => {
  it('returns pending requests to an admin', async () => {
    findMembership.mockResolvedValue(membership)
    findJoinRequests.mockResolvedValue([{ id: '3', status: 'pending' }])

    const { res } = await run(getJoinRequests, { params: { id: '1' }, user: USER })

    expect(res.json).toHaveBeenCalledWith({ requests: [{ id: '3', status: 'pending' }] })
  })

  it('rejects a regular member', async () => {
    findMembership.mockResolvedValue({ ...membership, role: 'member' })

    const { res } = await run(getJoinRequests, { params: { id: '1' }, user: USER })

    expect(res.status).toHaveBeenCalledWith(403)
    expect(findJoinRequests).not.toHaveBeenCalled()
  })
})

describe('updateJoinRequest', () => {
  it('approves a request as an admin', async () => {
    findMembership.mockResolvedValue(membership)
    updateJoinRequestModel.mockResolvedValue({ updated: true })

    const { res } = await run(updateJoinRequest, {
      params: { id: '1', userId: '9' },
      body: { status: 'approved' },
      user: USER
    })

    expect(updateJoinRequestModel).toHaveBeenCalledWith({
      groupId: 1,
      userId: 9,
      status: 'approved'
    })
    expect(res.json).toHaveBeenCalledWith({ status: 'approved' })
  })

  it('rejects an invalid status', async () => {
    const { res } = await run(updateJoinRequest, {
      params: { id: '1', userId: '9' },
      body: { status: 'maybe' },
      user: USER
    })

    expect(res.status).toHaveBeenCalledWith(400)
    expect(findMembership).not.toHaveBeenCalled()
  })

  it('rejects a non-admin', async () => {
    findMembership.mockResolvedValue({ ...membership, role: 'member' })

    const { res } = await run(updateJoinRequest, {
      params: { id: '1', userId: '9' },
      body: { status: 'approved' },
      user: USER
    })

    expect(res.status).toHaveBeenCalledWith(403)
    expect(updateJoinRequestModel).not.toHaveBeenCalled()
  })
})

describe('leaveGroup', () => {
  it('removes a regular member', async () => {
    findMembership.mockResolvedValue({ ...membership, role: 'member' })
    removeMemberModel.mockResolvedValue({ removed: true })

    const { res } = await run(leaveGroup, { params: { id: '1' }, user: USER })

    expect(removeMemberModel).toHaveBeenCalledWith({ groupId: 1, userId: '7' })
    expect(res.status).toHaveBeenCalledWith(204)
  })

  it('prevents the last admin from leaving', async () => {
    findMembership.mockResolvedValue(membership)
    countAdmins.mockResolvedValue(1)

    const { res } = await run(leaveGroup, { params: { id: '1' }, user: USER })

    expect(res.status).toHaveBeenCalledWith(422)
    expect(removeMemberModel).not.toHaveBeenCalled()
  })
})

describe('removeMember', () => {
  it('removes a regular member as an admin', async () => {
    findMembership
      .mockResolvedValueOnce(membership)
      .mockResolvedValueOnce({ ...membership, userId: '9', role: 'member' })
    removeMemberModel.mockResolvedValue({ removed: true })

    const { res } = await run(removeMember, {
      params: { id: '1', userId: '9' },
      user: USER
    })

    expect(removeMemberModel).toHaveBeenCalledWith({ groupId: 1, userId: 9 })
    expect(res.status).toHaveBeenCalledWith(204)
  })

  it('rejects removing another admin', async () => {
    findMembership
      .mockResolvedValueOnce(membership)
      .mockResolvedValueOnce({ ...membership, userId: '9', role: 'admin' })

    const { res } = await run(removeMember, {
      params: { id: '1', userId: '9' },
      user: USER
    })

    expect(res.status).toHaveBeenCalledWith(422)
    expect(removeMemberModel).not.toHaveBeenCalled()
  })

  it('rejects a non-admin', async () => {
    findMembership.mockResolvedValue({ ...membership, role: 'member' })

    const { res } = await run(removeMember, {
      params: { id: '1', userId: '9' },
      user: USER
    })

    expect(res.status).toHaveBeenCalledWith(403)
  })
})
