const jwt = require('jsonwebtoken'), bcrypt = require('bcryptjs');
const { User } = require('../models');
const { ApiError, ah, ok } = require('../utils/helpers');
const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const pub = (u) => { const o = u.toObject(); delete o.password; return o; };

exports.register = ah(async (req, res) => {
  const { name, email, password, role, phone } = req.body;
  if (await User.findOne({ email })) throw new ApiError(409, 'Email already registered');
  const u = await User.create({ name, email, phone, role, password: await bcrypt.hash(password, 10) });
  ok(res, { token: sign(u), user: pub(u) }, 'Registered successfully', 201);
});
exports.login = ah(async (req, res) => {
  const u = await User.findOne({ email: req.body.email }).select('+password');
  if (!u || !(await bcrypt.compare(req.body.password, u.password))) throw new ApiError(401, 'Invalid email or password');
  ok(res, { token: sign(u), user: pub(u) }, 'Logged in');
});
exports.me = (req, res) => ok(res, req.user);
exports.logout = (req, res) => ok(res, null, 'Logged out'); // JWT is stateless: the client discards the token

exports.getProfile = (req, res) => ok(res, req.user);
exports.updateProfile = ah(async (req, res) => {
  const allowed = ['name', 'phone', 'skills', 'education', 'experience', 'profileImage'];
  allowed.forEach((k) => { if (req.body[k] !== undefined) req.user[k] = req.body[k]; });
  await req.user.save();
  ok(res, req.user, 'Profile updated');
});
exports.uploadResume = ah(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Please attach a resume file');
  req.user.resumeUrl = `/uploads/${req.file.filename}`;
  await req.user.save();
  ok(res, req.user, 'Resume uploaded');
});
