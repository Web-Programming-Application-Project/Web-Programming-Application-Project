import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../../api/models/Group.js', () => ({
  findMembership: vi.fn()
}))

vi.mock('../../../api/models/GroupMessage.js', () => ({
  findGroupMessages: vi.fn(),
  createGroupMessage: vi.fn()
}))

import { findMembership } from '../../../api/models/Group.js'
import {
  findGroupMessages,
  createGroupMessage as createGroupMessageModel
} from '../../../api/models/GroupMessage.js'
import {
  getGroupMessages,
  createGroupMessage
} from '../../../api/controllers/GroupMessageController.js'

const USER = { id: '7' }

const membership = {
  groupId: '1',
  userId: '7',
  role: 'member',
  joinedAt: '2026-12-02T10:00:00.000Z'
}

const message = {
  id: '2',
  groupId: '1',
  userId: '7',
  username: 'matti',
  content: 'Hei kaikille',
  createdAt: '2026-12-14T10:00:00.000Z'
}

const makeRes = () => ({
  status: vi.fn().mockReturnThis(),
  json: vi.fn()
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

describe('getGroupMessages', () => {
  it('returns messages to a group member', async () => {
    findMembership.mockResolvedValue(membership)
    findGroupMessages.mockResolvedValue([message])

    const { res } = await run(getGroupMessages, {
      params: { id: '1' },
      query: {},
      user: USER
    })

    expect(findMembership).toHaveBeenCalledWith(1, '7')
    expect(findGroupMessages).toHaveBeenCalledWith(1, { before: null, limit: 50 })
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({ messages: [message], hasMore: false })
  })

  it('loads messages before the given cursor', async () => {
    findMembership.mockResolvedValue(membership)
    findGroupMessages.mockResolvedValue([])

    const { res } = await run(getGroupMessages, {
      params: { id: '1' },
      query: { before: '12' },
      user: USER
    })

    expect(findGroupMessages).toHaveBeenCalledWith(1, { before: 12, limit: 50 })
    expect(res.status).toHaveBeenCalledWith(200)
  })
})

describe('getGroupMessages validation', () => {
  it('rejects an invalid group id', async () => {
    const { res } = await run(getGroupMessages, {
      params: { id: 'abc' },
      query: {},
      user: USER
    })

    expect(res.status).toHaveBeenCalledWith(400)
    expect(findMembership).not.toHaveBeenCalled()
  })

  it('rejects an invalid cursor', async () => {
    findMembership.mockResolvedValue(membership)

    const { res } = await run(getGroupMessages, {
      params: { id: '1' },
      query: { before: 'abc' },
      user: USER
    })

    expect(res.status).toHaveBeenCalledWith(400)
    expect(findGroupMessages).not.toHaveBeenCalled()
  })

  it('returns 404 when the user is not a member', async () => {
    findMembership.mockResolvedValue(null)

    const { res } = await run(getGroupMessages, {
      params: { id: '1' },
      query: {},
      user: { id: '9' }
    })

    expect(res.status).toHaveBeenCalledWith(404)
    expect(findGroupMessages).not.toHaveBeenCalled()
  })
})

describe('createGroupMessage', () => {
  it('creates a message for a group member', async () => {
    findMembership.mockResolvedValue(membership)
    createGroupMessageModel.mockResolvedValue(message)

    const { res } = await run(createGroupMessage, {
      params: { id: '1' },
      body: { content: '  Hei kaikille  ' },
      user: USER
    })

    expect(createGroupMessageModel).toHaveBeenCalledWith({
      groupId: 1,
      userId: '7',
      content: 'Hei kaikille'
    })
    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.json).toHaveBeenCalledWith({ message })
  })
})

describe('createGroupMessage validation', () => {
  it('rejects an empty message', async () => {
    findMembership.mockResolvedValue(membership)

    const { res } = await run(createGroupMessage, {
      params: { id: '1' },
      body: { content: '   ' },
      user: USER
    })

    expect(res.status).toHaveBeenCalledWith(400)
    expect(createGroupMessageModel).not.toHaveBeenCalled()
  })

  it('rejects a message that is too long', async () => {
    findMembership.mockResolvedValue(membership)

    const { res } = await run(createGroupMessage, {
      params: { id: '1' },
      body: { content: 'a'.repeat(2001) },
      user: USER
    })

    expect(res.status).toHaveBeenCalledWith(400)
    expect(createGroupMessageModel).not.toHaveBeenCalled()
  })

  it('returns 404 when the user is not a member', async () => {
    findMembership.mockResolvedValue(null)

    const { res } = await run(createGroupMessage, {
      params: { id: '1' },
      body: { content: 'Hei' },
      user: { id: '9' }
    })

    expect(res.status).toHaveBeenCalledWith(404)
    expect(createGroupMessageModel).not.toHaveBeenCalled()
  })
})
