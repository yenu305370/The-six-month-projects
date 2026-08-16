
function save(key, arr) {
  try {
    localStorage.setItem(key, JSON.stringify(arr));
    return true;
  } catch (err) {
    console.error(`save(${key}) failed:`, err);
    return false;
  }
}

function load(key) {
  let raw;
  try {
    raw = localStorage.getItem(key);
  } catch (err) {
    console.error(`load(${key}) failed to read localStorage:`, err);
    return [];
  }

  if (raw === null) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error(`load(${key}) found corrupt JSON:`, err);
    return [];
  }
}

(function () {
  const STORAGE_KEY = "theme";
  const root = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
      toggleBtn.textContent = " Light";
    } else {
      root.removeAttribute("data-theme");
      toggleBtn.textContent = " Dark";
    }
  }
  
  const saved = localStorage.getItem(STORAGE_KEY);
  applyTheme(saved === "dark" ? "dark" : "light");

  // Save on change.
  toggleBtn.addEventListener("click", function () {
    const isDark = root.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem(STORAGE_KEY, next);
  });
})();

(function () {
  const STORAGE_KEY = "signups";

  const form = document.getElementById("signup-form");
  const nameInput = document.getElementById("name");
  const phoneInput = document.getElementById("phone");
  const errorEl = document.getElementById("error");
  const countEl = document.getElementById("count");

  function renderCount() {
    const signups = load(STORAGE_KEY);
    countEl.textContent = `${signups.length} ${signups.length === 1 ? "person has" : "people have"} signed up.`;
  }
  
  const ETHIOPIAN_PHONE_REGEX = /^(?:\+251|251|0)[79]\d{8}$/;
  
  function validate(name, phone) {
    if (name.length < 2) {
      return "Name must be at least 2 characters.";
    }
    if (!ETHIOPIAN_PHONE_REGEX.test(phone)) {
      return "Enter a valid Ethiopian phone number, e.g. 0912345678.";
    }
    return null;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();

    const problem = validate(name, phone);
    if (problem) {
      errorEl.textContent = problem;
      return;
    }
    
    errorEl.textContent = "";

    const signups = load(STORAGE_KEY);
    signups.push({ name, phone });
    save(STORAGE_KEY, signups);

    form.reset();
    renderCount();
  });
  
  renderCount();
})();