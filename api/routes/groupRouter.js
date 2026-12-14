import { Router } from 'express'
import {
  getGroups,
  createGroup,
  getGroup,
  requestToJoin,
  getJoinRequests,
  updateJoinRequest,
  leaveGroup,
  removeMember,
  renameGroup,
  promoteMember,
  deleteGroup
} from '../controllers/GroupController.js'
import { requireAuth, optionalAuth } from '../middleware/auth.js'
import { getGroupMessages, createGroupMessage } from '../controllers/GroupMessageController.js'

const router = Router()

router.get('/', optionalAuth, getGroups)
router.post('/', requireAuth, createGroup)
router.get('/:id', optionalAuth, getGroup)
router.get('/:id/messages', requireAuth, getGroupMessages)
router.post('/:id/messages', requireAuth, createGroupMessage)
router.post('/:id/join-requests', requireAuth, requestToJoin)
router.get('/:id/join-requests', requireAuth, getJoinRequests)
router.patch('/:id/join-requests/:userId', requireAuth, updateJoinRequest)
router.delete('/:id/members/me', requireAuth, leaveGroup)
router.delete('/:id/members/:userId', requireAuth, removeMember)
router.patch('/:id', requireAuth, renameGroup)
router.patch('/:id/members/:userId', requireAuth, promoteMember)
router.delete('/:id', requireAuth, deleteGroup)


export default router
