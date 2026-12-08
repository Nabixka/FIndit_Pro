import { createReportModel, getitemsByCategoryModel, getItemsWithLimitModel, getMyItemsReportModel } from "../models/items.model.js"
import { v7 as uuidv7 } from 'uuid'
import { parseItemsTime } from "../utils.js"

// Get Item With Limit For Dashboard
const getItemsWithLimitService = async () => {
    // Call getItemWithLimitModel
    const data = await getItemsWithLimitModel()

    return data
}

// Get Item By Category
const getitemsByCategoryService = async (category) => {
    // Call getItemByCategoryModel
    const data = await getitemsByCategoryModel(category.trim().toLowerCase())

    return data
}

// Get My Report
const getMyItemsReportService = async (user_uuid) => {
    // Call getMyItemReportModel
    const data = await getMyItemsReportModel(user_uuid)

    return data
}

// Create Report
const createReportService = async (data) => {
    // Data
    const uuid = uuidv7()
    const payload = {
        uuid               : uuid,
        user_uuid          : data.user_uuid,
        report_title       : data.report_title,
        report_description : data.report_description,
        location           : data.location,
        status             : data.status,
        category           : data.category,
        reward             : data.reward,
        items_time         : parseItemsTime(data.items_time),
        items_image        : data.items_image
    }

    // Call createReportModel
    const insert = await createReportModel(payload)

    return insert
}

export {
    getItemsWithLimitService,
    getitemsByCategoryService,
    getMyItemsReportService,
    createReportService
}