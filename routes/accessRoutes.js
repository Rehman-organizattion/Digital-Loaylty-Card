import { Router } from "express";
import AccessController from "../controllers/accessController.js";
import VerifyJWT from "../middleware/authMiddleware.js";
import AuthorizeRole from "../middleware/permissionMiddeware.js";
import { uploadSingle } from "../middleware/multerMiddleware.js";


const router = Router()

router.get("/", AccessController.root_url)

// router.post("/register",AccessController.register)

router.post("/login", AccessController.login)

router.post("/forget", AccessController.forget_password)

router.patch("/enable-2fa-authentication", AccessController.enable_two_factor_authentication)

router.post("/reset", AccessController.reset_password)

router.patch("/disable-2fa-authentication", AccessController.disable_two_factor_authentication)

router.post("/validate", AccessController.validate)

router.post("/verify-otp", AccessController.verify_otp)

router.patch("/update-profile", VerifyJWT, AuthorizeRole(["owner", "merchant", "user"]), uploadSingle, AccessController.update_profile)

export default router;