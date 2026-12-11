import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../../api/models/List.js', () => ({
  createList: vi.fn(),
  findAccessibleList: vi.fn(),
  findAccessibleLists: vi.fn(),
  findListsByGroup: vi.fn(),
  findListById: vi.fn(),
  findListByShareToken: vi.fn(),
  setShareToken: vi.fn(),
  findListItems: vi.fn(),
  addListItem: vi.fn(),
  removeListItem: vi.fn()
}))

vi.mock('../../../api/models/Group.js', () => ({
  findMembership: vi.fn()
}))

vi.mock('../../../api/services/tmdb.js', () => ({
  getMovieDetails: vi.fn()
}))

import {
  createList,
  findAccessibleList,
  findAccessibleLists,
  findListItems,
  addListItem as addListItemModel
} from '../../../api/models/List.js'
import { findMembership } from '../../../api/models/Group.js'
import { getMovieDetails } from '../../../api/services/tmdb.js'
import {
  getLists,
  createList as createListController,
  getList,
  addListItem
} from '../../../api/controllers/ListController.js'

const OWNER = '7'

const list = {
  id: '12',
  ownerId: OWNER,
  name: 'Katsottavat',
  shareToken: null,
  isHidden: false,
  createdAt: '2026-11-18T12:00:00.000Z',
  groupId: null
}

const groupList = {
  ...list,
  id: '15',
  name: 'Ryhmän lista',
  groupId: '5',
  groupName: 'Lokakuvat'
}

const movie = {
  id: 603,
  title: 'The Matrix',
  overview: '',
  posterPath: '/poster.jpg',
  releaseDate: '1999-03-31',
  genreIds: [28]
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

describe('getLists', () => {
  it('returns the lists the user can access', async () => {
    findAccessibleLists.mockResolvedValue([list])

    const { res } = await run(getLists, { user: { id: OWNER } })

    expect(findAccessibleLists).toHaveBeenCalledWith(OWNER)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({ lists: [list] })
  })
})

describe('createList', () => {
  it('creates a list without a group', async () => {
    createList.mockResolvedValue(list)

    const { res } = await run(createListController, {
      body: { name: 'Katsottavat' },
      user: { id: OWNER }
    })

    expect(createList).toHaveBeenCalledWith({
      ownerId: OWNER,
      name: 'Katsottavat',
      groupId: null
    })
    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.json).toHaveBeenCalledWith({ list })
  })

  it('rejects an empty name', async () => {
    const { res } = await run(createListController, {
      body: { name: '   ' },
      user: { id: OWNER }
    })

    expect(res.status).toHaveBeenCalledWith(400)
    expect(createList).not.toHaveBeenCalled()
  })
})

describe('createList group access', () => {
  it('rejects an invalid groupId', async () => {
    const { res } = await run(createListController, {
      body: { name: 'Katsottavat', groupId: 'abc' },
      user: { id: OWNER }
    })

    expect(res.status).toHaveBeenCalledWith(400)
    expect(findMembership).not.toHaveBeenCalled()
    expect(createList).not.toHaveBeenCalled()
  })

  it('rejects creating a list for a group the user does not belong to', async () => {
    findMembership.mockResolvedValue(null)

    const { res } = await run(createListController, {
      body: { name: 'Katsottavat', groupId: 5 },
      user: { id: OWNER }
    })

    expect(res.status).toHaveBeenCalledWith(404)
    expect(res.json).toHaveBeenCalledWith({ error: 'Ryhmää ei löydy' })
    expect(createList).not.toHaveBeenCalled()
  })

  it('creates a list bound to a group the user belongs to', async () => {
    findMembership.mockResolvedValue({ groupId: 5, userId: OWNER, role: 'member' })
    createList.mockResolvedValue(groupList)

    const { res } = await run(createListController, {
      body: { name: 'Ryhmän lista', groupId: 5 },
      user: { id: OWNER }
    })

    expect(findMembership).toHaveBeenCalledWith(5, OWNER)
    expect(createList).toHaveBeenCalledWith({
      ownerId: OWNER,
      name: 'Ryhmän lista',
      groupId: 5
    })
    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.json).toHaveBeenCalledWith({ list: groupList })
  })
})

