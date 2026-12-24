// backend/controllers/analyticsController.js
const db = require("../models/index.js");
const { Op } = require("sequelize");

const sequelize = db.sequelize; // Get the sequelize instance from models
const Order = db.order;
const OrderItem = db.orderItem;
const Product = db.product;
const Cart = db.cart;
const CartItem = db.cartItem;
const Category = db.category;
const Brand = db.brand;
const User = db.user;

// Get key metrics (Total Revenue, Orders, Users, Cart Abandonment)
const getKeyMetrics = async (req, res) => {
  try {
    // Total Revenue from paid orders
    const totalRevenueData = await Order.findAll({
      where: { status: "paid" },
      attributes: [
        [sequelize.fn("SUM", sequelize.col("totalAmount")), "totalRevenue"],
      ],
      raw: true,
    });

    const totalRevenue = totalRevenueData[0]?.totalRevenue || 0;

    // Total Orders (paid)
    const totalOrders = await Order.count({
      where: { status: "paid" },
    });

    // All registered accounts (matches the Users admin screen)
    const totalUsers = await User.count();

    // Customers who have actually placed a paid order
    const buyerData = await sequelize.query(
      `SELECT COUNT(DISTINCT "userId") AS count FROM "orders" WHERE status = 'paid'`,
      { type: sequelize.QueryTypes.SELECT },
    );
    const activeUsers = parseInt(buyerData[0]?.count, 10) || 0;

    // Cart Abandonment Rate
    const totalCarts = await Cart.count();
    const completedCarts = await Cart.count({ where: { status: "completed" } });
    const abandonedCarts = totalCarts - completedCarts;
    const abandonmentRate =
      totalCarts > 0 ? ((abandonedCarts / totalCarts) * 100).toFixed(2) : 0;

    res.status(200).json({
      totalRevenue: parseFloat(totalRevenue),
      totalOrders,
      totalUsers,
      activeUsers,
      cartAbandonmentRate: parseFloat(abandonmentRate),
    });
  } catch (err) {
    console.error("getKeyMetrics error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

// Get Top Performing Products
const getTopProducts = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;

    const topProducts = await sequelize.query(
      `SELECT 
        p.id,
        p.name,
        COALESCE(SUM(oi.quantity), 0) AS "totalSales",
        COALESCE(SUM(CAST(oi.price AS DECIMAL(10,2)) * oi.quantity), 0) AS "totalRevenue"
      FROM "products" p
      INNER JOIN "orderItems" oi ON p.id = oi."productId"
      INNER JOIN "orders" o ON oi."orderId" = o.id AND o.status = 'paid'
      GROUP BY p.id, p.name
      ORDER BY "totalSales" DESC
      LIMIT ?`,
      {
        replacements: [limit],
        type: sequelize.QueryTypes.SELECT,
      }
    );

    // Only real figures from paid orders — no fabricated growth figures.
    const products = topProducts.map((product) => ({
      id: product.id,
      name: product.name,
      sales: parseInt(product.totalSales) || 0,
      revenue: parseFloat(product.totalRevenue) || 0,
    }));

    res.status(200).json(products);
  } catch (err) {
    console.error("getTopProducts error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

// Get Revenue by Category
const getRevenueByCategory = async (req, res) => {
  try {
    const categoryRevenue = await sequelize.query(
      `SELECT 
        c.id,
        c.name,
        COALESCE(SUM(oi.quantity) FILTER (WHERE o.id IS NOT NULL), 0) AS "totalSales",
        COALESCE(SUM(CAST(oi.price AS DECIMAL(10,2)) * oi.quantity) FILTER (WHERE o.id IS NOT NULL), 0) AS "totalRevenue"
      FROM "categories" c
      LEFT JOIN "products" p ON c.id = p."categoryId"
      LEFT JOIN "orderItems" oi ON p.id = oi."productId"
      LEFT JOIN "orders" o ON oi."orderId" = o.id AND o.status = 'paid'
      GROUP BY c.id, c.name
      ORDER BY "totalRevenue" DESC`,
      { type: sequelize.QueryTypes.SELECT },
    );

    const result = categoryRevenue.map((cat) => ({
      name: cat.name,
      sales: parseInt(cat.totalSales) || 0,
      revenue: parseFloat(cat.totalRevenue) || 0,
    }));

    res.status(200).json(result);
  } catch (err) {
    console.error("getRevenueByCategory error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

// Get Revenue by Brand
const getRevenueByBrand = async (req, res) => {
  try {
    const brandRevenue = await sequelize.query(
      `SELECT 
        b.id,
        b.name,
        COALESCE(SUM(oi.quantity) FILTER (WHERE o.id IS NOT NULL), 0) AS "totalSales",
        COALESCE(SUM(CAST(oi.price AS DECIMAL(10,2)) * oi.quantity) FILTER (WHERE o.id IS NOT NULL), 0) AS "totalRevenue"
      FROM "brands" b
      LEFT JOIN "products" p ON b.id = p."brandId"
      LEFT JOIN "orderItems" oi ON p.id = oi."productId"
      LEFT JOIN "orders" o ON oi."orderId" = o.id AND o.status = 'paid'
      GROUP BY b.id, b.name
      ORDER BY "totalRevenue" DESC`,
      { type: sequelize.QueryTypes.SELECT },
    );

    const result = brandRevenue.map((brand) => ({
      name: brand.name,
      sales: parseInt(brand.totalSales) || 0,
      revenue: parseFloat(brand.totalRevenue) || 0,
    }));

    res.status(200).json(result);
  } catch (err) {
    console.error("getRevenueByBrand error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

// Get Revenue Trend (last 6 months)
const getRevenueTrend = async (req, res) => {
  try {
    const revenueTrend = await sequelize.query(
      `SELECT 
        TO_CHAR("createdAt", 'YYYY-MM') AS month,
        COALESCE(SUM("totalAmount"), 0) AS revenue
      FROM "orders"
      WHERE status = 'paid' AND "createdAt" >= NOW() - INTERVAL '6 months'
      GROUP BY TO_CHAR("createdAt", 'YYYY-MM')
      ORDER BY month ASC`,
      { type: sequelize.QueryTypes.SELECT }
    );

    const result = revenueTrend.map((item) => ({
      month: item.month,
      revenue: parseFloat(item.revenue) || 0,
    }));

    res.status(200).json(result);
  } catch (err) {
    console.error("getRevenueTrend error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

// Get Daily Orders (last 7 days)
const getDailyOrders = async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyOrders = await Order.findAll({
      attributes: [
        [sequelize.fn("DATE", sequelize.col("createdAt")), "date"],
        [sequelize.fn("COUNT", sequelize.col("id")), "orders"],
        [sequelize.fn("SUM", sequelize.col("totalAmount")), "revenue"],
      ],
      where: {
        status: "paid",
        createdAt: { [Op.gte]: sevenDaysAgo },
      },
      group: [sequelize.fn("DATE", sequelize.col("createdAt"))],
      order: [[sequelize.literal("date"), "ASC"]],
      raw: true,
    });

    const result = dailyOrders.map((item) => ({
      date: item.date,
      orders: parseInt(item.orders) || 0,
      revenue: parseFloat(item.revenue) || 0,
    }));

    res.status(200).json(result);
  } catch (err) {
    console.error("getDailyOrders error:", err);
    res.status(500).json({ msg: "Server error" });
  }
};

module.exports = {
  getKeyMetrics,
  getTopProducts,
  getRevenueByCategory,
  getRevenueByBrand,
  getRevenueTrend,
  getDailyOrders,
};
