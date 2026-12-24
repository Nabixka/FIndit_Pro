import { Router } from 'express'
import { adminRegisterController, getAdminMatchesController, getAdminMembersController, getAdminOverviewController, getAdminReportsController, setMemberActiveController, setReportStatusController } from '../controller/admin.controller.js'
import { sendMatchSuggestionController } from '../controller/notification.controller.js'
import { deleteReportController, updateReportController } from '../controller/items.controller.js'
import { verifyAdminMiddleWare, verifyTokenMiddleWare } from '../middlewares/token.middlewares.js'
import { uploadMiddleware } from '../middlewares/image.middleware.js'

const router = Router()

// set token and admin middleware to all endpoint
router.use(verifyTokenMiddleWare, verifyAdminMiddleWare)

// register new admin account endpoint
router.post('/register', adminRegisterController)

// overview for dashboard
router.get('/overview', getAdminOverviewController)

// get all report endpoint
router.get('/reports', getAdminReportsController)

// get all matches report endpoint
router.get('/matches', getAdminMatchesController)

// send matches report to member endpoint
router.post('/matches/send', sendMatchSuggestionController)

// edit report status endpoint
router.patch('/reports/:uuid/status', setReportStatusController)

// update report endpoint
router.put('/reports/:uuid', uploadMiddleware(), updateReportController)

// delete report
router.delete('/reports/:uuid', deleteReportController)

// get all member endpoint
router.get('/members', getAdminMembersController)

// activated or deactived member endpoint
router.patch('/members/:uuid/status', setMemberActiveController)

export default router
