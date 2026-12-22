'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class order extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      order.belongsTo(models.user, { foreignKey: 'userId' ,as:'userOrder' });
      order.hasMany(models.orderItem, { foreignKey: 'orderId',as:'orderItems'});
      order.hasMany(models.transaction, { foreignKey: 'orderId',as:'orderTransactions' });
    }
  }
  order.init({
    userId: DataTypes.INTEGER,
    totalAmount: DataTypes.DECIMAL(10, 2),
    status: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'order',
  });
  return order;
};