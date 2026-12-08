import { pool } from '../db/config.js'

// Get Item With Limit For Dashboard
const getItemsWithLimitModel = async () => {
    try{
        // Query
        const query = `
            SELECT 
                ri.uuid,
                ri.report_title,
                ri.report_description,
                ri.items_image,
                ri.location,
                ri.user_report,
                ri.status,
                ri.reward,
                ri.items_time,
                u.username AS reporter_name
            FROM report_items ri
            JOIN users u ON ri.user_report = u.uuid
            WHERE ri.category = $1
            ORDER BY ri.created_at DESC
            LIMIT 10
        `

        // Get Data
        const [animalRes, personRes, otherRes] = await Promise.all([
            pool.query(query, ["animal"]),
            pool.query(query, ["person"]),
            pool.query(query, ["other"])
        ])

        return {
            animal : animalRes.rows,
            person : personRes.rows,
            items  : otherRes.rows
        }
    }
    catch(err){
        throw err
    }
}

// Get Item By Category
const getitemsByCategoryModel = async (category) => {
    try{
        const getReport = await pool.query(`
            SELECT 
                ri.uuid,
                ri.report_title,
                ri.report_description,
                ri.items_image,
                ri.location,
                ri.status,
                ri.reward,
                ri.items_time,
                u.username AS report_name
            FROM report_items ri
            JOIN users u ON ri.user_report = u.uuid
            WHERE ri.category = $1
            ORDER BY ri.created_at DESC
            `, [category])
        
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
                ri.status,
                ri.reward,
                ri.items_time,
                u.uuid AS reporter_uuid,
                u.username AS reporter_name
            FROM report_items ri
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
                ri.status,
                ri.reward,
                ri.items_time,
            FROM report_items ri
            WHERE u.uuid = $1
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
                status, 
                user_report, 
                category, 
                reward, 
                items_time
            ) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING *
        `

        const values = [
            uuid,
            report_title,
            report_description,
            items_image,
            location,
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
            report_title,
            report_description,
            location,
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
        if(getOldData.user_uuid !== user_uuid){
            throw new Error("FORBIDDEN")
        }

        const query = `
            UPDATE report_items SET
                report_title = $1,
                report_description = $2,
                location = $3,
                status = $4,
                category = $5,
                reward = $6,
                items_time = $7,
                items_image = $8
            WHERE uuid = $9
        `

        const values = {
            report_title       : report_title ?? getOldData.report_title,
            report_description : report_description ?? getOldData.report_description,
            location           : location ?? getOldData.location,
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

export {
    getItemsWithLimitModel,
    getitemsByCategoryModel,
    getOneReportModel,
    getMyItemsReportModel,
    createReportModel,
    updateReportModel
}