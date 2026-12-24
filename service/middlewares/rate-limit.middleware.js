import crypto from 'node:crypto'
import { ipKeyGenerator, rateLimit } from 'express-rate-limit'

const getDeviceKey = (req) => {
    const deviceId = req.get('x-device-id')
    if(deviceId && /^[a-zA-Z0-9_-]{8,128}$/.test(deviceId)){
        return `device:${deviceId}`
    }

    const ip = typeof req.ip === 'string' && req.ip ? ipKeyGenerator(req.ip) : 'unknown'
    const fingerprint = `${ip}:${req.get('user-agent') || 'unknown'}`
    return `device:${crypto.createHash('sha256').update(fingerprint).digest('hex')}`
}

const createDeviceLimiter = ({ windowMs, limit, message }) => rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: getDeviceKey,
    handler: (req, res) => res.status(429).json({
        message,
        retry_after_seconds: Math.ceil((req.rateLimit.resetTime - Date.now()) / 1000)
    })
})

const apiDeviceLimiter = createDeviceLimiter({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    message: 'Too many requests from this device'
})

const authDeviceLimiter = createDeviceLimiter({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: 'Too many authentication attempts from this device'
})

export { apiDeviceLimiter, authDeviceLimiter }
