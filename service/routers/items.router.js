import { Router } from "express";
import { createReportController, deleteReportController, getAllItemController, getitemsByCategoryController, getMyItemReportController } from "../controller/items.controller.js";
import { verifyTokenMiddleWare } from "../middlewares/token.middlewares.js";
import { uploadMiddleware } from "../middlewares/image.middleware.js";

const router = Router()

// Get Item with limit (for landing)
router.get('/', getAllItemController)

// Create Report
router.post('/', verifyTokenMiddleWare, uploadMiddleware(), createReportController)

// Get My Report
router.get('/user', verifyTokenMiddleWare, getMyItemReportController)

// Get Item By Category
router.get('/category/:category', getitemsByCategoryController)

// Delete Report
router.delete('/:uuid', verifyTokenMiddleWare, deleteReportController)

export default router