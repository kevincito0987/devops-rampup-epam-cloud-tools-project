function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} does not exist`,
  });
}

function errorHandler(err, req, res, next) {
  console.error('[API ERROR]:', err);
  const status = err.status || 500;
  res.status(status).json({
    error: status === 500 ? 'Internal Server Error' : err.name || 'Error',
    message:
      process.env.NODE_ENV === 'production' && status === 500
        ? 'Something went wrong'
        : err.message,
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};