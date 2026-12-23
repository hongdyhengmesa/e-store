"use strict";

// The UI totals include 8% tax and a shipping fee, which need cents. The old
// INTEGER columns truncated them, and the ENUMs rejected the values used by the
// manual (KHQR/bank) payment flow.
module.exports = {
  async up(queryInterface) {
    const q = queryInterface.sequelize.query.bind(queryInterface.sequelize);
    const dialect = queryInterface.sequelize.getDialect();

    if (dialect === "postgres") {
      await q('ALTER TABLE "orders" ALTER COLUMN "totalAmount" TYPE DECIMAL(10,2)');
      await q('ALTER TABLE "transactions" ALTER COLUMN "totalAmount" TYPE DECIMAL(10,2)');
      await q('ALTER TABLE "transactions" ALTER COLUMN "paymentMethod" DROP DEFAULT');
      await q(
        'ALTER TABLE "transactions" ALTER COLUMN "paymentMethod" TYPE VARCHAR(255) USING "paymentMethod"::text',
      );
      await q('ALTER TABLE "transactions" ALTER COLUMN "paymentMethod" SET NOT NULL');
      await q(
        `ALTER TABLE "transactions" ALTER COLUMN "paymentMethod" SET DEFAULT 'credit_card'`,
      );
      await q(`ALTER TYPE "enum_orders_status" ADD VALUE IF NOT EXISTS 'processing'`);
      return;
    }

    await q("ALTER TABLE `orders` MODIFY `totalAmount` DECIMAL(10,2)");
    await q("ALTER TABLE `transactions` MODIFY `totalAmount` DECIMAL(10,2)");
    await q(
      "ALTER TABLE `transactions` MODIFY `paymentMethod` VARCHAR(255) NOT NULL DEFAULT 'credit_card'",
    );
    await q(
      "ALTER TABLE `orders` MODIFY `status` ENUM('pending','processing','paid','shipped','delivered','cancelled')",
    );
  },

  async down(queryInterface) {
    const q = queryInterface.sequelize.query.bind(queryInterface.sequelize);
    const dialect = queryInterface.sequelize.getDialect();

    if (dialect === "postgres") {
      await q('ALTER TABLE "transactions" ALTER COLUMN "totalAmount" TYPE INTEGER');
      await q('ALTER TABLE "orders" ALTER COLUMN "totalAmount" TYPE INTEGER');
      return;
    }

    await q(
      "ALTER TABLE `orders` MODIFY `status` ENUM('pending','paid','shipped','delivered','cancelled')",
    );
    await q(
      "ALTER TABLE `transactions` MODIFY `paymentMethod` ENUM('credit_card','paypal','bank_transfer') NOT NULL DEFAULT 'credit_card'",
    );
    await q("ALTER TABLE `transactions` MODIFY `totalAmount` INT");
    await q("ALTER TABLE `orders` MODIFY `totalAmount` INT");
  },
};
