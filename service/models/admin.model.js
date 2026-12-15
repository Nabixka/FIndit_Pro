import { pool } from '../db/config.js'

const getAdminOverviewModel = async () => {
    const result = await pool.query(`
        SELECT
            (SELECT COUNT(*)::int FROM report_items) AS total_reports,
            (SELECT COUNT(*)::int FROM report_items WHERE status = 'lost') AS lost_reports,
            (SELECT COUNT(*)::int FROM report_items WHERE status = 'found') AS found_reports,
            (SELECT COUNT(*)::int FROM users WHERE role = 'member') AS total_members,
            (SELECT COUNT(*)::int FROM users WHERE role = 'member' AND is_active = TRUE) AS active_members,
            (SELECT COUNT(*)::int FROM users WHERE role = 'member' AND is_active = FALSE) AS inactive_members,
            (SELECT COUNT(*)::int FROM users WHERE role = 'admin' AND is_active = TRUE) AS active_admins
    `)

    return result.rows[0]
}

const getAdminReportsModel = async () => {
    const result = await pool.query(`
        SELECT
            ri.uuid,
            ri.report_title,
            ri.report_description,
            ri.items_image,
            ri.location,
            ri.latitude,
            ri.longitude,
            ri.status,
            ri.category,
            ri.reward,
            ri.items_time,
            ri.created_at,
            ri.user_report AS user_uuid,
            u.username AS reporter_name
        FROM report_items ri
        JOIN users u ON ri.user_report = u.uuid
        ORDER BY ri.created_at DESC
    `)

    return result.rows
}

const getAdminMembersModel = async () => {
    const result = await pool.query(`
        SELECT uuid, username, email, is_active, created_at
        FROM users
        WHERE role = 'member'
        ORDER BY created_at DESC
    `)

    return result.rows
}

const setMemberActiveModel = async (uuid, isActive) => {
    const result = await pool.query(`
        UPDATE users
        SET is_active = $1
        WHERE uuid = $2 AND role = 'member'
        RETURNING uuid, username, email, is_active, created_at
    `, [isActive, uuid])

    if (!result.rows[0]) {
        throw new Error('MEMBER_NOT_FOUND')
    }

    return result.rows[0]
}

const setReportStatusModel = async (uuid, status) => {
    const result = await pool.query(`
        UPDATE report_items
        SET status = $1
        WHERE uuid = $2
        RETURNING uuid, status
    `, [status, uuid])

    if (!result.rows[0]) {
        throw new Error('REPORT_NOT_FOUND')
    }

    return result.rows[0]
}

export {
    getAdminOverviewModel,
    getAdminReportsModel,
    getAdminMembersModel,
    setMemberActiveModel,
    setReportStatusModel
}
