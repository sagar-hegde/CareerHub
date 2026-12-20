const { User, Job, Company, Application, SavedJob } = require('../models');
const { ApiError, ah, ok, notify } = require('../utils/helpers');

exports.dashboard = ah(async (req, res) => {
  const [users, candidates, recruiters, jobs, pendingJobs, applications] = await Promise.all([
    User.countDocuments(), User.countDocuments({ role: 'candidate' }), User.countDocuments({ role: 'recruiter' }),
    Job.countDocuments(), Job.countDocuments({ approvalStatus: 'pending' }), Application.countDocuments(),
  ]);
  ok(res, { users, candidates, recruiters, jobs, pendingJobs, applications });
});
exports.users = ah(async (req, res) => ok(res, await User.find().sort('-createdAt')));
exports.jobs = ah(async (req, res) => ok(res, await Job.find().sort('-createdAt').populate('companyId', 'name isVerified')));
exports.approval = ah(async (req, res) => {
  const job = await Job.findByIdAndUpdate(req.params.id, { approvalStatus: req.body.approvalStatus }, { new: true });
  if (!job) throw new ApiError(404, 'Job not found');
  notify(job.recruiterId, 'Job review', `Your job "${job.title}" was ${job.approvalStatus}`);
  ok(res, job, `Job ${job.approvalStatus}`);
});
exports.verifyCompany = ah(async (req, res) => {
  const c = await Company.findByIdAndUpdate(req.params.id, { isVerified: !!req.body.isVerified }, { new: true });
  if (!c) throw new ApiError(404, 'Company not found');
  ok(res, c, c.isVerified ? 'Company verified' : 'Verification removed');
});
exports.deleteUser = ah(async (req, res) => {
  const u = await User.findById(req.params.id);
  if (!u) throw new ApiError(404, 'User not found');
  if (u._id.equals(req.user._id)) throw new ApiError(400, 'You cannot delete your own account');
  const jobIds = await Job.find({ recruiterId: u._id }).distinct('_id');
  await Promise.all([
    Application.deleteMany({ $or: [{ candidateId: u._id }, { jobId: { $in: jobIds } }] }),
    SavedJob.deleteMany({ candidateId: u._id }), Job.deleteMany({ recruiterId: u._id }), Company.deleteMany({ recruiterId: u._id }), u.deleteOne(),
  ]);
  ok(res, null, 'User deleted');
});
