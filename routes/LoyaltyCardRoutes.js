import { Router } from "express";
import LoyaltyCard from "../controllers/LoyaltyCardController.js"
import { uploadSingle } from "../middleware/multerMiddleware.js";
const router = Router()

router.post("/create",uploadSingle,LoyaltyCard.create_loyalty_card)

export default router