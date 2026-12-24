import { Router } from 'express'
import { getMyMatchNotificationsController, markMatchNotificationReadController } from '../controller/notification.controller.js'
import { verifyTokenMiddleWare } from '../middlewares/token.middlewares.js'

const router = Router()

// set token middleware to all endpoint
router.use(verifyTokenMiddleWare)

// get my notif
router.get('/', getMyMatchNotificationsController)

// mark notif as read
router.patch('/:uuid/read', markMatchNotificationReadController)

export default router
