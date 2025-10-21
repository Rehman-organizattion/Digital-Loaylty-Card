import { Router } from "express";
import RoleContoller from "../controllers/roleController.js";

const router = Router()

router.post("/add",RoleContoller.add_role)

router.get("/list",RoleContoller.roles_list)

export default router;