
import  { Router } from "express";

import {
  getProducts,
  getProductById,
} from "../controllers/product.controller.js";

import {
  getMySellerProducts,
  createSellerProduct,
  updateSellerProduct,
  deleteSellerProduct,
} from "../controllers/product.controller.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/auth.middleware.js";

import {
  getProductsForAdmin,
  reviewProduct,
} from "../controllers/product.controller.js";

const router = Router();

router.get("/", getProducts);
router.get("/:id", getProductById);
// Seller product management
router.get(
  "/seller/mine",
  protect,
  authorizeRoles("seller"),
  getMySellerProducts
);

router.post(
  "/seller",
  protect,
  authorizeRoles("seller"),
  createSellerProduct
);

router.patch(
  "/seller/:id",
  protect,
  authorizeRoles("seller"),
  updateSellerProduct
);

router.delete(
  "/seller/:id",
  protect,
  authorizeRoles("seller"),
  deleteSellerProduct
);

router.get(
  "/admin/all",
  protect,
  authorizeRoles("admin"),
  getProductsForAdmin
);

router.patch(
  "/admin/:id/review",
  protect,
  authorizeRoles("admin"),
  reviewProduct
);

export default router;
