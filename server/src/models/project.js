const { DataTypes } = require('sequelize');

module.exports = function defineProject(sequelize) {
  return sequelize.define('Project', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT }
  });
}
