"use strict";

// The UI totals include 8% tax and a shipping fee, which need cents. The old
// INTEGER columns truncated them, and the ENUMs rejected the values used by the
// manual (KHQR/bank) payment flow.
module.exports = {
  async up(queryInterface) {
    const q = queryInterface.sequelize.query.bind(queryInterface.sequelize);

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
