import { beforeEach, describe, expect, it, vi } from 'vitest'

const { query } = vi.hoisted(() => ({ query: vi.fn() }))

vi.mock('../../../api/models/db.js', () => ({
  pool: { query }
}))

import { findGroupMessages, createGroupMessage } from '../../../api/models/GroupMessage.js'

const messageRow = (overrides = {}) => ({
  id: '2',
  group_id: '1',
  user_id: '7',
  username: 'matti',
  content: 'Hei kaikille',
  created_at: '2026-12-14T10:00:00.000Z',
  ...overrides
})

beforeEach(() => {
  query.mockReset()
})

describe('findGroupMessages', () => {
  it('returns the latest messages in chronological order', async () => {
    query.mockResolvedValue({
      rows: [messageRow(), messageRow({ id: '1', content: 'Ensimmäinen' })]
    })

    const messages = await findGroupMessages('1')

    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('FROM group_messages m'),
      ['1', null, 50]
    )
    expect(messages.map((message) => message.id)).toEqual(['1', '2'])
  })

  it('loads messages older than the given cursor', async () => {
    query.mockResolvedValue({ rows: [] })

    await expect(findGroupMessages('1', { before: '5', limit: 25 })).resolves.toEqual([])
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('m.id < $2'),
      ['1', '5', 25]
    )
  })
})

describe('createGroupMessage', () => {
  it('inserts the message and returns it with the username', async () => {
    query.mockResolvedValue({ rows: [messageRow()] })

    const message = await createGroupMessage({
      groupId: '1',
      userId: '7',
      content: 'Hei kaikille'
    })

    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO group_messages'),
      ['1', '7', 'Hei kaikille']
    )
    expect(message).toEqual({
      id: '2',
      groupId: '1',
      userId: '7',
      username: 'matti',
      content: 'Hei kaikille',
      createdAt: '2026-12-14T10:00:00.000Z'
    })
  })
})
