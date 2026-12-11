import { beforeEach, describe, expect, it, vi } from 'vitest'

const { query } = vi.hoisted(() => ({
  query: vi.fn()
}))

vi.mock('../../../api/models/db.js', () => ({
  pool: { query }
}))

import {
  createList,
  findAccessibleLists,
  findListsByGroup,
  findAccessibleList,
  findListItems,
  addListItem
} from '../../../api/models/List.js'

const listRow = (overrides = {}) => ({
  id: '1',
  owner_id: '7',
  name: 'Katsottavat',
  share_token: null,
  is_hidden: false,
  created_at: '2026-11-17T10:00:00.000Z',
  group_id: null,
  ...overrides
})

describe('createList', () => {
  beforeEach(() => {
    query.mockReset()
  })

  it('inserts a list without a group and returns the mapped row', async () => {
    query.mockResolvedValue({ rows: [listRow()] })

    const list = await createList({ ownerId: '7', name: 'Katsottavat', groupId: null })

    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO lists'),
      ['7', 'Katsottavat', null]
    )
    expect(list).toEqual({
      id: '1',
      ownerId: '7',
      name: 'Katsottavat',
      shareToken: null,
      isHidden: false,
      createdAt: '2026-11-17T10:00:00.000Z',
      groupId: null
    })
  })

  it('inserts a list bound to a group', async () => {
    query.mockResolvedValue({ rows: [listRow({ group_id: '5' })] })

    const list = await createList({ ownerId: '7', name: 'Ryhmän lista', groupId: 5 })

    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO lists'),
      ['7', 'Ryhmän lista', 5]
    )
    expect(list.groupId).toBe('5')
  })
})

describe('findAccessibleLists', () => {
  beforeEach(() => {
    query.mockReset()
  })

  it('returns own lists and group lists with the group name', async () => {
    query.mockResolvedValue({
      rows: [
        listRow(),
        listRow({ id: '2', name: 'Ryhmän lista', group_id: '5', group_name: 'Lokakuvat' })
      ]
    })

    const lists = await findAccessibleLists('7')

    expect(lists).toEqual([
      {
        id: '1',
        ownerId: '7',
        name: 'Katsottavat',
        shareToken: null,
        isHidden: false,
        createdAt: '2026-11-17T10:00:00.000Z',
        groupId: null
      },
      {
        id: '2',
        ownerId: '7',
        name: 'Ryhmän lista',
        shareToken: null,
        isHidden: false,
        createdAt: '2026-11-17T10:00:00.000Z',
        groupId: '5',
        groupName: 'Lokakuvat'
      }
    ])
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('LEFT JOIN groups'),
      ['7']
    )
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('OR l.group_id IN'),
      ['7']
    )
  })
})

describe('findListsByGroup', () => {
  beforeEach(() => {
    query.mockReset()
  })

  it('returns the lists of the group', async () => {
    query.mockResolvedValue({ rows: [] })

    await expect(findListsByGroup('5')).resolves.toEqual([])
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('WHERE group_id = $1'),
      ['5']
    )
  })
})

describe('findAccessibleList', () => {
  beforeEach(() => {
    query.mockReset()
  })

  it('returns a list the user owns or is a member of', async () => {
    query.mockResolvedValue({ rows: [listRow()] })

    const list = await findAccessibleList('1', '7')

    expect(list).toEqual({
      id: '1',
      ownerId: '7',
      name: 'Katsottavat',
      shareToken: null,
      isHidden: false,
      createdAt: '2026-11-17T10:00:00.000Z',
      groupId: null
    })
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('id = $1'),
      ['1', '7']
    )
  })
})

describe('findListItems', () => {
  beforeEach(() => {
    query.mockReset()
  })

  it('returns the list items mapped from rows', async () => {
    query.mockResolvedValue({
      rows: [
        { tmdb_id: 603, added_at: '2026-11-25T10:00:00.000Z' }
      ]
    })

    await expect(findListItems('12')).resolves.toEqual([
      { tmdbId: 603, addedAt: '2026-11-25T10:00:00.000Z' }
    ])
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('FROM list_items'),
      ['12']
    )
  })
})

describe('addListItem', () => {
  beforeEach(() => {
    query.mockReset()
  })

  it('adds a new movie to the list', async () => {
    query
      .mockResolvedValueOnce({ rows: [{ id: '5' }] })
      .mockResolvedValueOnce({ rowCount: 1 })

    await expect(addListItem({ listId: '12', tmdbId: 603 })).resolves.toEqual({ added: true })
    expect(query).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining('INSERT INTO movies'),
      [603]
    )
    expect(query).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('INSERT INTO list_items'),
      ['12', '5']
    )
  })

  it('reports a duplicate as not added', async () => {
    query
      .mockResolvedValueOnce({ rows: [{ id: '5' }] })
      .mockResolvedValueOnce({ rowCount: 0 })

    await expect(addListItem({ listId: '12', tmdbId: 603 })).resolves.toEqual({ added: false })
  })
})
