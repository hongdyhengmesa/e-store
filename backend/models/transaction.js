'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class transaction extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      transaction.belongsTo(models.order, { foreignKey: 'orderId',as:'transactionOrder' });
    }
  }
  transaction.init({
    orderId: DataTypes.INTEGER,
    totalAmount: DataTypes.DECIMAL(10, 2),
    paymentMethod: DataTypes.STRING,
    status: DataTypes.STRING,
    proofUrl: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'transaction',
  });
  return transaction;
};