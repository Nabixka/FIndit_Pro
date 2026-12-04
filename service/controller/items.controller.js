import { getitemsByCategoryService, getItemsWithLimitService } from "../services/items.service.js"

// Get Item With Limit For Dashboard
const getItemsWithLimitController = async (req, res) => {
    try{
        // Call getItemsWithLimitService
        const result = await getItemsWithLimitService()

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

        // Call getItemsByCategoryService
        const result = await getitemsByCategoryService(category)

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

export {
    getItemsWithLimitController,
    getitemsByCategoryController
}