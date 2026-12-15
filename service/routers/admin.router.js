import { Router } from 'express'
import {
    adminRegisterController,
    getAdminMatchesController,
    getAdminMembersController,
    getAdminOverviewController,
    getAdminReportsController,
    setMemberActiveController,
    setReportStatusController
} from '../controller/admin.controller.js'
import { sendMatchSuggestionController } from '../controller/notification.controller.js'
import { deleteReportController, updateReportController } from '../controller/items.controller.js'
import { verifyAdminMiddleWare, verifyTokenMiddleWare } from '../middlewares/token.middlewares.js'
import { uploadMiddleware } from '../middlewares/image.middleware.js'

const router = Router()

router.use(verifyTokenMiddleWare, verifyAdminMiddleWare)

router.post('/register', adminRegisterController)
router.get('/overview', getAdminOverviewController)
router.get('/reports', getAdminReportsController)
router.get('/matches', getAdminMatchesController)
router.post('/matches/send', sendMatchSuggestionController)
router.patch('/reports/:uuid/status', setReportStatusController)
router.put('/reports/:uuid', uploadMiddleware(), updateReportController)
router.delete('/reports/:uuid', deleteReportController)
router.get('/members', getAdminMembersController)
router.patch('/members/:uuid/status', setMemberActiveController)

export default router
