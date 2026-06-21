import React, { useState, useEffect } from "react";
import { signOut } from "firebase/auth";
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy,
  serverTimestamp 
} from "firebase/firestore";
import { auth, db } from "../firebase";
import { 
  LogOut, 
  Plus, 
  Trash2, 
  Edit3, 
  Search, 
  Calendar, 
  CheckSquare, 
  ListTodo,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  Clock,
  X
} from "lucide-react";

export default function Dashboard({ user, onToast }) {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("personal");
  const [newPriority, setNewPriority] = useState("medium");
  const [newDueDate, setNewDueDate] = useState("");

  // Filters State
  const [filterStatus, setFilterStatus] = useState("all"); // all, active, completed
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("dueDateAsc"); // dueDateAsc, priorityDesc, createdDesc

  // Edit Modal State
  const [editingTodo, setEditingTodo] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("personal");
  const [editPriority, setEditPriority] = useState("medium");
  const [editDueDate, setEditDueDate] = useState("");

  // Category list
  const categories = ["work", "personal", "shopping", "urgent"];

  // Fetch items from Firestore
  useEffect(() => {
    if (!user) return;

    const todosRef = collection(db, `users/${user.uid}/todos`);
    // Order by creation time first, filtering will happen client-side
    const q = query(todosRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const todoList = [];
      snapshot.forEach((doc) => {
        todoList.push({ id: doc.id, ...doc.data() });
      });
      setTodos(todoList);
      setLoading(false);
    }, (error) => {
      console.error("Firestore read error:", error);
      onToast("Failed to fetch tasks.", "error");
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Add a task
  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      onToast("Task title cannot be empty", "error");
      return;
    }

    try {
      const todosRef = collection(db, `users/${user.uid}/todos`);
      await addDoc(todosRef, {
        title: newTitle.trim(),
        category: newCategory,
        priority: newPriority,
        dueDate: newDueDate || null,
        completed: false,
        createdAt: serverTimestamp()
      });

      // Reset form
      setNewTitle("");
      setNewCategory("personal");
      setNewPriority("medium");
      setNewDueDate("");
      
      onToast("Task added successfully!", "success");
    } catch (error) {
      console.error("Add todo error:", error);
      onToast("Failed to add task.", "error");
    }
  };

  // Toggle completion
  const handleToggleComplete = async (todo) => {
    try {
      const todoDocRef = doc(db, `users/${user.uid}/todos`, todo.id);
      await updateDoc(todoDocRef, {
        completed: !todo.completed
      });
      onToast(
        todo.completed ? "Task marked as active" : "Task completed! 🎉", 
        todo.completed ? "info" : "success"
      );
    } catch (error) {
      console.error("Toggle complete error:", error);
      onToast("Failed to update task.", "error");
    }
  };

  // Open Edit Modal
  const openEditModal = (todo) => {
    setEditingTodo(todo);
    setEditTitle(todo.title);
    setEditCategory(todo.category || "personal");
    setEditPriority(todo.priority || "medium");
    setEditDueDate(todo.dueDate || "");
  };

  // Save Edit
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editTitle.trim()) {
      onToast("Task title cannot be empty", "error");
      return;
    }

    try {
      const todoDocRef = doc(db, `users/${user.uid}/todos`, editingTodo.id);
      await updateDoc(todoDocRef, {
        title: editTitle.trim(),
        category: editCategory,
        priority: editPriority,
        dueDate: editDueDate || null
      });

      setEditingTodo(null);
      onToast("Task updated successfully!", "success");
    } catch (error) {
      console.error("Save edit error:", error);
      onToast("Failed to update task.", "error");
    }
  };

  // Delete a task
  const handleDeleteTodo = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    
    try {
      const todoDocRef = doc(db, `users/${user.uid}/todos`, id);
      await deleteDoc(todoDocRef);
      onToast("Task deleted.", "info");
    } catch (error) {
      console.error("Delete task error:", error);
      onToast("Failed to delete task.", "error");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      onToast("Logged out successfully", "info");
    } catch (error) {
      console.error("Logout error:", error);
      onToast("Failed to log out", "error");
    }
  };

  // Stats calculation
  const totalTasks = todos.length;
  const completedTasks = todos.filter(t => t.completed).length;
  const activeTasks = totalTasks - completedTasks;
  const highPriorityTasks = todos.filter(t => !t.completed && t.priority === "high").length;
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Sorting priorities values
  const priorityValues = { high: 3, medium: 2, low: 1 };

  // Filter & Sort logic
  const filteredAndSortedTodos = todos
    .filter((todo) => {
      // Status Filter
      if (filterStatus === "active") return !todo.completed;
      if (filterStatus === "completed") return todo.completed;
      return true;
    })
    .filter((todo) => {
      // Search Filter
      return todo.title.toLowerCase().includes(searchQuery.toLowerCase());
    })
    .sort((a, b) => {
      // Sort logic
      if (sortBy === "dueDateAsc") {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      if (sortBy === "priorityDesc") {
        return priorityValues[b.priority] - priorityValues[a.priority];
      }
      if (sortBy === "createdDesc") {
        // Fallback if createdAt is still null on Firestore server side
        const aTime = a.createdAt?.seconds || Date.now() / 1000;
        const bTime = b.createdAt?.seconds || Date.now() / 1000;
        return bTime - aTime;
      }
      return 0;
    });

  const getDueDateLabel = (dateStr) => {
    if (!dateStr) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(dateStr);
    dueDate.setHours(0, 0, 0, 0);

    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { text: "Overdue", isOverdue: true };
    } else if (diffDays === 0) {
      return { text: "Today", isToday: true };
    } else if (diffDays === 1) {
      return { text: "Tomorrow" };
    }
    return { text: dateStr };
  };

  return (
    <div className="app-container">
      {/* Top Navbar */}
      <header className="glass-card nav-header">
        <div className="logo-section">
          <Sparkles className="logo-icon" size={26} />
          <span className="logo-text">TaskSphere</span>
        </div>
        <div className="user-controls">
          <span className="user-email">{user.email}</span>
          <button className="action-btn" onClick={handleLogout} title="Log Out">
            <LogOut size={20} />
          </button>
        </div>
      </header>

      {/* Main Dashboard Grid */}
      <div className="dashboard-grid">
        {/* Left column: stats and addition form */}
        <aside style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          {/* Stats Panel */}
          <div className="glass-card stats-panel">
            <h3 className="stats-header">
              <TrendingUp size={20} className="logo-icon" />
              <span>Statistics</span>
            </h3>

            <div className="stat-grid">
              <div className="stat-box">
                <div className="stat-num">{activeTasks}</div>
                <div className="stat-label">Active</div>
              </div>
              <div className="stat-box">
                <div className="stat-num">{completedTasks}</div>
                <div className="stat-label">Completed</div>
              </div>
            </div>

            <div className="progress-container">
              <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                <span className="progress-text">Progress</span>
                <span className="progress-text">{completionPercentage}%</span>
              </div>
              <div className="progress-bar-wrapper">
                <div 
                  className="progress-bar-fill" 
                  style={{ width: `${completionPercentage}%` }}
                ></div>
              </div>
            </div>

            {highPriorityTasks > 0 && (
              <div 
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  background: "rgba(239, 68, 68, 0.12)",
                  border: "1px solid rgba(239, 68, 68, 0.2)",
                  padding: "0.75rem",
                  borderRadius: "var(--radius-md)",
                  color: "#fca5a5",
                  fontSize: "0.85rem"
                }}
              >
                <AlertTriangle size={16} style={{ flexShrink: 0 }} />
                <span>You have {highPriorityTasks} high priority task(s) active!</span>
              </div>
            )}
          </div>

          {/* Add Task Form */}
          <div className="glass-card stats-panel">
            <h3 className="stats-header" style={{ marginBottom: "0.5rem" }}>
              <ListTodo size={20} className="logo-icon" />
              <span>New Task</span>
            </h3>

            <form onSubmit={handleAddTodo} className="task-form-panel">
              <div className="input-group">
                <label className="input-label" htmlFor="title-input">Task Title</label>
                <input
                  id="title-input"
                  className="text-input"
                  type="text"
                  placeholder="e.g. Design app interface"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label">Category</label>
                <div className="pill-selector">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`pill-option ${newCategory === cat ? "selected" : ""}`}
                      onClick={() => setNewCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1.1fr", gap: "0.75rem" }}>
                <div className="input-group">
                  <label className="input-label" htmlFor="priority-input">Priority</label>
                  <select
                    id="priority-input"
                    className="select-input"
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label" htmlFor="due-date-input">Due Date</label>
                  <input
                    id="due-date-input"
                    className="text-input"
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "0.5rem" }}>
                <Plus size={18} />
                <span>Add Task</span>
              </button>
            </form>
          </div>
        </aside>

        {/* Right column: task list and filters */}
        <main className="main-tasks-area">
          <div className="glass-card filter-search-bar">
            <div className="search-input-wrapper">
              <Search size={18} className="search-icon" />
              <input
                className="text-input search-field"
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
              <div className="filter-options">
                <button
                  className={`filter-btn ${filterStatus === "all" ? "active" : ""}`}
                  onClick={() => setFilterStatus("all")}
                >
                  All
                </button>
                <button
                  className={`filter-btn ${filterStatus === "active" ? "active" : ""}`}
                  onClick={() => setFilterStatus("active")}
                >
                  Active
                </button>
                <button
                  className={`filter-btn ${filterStatus === "completed" ? "active" : ""}`}
                  onClick={() => setFilterStatus("completed")}
                >
                  Completed
                </button>
              </div>

              <select
                className="select-input"
                style={{ width: "140px", padding: "0.4rem 2rem 0.4rem 0.8rem", fontSize: "0.85rem" }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="dueDateAsc">Sort: Due Date</option>
                <option value="priorityDesc">Sort: Priority</option>
                <option value="createdDesc">Sort: Created</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="glass-card" style={{ display: "flex", justifyContent: "center", padding: "4rem" }}>
              <div className="spinner spinner-primary"></div>
            </div>
          ) : filteredAndSortedTodos.length === 0 ? (
            <div className="glass-card empty-state">
              <CheckSquare className="empty-state-icon" size={48} />
              <h4 className="empty-state-title">No tasks found</h4>
              <p className="empty-state-subtitle">
                {searchQuery ? "No matches for your search query." : "Add a new task in the left pane to get started!"}
              </p>
            </div>
          ) : (
            <div className="task-list">
              {filteredAndSortedTodos.map((todo) => {
                const dueLabel = getDueDateLabel(todo.dueDate);
                return (
                  <div 
                    key={todo.id} 
                    className={`task-item ${todo.completed ? "completed" : ""}`}
                  >
                    <div className="task-left">
                      <label className="checkbox-container">
                        <input
                          type="checkbox"
                          checked={todo.completed}
                          onChange={() => handleToggleComplete(todo)}
                        />
                        <span className="checkmark"></span>
                      </label>

                      <div className="task-content">
                        <span className="task-title">{todo.title}</span>
                        <div className="task-meta">
                          <span className={`badge badge-${todo.category}`}>
                            {todo.category}
                          </span>
                          <span className={`badge priority-${todo.priority}`}>
                            {todo.priority}
                          </span>
                          {dueLabel && (
                            <span 
                              className="meta-due"
                              style={{ 
                                color: dueLabel.isOverdue 
                                  ? "#ef4444" 
                                  : dueLabel.isToday 
                                    ? "#f59e0b" 
                                    : "var(--text-muted)",
                                fontWeight: (dueLabel.isOverdue || dueLabel.isToday) ? 600 : 400
                              }}
                            >
                              {dueLabel.isOverdue || dueLabel.isToday ? (
                                <AlertTriangle size={12} />
                              ) : (
                                <Calendar size={12} />
                              )}
                              <span>{dueLabel.text}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="task-actions">
                      <button 
                        className="action-btn"
                        onClick={() => openEditModal(todo)}
                        title="Edit Task"
                        disabled={todo.completed}
                      >
                        <Edit3 size={16} />
                      </button>
                      <button 
                        className="action-btn delete-btn"
                        onClick={() => handleDeleteTodo(todo.id)}
                        title="Delete Task"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Edit Task Modal */}
      {editingTodo && (
        <div className="modal-overlay">
          <div className="glass-card modal-content">
            <div className="modal-header">
              <h3 className="modal-title">Edit Task</h3>
              <button 
                className="action-btn" 
                onClick={() => setEditingTodo(null)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="task-form-panel">
              <div className="input-group">
                <label className="input-label" htmlFor="edit-title-input">Task Title</label>
                <input
                  id="edit-title-input"
                  className="text-input"
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label">Category</label>
                <div className="pill-selector">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`pill-option ${editCategory === cat ? "selected" : ""}`}
                      onClick={() => setEditCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <div className="input-group">
                  <label className="input-label" htmlFor="edit-priority-input">Priority</label>
                  <select
                    id="edit-priority-input"
                    className="select-input"
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value)}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div className="input-group">
                  <label className="input-label" htmlFor="edit-due-date-input">Due Date</label>
                  <input
                    id="edit-due-date-input"
                    className="text-input"
                    type="date"
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setEditingTodo(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
