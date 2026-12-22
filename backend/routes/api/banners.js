const express = require('express')
const router = express.Router()

const bannerController = require('../../controllers/bannerController')
const upload = require('../../middleware/upload') // ✅ function
const verifyJwt = require('../../middleware/authJwt')
const verifyPermission = require('../../middleware/verifyPermission')
const { PERMISSIONS } = require('../../constants/access')

/// GET all banners
router.get('/', bannerController.getAll)

// WRITE ROUTES — authenticated management roles only.
router.post(
  '/',
  verifyJwt,
  verifyPermission(PERMISSIONS.BANNERS_MANAGE),
  upload('banners').single('image'),
  bannerController.create
)

router.put(
  '/:id',
  verifyJwt,
  verifyPermission(PERMISSIONS.BANNERS_MANAGE),
  upload('banners').single('image'),
  bannerController.update
)

router.delete(
  '/:id',
  verifyJwt,
  verifyPermission(PERMISSIONS.BANNERS_MANAGE),
  bannerController.remove
)
module.exports = router
