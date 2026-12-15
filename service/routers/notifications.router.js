import { Router } from 'express'
import {
    getMyMatchNotificationsController,
    markMatchNotificationReadController,
} from '../controller/notification.controller.js'
import { verifyTokenMiddleWare } from '../middlewares/token.middlewares.js'

const router = Router()

router.use(verifyTokenMiddleWare)
router.get('/', getMyMatchNotificationsController)
router.patch('/:uuid/read', markMatchNotificationReadController)

export default router
