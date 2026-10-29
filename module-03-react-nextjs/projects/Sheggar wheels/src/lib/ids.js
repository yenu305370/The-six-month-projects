import crypto from "crypto";

export function generateId() {
  return crypto.randomUUID().replaceAll("-", "");
}

// Alias for generateId - used in actions.js and auth.js
export function uid() {
  return generateId();
}
