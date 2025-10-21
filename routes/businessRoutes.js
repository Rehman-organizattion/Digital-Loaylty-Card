import { Router } from "express";

import Business from "../controllers/bussinessController.js";
import {uploadSingle} from "../middleware/multerMiddleware.js"
import VerifyJwt from "../middleware/authMiddleware.js"
import AuthorizeRole from "../middleware/permissionMiddeware.js"
const router = Router()

router.post("/create",uploadSingle,Business.create_business)

router.patch("/update",uploadSingle,Business.update_business)

router.delete("/delete",Business.delete_business)

router.get("/list",VerifyJwt,AuthorizeRole(["owner"]),Business.business_list)

export default router;