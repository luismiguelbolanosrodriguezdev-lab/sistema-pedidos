const MAX_ID = 2147483647;

function parseId(value) {
  return /^\d+$/.test(value) ? Number(value) : NaN;
}

function isValidId(id) {
  return Number.isInteger(id) && id > 0 && id <= MAX_ID;
}

function isValidName(name) {
  return (
    typeof name === "string" &&
    name.trim() !== "" &&
    name.trim().length <= 100
  );
}

function isValidEmail(email) {
  return (
    typeof email === "string" &&
    email.trim().length <= 254 &&
    /^\S+@\S+\.\S+$/.test(email.trim())
  );
}

function isValidPassword(password) {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    password.length <= 72
  );
}

module.exports = { parseId, isValidId, isValidName, isValidEmail, isValidPassword };