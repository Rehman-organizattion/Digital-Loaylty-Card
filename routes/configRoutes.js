import { Router } from "express";
import AppConfig from "../controllers/appConfigController.js";

const router = Router()

router.post("/add",AppConfig.add_config)

export default router;