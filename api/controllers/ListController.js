import crypto from 'node:crypto'
import validator from 'validator'
import { createList as createListModel, findListsByOwner, findListById, findListByShareToken, setShareToken, findListItems, addListItem as addListItemModel, removeListItem as removeListItemModel } from '../models/List.js'
import { getMovieDetails } from '../services/tmdb.js'

const MAX_NAME_LENGTH = 100
const SHARE_TOKEN_PATTERN = /^[A-Za-z0-9_-]{32,128}$/

const createShareToken = () => crypto.randomBytes(32).toString('base64url')

const trimmed = (value) => (typeof value === 'string' ? value.trim() : '')

const parseName = (body = {}) => {
  const name = trimmed(body.name)
  return validator.isLength(name, { min: 1, max: MAX_NAME_LENGTH }) ? name : null
}

const parseId = (value) => {
  if (typeof value !== 'string' && typeof value !== 'number') return null

  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

// Lista palautetaan vain omistajalle, jotta muiden listojen olemassaolo ei paljastu
const findOwnedList = async (id, userId) => {
  const list = await findListById(id)
  return list && String(list.ownerId) === String(userId) ? list : null
}

const getLists = async (req, res, next) => {
  try {
    const lists = await findListsByOwner(req.user.id)
    res.status(200).json({ lists })
  } catch (error) {
    next(error)
  }
}

const createList = async (req, res, next) => {
  try {
    const name = parseName(req.body)
    if (!name)
      return res.status(400).json({ error: `Anna listalle nimi (1–${MAX_NAME_LENGTH} merkkiä)` })

    const list = await createListModel({ ownerId: req.user.id, name })
    res.status(201).json({ list })
  } catch (error) {
    next(error)
  }
}

const getList = async (req, res, next) => {
  try {
    const listId = parseId(req.params.id)
    if (!listId) return res.status(400).json({error: 'Virheellinen lista'})

    const list = await findOwnedList(listId, req.user.id)
    if (!list) return res.status(404).json({ error: 'Listaa ei löydy' })

    const items = await findListItems(list.id)
    const movies = await Promise.all(items.map((item) => getMovieDetails(item.tmdbId)))

    res.status(200).json({ list, movies })
  } catch (error) {
    next(error)
  }
}

const addListItem = async (req, res, next) => {
  try {
    const listId = parseId(req.params.id)
    const tmdbId = parseId(req.body?.tmdbId)

    if (!listId) return res.status(400).json({ error: 'Virheellinen lista' })
    if (!tmdbId) return res.status(400).json({ error: 'Anna kelvollinen elokuvan tunniste' })

    const list = await findOwnedList(listId, req.user.id)
    if (!list) return res.status(404).json({ error: 'Listaa ei löydy' })

    const { added } = await addListItemModel({ listId: list.id, tmdbId })
    if (!added) return res.status(409).json({ error: 'Elokuva on jo listalla' })

    res.status(201).json({ added: true })
  } catch (error) {
    next(error)
  }
}

const removeListItem = async (req, res, next) => {
  try {
    const listId = parseId(req.params.id)
    const tmdbId = parseId(req.params.tmdbId)

    if (!listId) return res.status(400).json({ error: 'Virheellinen lista' })
    if (!tmdbId) return res.status(400).json({ error: 'Anna kelvollinen elokuvan tunniste' })

    const list = await findOwnedList(listId, req.user.id)
    if (!list) return res.status(404).json({ error: 'Listaa ei löydy' })

    const { removed } = await removeListItemModel({ listId: list.id, tmdbId })
    if (!removed) return res.status(404).json({ error: 'Elokuvaa ei löydy listalta' })

    res.status(200).json({ removed: true })
  } catch (error) {
    next(error)
  }
}

const shareList = async (req, res, next) => {
  try {
    const listId = parseId(req.params.id)
    if (!listId) return res.status(400).json({ error: 'Virheellinen lista' })

    const list = await findOwnedList(listId, req.user.id)
    if (!list) return res.status(404).json({ error: 'Listaa ei löydy' })

    if (list.shareToken) return res.status(200).json({ shareToken: list.shareToken })

    const shareToken = createShareToken()
    await setShareToken(list.id, shareToken)
    res.status(200).json({ shareToken })
  } catch (error) {
    next(error)
  }
}

const unshareList = async (req, res, next) => {
  try {
    const listId = parseId(req.params.id)
    if (!listId) return res.status(400).json({ error: 'Virheellinen lista' })

    const list = await findOwnedList(listId, req.user.id)
    if (!list) return res.status(404).json({ error: 'Listaa ei löydy' })

    await setShareToken(list.id, null)
    res.status(200).json({ shared: false })
  } catch (error) {
    next(error)
  }
}

const getSharedList = async (req, res, next) => {
  try {
    const { token } = req.params
    if (typeof token !== 'string' || !SHARE_TOKEN_PATTERN.test(token))
      return res.status(404).json({ error: 'Listaa ei löydy' })

    const list = await findListByShareToken(token)
    if (!list) return res.status(404).json({ error: 'Listaa ei löydy' })

    const items = await findListItems(list.id)
    const movies = await Promise.all(items.map((item) => getMovieDetails(item.tmdbId)))

    // varmistetaan että kukaan ei näe kuka on listan luonu :D
    res.status(200).json({
      list: { name: list.name, createdAt: list.createdAt },
      movies
    })
  } catch (error) {
    next(error)
  }
}

// siistin ny tän samalla

export {
  parseId,
  getLists,
  createList,
  getList,
  addListItem,
  removeListItem,
  shareList,
  unshareList,
  getSharedList,
}
