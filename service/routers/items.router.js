import { Router } from "express";
import { getitemsByCategoryController, getItemsWithLimitController, getMyItemReportController } from "../controller/items.controller.js";
import { verifyTokenMiddleWare } from "../middlewares/token.middlewares.js";
import { uploadMiddleware } from "../middlewares/image.middleware.js";

const router = Router()

router.get('/', getItemsWithLimitController)
router.post('/', uploadMiddleware, verifyTokenMiddleWare, )
router.get('/user', verifyTokenMiddleWare, getMyItemReportController)
router.get('/category/:category', getitemsByCategoryController)

export default router