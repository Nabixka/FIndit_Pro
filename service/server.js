import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import authRouter from './routers/auth.router.js'
import itemsRouter from './routers/items.router.js'

const app   = express()
const port  = process.env.APP_PORT || 4000

app.set("trust_proxy", 1)
app.use(helmet())
app.use(cookieParser())
app.use(express.json())
app.use(express.static('uploads'))
app.use(cors({
    origin      : process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials : true
}))


app.use('/auth', authRouter)
app.use('/report-items', itemsRouter)

app.listen(port, () => {
    console.log(`Application run in port ${port}`)
})