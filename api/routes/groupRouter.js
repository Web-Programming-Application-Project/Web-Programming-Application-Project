import { Router } from 'express'
import {
  getGroups,
  createGroup,
  getGroup,
  requestToJoin,
  getJoinRequests,
  updateJoinRequest,
  leaveGroup,
  removeMember
} from '../controllers/GroupController.js'
import requireAuth from '../middleware/requireAuth.js'
import optionalAuth from '../middleware/optionalAuth.js'

const router = Router()

router.get('/', optionalAuth, getGroups)
router.post('/', requireAuth, createGroup)
router.get('/:id', optionalAuth, getGroup)
router.post('/:id/join-requests', requireAuth, requestToJoin)
router.get('/:id/join-requests', requireAuth, getJoinRequests)
router.patch('/:id/join-requests/:userId', requireAuth, updateJoinRequest)
router.delete('/:id/members/me', requireAuth, leaveGroup)
router.delete('/:id/members/:userId', requireAuth, removeMember)

export default router
