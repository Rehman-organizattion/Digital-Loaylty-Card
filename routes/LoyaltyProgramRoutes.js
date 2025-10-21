import { Router } from "express";
import LoyaltyProgramController from "../controllers/LoyaltyProgramController.js";

const router = Router()

router.post("/create",LoyaltyProgramController.create_loyalty_program)

export default router