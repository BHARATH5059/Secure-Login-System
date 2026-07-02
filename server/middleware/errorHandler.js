/**
 * Centralized error-handling middleware.
 * Always returns JSON, never leaks stack traces to the client.
 */
export const notFoundHandler = (req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

export const errorHandler = (err, req, res, _next) => {
  // Log full details server-side only (never log passwords/tokens upstream).
  console.error("[ERROR]", err.message);

  const statusCode = err.statusCode || 500;
  const isProd = process.env.NODE_ENV === "production";

  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 && isProd ? "Internal server error" : err.message,
  });
};
