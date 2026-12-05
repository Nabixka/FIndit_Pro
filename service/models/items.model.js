import { pool } from '../db/config.js'

// Get Item With Limit For Dashboard
const getItemsWithLimitModel = async () => {
    const client = await pool.connect()
    try{
        await client.query("BEGIN")

        const getReportAnimal = await client.query(`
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
            WHERE ri.category = 'animal'
            ORDER BY ri.created_at DESC
            LIMIT 10
            `)

        const getReportPerson = await client.query(`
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
            WHERE ri.category = 'person'
            ORDER BY ri.created_at DESC
            LIMIT 10
            `)

        const getReportItems = await client.query(`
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
            WHERE ri.category = 'other'
            ORDER BY ri.created_at DESC
            LIMIT 10
            `)


        await client.query("COMMIT")

        return {
            animal : getReportAnimal.rows,
            person : getReportPerson.rows,
            items  : getReportItems.rows
        }
    }
    catch(err){
        await client.query("ROLLBACK")
        throw err
    }
    finally{
        client.release()
    }
}

// Get Item By Category
const getitemsByCategoryModel = async (category) => {
    try{
        const getItem = await pool.query(`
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
            ` , [category])
        
        return getItem.rows
    }
    catch(err){
        throw err
    }
}

// Get My Report
const getMyItemsReportModel = async (user_uuid) => {
    try{
        const getItem = await pool.query(`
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

        return getItem.rows
    }
    catch(err){
        throw err
    }
}

export {
    getItemsWithLimitModel,
    getitemsByCategoryModel,
    getMyItemsReportModel
}