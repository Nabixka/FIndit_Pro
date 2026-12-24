import { getMatchNotificationsModel, markMatchNotificationReadModel, sendMatchSuggestionModel } from '../models/notification.model.js'

// Send Match Report to admin
const sendMatchSuggestionService = (lostUuid, foundUuid, adminUuid) => 
    sendMatchSuggestionModel(lostUuid, foundUuid, adminUuid)

// get notif as member
const getMatchNotificationsService = (recipientUuid) => 
    getMatchNotificationsModel(recipientUuid)

// mark notif as read
const markMatchNotificationReadService = (notificationUuid, recipientUuid) => 
    markMatchNotificationReadModel(notificationUuid, recipientUuid)

export {
    sendMatchSuggestionService,
    getMatchNotificationsService,
    markMatchNotificationReadService,
}
