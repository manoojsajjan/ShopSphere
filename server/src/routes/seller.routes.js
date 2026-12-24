import { Router } from "express";
import { applyAsSeller, getMySellerApplication, getSellerApplications, reviewSellerApplication, } from "../controllers/seller.controller.js";
import { protect, authorizeRoles, } from "../middleware/auth.middleware.js";
const router = Router();
// Customer routes
router.post("/apply", protect, authorizeRoles("customer"), applyAsSeller);
router.get("/my-application", protect, getMySellerApplication);
// Admin routes
router.get("/applications", protect, authorizeRoles("admin"), getSellerApplications);
router.patch("/applications/:id/review", protect, authorizeRoles("admin"), reviewSellerApplication);
export default router;
//# sourceMappingURL=seller.routes.js.map