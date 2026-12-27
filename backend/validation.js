const { ApiError } = require("./api-errors");

function invalid(message) {
  throw new ApiError(400, "INVALID_INPUT", message);
}

function integer(value, field, min, max) {
  // Angular's text inputs send decimal strings; JSON callers may send integers.
  const number = typeof value === "string" && /^\d+$/.test(value.trim())
    ? Number(value.trim())
    : value;
  if (!Number.isSafeInteger(number) || number < min || number > max) {
    invalid(`${field} must be an integer between ${min} and ${max}.`);
  }
  return number;
}

function readableText(value, field) {
  if (typeof value !== "string" || /[\u0000-\u001f\u007f-\u009f]/u.test(value)) {
    invalid(`${field} must be text without control characters.`);
  }
  const text = value.trim();
  if (text.length === 0 || text.length > 255) {
    invalid(`${field} must contain between 1 and 255 characters.`);
  }
  return text;
}

function validateRecord(body, fields) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    invalid("Request must contain a JSON object.");
  }
  if (Object.keys(body).some(key => !fields.includes(key))) {
    invalid("Request contains an unexpected field.");
  }
  const result = {};
  for (const field of fields) {
    if (!Object.hasOwn(body, field)) invalid(`${field} is required.`);
    if (field === "id") result.id = integer(body.id, field, 1, Number.MAX_SAFE_INTEGER);
    else if (field === "age") result.age = integer(body.age, field, 0, 120);
    else result[field] = readableText(body[field], field);
  }
  return result;
}

module.exports = { validateRecord };
