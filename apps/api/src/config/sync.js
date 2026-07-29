import { sequelize, User, Category, Task } from '../models/index.js';

export const syncDatabase = async () => {
  await sequelize.sync({ force: false, alter: true });
  console.log('Database synchronized');
};
