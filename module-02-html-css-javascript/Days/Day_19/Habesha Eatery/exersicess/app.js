// ---- Generic list manager ----
// Creates an independent state-then-render loop for a given form/input/list/count
// set of elements. Used for both the Shopping List and the Task Manager so the
// add / toggle / remove / count logic isn't duplicated.
function createListManager({ formId, inputId, listId, countId, noun }) {
  const form = document.getElementById(formId);
  const input = document.getElementById(inputId);
  const list = document.getElementById(listId);
  const count = document.getElementById(countId);

  let items = [];
  let nextId = 1;

  function render() {
    list.innerHTML = "";

    items.forEach((item) => {
      const li = document.createElement("li");
      li.dataset.id = item.id;
      if (item.bought) {
        li.classList.add("done");
      }

      const span = document.createElement("span");
      span.className = "item-text";
      span.textContent = item.text;

      const removeBtn = document.createElement("button");
      removeBtn.className = "remove-btn";
      removeBtn.type = "button";
      removeBtn.textContent = "Remove";

      li.appendChild(span);
      li.appendChild(removeBtn);
      list.appendChild(li);
    });

    const remaining = items.filter((item) => !item.bought).length;
    count.textContent = `${remaining} ${noun}${remaining === 1 ? "" : "s"} remaining`;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    addItem(input.value);
    input.value = "";
    input.focus();
  });

  list.addEventListener("click", (e) => {
    const li = e.target.closest("li[data-id]");
    if (!li) return;

    const id = Number(li.dataset.id);

    if (e.target.classList.contains("remove-btn")) {
      items = items.filter((item) => item.id !== id);
    } else if (e.target.classList.contains("item-text")) {
      const item = items.find((item) => item.id === id);
      if (item) item.bought = !item.bought;
    } else {
      return;
    }

    render();
  });

  function addItem(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    items.push({ id: nextId++, text: trimmed, bought: false });
    render();
  }

  function toggleFirst() {
    if (items.length === 0) return;
    items[0].bought = !items[0].bought;
    render();
  }

  function removeLast() {
    if (items.length === 0) return;
    items.pop();
    render();
  }

  function clearAll() {
    items = [];
    render();
  }

  render();

  return { render, addItem, toggleFirst, removeLast, clearAll };
}

// ---- Instantiate one manager per panel ----
const shoppingManager = createListManager({
  formId: "shopping-form",
  inputId: "shopping-input",
  listId: "shopping-list",
  countId: "shopping-count",
  noun: "item",
});

const tasksManager = createListManager({
  formId: "tasks-form",
  inputId: "tasks-input",
  listId: "tasks-list",
  countId: "tasks-count",
  noun: "task",
});

// ---- Task Manager quick-action buttons ----
const tasksInput = document.getElementById("tasks-input");
let quickAddCount = 1;

document.getElementById("qa-add").addEventListener("click", () => {
  // Use whatever's typed in the input if present, otherwise add a placeholder task
  const typed = tasksInput.value.trim();
  if (typed) {
    tasksManager.addItem(typed);
    tasksInput.value = "";
  } else {
    tasksManager.addItem(`New Task ${quickAddCount++}`);
  }
  tasksInput.focus();
});

document.getElementById("qa-toggle-first").addEventListener("click", () => {
  tasksManager.toggleFirst();
});

document.getElementById("qa-remove-last").addEventListener("click", () => {
  tasksManager.removeLast();
});

document.getElementById("qa-clear-all").addEventListener("click", () => {
  tasksManager.clearAll();
});

// ---- Menu: switch which panel is visible ----
const menu = document.getElementById("menu");

menu.addEventListener("click", (e) => {
  const btn = e.target.closest(".menu-btn");
  if (!btn) return;

  // Update active button styling
  menu.querySelectorAll(".menu-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");

  // Show the matching panel, hide the rest
  const targetId = btn.dataset.target;
  document.querySelectorAll(".panel").forEach((panel) => {
    panel.classList.toggle("hidden", panel.id !== targetId);
  });
});