import { v7 as uuidv7 } from 'uuid'
import { pool } from '../db/config.js'

const sendMatchSuggestionModel = async (lostUuid, foundUuid, sentBy) => {
    const client = await pool.connect()
    let transactionStarted = false

    try{
        await client.query('BEGIN')
        transactionStarted = true
        const reportsResult = await client.query(`
            SELECT uuid, status, category, user_report
            FROM report_items
            WHERE uuid IN ($1, $2)
            FOR SHARE
        `, [lostUuid, foundUuid])

        if(reportsResult.rows.length !== 2){
            throw new Error('REPORT_NOT_FOUND')
        }

        const lost = reportsResult.rows.find((report) => report.uuid === lostUuid)
        const found = reportsResult.rows.find((report) => report.uuid === foundUuid)
        if(!lost || !found || lost.status !== 'lost' || found.status !== 'found'){
            throw new Error('INVALID_MATCH_PAIR')
        }
        if(lost.category !== found.category){
            throw new Error('CATEGORY_MISMATCH')
        }

        const recipientUuids = [...new Set([lost.user_report, found.user_report])]
        const usersResult = await client.query(`
            SELECT uuid, username, is_active
            FROM users
            WHERE uuid = ANY($1::uuid[])
        `, [recipientUuids])

        if(usersResult.rows.length !== recipientUuids.length){
            throw new Error('RECIPIENT_NOT_FOUND')
        }
        if(usersResult.rows.some((user) => !user.is_active)){
            throw new Error('RECIPIENT_INACTIVE')
        }

        const sentNotifications = []
        // Create or refresh a notification for each report owner
        for (const recipientUuid of recipientUuids) {
            const result = await client.query(`
                INSERT INTO match_notifications (
                    uuid, recipient_uuid, lost_report_uuid, found_report_uuid, sent_by
                )
                VALUES ($1, $2, $3, $4, $5)
                ON CONFLICT (recipient_uuid, lost_report_uuid, found_report_uuid)
                DO UPDATE SET
                    sent_by = EXCLUDED.sent_by,
                    is_read = FALSE,
                    created_at = NOW()
                RETURNING uuid
            `, [uuidv7(), recipientUuid, lostUuid, foundUuid, sentBy])
            sentNotifications.push(result.rows[0])
        }

        await client.query('COMMIT')
        transactionStarted = false
        return {
            recipient_count: recipientUuids.length,
            recipients: usersResult.rows.map(({ uuid, username }) => ({ uuid, username })),
            notifications: sentNotifications,
        }
    }
    catch(err){
        if(transactionStarted){
            await client.query('ROLLBACK')
        }
        throw err
    }
    finally{
        client.release()
    }
}

const getMatchNotificationsModel = async (recipientUuid) => {
    const result = await pool.query(`
        SELECT
            n.uuid,
            n.is_read,
            n.created_at,
            jsonb_build_object(
                'uuid', lost.uuid,
                'report_title', lost.report_title,
                'report_description', lost.report_description,
                'items_image', lost.items_image,
                'location', lost.location,
                'category', lost.category,
                'status', lost.status,
                'items_time', lost.items_time,
                'reporter_name', lost_user.username
            ) AS lost,
            jsonb_build_object(
                'uuid', found.uuid,
                'report_title', found.report_title,
                'report_description', found.report_description,
                'items_image', found.items_image,
                'location', found.location,
                'category', found.category,
                'status', found.status,
                'items_time', found.items_time,
                'reporter_name', found_user.username
            ) AS found
        FROM match_notifications n
        JOIN report_items lost ON lost.uuid = n.lost_report_uuid
        JOIN report_items found ON found.uuid = n.found_report_uuid
        JOIN users lost_user ON lost_user.uuid = lost.user_report
        JOIN users found_user ON found_user.uuid = found.user_report
        WHERE n.recipient_uuid = $1
        ORDER BY n.created_at DESC
        LIMIT 30
    `, [recipientUuid])

    return result.rows
}

const markMatchNotificationReadModel = async (notificationUuid, recipientUuid) => {
    const result = await pool.query(`
        UPDATE match_notifications
        SET is_read = TRUE
        WHERE uuid = $1 AND recipient_uuid = $2
        RETURNING uuid, is_read
    `, [notificationUuid, recipientUuid])

    if(!result.rows[0]){
        throw new Error('NOTIFICATION_NOT_FOUND')
    }
    return result.rows[0]
}

export {
    sendMatchSuggestionModel,
    getMatchNotificationsModel,
    markMatchNotificationReadModel,
}
