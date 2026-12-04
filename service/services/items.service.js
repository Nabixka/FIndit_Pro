import { getitemsByCategoryModel, getItemsWithLimitModel } from "../models/items.model.js"

// Get Item With Limit For Dashboard
const getItemsWithLimitService = async () => {
    // Call GetItemWithLimitModel
    const data = await getItemsWithLimitModel()

    return data
}

// Get Item By Category
const getitemsByCategoryService = async (category) => {
    // Call GetItemByCategoryModel
    const data = await getitemsByCategoryModel(category.trim().toLowerCase())

    return data
}

export {
    getItemsWithLimitService,
    getitemsByCategoryService
}