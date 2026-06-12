// ---- State ----
const STORAGE_KEY = "task_manager_tasks_v1";

/** @type {{id: string, text: string, completed: boolean, createdAt: number}[]} */
let tasks = loadTasks();

let currentFilter = "all"; // all | active | completed

// ---- Elements ----
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

const statTotal = document.getElementById("statTotal");
const statActive = document.getElementById("statActive");
const statCompleted = document.getElementById("statCompleted");

// ---- Helpers ----
function uid() {
  return Math.random().toString(16).slice(2) + "-" + Date.now().toString(16);
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map(t => ({
        id: String(t.id ?? uid()),
        text: String(t.text ?? ""),
        completed: Boolean(t.completed),
        createdAt: Number(t.createdAt ?? Date.now())
      }))
      .filter(t => t.text.trim().length > 0);
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function renderStats() {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const active = total - completed;

  statTotal.textContent = String(total);
  statActive.textContent = String(active);
  statCompleted.textContent = String(completed);
}

function getFilteredTasks() {
  if (currentFilter === "active") return tasks.filter(t => !t.completed);
  if (currentFilter === "completed") return tasks.filter(t => t.completed);
  return tasks;
}

// ---- Rendering ----
function renderList() {
  const list = getFilteredTasks();
  taskList.innerHTML = "";

  if (list.length === 0) {
    emptyState.style.display = "block";
    renderStats();
    return;
  }

  emptyState.style.display = "none";

  list
    .slice()
    .sort((a, b) => b.createdAt - a.createdAt)
    .forEach(task => {
      const li = document.createElement("li");

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = task.completed;
      checkbox.addEventListener("change", () => toggleTask(task.id));

      const text = document.createElement("div");
      text.className = "task-text" + (task.completed ? " completed" : "");
      text.textContent = task.text;

      const meta = document.createElement("span");
      meta.className = "pill";
      meta.textContent = task.completed ? "Done" : "Open";

      const delBtn = document.createElement("button");
      delBtn.className = "danger";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => deleteTask(task.id));

      li.appendChild(checkbox);
      li.appendChild(text);
      li.appendChild(meta);
      li.appendChild(delBtn);

      taskList.appendChild(li);
    });

  renderStats();
}

// ---- Actions ----
function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.push({
    id: uid(),
    text,
    completed: false,
    createdAt: Date.now()
  });

  saveTasks();
  taskInput.value = "";
  renderList();
  taskInput.focus();
}

function toggleTask(id) {
  tasks = tasks.map(t => (t.id === id ? { ...t, completed: !t.completed } : t));
  saveTasks();
  renderList();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderList();
}

// ---- Events ----
addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask();
});

document.querySelectorAll(".filters button").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filters button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderList();
  });
});

// ---- Init ----
renderList();