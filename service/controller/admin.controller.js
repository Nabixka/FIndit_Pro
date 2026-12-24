import { registerService } from '../services/auth.service.js'
import { getAdminMembersService, getAdminOverviewService, getAdminReportsService, setMemberActiveService, setReportStatusService } from '../services/admin.service.js'
import { getAdminMatchesService } from '../services/matching.service.js'

const adminRegisterController = async (req, res) => {
    try{
        const { username, email, password } = req.body ?? {}

        // Validation input
        if(![username, email, password].every((value) => typeof value === 'string' && value.trim())){
            return res.status(400).json({
                message: 'Username, email, and password are required'
            })
        }

        // Validation Password length
        if(password.trim().length < 8){
            return res.status(400).json({
                message: 'Password must be at least 8 characters'
            })
        }

        // Call registerService
        const result = await registerService(username, email, password, 'admin', false)

        // Return
        return res.status(201).json({
            message: 'Admin account created',
            data: result
        })
    }
    catch(err){
        if(err.code === "23505"){
            let message = "Email or username already registered"

            if(err.constraint?.includes('email')){
                message = "Email already registered"
            } 
            else if(err.constraint?.includes('username')){
                message = "Username already registered"
            }

            return res.status(409).json({
                message
            })
        }

        return res.status(500).json({
            message: 'Internal Server Error',
            error: err.message
        })
    }
}

const getAdminOverviewController = async (req, res) => {
    try{
        // Call getAdminOverviewService
        const result = await getAdminOverviewService()
        return res.json({
            message: 'Admin overview loaded',
            data: result
        })
    }
    catch(err){
        return res.status(500).json({
            message: 'Internal Server Error',
            error: err.message
        })
    }
}

const getAdminReportsController = async (req, res) => {
    try{
        const result = await getAdminReportsService()
        return res.json({
            message: 'Admin reports loaded',
            data: result
        })
    }
    catch(err){
        return res.status(500).json({
            message: 'Internal Server Error',
            error: err.message
        })
    }
}

const getAdminMatchesController = async (req, res) => {
    try{
        const result = await getAdminMatchesService()
        return res.json({
            message: 'Report matches loaded',
            data: result
        })
    }
    catch(err){
        console.error('Failed to calculate report matches:', err)
        return res.status(500).json({
            message: 'Failed to calculate report matches',
            error: err.message
        })
    }
}

const getAdminMembersController = async (req, res) => {
    try{
        const result = await getAdminMembersService()
        return res.json({
            message: 'Admin members loaded',
            data: result
        })
    }
    catch(err){
        return res.status(500).json({
            message: 'Internal Server Error',
            error: err.message
        })
    }
}

const setMemberActiveController = async (req, res) => {
    try{
        const { is_active } = req.body ?? {}
        if(typeof is_active !== 'boolean'){
            return res.status(400).json({
                message: 'is_active must be a boolean'
            })
        }

        const result = await setMemberActiveService(req.params.uuid, is_active)
        return res.json({
            message: 'Member status updated',
            data: result
        })
    }
    catch(err){
        if(err.message === 'MEMBER_NOT_FOUND'){
            return res.status(404).json({
                message: 'Member not found'
            })
        }
        return res.status(500).json({
            message: 'Internal Server Error',
            error: err.message
        })
    }
}

const setReportStatusController = async (req, res) => {
    try{
        const result = await setReportStatusService(req.params.uuid, req.body?.status)
        return res.json({
            message: 'Report status updated',
            data: result
        })
    }
    catch(err){
        if(err.message === 'INVALID_STATUS'){
            return res.status(400).json({
                message: 'Status must be lost or found'
            })
        }
        if(err.message === 'REPORT_NOT_FOUND'){
            return res.status(404).json({
                message: 'Report not found'
            })
        }
        return res.status(500).json({
            message: 'Internal Server Error',
            error: err.message
        })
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
