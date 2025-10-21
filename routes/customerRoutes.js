import { Router } from "express";
import CustomerController from "../controllers/customerController.js";
const router = Router()

router.post("/add",CustomerController.add_customer)

export default router