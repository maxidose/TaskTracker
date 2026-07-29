import { sequelize } from '../config/database.js';
import User from './user.js';
import Category from './category.js';
import Task from './task.js';

User.hasMany(Category, { foreignKey: 'userId', as: 'categories', onDelete: 'CASCADE' });
Category.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Category.hasMany(Task, { foreignKey: 'categoryId', as: 'tasks', onDelete: 'CASCADE' });
Task.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

export { sequelize, User, Category, Task };
export default { User, Category, Task };
