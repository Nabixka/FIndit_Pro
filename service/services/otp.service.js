import crypto from 'node:crypto'
import nodemailer from 'nodemailer'
import { pool } from '../db/config.js'

const hashOtp = (code) =>
    crypto.createHash('sha256').update(String(code)).digest('hex')

const createTransport = () => {
    if(!process.env.SMTP_HOST){
        throw new Error('SMTP_NOT_CONFIGURED')
    }

    return nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === 'true',
        auth: process.env.SMTP_USER ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        } : undefined
    })
}

const requestRegistrationOtpService = async ({ username, email, passwordHash }) => {
    const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0')
    const ttlMinutes = Math.max(1, Number(process.env.OTP_TTL_MINUTES || 10))

    const transporter = createTransport()
    try{
        await pool.query(`
            INSERT INTO otp_registrations (
                email, username, password_hash, code_hash, expires_at, attempts
            )
            VALUES ($1, $2, $3, $4, NOW() + ($5 * INTERVAL '1 minute'), 0)
            ON CONFLICT (email) DO UPDATE SET
                username = EXCLUDED.username,
                password_hash = EXCLUDED.password_hash,
                code_hash = EXCLUDED.code_hash,
                expires_at = EXCLUDED.expires_at,
                attempts = 0,
                created_at = NOW()
        `, [email, username, passwordHash, hashOtp(code), ttlMinutes])

        await transporter.sendMail({
            from: process.env.SMTP_FROM || process.env.SMTP_USER,
            to: email,
            subject: 'Your FindIt verification code',
            text: `Your FindIt verification code is ${code}. It expires in ${ttlMinutes} minutes.`,
            html: `<p>Your FindIt verification code is <strong>${code}</strong>.</p><p>It expires in ${ttlMinutes} minutes.</p>`
        })
    }
    catch(err){
        await pool.query(`DELETE FROM otp_registrations WHERE email = $1`, [email])
        throw err
    }
}

const verifyRegistrationOtpService = async (email, code) => {
    const registration = await pool.query(`
        SELECT email, username, password_hash, code_hash, expires_at, attempts
        FROM otp_registrations
        WHERE email = $1
    `, [email])

    const pending = registration.rows[0]
    if(!pending){
        throw new Error('OTP_NOT_FOUND')
    }
    if(new Date(pending.expires_at).getTime() <= Date.now()){
        await pool.query(`DELETE FROM otp_registrations WHERE email = $1`, [email])
        throw new Error('OTP_EXPIRED')
    }
    if(pending.attempts >= 5){
        throw new Error('OTP_TOO_MANY_ATTEMPTS')
    }
    if(hashOtp(code) !== pending.code_hash){
        await pool.query(`
            UPDATE otp_registrations
            SET attempts = attempts + 1
            WHERE email = $1
        `, [email])
        throw new Error('OTP_INVALID')
    }

    return pending
}

const consumeRegistrationOtpService = async (email) => {
    await pool.query(`DELETE FROM otp_registrations WHERE email = $1`, [email])
}

export {
    requestRegistrationOtpService,
    verifyRegistrationOtpService,
    consumeRegistrationOtpService
}
