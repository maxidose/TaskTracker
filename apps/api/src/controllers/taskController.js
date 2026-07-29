import { Task, Category } from "../models/index.js";

const validStatuses = ["pending", "in-progress", "done"];

const normalizeTaskPayload = (payload) => {
  const { title, description, status, dueDate, categoryId } = payload;
  return { title, description, status, dueDate, categoryId };
};

export const listTasks = async (req, res, next) => {
  try {
    const { category, status, search, page = 1, limit = 5 } = req.query;
    const categoryFilter = category ? Number(category) : null;
    const searchTerm = search ? String(search).trim().toLowerCase() : "";
    const pageNumber = Number(page) > 0 ? Number(page) : 1;
    const limitNumber = Number(limit) > 0 ? Number(limit) : 5;

    const categories = await Category.findAll({
      where: { userId: req.user.id },
      attributes: ["id", "name"],
      include: [{ model: Task, as: "tasks", required: false }],
    });

    const tasks = categories.flatMap((categoryRow) =>
      categoryRow.tasks.map((task) => ({
        ...task.toJSON(),
        categoryName: categoryRow.name,
      })),
    );

    const filtered = tasks.filter((task) => {
      if (categoryFilter && task.categoryId !== categoryFilter) return false;
      if (status && validStatuses.includes(status) && task.status !== status)
        return false;
      if (searchTerm && !task.title.toLowerCase().includes(searchTerm))
        return false;
      return true;
    });

    const totalCount = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / limitNumber));
    const startIndex = (pageNumber - 1) * limitNumber;
    const pagedTasks = filtered.slice(startIndex, startIndex + limitNumber);

    return res.status(200).json({
      tasks: pagedTasks,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        totalCount,
        totalPages,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const payload = normalizeTaskPayload(req.body);
    const { title, description, status, dueDate, categoryId } = payload;

    if (!title || typeof title !== "string" || title.trim().length < 2) {
      return res.status(400).json({
        message: "Task title must be a string with at least 2 characters",
      });
    }

    if (description && typeof description !== "string") {
      return res.status(400).json({ message: "Description must be a string" });
    }

    if (status && !validStatuses.includes(status)) {
      return res
        .status(400)
        .json({ message: "Status must be one of pending, in-progress, done" });
    }

    if (dueDate && Number.isNaN(Date.parse(dueDate))) {
      return res.status(400).json({ message: "Due date must be a valid date" });
    }

    const category = await Category.findOne({
      where: { id: categoryId, userId: req.user.id },
    });
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const task = await Task.create({
      title: title.trim(),
      description: description?.trim() || null,
      status: status || "pending",
      dueDate: dueDate || null,
      categoryId,
    });

    return res.status(201).json({
      ...task.toJSON(),
      categoryName: category.name,
    });
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const payload = normalizeTaskPayload(req.body);
    const { title, description, status, dueDate, categoryId } = payload;

    const task = await Task.findOne({
      where: { id },
      include: [
        { model: Category, as: "category", where: { userId: req.user.id } },
      ],
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (title !== undefined) {
      if (typeof title !== "string" || title.trim().length < 2) {
        return res.status(400).json({
          message: "Task title must be a string with at least 2 characters",
        });
      }
      task.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return res
          .status(400)
          .json({ message: "Description must be a string" });
      }
      task.description = description.trim() || null;
    }

    if (status !== undefined) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          message: "Status must be one of pending, in-progress, done",
        });
      }
      task.status = status;
    }

    if (dueDate !== undefined) {
      if (dueDate && Number.isNaN(Date.parse(dueDate))) {
        return res
          .status(400)
          .json({ message: "Due date must be a valid date" });
      }
      task.dueDate = dueDate || null;
    }

    if (categoryId !== undefined) {
      const category = await Category.findOne({
        where: { id: categoryId, userId: req.user.id },
      });
      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }
      task.categoryId = categoryId;
    }

    await task.save();
    const category = await Category.findByPk(task.categoryId);
    return res
      .status(200)
      .json({ ...task.toJSON(), categoryName: category?.name });
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;

    const task = await Task.findOne({
      where: { id },
      include: [
        { model: Category, as: "category", where: { userId: req.user.id } },
      ],
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    await task.destroy();
    return res.status(200).json({ message: "Task deleted" });
  } catch (error) {
    next(error);
  }
};
