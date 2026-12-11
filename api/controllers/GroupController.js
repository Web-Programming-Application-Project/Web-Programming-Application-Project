import validator from 'validator'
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
  promoteMember as promoteMemberModel,
  renameGroup as renameGroupModel,
  deleteGroup as deleteGroupModel,
  countAdmins
} from '../models/Group.js'
import { findListsByGroup } from '../models/List.js'

const MAX_NAME_LENGTH = 100
const JOIN_REQUEST_STATUSES = new Set(['approved', 'rejected'])

const trimmed = (value) => (typeof value === 'string' ? value.trim() : '')

const parseId = (value) => {
  if (typeof value !== 'string' && typeof value !== 'number') return null
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

const parseName = (body = {}) => {
  const name = trimmed(body.name)
  return validator.isLength(name, { min: 1, max: MAX_NAME_LENGTH }) ? name : null
}

const parseIsPublic = (value) => {
  if (value === undefined) return true
  if (typeof value === 'boolean') return value
  if (value === 'true') return true
  if (value === 'false') return false
  return null
}

const publicGroup = (group) => ({
  id: group.id,
  name: group.name,
  isPublic: group.isPublic,
  memberCount: group.memberCount,
  createdAt: group.createdAt
})

const withGroupAdmin = (message, action) => async (req, res, next) => {
  try {
    const groupId = parseId(req.params.id)
    if (!groupId) return res.status(400).json({ error: 'Virheellinen ryhmä' })

    const membership = await findMembership(groupId, req.user.id)
    if (!membership) return res.status(404).json({ error: 'Ryhmää ei löydy' })
    if (membership.role !== 'admin')
      return res.status(403).json({ error: `Vain ylläpitäjä voi ${message}` })

    await action(req, res, groupId)
  } catch (error) {
    next(error)
  }
}

const getGroups = async (req, res, next) => {
  try {
    const groups = await findGroups(req.user?.id ?? null)
    res.status(200).json({ groups })
  } catch (error) {
    next(error)
  }
}

const createGroup = async (req, res, next) => {
  try {
    const name = parseName(req.body)
    if (!name)
      return res.status(400).json({ error: `Anna ryhmälle nimi (1–${MAX_NAME_LENGTH} merkkiä)` })

    const isPublic = parseIsPublic(req.body?.isPublic)
    if (isPublic === null)
      return res.status(400).json({ error: 'isPublic-täytyy olla true tai false' })

    const group = await createGroupModel({ ownerId: req.user.id, name, isPublic })
    res.status(201).json({ group })
  } catch (error) {
    next(error)
  }
}

const getGroup = async (req, res, next) => {
  try {
    const groupId = parseId(req.params.id)
    if (!groupId) return res.status(400).json({ error: 'Virheellinen ryhmä' })

    const group = await findGroupById(groupId)
    if (!group) return res.status(404).json({ error: 'Ryhmää ei löydy' })

    const userId = req.user?.id ?? null
    const membership = userId ? await findMembership(groupId, userId) : null

    if (!membership) {
      // Yksityistä ryhmää ei näytetä anomyymi käyttäjälle
      if (!group.isPublic && !userId) return res.status(404).json({ error: 'Ryhmää ei löydy' })

      const joinRequest = userId ? await findJoinRequest(groupId, userId) : null
      return res.status(200).json({
        group: publicGroup(group),
        membership: null,
        joinRequest: joinRequest ? { status: joinRequest.status } : null
      })
    }

    const members = await findGroupMembers(groupId)
    const joinRequests = membership.role === 'admin' ? await findJoinRequests(groupId) : []
    const lists = await findListsByGroup(groupId)

    res.status(200).json({ group, membership, members, joinRequests, lists })
  } catch (error) {
    next(error)
  }
}

const requestToJoin = async (req, res, next) => {
  try {
    const groupId = parseId(req.params.id)
    if (!groupId) return res.status(400).json({ error: 'Virheellinen ryhmä' })

    const group = await findGroupById(groupId)
    if (!group) return res.status(404).json({ error: 'Ryhmää ei löydy' })

    const membership = await findMembership(groupId, req.user.id)
    if (membership) return res.status(409).json({ error: 'Olet jo ryhmän jäsen' })

    const { created } = await createJoinRequestModel({ groupId, userId: req.user.id })
    if (!created) return res.status(409).json({ error: 'Liittymispyyntö on jo käsittelyssä' })

    res.status(201).json({ requested: true })
  } catch (error) {
    next(error)
  }
}

const getJoinRequests = async (req, res, next) => {
  try {
    const groupId = parseId(req.params.id)
    if (!groupId) return res.status(400).json({ error: 'Virheellinen ryhmä' })

    const membership = await findMembership(groupId, req.user.id)
    if (!membership) return res.status(404).json({ error: 'Ryhmää ei löydy' })
    if (membership.role !== 'admin')
      return res.status(403).json({ error: 'Vain ylläpitäjä voi nähdä liittymispyynnöt' })

    const requests = await findJoinRequests(groupId)
    res.status(200).json({ requests })
  } catch (error) {
    next(error)
  }
}

const updateJoinRequest = async (req, res, next) => {
  try {
    const groupId = parseId(req.params.id)
    const userId = parseId(req.params.userId)
    const { status } = req.body ?? {}

    if (!groupId || !userId) return res.status(400).json({ error: 'Virheellinen pyyntö' })
    if (!JOIN_REQUEST_STATUSES.has(status))
      return res.status(400).json({ error: 'Tilan täytyy olla approved tai rejected' })

    const membership = await findMembership(groupId, req.user.id)
    if (!membership) return res.status(404).json({ error: 'Ryhmää ei löydy' })
    if (membership.role !== 'admin')
      return res.status(403).json({ error: 'Vain ylläpitäjä voi käsitellä liittymispyyntöjä' })

    const { updated } = await updateJoinRequestModel({ groupId, userId, status })
    if (!updated) return res.status(404).json({ error: 'Liittymispyyntöä ei löydy' })

    res.status(200).json({ status })
  } catch (error) {
    next(error)
  }
}

const leaveGroup = async (req, res, next) => {
  try {
    const groupId = parseId(req.params.id)
    if (!groupId) return res.status(400).json({ error: 'Virheellinen ryhmä' })

    const membership = await findMembership(groupId, req.user.id)
    if (!membership) return res.status(404).json({ error: 'Et ole ryhmän jäsen' })

    if (membership.role === 'admin' && await countAdmins(groupId) <= 1)
      return res.status(422).json({ error: 'Ryhmällä on oltava vähintään yksi ylläpitäjä' })

    await removeMemberModel({ groupId, userId: req.user.id })
    res.status(204).end()
  } catch (error) {
    next(error)
  }
}

const removeMember = async (req, res, next) => {
  try {
    const groupId = parseId(req.params.id)
    const userId = parseId(req.params.userId)
    if (!groupId || !userId) return res.status(400).json({ error: 'Virheellinen pyyntö' })

    const membership = await findMembership(groupId, req.user.id)
    if (!membership) return res.status(404).json({ error: 'Ryhmää ei löydy' })
    if (membership.role !== 'admin')
      return res.status(403).json({ error: 'Vain ylläpitäjä voi poistaa jäseniä' })

    if (String(userId) === String(req.user.id))
      return res.status(422).json({ error: 'Käytä poistumista oman jäsenyyden poistamiseen' })

    const target = await findMembership(groupId, userId)
    if (!target) return res.status(404).json({ error: 'Jäsentä ei löydy' })
    if (target.role === 'admin')
      return res.status(422).json({ error: 'Ylläpitäjää ei voi poistaa' })

    await removeMemberModel({ groupId, userId })
    res.status(204).end()
  } catch (error) {
    next(error)
  }
}

const promoteMember = withGroupAdmin('ylentää jäseniä', async (req, res, groupId) => {
  const userId = parseId(req.params.userId)
  if (!userId) return res.status(400).json({ error: 'Virheellinen pyyntö' })

  const target = await findMembership(groupId, userId)
  if (!target) return res.status(404).json({ error: 'Jäsentä ei löydy' })
  if (target.role === 'admin')
    return res.status(409).json({ error: 'Jäsen on jo ylläpitäjä' })

  const { promoted, membership } = await promoteMemberModel({ groupId, userId })
  if (!promoted) return res.status(404).json({ error: 'Jäsentä ei löydy' })

  res.status(200).json({ membership })
})

const renameGroup = withGroupAdmin('nimetä ryhmän uudelleen', async (req, res, groupId) => {
  const name = parseName(req.body)
  if (!name)
    return res.status(400).json({ error: `Anna ryhmälle nimi (1–${MAX_NAME_LENGTH} merkkiä)` })

  const group = await renameGroupModel({ groupId, name })
  if (!group) return res.status(404).json({ error: 'Ryhmää ei löydy' })

  res.status(200).json({ group })
})

const deleteGroup = withGroupAdmin('poistaa ryhmän', async (req, res, groupId) => {
  const { deleted } = await deleteGroupModel(groupId)
  if (!deleted) return res.status(404).json({ error: 'Ryhmää ei löydy' })

  res.status(204).end()
})


export {
  parseId,
  getGroups,
  createGroup,
  getGroup,
  requestToJoin,
  getJoinRequests,
  updateJoinRequest,
  leaveGroup,
  promoteMember,
  renameGroup,
  deleteGroup,
  removeMember
}
