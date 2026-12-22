// backend/routes/payments.js
const express = require("express");
const verifyJWT = require("../../middleware/authJwt.js");
const verifyPermission = require("../../middleware/verifyPermission.js");
const { PERMISSIONS } = require("../../constants/access.js");
const upload = require("../../middleware/upload.js");
const {
  createPaymentIntent,
  stripeWebhook,
  confirmPaymentSuccess,
  submitManualPayment,
  reviewManualPayment,
} = require("../../controllers/paymentController.js");

// Webhook router - MUST use raw body and come before JSON parser
const webhookRouter = express.Router();
webhookRouter.post(
  "/payments/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhook,
);

// Multer errors (bad type / too large) should be a clean 400, not a 500.
const uploadSlip = (req, res, next) => {
  upload("payments").single("proof")(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message });
    return next();
  });
};

// API routes - can use JSON parser
const apiRouter = express.Router();
apiRouter.post(
  "/payments/create-intent",
  verifyJWT,
  express.json(),
  createPaymentIntent,
);

apiRouter.post(
  "/payments/confirm-success",
  verifyJWT,
  express.json(),
  confirmPaymentSuccess,
);

// KHQR / bank transfer: multipart form with a payment slip image.
apiRouter.post(
  "/payments/manual",
  verifyJWT,
  uploadSlip,
  submitManualPayment,
);

// Admin review of manually submitted slips.
apiRouter.post(
  "/payments/transactions/:transactionId/approve",
  verifyJWT,
  verifyPermission(PERMISSIONS.ORDERS_MANAGE),
  reviewManualPayment(true),
);

apiRouter.post(
  "/payments/transactions/:transactionId/reject",
  verifyJWT,
  verifyPermission(PERMISSIONS.ORDERS_MANAGE),
  reviewManualPayment(false),
);

module.exports = {
  webhookOnly: webhookRouter,
  apiRoutes: apiRouter,
};
