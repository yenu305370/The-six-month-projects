// Validation Patterns
const PHONE_REGEX = /^(?:\+251|0)9\d{8}$/;
const EMAIL_REGEX = /^[\w.-]+@[a-zA-Z\d.-]+\.[a-zA-Z]{2,}$/;

// DOM Elements
const form = document.getElementById("signup-form");
const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const emailInput = document.getElementById("email");

const nameError = document.getElementById("name-error");
const phoneError = document.getElementById("phone-error");
const emailError = document.getElementById("email-error");
const generalSuccess = document.getElementById("general-success");

// Validator Functions
function validateName(name) {
  if (name.length < 2) {
    return "Full name must be at least 2 characters.";
  }
  return "";
}

function validatePhone(phone) {
  if (!PHONE_REGEX.test(phone)) {
    return "Enter a valid Ethiopian phone number (09... or +2519...).";
  }
  return "";
}

function validateEmail(email) {
  if (!EMAIL_REGEX.test(email)) {
    return "Enter a valid email address.";
  }
  return "";
}

// Clear Feedback UI
function clearErrors() {
  nameError.textContent = "";
  phoneError.textContent = "";
  emailError.textContent = "";
  generalSuccess.textContent = "";

  nameInput.classList.remove("invalid");
  phoneInput.classList.remove("invalid");
  emailInput.classList.remove("invalid");
}

// Form Submit Handler
form.addEventListener("submit", (e) => {
  e.preventDefault();
  clearErrors();

  const nameVal = nameInput.value.trim();
  const phoneVal = phoneInput.value.trim();
  const emailVal = emailInput.value.trim();

  const nameErr = validateName(nameVal);
  const phoneErr = validatePhone(phoneVal);
  const emailErr = validateEmail(emailVal);

  let hasError = false;

  if (nameErr) {
    nameError.textContent = nameErr;
    nameInput.classList.add("invalid");
    hasError = true;
  }

  if (phoneErr) {
    phoneError.textContent = phoneErr;
    phoneInput.classList.add("invalid");
    hasError = true;
  }

  if (emailErr) {
    emailError.textContent = emailErr;
    emailInput.classList.add("invalid");
    hasError = true;
  }

  if (hasError) {
    return;
  }

  // Success Case
  generalSuccess.textContent = "Registration details validated successfully!";
  form.reset();
});