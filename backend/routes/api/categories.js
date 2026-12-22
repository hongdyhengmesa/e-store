const express = require('express');
const router = express.Router();
const categoryController = require('../../controllers/categoryController');
const singleFileUpload = require('../../middleware/upload');
const verifyJwt = require('../../middleware/authJwt');
const verifyPermission = require('../../middleware/verifyPermission');
const { PERMISSIONS } = require('../../constants/access');

// Category Routes — reads stay public, writes require catalog management access.
router.get('/categories', categoryController.getAllCategories);
router.get('/categories/:id', categoryController.getCategoryById);
router.post('/categories', verifyJwt, verifyPermission(PERMISSIONS.CATEGORIES_MANAGE), singleFileUpload('categories').single('image'), categoryController.createCategory);
router.put('/categories/:id', verifyJwt, verifyPermission(PERMISSIONS.CATEGORIES_MANAGE), singleFileUpload('categories').single('image'), categoryController.updateCategory);
router.delete('/categories/:id', verifyJwt, verifyPermission(PERMISSIONS.CATEGORIES_MANAGE), categoryController.deleteCategory);

module.exports = router;
