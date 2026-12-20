const r = require('express').Router();
const { body } = require('express-validator');
const { protect, optionalAuth, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/error');
const upload = require('../middleware/upload');
const { TYPES, LEVELS } = require('../utils/constants');
const A = require('../controllers/auth'), J = require('../controllers/jobs'), P = require('../controllers/applications'),
  M = require('../controllers/misc'), D = require('../controllers/admin');
const R = authorize('recruiter'), C = authorize('candidate'), RA = authorize('recruiter', 'admin'), AD = authorize('admin');

const email = body('email').isEmail().withMessage('Valid email is required').normalizeEmail();
const jobRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().isLength({ min: 20 }).withMessage('Description must be at least 20 characters'),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('salaryMin').isFloat({ min: 0 }).withMessage('Minimum salary must be a positive number'),
  body('salaryMax').isFloat({ min: 0 }).custom((v, { req }) => +v >= +req.body.salaryMin).withMessage('Maximum salary must be at least the minimum'),
  body('experience').isIn(LEVELS).withMessage('Invalid experience level'),
  body('employmentType').isIn(TYPES).withMessage('Invalid employment type'),
  body('openings').isInt({ min: 1 }).withMessage('Openings must be at least 1'),
  body('applicationDeadline').isISO8601().withMessage('A valid application deadline is required'),
];

r.post('/auth/register', [body('name').trim().notEmpty().withMessage('Name is required'), email,
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('role').isIn(['candidate', 'recruiter']).withMessage('Role must be candidate or recruiter'), validate], A.register);
r.post('/auth/login', [email, body('password').notEmpty().withMessage('Password is required'), validate], A.login);
r.get('/auth/me', protect, A.me);
r.post('/auth/logout', protect, A.logout);

r.get('/users/profile', protect, A.getProfile);
r.put('/users/profile', protect, A.updateProfile);
r.post('/users/resume', protect, upload.single('resume'), A.uploadResume);

r.get('/jobs', J.list);
r.get('/jobs/mine', protect, R, J.mine);
r.get('/jobs/:id', optionalAuth, J.get);
r.post('/jobs', protect, R, jobRules, validate, J.create);
r.put('/jobs/:id', protect, RA, jobRules, validate, J.update);
r.delete('/jobs/:id', protect, RA, J.remove);

r.post('/applications/:jobId', protect, C, upload.single('resume'), P.apply);
r.get('/applications/my', protect, C, P.mine);
r.get('/applications/job/:jobId', protect, R, P.forJob);
r.patch('/applications/:id/status', protect, R, P.setStatus);

r.post('/saved-jobs/:jobId', protect, C, M.saveJob);
r.get('/saved-jobs', protect, C, M.savedJobs);
r.delete('/saved-jobs/:jobId', protect, C, M.unsaveJob);

const co = [body('name').trim().notEmpty().withMessage('Company name is required'), validate];
r.post('/companies', protect, R, co, M.createCompany);
r.get('/companies/mine', protect, R, M.myCompany);
r.get('/companies/:id', M.getCompany);
r.put('/companies/:id', protect, RA, co, M.updateCompany);

r.get('/notifications', protect, M.notifications);
r.patch('/notifications/:id/read', protect, M.markRead);

r.post('/interviews', protect, R, [body('applicationId').notEmpty(), body('interviewDate').isISO8601().withMessage('Valid interview date required'), validate], M.scheduleInterview);
r.get('/interviews', protect, authorize('recruiter', 'candidate'), M.interviews);
r.put('/interviews/:id', protect, R, M.updateInterview);

r.use('/admin', protect, AD);
r.get('/admin/dashboard', D.dashboard);
r.get('/admin/users', D.users);
r.get('/admin/jobs', D.jobs);
r.patch('/admin/jobs/:id/approval', body('approvalStatus').isIn(['approved', 'rejected']).withMessage('Invalid approval status'), validate, D.approval);
r.patch('/admin/companies/:id/verification', D.verifyCompany);
r.delete('/admin/users/:id', D.deleteUser);

module.exports = r;
