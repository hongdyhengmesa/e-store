const router = require('express').Router();
const promotionController = require('../../controllers/promotionController');
const verifyJWT = require('../../middleware/authJwt');
const verifyPermission = require('../../middleware/verifyPermission');
const { PERMISSIONS } = require('../../constants/access');




router.post(
  '/promotions',
  verifyJWT,
  verifyPermission(PERMISSIONS.PROMOTIONS_MANAGE),
  promotionController.createPromotion
);

// UPDATE PROMOTION
router.put(
  '/promotions/:id',
  verifyJWT,
  verifyPermission(PERMISSIONS.PROMOTIONS_MANAGE),
  promotionController.updatePromotion
);

// DELETE PROMOTION
router.delete(
  '/promotions/:id',
  verifyJWT,
  verifyPermission(PERMISSIONS.PROMOTIONS_MANAGE),
  promotionController.deletePromotion
);

// GET ALL PROMOTIONS
router.get('/promotions', promotionController.getAllPromotions);

// GET SINGLE PROMOTION
router.get('/promotions/:id', promotionController.getPromotionById);

module.exports = router;