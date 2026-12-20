const { Job, Application } = require('../models');
const { STATUSES } = require('../utils/constants');
const { ApiError, ah, ok, notify } = require('../utils/helpers');

exports.apply = ah(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job || job.approvalStatus !== 'approved') throw new ApiError(404, 'Job not found');
  if (job.status !== 'open' || job.applicationDeadline < new Date()) throw new ApiError(400, 'Applications for this job are closed');
  const resumeUrl = req.file ? `/uploads/${req.file.filename}` : req.user.resumeUrl;
  if (!resumeUrl) throw new ApiError(400, 'Please upload a resume or add one to your profile');
  const app = await Application.create({ jobId: job._id, candidateId: req.user._id, resumeUrl, coverLetter: req.body.coverLetter });
  notify(job.recruiterId, 'New application', `${req.user.name} applied for ${job.title}`);
  ok(res, app, 'Application submitted', 201);
});

exports.mine = ah(async (req, res) => {
  const apps = await Application.find({ candidateId: req.user._id }).sort('-createdAt')
    .populate({ path: 'jobId', select: 'title location companyId', populate: { path: 'companyId', select: 'name' } });
  ok(res, apps);
});

exports.forJob = ah(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) throw new ApiError(404, 'Job not found');
  if (!job.recruiterId.equals(req.user._id)) throw new ApiError(403, 'You can only view applicants for your own jobs');
  ok(res, { job, applications: await Application.find({ jobId: job._id }).sort('-createdAt').populate('candidateId', 'name email phone skills education experience') });
});

exports.setStatus = ah(async (req, res) => {
  const app = await Application.findById(req.params.id).populate('jobId');
  if (!app) throw new ApiError(404, 'Application not found');
  if (!app.jobId.recruiterId.equals(req.user._id)) throw new ApiError(403, 'You can only update applications for your own jobs');
  if (!STATUSES.includes(req.body.status)) throw new ApiError(400, 'Invalid status');
  app.status = req.body.status;
  await app.save();
  notify(app.candidateId, 'Application update', `Your application for ${app.jobId.title} is now: ${app.status}`);
  ok(res, app, 'Status updated');
});
