const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error.';

  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((field) => field.message).join(', ');
    return res.status(400).json({ status: 'error', message: details });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ status: 'error', message: 'Invalid ID format.' });
  }

  return res.status(statusCode).json({ status: 'error', message });
};

module.exports = errorHandler;
