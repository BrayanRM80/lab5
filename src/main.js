// ── Selección de elementos del DOM ──────────────────────────────────────────
const taskInput     = document.querySelector("#task-input");
const addBtn        = document.querySelector("#add-btn");
const errorMsg      = document.querySelector("#error-msg");
const taskList      = document.querySelector("#task-list");
const counterDisplay = document.querySelector("#counter-display");
const emptyState    = document.querySelector("#empty-state");

// ── Estado de la app ─────────────────────────────────────────────────────────
let tasks = [];   // { id, text, done }

// ── Helpers ───────────────────────────────────────────────────────────────────

/**
 * Crea un elemento HTML con clase, texto y atributos opcionales.
 * Sigue el patrón visto en clase (createElement + classList + textContent).
 */
function createTag(tag, className, options = {}) {
  const el = document.createElement(tag);
  if (className) el.classList.add(className);
  if (options.text) el.textContent = options.text;
  if (options.type) el.setAttribute("type", options.type);
  if (options.ariaLabel) el.setAttribute("aria-label", options.ariaLabel);
  return el;
}

// ── Actualizar contador ───────────────────────────────────────────────────────
function updateCounter() {
  const pending = tasks.filter(t => !t.done).length;

  if (pending === 0) {
    counterDisplay.textContent = "Sin tareas pendientes";
  } else {
    counterDisplay.textContent =
      `${pending} tarea${pending !== 1 ? "s" : ""} pendiente${pending !== 1 ? "s" : ""}`;
  }
}

// ── Mostrar / ocultar empty state ─────────────────────────────────────────────
function updateEmptyState() {
  // Manipulamos el estilo directamente desde el DOM (style.setProperty)
  if (tasks.length === 0) {
    emptyState.style.setProperty("display", "block");
  } else {
    emptyState.style.setProperty("display", "none");
  }
}

// ── Renderizar una tarea en el DOM ────────────────────────────────────────────
function renderTask(task) {
  // <li class="task-item">
  const li = createTag("li", "task-item");
  li.setAttribute("data-id", task.id);   // setAttribute para guardar el ID

  // <input type="checkbox" class="task-check" />
  const checkbox = createTag("input", "task-check");
  checkbox.setAttribute("type", "checkbox");
  checkbox.checked = task.done;
  checkbox.addEventListener("change", () => toggleTask(task.id));

  // <span class="task-text">texto</span>
  const span = createTag("span", "task-text", { text: task.text });

  // <button class="delete-btn" aria-label="Eliminar">✕</button>
  const delBtn = createTag("button", "delete-btn", {
    text: "✕",
    ariaLabel: "Eliminar tarea",
  });
  delBtn.addEventListener("click", () => deleteTask(task.id));

  // Insertar hijos dentro del <li> (API de Element)
  li.append(checkbox, span, delBtn);

  // Si ya estaba completada al renderizar, añadir clase
  if (task.done) li.classList.add("done");

  // Insertar el <li> al final de la lista
  taskList.append(li);
}

// ── Agregar tarea ─────────────────────────────────────────────────────────────
function addTask() {
  const text = taskInput.value.trim();

  // Validación: vacío o solo espacios
  if (!text) {
    errorMsg.textContent = "La tarea no puede estar vacía.";
    taskInput.focus();
    return;
  }

  // Limpiar error
  errorMsg.textContent = "";

  const task = { id: Date.now(), text, done: false };
  tasks.push(task);

  renderTask(task);

  // Limpiar input con propiedad (valor del campo, no un atributo)
  taskInput.value = "";
  taskInput.focus();

  updateCounter();
  updateEmptyState();
}

// ── Marcar / desmarcar tarea ──────────────────────────────────────────────────
function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  task.done = !task.done;

  // Buscar el nodo del DOM por su data-id (querySelector acotado)
  const li = taskList.querySelector(`[data-id="${id}"]`);
  li.classList.toggle("done", task.done);

  // Sincronizar el checkbox
  const checkbox = li.querySelector(".task-check");
  checkbox.checked = task.done;

  updateCounter();
}

// ── Eliminar tarea ────────────────────────────────────────────────────────────
function deleteTask(id) {
  // Filtrar del array de estado
  tasks = tasks.filter(t => t.id !== id);

  // Eliminar el nodo del DOM directamente
  const li = taskList.querySelector(`[data-id="${id}"]`);
  if (li) li.remove();   // API moderna: element.remove()

  updateCounter();
  updateEmptyState();
}

// ── Event listeners ───────────────────────────────────────────────────────────
addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask();
});

// Limpiar error mientras el usuario escribe
taskInput.addEventListener("input", () => {
  if (taskInput.value.trim()) errorMsg.textContent = "";
});

// ── Inicialización ────────────────────────────────────────────────────────────
updateCounter();
updateEmptyState();