describe('getList', () => {
  it('returns the accessible list and its movies', async () => {
    findAccessibleList.mockResolvedValue(list)
    findListItems.mockResolvedValue([{ tmdbId: 603, addedAt: '2026-11-25T10:00:00.000Z' }])
    getMovieDetails.mockResolvedValue(movie)

    const { res, next } = await run(getList, {
      params: { id: '12' },
      user: { id: OWNER }
    })

    expect(findAccessibleList).toHaveBeenCalledWith(12, OWNER)
    expect(findListItems).toHaveBeenCalledWith('12')
    expect(getMovieDetails).toHaveBeenCalledWith(603)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({ list, movies: [movie] })
    expect(next).not.toHaveBeenCalled()
  })

  it('rejects an invalid list id', async () => {
    const { res } = await run(getList, {
      params: { id: 'abc' },
      user: { id: OWNER }
    })

    expect(res.status).toHaveBeenCalledWith(400)
    expect(findAccessibleList).not.toHaveBeenCalled()
  })

  it('hides lists the user cannot access', async () => {
    findAccessibleList.mockResolvedValue(null)

    const { res } = await run(getList, {
      params: { id: '12' },
      user: { id: OWNER }
    })

    expect(res.status).toHaveBeenCalledWith(404)
    expect(findListItems).not.toHaveBeenCalled()
  })

  it('passes TMDB errors to next', async () => {
    findAccessibleList.mockResolvedValue(list)
    findListItems.mockResolvedValue([{ tmdbId: 603, addedAt: '2026-11-25T10:00:00.000Z' }])
    getMovieDetails.mockRejectedValue(Object.assign(new Error('tmdb down'), { status: 502 }))

    const { res, next } = await run(getList, {
      params: { id: '12' },
      user: { id: OWNER }
    })

    expect(next).toHaveBeenCalledWith(expect.objectContaining({ status: 502 }))
    expect(res.json).not.toHaveBeenCalled()
  })
})

describe('addListItem', () => {
  it('adds a movie to an accessible list', async () => {
    findAccessibleList.mockResolvedValue(list)
    addListItemModel.mockResolvedValue({ added: true })

    const { res } = await run(addListItem, {
      params: { id: '12' },
      body: { tmdbId: 603 },
      user: { id: OWNER }
    })

    expect(findAccessibleList).toHaveBeenCalledWith(12, OWNER)
    expect(addListItemModel).toHaveBeenCalledWith({ listId: '12', tmdbId: 603 })
    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.json).toHaveBeenCalledWith({ added: true })
  })

  it('rejects an invalid tmdbId', async () => {
    const { res } = await run(addListItem, {
      params: { id: '12' },
      body: { tmdbId: 'abc' },
      user: { id: OWNER }
    })

    expect(res.status).toHaveBeenCalledWith(400)
    expect(findAccessibleList).not.toHaveBeenCalled()
  })
})

describe('addListItem access', () => {
  it('returns 404 when the list is not accessible', async () => {
    findAccessibleList.mockResolvedValue(null)

    const { res } = await run(addListItem, {
      params: { id: '12' },
      body: { tmdbId: 603 },
      user: { id: OWNER }
    })

    expect(res.status).toHaveBeenCalledWith(404)
    expect(addListItemModel).not.toHaveBeenCalled()
  })

  it('returns 409 when the movie is already on the list', async () => {
    findAccessibleList.mockResolvedValue(list)
    addListItemModel.mockResolvedValue({ added: false })

    const { res } = await run(addListItem, {
      params: { id: '12' },
      body: { tmdbId: 603 },
      user: { id: OWNER }
    })

    expect(res.status).toHaveBeenCalledWith(409)
    expect(res.json).toHaveBeenCalledWith({ error: 'Elokuva on jo listalla' })
  })

  it('passes unexpected errors to next', async () => {
    findAccessibleList.mockRejectedValue(new Error('db down'))

    const { res, next } = await run(addListItem, {
      params: { id: '12' },
      body: { tmdbId: 603 },
      user: { id: OWNER }
    })

    expect(next).toHaveBeenCalledWith(expect.any(Error))
    expect(res.json).not.toHaveBeenCalled()
  })
})
