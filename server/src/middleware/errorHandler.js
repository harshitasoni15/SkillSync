function notFound(req, res, next) {
  res.status(404).json({ success: false, message: "Route not found" });
}

function errorHandler(err, req, res, next) {
  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid resource ID" });
  }
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({ success: false, message: "Validation failed", errors });
  }
  if (err.statusCode) {
    return res.status(err.statusCode).json({ success: false, message: err.message, errors: err.errors });
  }
  console.error(err);
  res.status(500).json({ success: false, message: "Internal server error" });
}

module.exports = { notFound, errorHandler };
