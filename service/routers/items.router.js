import { Router } from "express";
import { getitemsByCategoryController, getItemsWithLimitController } from "../controller/items.controller.js";

const router = Router()

router.get('/', getItemsWithLimitController)
router.get('/:category', getitemsByCategoryController)

export default router