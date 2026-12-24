import { Router } from "express";
import { uploadProductImages } from "../controllers/upload.controller.js";
import upload from "../middleware/upload.middleware.js";
import { protect, authorizeRoles, } from "../middleware/auth.middleware.js";
const router = Router();
router.post("/images", protect, authorizeRoles("seller"), upload.array("images", 5), uploadProductImages);
export default router;
//# sourceMappingURL=upload.routes.js.map