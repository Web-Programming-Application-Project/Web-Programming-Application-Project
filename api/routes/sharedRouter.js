import { Router } from 'express'
import { getSharedList } from '../controllers/ListController.js'

const router = Router()

// Julkinen reitti: ei vaadi kirjautumista, vain luettavissa
router.get('/:token', getSharedList)

export default router
