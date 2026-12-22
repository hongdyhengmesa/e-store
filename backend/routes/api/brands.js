const express = require('express');
const router = express.Router();
const brandController = require('../../controllers/brandController');
const verifyJwt = require('../../middleware/authJwt');
const verifyPermission = require('../../middleware/verifyPermission');
const { PERMISSIONS } = require('../../constants/access');

// Brand Routes — reads stay public, writes require catalog management access.
router.get('/brands', brandController.getAllBrands);
router.get('/brands/:id', brandController.getBrandById);
router.post('/brands', verifyJwt, verifyPermission(PERMISSIONS.PRODUCTS_MANAGE), brandController.createBrand);
router.put('/brands/:id', verifyJwt, verifyPermission(PERMISSIONS.PRODUCTS_MANAGE), brandController.updateBrand);
router.delete('/brands/:id', verifyJwt, verifyPermission(PERMISSIONS.PRODUCTS_MANAGE), brandController.deleteBrand);
module.exports = router;
