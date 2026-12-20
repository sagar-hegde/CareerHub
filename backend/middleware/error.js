const { validationResult } = require('express-validator');
exports.validate = (req, res, next) => {
  const e = validationResult(req);
  if (e.isEmpty()) return next();
  res.status(400).json({ success: false, message: e.array()[0].msg, errors: e.array().map((x) => x.msg) });
};
exports.notFound = (req, res) => res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
// eslint-disable-next-line no-unused-vars
exports.errorHandler = (err, req, res, next) => {
  let s = err.status || 500, m = err.message;
  if (err.name === 'ValidationError') { s = 400; m = Object.values(err.errors).map((e) => e.message).join(', '); }
  else if (err.code === 11000) { s = 409; m = 'Duplicate record already exists'; }
  else if (err.name === 'CastError') { s = 400; m = 'Invalid id'; }
  else if (err.name === 'TokenExpiredError') { s = 401; m = 'Session expired, please log in again'; }
  else if (err.name === 'JsonWebTokenError') { s = 401; m = 'Invalid token'; }
  else if (err.name === 'MulterError') { s = 400; m = err.message; }
  else if (err.type === 'entity.parse.failed') { s = 400; m = 'Malformed JSON body'; }
  if (s === 500) { console.error(err); if (process.env.NODE_ENV === 'production') m = 'Server error'; }
  res.status(s).json({ success: false, message: m });
};
