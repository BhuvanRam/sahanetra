export function sendError(res, status, code, message, extra = {}) {
  res.status(status).json({ error: code, message, ...extra });
}

export function requireFields(body, fields) {
  const missing = fields.filter((field) => {
    const value = body?.[field];
    return value === undefined || value === null || value === "";
  });
  return missing;
}
