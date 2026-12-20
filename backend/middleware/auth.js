const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { ApiError, ah } = require('../utils/helpers');
const load = async (req) => {
  const h = req.headers.authorization;
  if (!h || !h.startsWith('Bearer ')) return null;
  const { id } = jwt.verify(h.slice(7), process.env.JWT_SECRET);
  return User.findById(id);
};
exports.protect = ah(async (req, res, next) => {
  const u = await load(req);
  if (!u) throw new ApiError(401, 'Authentication required');
  req.user = u; next();
});
exports.optionalAuth = ah(async (req, res, next) => { try { req.user = await load(req); } catch { /* public access */ } next(); });
exports.authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : next(new ApiError(403, 'You do not have permission to perform this action'));
