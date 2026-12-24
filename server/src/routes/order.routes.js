import { Router } from "express";
import { createOrder, getMyOrders, getAdminDashboardStats, getSellerOrders, updateSellerOrderItemStatus } from "../controllers/order.controller.js";
import { protect, authorizeRoles } from "../middleware/auth.middleware.js";
const router = Router();
router.get("/my-orders", protect, getMyOrders);
router.post("/", protect, createOrder);
router.get("/admin/stats", protect, authorizeRoles("admin"), getAdminDashboardStats);
router.get("/seller", protect, authorizeRoles("seller"), getSellerOrders);
router.patch("/seller/:orderId/items/:itemId/status", protect, authorizeRoles("seller"), updateSellerOrderItemStatus);
export default router;
//# sourceMappingURL=order.routes.js.map