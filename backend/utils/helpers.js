const { Notification } = require('../models');
class ApiError extends Error { constructor(status, message) { super(message); this.status = status; } }
const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const ok = (res, data, message = 'Success', status = 200) => res.status(status).json({ success: true, message, data });
const notify = (userId, title, message) => Notification.create({ userId, title, message }).catch(() => {});
module.exports = { ApiError, ah, ok, notify };
