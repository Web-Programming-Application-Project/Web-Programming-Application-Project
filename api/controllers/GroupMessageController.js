import validator from 'validator'
import { findMembership } from '../models/Group.js'
import {
  findGroupMessages,
  createGroupMessage as createGroupMessageModel
} from '../models/GroupMessage.js'

const MAX_MESSAGE_LENGTH = 2000
const PAGE_SIZE = 50

const parseId = (value) => {
  if (typeof value !== 'string' && typeof value !== 'number') return null
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

const parseContent = (body = {}) => {
  const content = typeof body.content === 'string' ? body.content.trim() : ''
  return validator.isLength(content, { min: 1, max: MAX_MESSAGE_LENGTH }) ? content : null
}

// Viestit ovat näkyvissä vain ryhmän jäsenille.
const withGroupMember = (action) => async (req, res, next) => {
  try {
    const groupId = parseId(req.params.id)
    if (!groupId) return res.status(400).json({ error: 'Virheellinen ryhmä' })

    const membership = await findMembership(groupId, req.user.id)
    if (!membership) return res.status(404).json({ error: 'Ryhmää ei löydy' })

    await action(req, res, groupId)
  } catch (error) {
    next(error)
  }
}

const getGroupMessages = withGroupMember(async (req, res, groupId) => {
  const { before } = req.query
  const beforeId = before === undefined ? null : parseId(before)
  if (before !== undefined && !beforeId)
    return res.status(400).json({ error: 'Virheellinen viestikursori' })

  const messages = await findGroupMessages(groupId, { before: beforeId, limit: PAGE_SIZE })
  res.status(200).json({ messages, hasMore: messages.length === PAGE_SIZE })
})

const createGroupMessage = withGroupMember(async (req, res, groupId) => {
  const content = parseContent(req.body)
  if (!content)
    return res.status(400).json({
      error: `Kirjoita viesti (1–${MAX_MESSAGE_LENGTH} merkkiä)`
    })

  const message = await createGroupMessageModel({
    groupId,
    userId: req.user.id,
    content
  })
  res.status(201).json({ message })
})

export { getGroupMessages, createGroupMessage }
