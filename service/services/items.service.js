import { createReportModel, deleteReportModel, getAllReportModel, getitemsByCategoryModel, getMyItemsReportModel, getOneReportModel, updateReportModel } from "../models/items.model.js"
import { v7 as uuidv7 } from 'uuid'
import { parseCoordinates, parseItemsTime } from "../utils.js"

// Get All Report
const JAKARTA = { latitude: -6.2088, longitude: 106.8456 }

const getAllReportService = (latitude, longitude) =>
    getAllReportModel(
        latitude == null ? JAKARTA.latitude : latitude,
        longitude == null ? JAKARTA.longitude : longitude
    )

// Get Item By Category
const getitemsByCategoryService = (category, latitude, longitude) => 
    getitemsByCategoryModel(
        category.trim().toLowerCase(),
        latitude == null ? JAKARTA.latitude : latitude,
        longitude == null ? JAKARTA.longitude : longitude
    )


// Get One Report
const getOneReportService = (uuid) =>
    getOneReportModel(uuid)

// Get list Of My Report
const getMyItemsReportService = (user_uuid) =>
    getMyItemsReportModel(user_uuid)

// Create Report
const createReportService = async (data) => {
    // Data
    const uuid = uuidv7()
    const { latitude, longitude } = parseCoordinates(data.latitude, data.longitude)
    const payload = {
        uuid               : uuid,
        user_uuid          : data.user_uuid,
        report_title       : data.report_title,
        report_description : data.report_description,
        location           : data.location,
        latitude           : latitude,
        longitude          : longitude,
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

// Update Report
const updateReportService = async (data) => {
    const coordinates = data.latitude === undefined && data.longitude === undefined
        ? {}
        : parseCoordinates(data.latitude, data.longitude)

    // Data
    const payload = {
        uuid               : data.uuid,
        user_uuid          : data.user_uuid,
        role               : data.role,
        report_title       : data.report_title,
        report_description : data.report_description,
        location           : data.location,
        ...coordinates,
        status             : data.status,
        category           : data.category,
        reward             : data.reward,
        items_time         : parseItemsTime(data.items_time),
        items_image        : data.items_image
    }

    // Call updateReportModel
    const update = await updateReportModel(payload)

    return update
}

// Delete Report
const deleteReportService = async (user_uuid, uuid, role) => 
    deleteReportModel(user_uuid, uuid, role)

export {
    getAllReportService,
    getitemsByCategoryService,
    getOneReportService,
    getMyItemsReportService,
    createReportService,
    updateReportService,
    deleteReportService
}