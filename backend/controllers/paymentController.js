const { stripe } = require("../config/stripe.js");
const db = require("../models/index.js");

const {
  transaction: Transaction,
  order: Order,
  orderItem: OrderItem,
  product: Product,
  cart: Cart,
  cartItem: CartItem,
} = db;

// Shared finalisation used by Stripe webhook, test confirmation and manual review.
// Guarded so a repeated callback cannot decrement stock twice.
const finalizePaidOrder = async (orderId, userId) => {
  const order = await Order.findByPk(orderId);
  if (!order) throw new Error("Order not found");
  if (order.status === "paid") return { alreadyPaid: true };

  await Transaction.update({ status: "success" }, { where: { orderId } });
  await Order.update({ status: "paid" }, { where: { id: orderId } });

  const orderItems = await OrderItem.findAll({ where: { orderId } });
  for (const item of orderItems) {
    await Product.decrement("stock", {
      by: item.quantity,
      where: { id: item.productId },
    });
  }

  const cart = await Cart.findOne({
    where: { userId: order.userId || userId, status: "active" },
  });
  if (cart) {
    await CartItem.destroy({ where: { cartId: cart.id } });
    await cart.update({ status: "completed" });
  }

  return { alreadyPaid: false };
};

const createPaymentIntent = async (req, res) => {
  const userId = req.user.id;
  const { orderId } = req.body;

  try {
    if (!orderId) return res.status(400).json({ msg: "Missing orderId" });

    const order = await Order.findOne({ where: { id: orderId, userId } });
    if (!order) return res.status(404).json({ msg: "Order not found" });

    if (order.status === "paid") {
      return res.status(400).json({ msg: "Order already paid" });
    }

    const total = Number(order.totalAmount);
    const amountInCents = Math.round(total * 100); // Convert to cents

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: "usd",
      payment_method_types: ["card"],
      metadata: { orderId: order.id.toString(), userId: userId.toString() },
    });

    // Let transaction auto-generate its own integer ID
    // Store Stripe payment intent ID in metadata for tracking
    const transaction = await Transaction.create({
      orderId: order.id,
      totalAmount: total,
      paymentMethod: "credit_card",
      status: "pending",
    });

    // Return clientSecret and intent id for frontend
    return res.status(200).json({
      paymentIntentId: paymentIntent.id,
      clientSecret: paymentIntent.client_secret,
      amount: total,
      transactionId: transaction.id,
    });
  } catch (error) {
    console.error("Error creating payment intent:", error);
    return res.status(500).json({ msg: "Server error" });
  }
};

// Webhook: must use express.raw on the route
const stripeWebhook = async (req, res) => {
  let event;

  try {
    const sig = req.headers["stripe-signature"];
    event = stripe.webhooks.constructEvent(
      req.body, // raw buffer
      sig,
      process.env.STRIPE_WEBHOOK_SECRET,
    );
  } catch (err) {
    console.error("Webhook signature error:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    if (event.type === "payment_intent.succeeded") {
      const pi = event.data.object;
      const orderId = pi.metadata?.orderId;
      const userId = pi.metadata?.userId;

      if (orderId) {
        await finalizePaidOrder(orderId, userId);
      }
    }

    if (event.type === "payment_intent.payment_failed") {
      const pi = event.data.object;
      const orderId = pi.metadata?.orderId;

      // Update transaction and order to 'failed' status
      if (orderId) {
        await Transaction.update(
          { status: "failed" },
          { where: { orderId: orderId } },
        );
        await Order.update({ status: "cancelled" }, { where: { id: orderId } });
      }
    }

    return res.json({ received: true });
  } catch (err) {
    console.error("Webhook handler error:", err);
    return res.status(500).send("Webhook handler failed");
  }
};

// For testing without webhook - manually confirm payment success
const confirmPaymentSuccess = async (req, res) => {
  const userId = req.user.id;
  const { orderId } = req.body;

  try {
    if (!orderId) return res.status(400).json({ msg: "Missing orderId" });

    // Verify order belongs to user
    const order = await Order.findOne({ where: { id: orderId, userId } });
    if (!order) return res.status(404).json({ msg: "Order not found" });

    await finalizePaidOrder(orderId, userId);

    return res.json({
      msg: "Payment confirmed successfully",
      order: { id: orderId, status: "paid" },
    });
  } catch (err) {
    console.error("Confirm payment error:", err);
    return res.status(500).json({ msg: "Server error" });
  }
};

// KHQR / bank transfer: the customer uploads a slip, an admin verifies it later.
const submitManualPayment = async (req, res) => {
  const userId = req.user.id;
  const { orderId, method } = req.body;

  if (!orderId) return res.status(400).json({ msg: "Missing orderId" });
  if (!["khqr", "bank"].includes(method)) {
    return res.status(400).json({ msg: "Invalid payment method" });
  }
  if (!req.file) return res.status(400).json({ msg: "A payment slip is required" });

  try {
    const order = await Order.findOne({ where: { id: orderId, userId } });
    if (!order) return res.status(404).json({ msg: "Order not found" });
    if (["paid", "cancelled"].includes(order.status)) {
      return res.status(400).json({ msg: "This order can no longer be paid" });
    }

    const proofUrl = `/uploads/payments/${req.file.filename}`;
    const existing = await Transaction.findOne({
      where: { orderId, status: "pending_review" },
    });

    let transaction;
    if (existing) {
      await existing.update({ paymentMethod: method, proofUrl });
      transaction = existing;
    } else {
      transaction = await Transaction.create({
        orderId,
        totalAmount: order.totalAmount,
        paymentMethod: method,
        status: "pending_review",
        proofUrl,
      });
    }

    await Order.update({ status: "processing" }, { where: { id: orderId } });

    return res.status(201).json({
      msg: "Payment slip submitted. We will review it shortly.",
      transactionId: transaction.id,
      status: "pending_review",
      proofUrl,
    });
  } catch (error) {
    console.error("Submit manual payment error:", error);
    return res.status(500).json({ msg: "Server error" });
  }
};

// Admin decision on a manually submitted slip.
const reviewManualPayment = (approve) => async (req, res) => {
  try {
    const transaction = await Transaction.findByPk(req.params.transactionId);
    if (!transaction) return res.status(404).json({ msg: "Transaction not found" });

    if (!["khqr", "bank"].includes(transaction.paymentMethod)
      || transaction.status !== "pending_review") {
      return res.status(400).json({ msg: "This payment is not awaiting review" });
    }

    if (approve) {
      await finalizePaidOrder(transaction.orderId, req.user.id);
      return res.json({ msg: "Payment approved", status: "paid" });
    }

    await Transaction.update(
      { status: "failed" },
      { where: { id: transaction.id } },
    );
    await Order.update(
      { status: "cancelled" },
      { where: { id: transaction.orderId } },
    );
    return res.json({ msg: "Payment rejected", status: "cancelled" });
  } catch (error) {
    console.error("Review manual payment error:", error);
    return res.status(500).json({ msg: "Server error" });
  }
};

module.exports = {
  createPaymentIntent,
  stripeWebhook,
  confirmPaymentSuccess,
  submitManualPayment,
  reviewManualPayment,
};
