import {
    getMatchNotificationsModel,
    markMatchNotificationReadModel,
    sendMatchSuggestionModel,
} from '../models/notification.model.js'

const sendMatchSuggestionService = (lostUuid, foundUuid, adminUuid) =>
    sendMatchSuggestionModel(lostUuid, foundUuid, adminUuid)

const getMatchNotificationsService = (recipientUuid) =>
    getMatchNotificationsModel(recipientUuid)

const markMatchNotificationReadService = (notificationUuid, recipientUuid) =>
    markMatchNotificationReadModel(notificationUuid, recipientUuid)

export {
    sendMatchSuggestionService,
    getMatchNotificationsService,
    markMatchNotificationReadService,
}
