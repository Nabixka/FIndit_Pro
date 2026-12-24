import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import authRouter from './routers/auth.router.js'
import itemsRouter from './routers/items.router.js'
import adminRouter from './routers/admin.router.js'
import notificationsRouter from './routers/notifications.router.js'
import { checkHealth, cronJob } from './check-health.js'
import { apiDeviceLimiter } from './middlewares/rate-limit.middleware.js'

const app   = express()
const port  = process.env.APP_PORT || 4000

app.set("trust proxy", 1)
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
}))
app.use(cookieParser())
app.use(express.json())
app.use(cors({
    origin      : process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials : true
}))
app.use(apiDeviceLimiter)

// Check Health
app.use('/check-health', checkHealth)

// Auth
app.use('/auth', authRouter)

// Report/Item
app.use('/report-items', itemsRouter)

// Admin
app.use('/admin', adminRouter)
app.use('/notifications', notificationsRouter)

// Uploads
app.use('/uploads', express.static('uploads'))

app.listen(port, () => {
    console.log(`Application run in port ${port}`),
    cronJob()
})