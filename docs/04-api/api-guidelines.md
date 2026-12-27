# API Design Guidelines

- Use RESTful nouns for resources.
- Response payloads must use uniform envelope format (`ErrorResponse` for errors).
- Status codes: `400` invalid input, `401` missing/invalid/expired token, `403` not permitted, `404` not found, `409` conflict with the current state, `500` unexpected error.
- `500` responses contain a generic message only. Details are written to the server log.
- All timestamps in ISO-8601 UTC string format.
- Validation errors must return `400 Bad Request` with field error breakdowns.
