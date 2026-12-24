import { createReportService, deleteReportService, getAllReportService, getitemsByCategoryService, getMyItemsReportService, getOneReportService, updateReportService } from "../services/items.service.js"

// Get All Item
const getAllItemController = async (req, res) => {
    try{
        const latitude = req.query.latitude == null ? null : Number(req.query.latitude)
        const longitude = req.query.longitude == null ? null : Number(req.query.longitude)
        const hasValidCoordinates =
            Number.isFinite(latitude) && Number.isFinite(longitude) &&
            latitude >= -90 && latitude <= 90 &&
            longitude >= -180 && longitude <= 180
        const result = await getAllReportService(
            hasValidCoordinates ? latitude : null,
            hasValidCoordinates ? longitude : null
        )

        // Return
        return res.json({
            message: "Success to get Data",
            data: result
        })
    }
    catch(err){
        return res.status(500).json({
            message: "Internal Server Error",
            error  : err.message,
            stack  : err.stack
        })
    }
}

// Get Item By Category
const getitemsByCategoryController = async (req, res) => {
    try{
        const { category } = req.params
        const latitude = req.query.latitude == null ? null : Number(req.query.latitude)
        const longitude = req.query.longitude == null ? null : Number(req.query.longitude)
        const hasValidCoordinates =
            Number.isFinite(latitude) && Number.isFinite(longitude) &&
            latitude >= -90 && latitude <= 90 &&
            longitude >= -180 && longitude <= 180

        // Call getItemsByCategoryService
        const result = await getitemsByCategoryService(
            category,
            hasValidCoordinates ? latitude : null,
            hasValidCoordinates ? longitude : null
        )

        // Validation no data
        if(!result || result.length === 0){
            return res.status(404).json({
                message: "Not Found"
            })
        }

        // Return 
        return res.json({
            message: "Success to get Data",
            data: result
        })
    }
    catch(err){
        return res.status(500).json({
            message: "Internal Server Error",
            error  : err.message,
            stack  : err.stack
        })
    }
}

const getOneReportController = async (req, res) => {
    try{
        const { uuid } = req.params

        // Call getOneReportService
        const result = await getOneReportService(uuid)
        if(!result){
            return res.status(404).json({
                message: "Not Found The Report"
            })
        }

        const report = { ...result }
        delete report.user_uuid
        delete report.reporter_uuid

        // return
        return res.json({
            message: "Success to get report",
            data: report
        })
    }
    catch(err){
        return res.status(500).json({
            message: "Internal Server Error",
            error  : err.message,
            stack  : err.stack
        })
    }
}

// Get My Report
const getMyItemReportController = async (req, res) => {
    try{
        const user_uuid = req.user.uuid

        // Call getMyItemReportService
        const result = await getMyItemsReportService(user_uuid)

        return res.json({
            message: "Success To Get Data",
            data: result
        })
    }
    catch(err){
        return res.status(500).json({
            message: "Internal Server Error",
            error  : err.message,
            stack  : err.stack
        })
    }
}

// Create Report
const createReportController = async (req, res) => {
    try{
        const user_uuid = req.user.uuid
        const { 
            report_title,
            report_description,
            location,
            latitude,
            longitude,
            status,
            category,
            reward,
            items_time
        } = req.body
        const items_image = req.file ? `/uploads/${req.file.filename}` : null

        // Validation is Filled
        if(!report_title || !location || !status || !category || !items_time){
            return res.status(400).json({
                message: "Must be assigned"
            })
        }

        const payload = {
            user_uuid           : user_uuid,
            report_title        : report_title,
            report_description  : report_description ?? '',
            location            : location,
            latitude            : latitude,
            longitude           : longitude,
            status              : status.trim().toLowerCase(),
            category            : category.trim().toLowerCase(),
            reward              : reward ?? '',
            items_time          : items_time,
            items_image         : items_image
        }

        // Call createReportService
        const result = await createReportService(payload)

        // Return
        return res.status(201).json({
            message: "Success to create report",
            data: result
        })
    }
    catch(err){
        if(err.message === "INVALID_ITEMS_TIME"){
            return res.status(400).json({
                message: "Wrong Time Format"
            })
        }
        else if(err.message === "INVALID_COORDINATES"){
            return res.status(400).json({
                message: "Latitude and longitude must be valid coordinates"
            })
        }
        else if(err.code === "23514"){
            return res.status(400).json({
                message: "Wrong Status/category format"
            })
        }
            
        return res.status(500).json({
            message: "Internal Server Error",
            error  : err.message,
            stack  : err.stack
        })
    }
}

const updateReportController = async (req, res) => {
    try{
        const user_uuid = req.user.uuid
        const {
            report_title,
            report_description,
            location,
            latitude,
            longitude,
            status,
            category,
            reward,
            items_time
        } = req.body
        const { uuid } = req.params
        const items_image = req.file ? `/uploads/${req.file.filename}` : undefined

        if(!report_title || !location || !status || !category || !items_time){
            return res.status(400).json({
                message: "Must be assigned"
            })
        }

        const payload = {
            uuid               : uuid,
            user_uuid          : user_uuid,
            role               : req.user.role,
            report_title       : report_title,
            report_description : report_description ?? '',
            location           : location,
            latitude           : latitude,
            longitude          : longitude,
            status             : status.trim().toLowerCase(),
            category           : category.trim().toLowerCase(),
            reward             : reward ?? '',
            items_time         : items_time,
            items_image        : items_image
        }

        // Call updateReportService
        const update = await updateReportService(payload)

        return res.json({
            message: "Success to update report",
            data: update
        })
    }
    catch(err){
        if(err.message === "INVALID_ITEMS_TIME"){
            return res.status(400).json({
                message: "Wrong Time Format"
            })
        }
        else if(err.message === "INVALID_COORDINATES"){
            return res.status(400).json({
                message: "Latitude and longitude must be valid coordinates"
            })
        }
        else if(err.message === "NOT_FOUND"){
            return res.status(404).json({
                message: "Report not found"
            })
        }
        else if(err.message === "FORBIDDEN"){
            return res.status(403).json({
                message: "You're not authorize"
            })
        }
        else if(err.code === "23514"){
            return res.status(400).json({
                message: "Wrong Status/category format"
            })
        }

        return res.status(500).json({
            message: "Internal Server Error",
            error  : err.message,
            stack  : err.stack
        }) 
    }
}

const deleteReportController = async (req, res) => {
    try{
        const user_uuid = req.user.uuid
        const { uuid } = req.params

        await deleteReportService(user_uuid, uuid, req.user.role)

        return res.sendStatus(204)
    }
    catch(err){
        if(err.message === "NOT_FOUND"){
            return res.status(404).json({
                message: "Report not found"
            })
        }
        else if(err.message === "FORBIDDEN"){
            return res.status(403).json({
                message: "You're not authorize"
            })
        }

        return res.status(500).json({
            message: "Internal Server Error",
            error  : err.message,
            stack  : err.stack
        }) 
    }
}

export {
    getAllItemController,
    getitemsByCategoryController,
    getOneReportController,
    getMyItemReportController,
    createReportController,
    updateReportController,
    deleteReportController
}