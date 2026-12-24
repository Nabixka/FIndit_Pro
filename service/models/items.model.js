import { pool } from '../db/config.js'

// Get All Report
const getAllReportModel = async (latitude = -6.2088, longitude = 106.8456) => {
    try{
        // Query
        const getReport = await pool.query(`
            SELECT 
                ri.uuid,
                ri.report_title,
                ri.report_description,
                ri.items_image,
                ri.location,
                ri.latitude,
                ri.longitude,
                ri.user_report,
                ri.status,
                ri.reward,
                ri.items_time,
                ri.category,
                ri.created_at,
                ri.user_report AS user_uuid,
                u.username AS reporter_name,
                CASE
                    WHEN ri.latitude IS NULL OR ri.longitude IS NULL THEN NULL
                    ELSE 6371 * 2 * ASIN(SQRT(
                        POWER(SIN(RADIANS(ri.latitude - $1) / 2), 2) +
                        COS(RADIANS($1)) * COS(RADIANS(ri.latitude)) *
                        POWER(SIN(RADIANS(ri.longitude - $2) / 2), 2)
                    ))
                END AS distance_km
            FROM report_items ri
            JOIN users u ON ri.user_report = u.uuid
            ORDER BY
                (ri.latitude IS NULL OR ri.longitude IS NULL),
                CASE
                    WHEN ri.latitude IS NULL OR ri.longitude IS NULL THEN 0
                    ELSE 6371 * 2 * ASIN(SQRT(
                        POWER(SIN(RADIANS(ri.latitude - $1) / 2), 2) +
                        COS(RADIANS($1)) * COS(RADIANS(ri.latitude)) *
                        POWER(SIN(RADIANS(ri.longitude - $2) / 2), 2)
                    ))
                END ASC,
                ri.created_at DESC
        `, [latitude, longitude])

        return getReport.rows
    }
    catch(err){
        throw err
    }
}

// Get Item By Category
const getitemsByCategoryModel = async (category, latitude = -6.2088, longitude = 106.8456) => {
    try{
        const getReport = await pool.query(`
            SELECT 
                ri.uuid,
                ri.report_title,
                ri.report_description,
                ri.items_image,
                ri.location,
                ri.latitude,
                ri.longitude,
                ri.status,
                ri.reward,
                ri.items_time,
                ri.category,
                u.username AS report_name,
                CASE
                    WHEN ri.latitude IS NULL OR ri.longitude IS NULL THEN NULL
                    ELSE 6371 * 2 * ASIN(SQRT(
                        POWER(SIN(RADIANS(ri.latitude - $2) / 2), 2) +
                        COS(RADIANS($2)) * COS(RADIANS(ri.latitude)) *
                        POWER(SIN(RADIANS(ri.longitude - $3) / 2), 2)
                    ))
                END AS distance_km
            FROM report_items ri
            JOIN users u ON ri.user_report = u.uuid
            WHERE ri.category = $1
            ORDER BY
                (ri.latitude IS NULL OR ri.longitude IS NULL),
                CASE
                    WHEN ri.latitude IS NULL OR ri.longitude IS NULL THEN 0
                    ELSE 6371 * 2 * ASIN(SQRT(
                        POWER(SIN(RADIANS(ri.latitude - $2) / 2), 2) +
                        COS(RADIANS($2)) * COS(RADIANS(ri.latitude)) *
                        POWER(SIN(RADIANS(ri.longitude - $3) / 2), 2)
                    ))
                END ASC,
                ri.created_at DESC
            `, [category, latitude, longitude])
        
        return getReport.rows
    }
    catch(err){
        throw err
    }
}

