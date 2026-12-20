const { SavedJob, Company, Notification, Interview, Application } = require('../models');
const { ApiError, ah, ok, notify } = require('../utils/helpers');

exports.saveJob = ah(async (req, res) => { await SavedJob.create({ candidateId: req.user._id, jobId: req.params.jobId }); ok(res, null, 'Job saved', 201); });
exports.savedJobs = ah(async (req, res) => ok(res, await SavedJob.find({ candidateId: req.user._id }).sort('-createdAt')
  .populate({ path: 'jobId', populate: { path: 'companyId', select: 'name isVerified' } })));
exports.unsaveJob = ah(async (req, res) => {
  const d = await SavedJob.findOneAndDelete({ candidateId: req.user._id, jobId: req.params.jobId });
  if (!d) throw new ApiError(404, 'Saved job not found');
  ok(res, null, 'Removed from saved jobs');
});

const cf = (b) => ({ name: b.name, description: b.description, website: b.website, location: b.location, logo: b.logo });
exports.createCompany = ah(async (req, res) => {
  if (await Company.findOne({ recruiterId: req.user._id })) throw new ApiError(409, 'You already have a company profile');
  ok(res, await Company.create({ ...cf(req.body), recruiterId: req.user._id }), 'Company created', 201);
});
exports.myCompany = ah(async (req, res) => ok(res, await Company.findOne({ recruiterId: req.user._id })));
exports.getCompany = ah(async (req, res) => {
  const c = await Company.findById(req.params.id);
  if (!c) throw new ApiError(404, 'Company not found');
  ok(res, c);
});
exports.updateCompany = ah(async (req, res) => {
  const c = await Company.findById(req.params.id);
  if (!c) throw new ApiError(404, 'Company not found');
  if (!c.recruiterId.equals(req.user._id) && req.user.role !== 'admin') throw new ApiError(403, 'You can only edit your own company');
  c.set(cf(req.body)); await c.save();
  ok(res, c, 'Company updated');
});

exports.notifications = ah(async (req, res) => ok(res, await Notification.find({ userId: req.user._id }).sort('-createdAt').limit(50)));
exports.markRead = ah(async (req, res) => {
  const n = await Notification.findOneAndUpdate({ _id: req.params.id, userId: req.user._id }, { isRead: true }, { new: true });
  if (!n) throw new ApiError(404, 'Notification not found');
  ok(res, n);
});

exports.scheduleInterview = ah(async (req, res) => {
  const app = await Application.findById(req.body.applicationId).populate('jobId');
  if (!app) throw new ApiError(404, 'Application not found');
  if (!app.jobId.recruiterId.equals(req.user._id)) throw new ApiError(403, 'You can only schedule interviews for your own jobs');
  const { interviewDate, interviewMode, meetingLink } = req.body;
  const iv = await Interview.create({ applicationId: app._id, recruiterId: req.user._id, candidateId: app.candidateId, interviewDate, interviewMode, meetingLink });
  app.status = 'Interview Scheduled'; await app.save();
  notify(app.candidateId, 'Interview scheduled', `Interview for ${app.jobId.title} on ${new Date(interviewDate).toLocaleString()}`);
  ok(res, iv, 'Interview scheduled', 201);
});
exports.interviews = ah(async (req, res) => {
  const q = req.user.role === 'recruiter' ? { recruiterId: req.user._id } : { candidateId: req.user._id };
  ok(res, await Interview.find(q).sort('interviewDate').populate({ path: 'applicationId', populate: { path: 'jobId', select: 'title' } }));
});
exports.updateInterview = ah(async (req, res) => {
  const iv = await Interview.findById(req.params.id);
  if (!iv) throw new ApiError(404, 'Interview not found');
  if (!iv.recruiterId.equals(req.user._id)) throw new ApiError(403, 'Not allowed');
  ['interviewDate', 'interviewMode', 'meetingLink', 'status'].forEach((k) => { if (req.body[k] !== undefined) iv[k] = req.body[k]; });
  await iv.save();
  ok(res, iv, 'Interview updated');
});
