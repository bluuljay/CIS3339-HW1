class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Throws a 400 listing every missing / blank required field
function requireFields(body, fields) {
  const missing = Object.entries(fields)
    .filter(([key]) => body[key] === undefined || body[key] === null || String(body[key]).trim() === '')
    .map(([, label]) => label);
  if (missing.length) {
    throw new HttpError(400, `Required field(s) missing: ${missing.join(', ')}`);
  }
}

module.exports = { HttpError, escapeRegex, requireFields };
