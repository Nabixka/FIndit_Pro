import { getAdminMembersModel, getAdminOverviewModel, setMemberActiveModel, setReportStatusModel } from '../models/admin.model.js'
import { getAllReportModel } from '../models/items.model.js'

// get admin overview for dashboard
const getAdminOverviewService = () => 
    getAdminOverviewModel()

// get all report
const getAdminReportsService = () => 
    getAllReportModel()

// get all member
const getAdminMembersService = () => 
    getAdminMembersModel()

// activate/ban member
const setMemberActiveService = (uuid, isActive) => 
    setMemberActiveModel(uuid, isActive)

// update status of report
const setReportStatusService = (uuid, status) => {
    const normalizedStatus = typeof status === 'string' ? status.trim().toLowerCase() : ''
    if(!['lost', 'found'].includes(normalizedStatus)){
        throw new Error('INVALID_STATUS')
    }

    return setReportStatusModel(uuid, normalizedStatus)
}

export {
    getAdminOverviewService,
    getAdminReportsService,
    getAdminMembersService,
    setMemberActiveService,
    setReportStatusService
}
