class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function sendError(res, status, code, message) {
  return res.status(status).json({ error: { code, message } });
}

function handleError(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof ApiError) {
    return sendError(res, error.status, error.code, error.message);
  }

  // Only return fixed messages for parser errors, never their raw request body.
  switch (error.type) {
    case "entity.parse.failed":
    case "request.aborted":
    case "request.size.invalid":
      return sendError(res, 400, "INVALID_JSON", "Request must contain valid JSON.");
    case "entity.too.large":
      return sendError(res, 413, "PAYLOAD_TOO_LARGE", "Request body exceeds 8 KiB.");
    case "encoding.unsupported":
    case "charset.unsupported":
      return sendError(res, 415, "UNSUPPORTED_MEDIA_TYPE", "Unsupported request encoding or charset.");
  }

  // SQLite extended codes: PRIMARYKEY (1555) and UNIQUE (2067).
  if (error.code === "ERR_SQLITE_ERROR" && [1555, 2067].includes(error.errcode)) {
    return sendError(res, 409, "DUPLICATE_ID", "A record with this ID already exists.");
  }

  // Do not log SQL, bound record values, request bodies or exception stacks.
  console.error("Unexpected API error");
  return sendError(res, 500, "INTERNAL_ERROR", "An unexpected error occurred.");
}

module.exports = { ApiError, sendError, handleError };
