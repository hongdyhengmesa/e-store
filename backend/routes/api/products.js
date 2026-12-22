const express = require("express");
const router = express.Router();

const productController = require("../../controllers/productController");
const upload = require("../../middleware/upload");
const verifyJwt = require("../../middleware/authJwt");
const verifyPermission = require("../../middleware/verifyPermission");
const { PERMISSIONS } = require("../../constants/access");

// WRITE ROUTES — authenticated management roles only.
router.post(
  "/products",
  verifyJwt,
  verifyPermission(PERMISSIONS.PRODUCTS_MANAGE),
  upload("products").single("image"),
  productController.createProduct
);

router.put(
  "/products/:id",
  verifyJwt,
  verifyPermission(PERMISSIONS.PRODUCTS_MANAGE),
  upload("products").single("image"),
  productController.updateProduct
);

router.delete(
  "/products/:id",
  verifyJwt,
  verifyPermission(PERMISSIONS.PRODUCTS_MANAGE),
  productController.deleteProduct
);

// GET ALL
router.get("/products", productController.getAllProducts);

// GET ONE
router.get("/products/:id", productController.getProductById);

module.exports = router;
