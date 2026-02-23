const { DataTypes } = require('sequelize');
const bcrypt = require('bcrypt');

module.exports = function defineUser(sequelize) {
  const User = sequelize.define('User', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.ENUM('admin','manager','developer'), allowNull: false, defaultValue: 'manager' }
  }, {
    hooks: {
      beforeCreate: async (user) => {
        if(user.password){
          const salt = await bcrypt.genSalt(10);
          user.password = await bcrypt.hash(user.password, salt);
        }
      }
    }
  });

  User.prototype.validatePassword = function validatePassword(password){
    return bcrypt.compare(password, this.password);
  }

  return User;
}
