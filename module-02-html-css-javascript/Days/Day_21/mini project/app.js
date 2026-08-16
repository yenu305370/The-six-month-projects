const STORAGE_KEY = "codeops_signup_users";
const PHONE_REGEX = /^(?:\+251|0)9\d{8}$/;

// DOM Elements
const form = document.getElementById("signup-form");
const userIdInput = document.getElementById("user-id");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");
const errorDisplay = document.getElementById("error-message");
const successDisplay = document.getElementById("success-message");
const usersList = document.getElementById("users-list");
const userCount = document.getElementById("user-count");

// --- Storage / CRUD Data Operations ---

function getStoredUsers() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Corrupted storage reset:", err);
    localStorage.removeItem(STORAGE_KEY);
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

// CREATE
function createUser(name, phone) {
  const users = getStoredUsers();
  const newUser = {
    id: Date.now().toString(),
    name,
    phone
  };
  users.push(newUser);
  saveUsers(users);
}

// UPDATE
function updateUser(id, name, phone) {
  const users = getStoredUsers();
  const index = users.findIndex((u) => u.id === id);
  if (index !== -1) {
    users[index] = { id, name, phone };
    saveUsers(users);
  }
}

// DELETE
function deleteUser(id) {
  const users = getStoredUsers();
  const filtered = users.filter((u) => u.id !== id);
  saveUsers(filtered);
}

// --- UI & Rendering (READ) ---

function renderUsers() {
  usersList.textContent = "";
  const users = getStoredUsers();
  userCount.textContent = users.length;

  if (users.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.textContent = "No registered users found.";
    usersList.appendChild(emptyLi);
    return;
  }

  users.forEach((user) => {
    const li = document.createElement("li");

    const infoSpan = document.createElement("span");
    infoSpan.textContent = `${user.name} — ${user.phone}`;

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "user-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn-edit";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => startEditing(user));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => handleDelete(user.id));

    actionsDiv.append(editBtn, deleteBtn);
    li.append(infoSpan, actionsDiv);
    usersList.appendChild(li);
  });
}

function showFeedback(error = "", success = "") {
  errorDisplay.textContent = error;
  successDisplay.textContent = success;
}

function startEditing(user) {
  userIdInput.value = user.id;
  nameInput.value = user.name;
  phoneInput.value = user.phone;
  submitBtn.textContent = "Update User";
  cancelBtn.classList.remove("hidden");
  showFeedback("", `Editing "${user.name}"`);
  nameInput.focus();
}

function resetFormMode() {
  form.reset();
  userIdInput.value = "";
  submitBtn.textContent = "Sign Up";
  cancelBtn.classList.add("hidden");
  showFeedback("", "");
}

// --- Validation ---

function validate(name, phone) {
  if (name.length < 2) {
    return "Enter your full name.";
  }
  if (!PHONE_REGEX.test(phone)) {
    return "Enter a valid phone.";
  }
  return "";
}

// --- Event Handlers ---

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const trimmedName = nameInput.value.trim();
  const trimmedPhone = phoneInput.value.trim();
  const currentId = userIdInput.value;

  const errorMessage = validate(trimmedName, trimmedPhone);
  if (errorMessage) {
    showFeedback(errorMessage, "");
    return;
  }

  if (currentId) {
    updateUser(currentId, trimmedName, trimmedPhone);
    showFeedback("", "User updated successfully!");
  } else {
    createUser(trimmedName, trimmedPhone);
    showFeedback("", "User added successfully!");
  }

  resetFormMode();
  renderUsers();
});

cancelBtn.addEventListener("click", resetFormMode);

function handleDelete(id) {
  deleteUser(id);
  if (userIdInput.value === id) {
    resetFormMode();
  }
  showFeedback("", "User deleted successfully!");
  renderUsers();
}

// Initial Load
document.addEventListener("DOMContentLoaded", renderUsers);