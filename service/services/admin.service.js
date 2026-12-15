import {
    getAdminMembersModel,
    getAdminOverviewModel,
    getAdminReportsModel,
    setMemberActiveModel,
    setReportStatusModel
} from '../models/admin.model.js'

const getAdminOverviewService = () => getAdminOverviewModel()
const getAdminReportsService = () => getAdminReportsModel()
const getAdminMembersService = () => getAdminMembersModel()
const setMemberActiveService = (uuid, isActive) => setMemberActiveModel(uuid, isActive)

const setReportStatusService = (uuid, status) => {
    const normalizedStatus = typeof status === 'string' ? status.trim().toLowerCase() : ''
    if (!['lost', 'found'].includes(normalizedStatus)) {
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
