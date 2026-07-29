import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api.js";

const statusOptions = ["pending", "in-progress", "done"];
const defaultTaskForm = {
  title: "",
  description: "",
  status: "pending",
  dueDate: "",
  categoryId: "",
};

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const [categories, setCategories] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 5,
    totalPages: 1,
    totalCount: 0,
  });
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isTaskLoading, setIsTaskLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [taskForm, setTaskForm] = useState(defaultTaskForm);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const navigate = useNavigate();

  const loadUserAndCategories = async () => {
    try {
      const [userResponse, categoriesResponse] = await Promise.all([
        api.get("/auth/me"),
        api.get("/categories"),
      ]);
      setUser(userResponse.data.user);
      setCategories(categoriesResponse.data);
    } catch (error) {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  const loadTasks = async (targetPage = page) => {
    setIsTaskLoading(true);
    setError("");
    try {
      const response = await api.get("/tasks", {
        params: {
          status: filterStatus || undefined,
          category: filterCategory || undefined,
          search: search || undefined,
          page: targetPage,
          limit: 5,
        },
      });
      setTasks(response.data.tasks || []);
      setPagination(
        response.data.pagination || {
          page: 1,
          limit: 5,
          totalPages: 1,
          totalCount: 0,
        },
      );
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load tasks");
    } finally {
      setIsTaskLoading(false);
    }
  };

  useEffect(() => {
    const bootstrap = async () => {
      setIsInitialLoading(true);
      await loadUserAndCategories();
      setIsInitialLoading(false);
    };

    bootstrap();
  }, [navigate]);

  useEffect(() => {
    if (!user) return;
    setPage(1);
  }, [user, filterCategory, filterStatus, search]);

  useEffect(() => {
    if (!user) return;
    loadTasks(page);
  }, [user, page, filterCategory, filterStatus, search]);

  const handleAddCategory = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      const response = await api.post("/categories", { name: categoryName });
      setCategories((current) => [...current, response.data]);
      setCategoryName("");
      setSuccessMessage("Category added.");
    } catch (error) {
      setError(error.response?.data?.message || "Unable to create category");
    } finally {
      setIsSubmitting(false);
    }
  };

  const openCreateModal = () => {
    setEditingTaskId(null);
    setTaskForm(defaultTaskForm);
    setIsTaskModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTaskId(task.id);
    setTaskForm({
      title: task.title,
      description: task.description || "",
      status: task.status,
      dueDate: task.dueDate || "",
      categoryId: task.categoryId,
    });
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      if (editingTaskId) {
        const response = await api.put(`/tasks/${editingTaskId}`, taskForm);
        setTasks((current) =>
          current.map((task) =>
            task.id === editingTaskId
              ? {
                  ...task,
                  ...response.data,
                  categoryName: response.data.categoryName || task.categoryName,
                }
              : task,
          ),
        );
        setSuccessMessage("Task updated.");
      } else {
        await api.post("/tasks", taskForm);
        setPage(1);
        setSuccessMessage("Task created.");
      }

      setTaskForm(defaultTaskForm);
      setEditingTaskId(null);
      setIsTaskModalOpen(false);
      await loadTasks(editingTaskId ? page : 1);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to save task");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    const confirmed = window.confirm(
      "Delete this task? This cannot be undone.",
    );
    if (!confirmed) return;

    setError("");
    setSuccessMessage("");
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks((current) => current.filter((task) => task.id !== taskId));
      setSuccessMessage("Task deleted.");
      await loadTasks(page);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to delete task");
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (isInitialLoading) {
    return <main className="loading-state">Loading your workspace…</main>;
  }

  const pendingCount = tasks.filter((task) => task.status === "pending").length;
  const progressCount = tasks.filter(
    (task) => task.status === "in-progress",
  ).length;
  const doneCount = tasks.filter((task) => task.status === "done").length;

  return (
    <main className="page-shell">
      <div className="dashboard-shell">
        <header className="topbar panel">
          <div>
            <p className="eyebrow">Workspace overview</p>
            <h1>{user.fullName || user.email}</h1>
            <p>
              Stay on top of your priorities with a polished, focused dashboard.
            </p>
          </div>
          <button onClick={handleSignOut} className="btn btn-secondary">
            Sign Out
          </button>
        </header>

        {error ? <div className="message">{error}</div> : null}
        {successMessage ? (
          <div className="message success">{successMessage}</div>
        ) : null}

        <div className="dashboard-grid">
          <section className="panel">
            <p className="eyebrow">Quick add</p>
            <h2 className="section-title">Create category</h2>
            <p className="section-copy">
              Group tasks into meaningful areas of focus.
            </p>
            <form className="form-stack" onSubmit={handleAddCategory}>
              <input
                className="input"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="Category name"
                required
              />
              <button
                className="btn btn-primary"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Adding..." : "Add Category"}
              </button>
            </form>

            <div className="stats-grid" style={{ marginTop: "18px" }}>
              <div className="stat-card">
                <strong>{categories.length}</strong>
                <span>Categories</span>
              </div>
              <div className="stat-card">
                <strong>{pagination.totalCount}</strong>
                <span>Total tasks</span>
              </div>
              <div className="stat-card">
                <strong>{doneCount}</strong>
                <span>Completed</span>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="section-title">Your categories</h3>
              <div className="category-list">
                {categories.map((category) => (
                  <div key={category.id} className="category-pill">
                    <span>{category.name}</span>
                    <span className="tag">
                      {
                        tasks.filter((task) => task.categoryId === category.id)
                          .length
                      }{" "}
                      items
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="section-heading-row">
              <div>
                <p className="eyebrow">Plan your week</p>
                <h2 className="section-title">Task list</h2>
                <p className="section-copy">
                  Capture ideas, set deadlines, and keep momentum visible.
                </p>
              </div>
              <button className="btn btn-primary" onClick={openCreateModal}>
                + New task
              </button>
            </div>

            <div className="filter-grid" style={{ marginTop: "18px" }}>
              <select
                className="select"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <select
                className="select"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="">All statuses</option>
                {statusOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <input
                className="input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks"
              />
            </div>

            <div className="stats-grid" style={{ marginTop: "20px" }}>
              <div className="stat-card">
                <strong>{pendingCount}</strong>
                <span>Pending</span>
              </div>
              <div className="stat-card">
                <strong>{progressCount}</strong>
                <span>In progress</span>
              </div>
              <div className="stat-card">
                <strong>{doneCount}</strong>
                <span>Done</span>
              </div>
            </div>

            <div className="task-list" style={{ marginTop: "16px" }}>
              {isTaskLoading ? (
                <div className="empty-state">Loading tasks…</div>
              ) : tasks.length === 0 ? (
                <div className="empty-state">
                  No tasks match your current filters yet.
                </div>
              ) : (
                tasks.map((task) => (
                  <article key={task.id} className="task-card">
                    <div className="task-card__header">
                      <div>
                        <h3>{task.title}</h3>
                        <p>{task.description || "No description provided."}</p>
                      </div>
                      <div className="task-actions">
                        <button
                          onClick={() => openEditModal(task)}
                          className="btn btn-secondary"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="btn btn-danger"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <div className="task-meta">
                      <span className="meta-chip">{task.status}</span>
                      <span className="meta-chip">
                        Due: {task.dueDate || "None"}
                      </span>
                      <span className="meta-chip">
                        Category: {task.categoryName || "Unknown"}
                      </span>
                    </div>
                  </article>
                ))
              )}
            </div>

            <div className="pagination-row">
              <button
                className="btn btn-secondary pagination-btn"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={pagination.page === 1 || isTaskLoading}
              >
                Previous
              </button>
              <span>
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                className="btn btn-secondary pagination-btn"
                onClick={() => setPage((current) => current + 1)}
                disabled={
                  pagination.page >= pagination.totalPages || isTaskLoading
                }
              >
                Next
              </button>
            </div>
          </section>
        </div>
      </div>

      {isTaskModalOpen ? (
        <div
          className="modal-backdrop"
          onClick={() => setIsTaskModalOpen(false)}
        >
          <div
            className="modal-card"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <p className="eyebrow">Task details</p>
                <h3>{editingTaskId ? "Edit task" : "Create task"}</h3>
              </div>
              <button
                className="btn btn-secondary"
                onClick={() => setIsTaskModalOpen(false)}
              >
                Close
              </button>
            </div>

            <form className="form-stack" onSubmit={handleSaveTask}>
              <input
                className="input"
                value={taskForm.title}
                onChange={(event) =>
                  setTaskForm((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                placeholder="Task title"
                required
              />
              <select
                className="select"
                value={taskForm.categoryId}
                onChange={(event) =>
                  setTaskForm((current) => ({
                    ...current,
                    categoryId: event.target.value,
                  }))
                }
                required
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <textarea
                className="textarea"
                value={taskForm.description}
                onChange={(event) =>
                  setTaskForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                placeholder="Description"
                rows={3}
              />
              <div className="filter-grid">
                <div>
                  <label className="eyebrow" htmlFor="modal-task-status">
                    Status
                  </label>
                  <select
                    id="modal-task-status"
                    className="select"
                    value={taskForm.status}
                    onChange={(event) =>
                      setTaskForm((current) => ({
                        ...current,
                        status: event.target.value,
                      }))
                    }
                  >
                    {statusOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="eyebrow" htmlFor="modal-task-due-date">
                    Due
                  </label>
                  <input
                    id="modal-task-due-date"
                    className="input"
                    type="date"
                    value={taskForm.dueDate}
                    onChange={(event) =>
                      setTaskForm((current) => ({
                        ...current,
                        dueDate: event.target.value,
                      }))
                    }
                  />
                </div>
              </div>
              <div className="modal-actions">
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? "Saving..."
                    : editingTaskId
                      ? "Save task"
                      : "Create task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </main>
  );
}
