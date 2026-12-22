const express = require('express');
const router = express.Router();
const { getUserStatistics } = require('../controllers/statisticsController');
const verifyJwt = require('../middleware/authJwt');
const verifyPermission = require('../middleware/verifyPermission');
const { PERMISSIONS } = require('../constants/access');

// Apply JWT verification and reporting access control
router.use(verifyJwt);
router.use(verifyPermission(PERMISSIONS.ANALYTICS_VIEW));

// GET /api/statistics - Get user statistics
router.get('/', getUserStatistics);

module.exports = router;
