import {
    getMatchNotificationsService,
    markMatchNotificationReadService,
    sendMatchSuggestionService,
} from '../services/notification.service.js'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

const sendMatchSuggestionController = async (req, res) => {
    const { lost_uuid, found_uuid } = req.body ?? {}
    if (![lost_uuid, found_uuid].every((uuid) => typeof uuid === 'string' && UUID_PATTERN.test(uuid))) {
        return res.status(400).json({ message: 'lost_uuid and found_uuid must be valid UUIDs' })
    }

    try {
        const data = await sendMatchSuggestionService(
            lost_uuid.toLowerCase(),
            found_uuid.toLowerCase(),
            req.user.uuid
        )
        return res.json({ message: 'Matching suggestion sent to report owners', data })
    } catch (error) {
        if (error.message === 'REPORT_NOT_FOUND') {
            return res.status(404).json({ message: 'One or both reports were not found' })
        }
        if (error.message === 'INVALID_MATCH_PAIR') {
            return res.status(400).json({ message: 'Reports must be a LOST and a FOUND report' })
        }
        if (error.message === 'CATEGORY_MISMATCH') {
            return res.status(400).json({ message: 'Reports must have the same category' })
        }
        if (error.message === 'RECIPIENT_NOT_FOUND') {
            return res.status(404).json({ message: 'A report owner no longer exists' })
        }
        if (error.message === 'RECIPIENT_INACTIVE') {
            return res.status(409).json({ message: 'A report owner account is inactive' })
        }
        console.error('Failed to send matching suggestion:', error)
        return res.status(500).json({ message: 'Failed to send matching suggestion' })
    }
}

const getMyMatchNotificationsController = async (req, res) => {
    try {
        const data = await getMatchNotificationsService(req.user.uuid)
        return res.json({ message: 'Notifications loaded', data })
    } catch (error) {
        console.error('Failed to load matching notifications:', error)
        return res.status(500).json({ message: 'Failed to load notifications' })
    }
}

const markMatchNotificationReadController = async (req, res) => {
    if (!UUID_PATTERN.test(req.params.uuid)) {
        return res.status(400).json({ message: 'Notification id must be a valid UUID' })
    }

    try {
        const data = await markMatchNotificationReadService(req.params.uuid, req.user.uuid)
        return res.json({ message: 'Notification marked as read', data })
    } catch (error) {
        if (error.message === 'NOTIFICATION_NOT_FOUND') {
            return res.status(404).json({ message: 'Notification not found' })
        }
        console.error('Failed to mark matching notification as read:', error)
        return res.status(500).json({ message: 'Failed to update notification' })
    }
}

export {
    sendMatchSuggestionController,
    getMyMatchNotificationsController,
    markMatchNotificationReadController,
}