// Get One Report
const getOneReportModel = async (uuid) => {
    try{
        const getReport = await pool.query(`
            SELECT
                ri.uuid,
                ri.report_title,
                ri.report_description,
                ri.items_image,
                ri.location,
                ri.latitude,
                ri.longitude,
                ri.status,
                ri.reward,
                ri.items_time,
                ri.category,
                ri.user_report AS user_uuid,
                u.uuid AS reporter_uuid,
                u.username AS reporter_name
            FROM report_items ri
            JOIN users u ON ri.user_report = u.uuid
            WHERE ri.uuid = $1
            `, [uuid])

        return getReport.rows[0]
    }
    catch(err){
        throw err
    }
}

// Get My Report
const getMyItemsReportModel = async (user_uuid) => {
    try{
        const getReport = await pool.query(`
            SELECT
                ri.uuid,
                ri.report_title,
                ri.report_description,
                ri.items_image,
                ri.location,
                ri.latitude,
                ri.longitude,
                ri.status,
                ri.reward,
                ri.items_time,
                ri.category
            FROM report_items ri
            WHERE ri.user_report = $1
            `, [user_uuid])

        return getReport.rows
    }
    catch(err){
        throw err
    }
}

// Create Report
const createReportModel = async (data) => {
    try{
        const {
            uuid,
            user_uuid,
            report_title,
            report_description,
            location,
            latitude,
            longitude,
            status,
            category,
            reward,
            items_time,
            items_image
        } = data

        const query = `
            INSERT INTO report_items (
                uuid, 
                report_title, 
                report_description, 
                items_image, 
                location, 
                latitude,
                longitude,
                status, 
                user_report, 
                category, 
                reward, 
                items_time
            ) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            RETURNING *
        `

        const values = [
            uuid,
            report_title,
            report_description,
            items_image,
            location,
            latitude,
            longitude,
            status,
            user_uuid,
            category,
            reward,
            items_time
        ]

        const insert = await pool.query(query, values)
        
        return insert.rows[0]
    }
    catch(err){
        throw err
    }
}

// Update Report
const updateReportModel = async (data) => {
    try{
        const {
            uuid,
            user_uuid,
            role,
            report_title,
            report_description,
            location,
            latitude,
            longitude,
            status,
            category,
            reward,
            items_time,
            items_image
        } = data

        const getOldData = await getOneReportModel(uuid)
        // Validation Exists
        if(!getOldData){
            throw new Error("NOT_FOUND")
        }

        // Validation it's the owner 
        if(role !== 'admin' && getOldData.user_uuid !== user_uuid){
            throw new Error("FORBIDDEN")
        }

        const query = `
            UPDATE report_items SET
                report_title = $1,
                report_description = $2,
                location = $3,
                latitude = $4,
                longitude = $5,
                status = $6,
                category = $7,
                reward = $8,
                items_time = $9,
                items_image = $10
            WHERE uuid = $11
        `

        const values = {
            report_title       : report_title ?? getOldData.report_title,
            report_description : report_description ?? getOldData.report_description,
            location           : location ?? getOldData.location,
            latitude           : latitude ?? getOldData.latitude,
            longitude          : longitude ?? getOldData.longitude,
            status             : status ?? getOldData.status,
            category           : category ?? getOldData.category,
            reward             : reward ?? getOldData.reward,
            items_time         : items_time ?? getOldData.items_time,
            items_image        : items_image ?? getOldData.items_image,
        }

        const updateReport = await pool.query(query, [...Object.values(values), uuid])

        return {
            uuid: uuid,
            ...values
        }
    }
    catch(err){
        throw err
    }
}

const deleteReportModel = async (user_uuid, uuid, role) => {
    const getReport = await getOneReportModel(uuid)
    if(!getReport){
        throw new Error("NOT_FOUND")
    }

    if(role !== 'admin' && getReport.reporter_uuid !== user_uuid){
        throw new Error("FORBIDDEN")
    }

    await pool.query(`DELETE FROM report_items WHERE uuid = $1`, [uuid])
}

export {
    getAllReportModel,
    getitemsByCategoryModel,
    getOneReportModel,
    getMyItemsReportModel,
    createReportModel,
    updateReportModel,
    deleteReportModel
}