import { Category, Task } from '../models/index.js';

export const listCategories = async (req, res, next) => {
  try {
    const categories = await Category.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'ASC']]
    });

    return res.status(200).json(categories);
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ message: 'Category name must be a string with at least 2 characters' });
    }

    const category = await Category.create({ userId: req.user.id, name: name.trim() });
    return res.status(201).json(category);
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const category = await Category.findOne({ where: { id, userId: req.user.id } });
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ message: 'Category name must be a string with at least 2 characters' });
    }

    category.name = name.trim();
    await category.save();
    return res.status(200).json(category);
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const category = await Category.findOne({ where: { id, userId: req.user.id } });

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    await category.destroy();
    return res.status(200).json({ message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
};
