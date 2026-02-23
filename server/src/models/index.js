const { Sequelize } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '../../data/database.sqlite'),
  logging: false,
});

const User = require('./user')(sequelize);
const Project = require('./project')(sequelize);
const Task = require('./task')(sequelize);

// Associations
User.belongsToMany(Project, { through: 'ProjectUsers' });
Project.belongsToMany(User, { through: 'ProjectUsers' });

Project.hasMany(Task, { onDelete: 'CASCADE' });
Task.belongsTo(Project);

User.hasMany(Task, { foreignKey: 'assignedToId' });
Task.belongsTo(User, { as: 'assignedTo', foreignKey: 'assignedToId' });

module.exports = { sequelize, User, Project, Task };
