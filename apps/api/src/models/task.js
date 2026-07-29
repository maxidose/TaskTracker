import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";
import Category from "./category.js";

const Task = sequelize.define("Task", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING(120),
    allowNull: false,
    validate: {
      len: [2, 120],
    },
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM("pending", "in-progress", "done"),
    allowNull: false,
    defaultValue: "pending",
  },
  dueDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  categoryId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Category,
      key: "id",
    },
  },
});

export default Task;
