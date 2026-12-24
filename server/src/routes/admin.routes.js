import { Router } from "express";
import { getAllUsers, updateUserStatus, } from "../controllers/admin.controller.js";
import { protect, authorizeRoles, } from "../middleware/auth.middleware.js";
const router = Router();
router.get("/users", protect, authorizeRoles("admin"), getAllUsers);
router.patch("/users/:id/status", protect, authorizeRoles("admin"), updateUserStatus);
export default router;
//# sourceMappingURL=admin.routes.js.map