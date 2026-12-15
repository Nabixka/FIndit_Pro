import { registerService } from '../services/auth.service.js'
import {
    getAdminMembersService,
    getAdminOverviewService,
    getAdminReportsService,
    setMemberActiveService,
    setReportStatusService
} from '../services/admin.service.js'
import { getAdminMatchesService } from '../services/matching.service.js'

const adminRegisterController = async (req, res) => {
    try {
        const { username, email, password } = req.body ?? {}
        if (![username, email, password].every((value) => typeof value === 'string' && value.trim())) {
            return res.status(400).json({ message: 'Username, email, and password are required' })
        }
        if (password.trim().length < 8) {
            return res.status(400).json({ message: 'Password must be at least 8 characters' })
        }

        const admin = await registerService(username, email, password, 'admin', false)
        return res.status(201).json({
            message: 'Admin account created',
            data: admin
        })
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ message: 'Email or username already registered' })
        }

        return res.status(500).json({
            message: 'Internal Server Error',
            error: error.message
        })
    }
}

const getAdminOverviewController = async (req, res) => {
    try {
        const data = await getAdminOverviewService()
        return res.json({ message: 'Admin overview loaded', data })
    } catch (error) {
        return res.status(500).json({ message: 'Internal Server Error', error: error.message })
    }
}

const getAdminReportsController = async (req, res) => {
    try {
        const data = await getAdminReportsService()
        return res.json({ message: 'Admin reports loaded', data })
    } catch (error) {
        return res.status(500).json({ message: 'Internal Server Error', error: error.message })
    }
}

const getAdminMatchesController = async (req, res) => {
    try {
        const data = await getAdminMatchesService()
        return res.json({ message: 'Report matches loaded', data })
    } catch (error) {
        console.error('Failed to calculate report matches:', error)
        return res.status(500).json({
            message: 'Failed to calculate report matches',
            error: error.message
        })
    }
}

const getAdminMembersController = async (req, res) => {
    try {
        const data = await getAdminMembersService()
        return res.json({ message: 'Admin members loaded', data })
    } catch (error) {
        return res.status(500).json({ message: 'Internal Server Error', error: error.message })
    }
}

const setMemberActiveController = async (req, res) => {
    try {
        const { is_active } = req.body ?? {}
        if (typeof is_active !== 'boolean') {
            return res.status(400).json({ message: 'is_active must be a boolean' })
        }

        const data = await setMemberActiveService(req.params.uuid, is_active)
        return res.json({ message: 'Member status updated', data })
    } catch (error) {
        if (error.message === 'MEMBER_NOT_FOUND') {
            return res.status(404).json({ message: 'Member not found' })
        }
        return res.status(500).json({ message: 'Internal Server Error', error: error.message })
    }
}

const setReportStatusController = async (req, res) => {
    try {
        const data = await setReportStatusService(req.params.uuid, req.body?.status)
        return res.json({ message: 'Report status updated', data })
    } catch (error) {
        if (error.message === 'INVALID_STATUS') {
            return res.status(400).json({ message: 'Status must be lost or found' })
        }
        if (error.message === 'REPORT_NOT_FOUND') {
            return res.status(404).json({ message: 'Report not found' })
        }
        return res.status(500).json({ message: 'Internal Server Error', error: error.message })
    }
}

export {
    adminRegisterController,
    getAdminOverviewController,
    getAdminReportsController,
    getAdminMatchesController,
    getAdminMembersController,
    setMemberActiveController,
    setReportStatusController
}
