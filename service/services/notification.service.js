import { getMatchNotificationsModel, markMatchNotificationReadModel, sendMatchSuggestionModel } from '../models/notification.model.js'

const sendMatchSuggestionService = (lostUuid, foundUuid, adminUuid) => {
    const sendMatch = sendMatchSuggestionModel(lostUuid, foundUuid, adminUuid)

    return sendMatch
}

const getMatchNotificationsService = (recipientUuid) => {
    const getMatch = getMatchNotificationsModel(recipientUuid)

    return getMatch
}

const markMatchNotificationReadService = (notificationUuid, recipientUuid) => {
    const markMatch = markMatchNotificationReadModel(notificationUuid, recipientUuid)

    return markMatch
}

export {
    sendMatchSuggestionService,
    getMatchNotificationsService,
    markMatchNotificationReadService,
}
