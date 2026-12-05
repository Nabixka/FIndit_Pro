import { Router } from "express";
import { getitemsByCategoryController, getItemsWithLimitController, getMyItemReportController } from "../controller/items.controller.js";
import { verifyTokenMiddleWare } from "../middlewares/token.middlewares.js";

const router = Router()

router.get('/', getItemsWithLimitController)
router.get('/user', verifyTokenMiddleWare, getMyItemReportController)
router.get('/category/:category', getitemsByCategoryController)

export default router