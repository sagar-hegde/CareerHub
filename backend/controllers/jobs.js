const { Job, Company, Application } = require('../models');
const { ApiError, ah, ok } = require('../utils/helpers');

const F = ['title', 'description', 'location', 'salaryMin', 'salaryMax', 'experience', 'employmentType', 'openings', 'applicationDeadline', 'status'];
const fields = (b) => {
  const o = Object.fromEntries(F.filter((k) => b[k] !== undefined).map((k) => [k, b[k]]));
  if (b.skills !== undefined) o.skills = [].concat(b.skills).flatMap((s) => String(s).split(',')).map((s) => s.trim()).filter(Boolean);
  return o;
};
const rx = (v) => new RegExp(String(v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
const owns = (user, job) => user.role === 'admin' || job.recruiterId.equals(user._id);

exports.list = ah(async (req, res) => {
  const { q, company, location, employmentType, experience, page = 1, limit = 9 } = req.query;
  const f = { approvalStatus: 'approved', status: 'open' };
  if (q) f.title = rx(q);
  if (location) f.location = rx(location);
  if (employmentType) f.employmentType = employmentType;
  if (experience) f.experience = experience;
  if (company) f.companyId = { $in: await Company.find({ name: rx(company) }).distinct('_id') };
  const p = Math.max(+page || 1, 1), l = Math.min(+limit || 9, 50);
  const [jobs, total] = await Promise.all([
    Job.find(f).populate('companyId', 'name logo location isVerified').sort('-createdAt').skip((p - 1) * l).limit(l),
    Job.countDocuments(f),
  ]);
  ok(res, { jobs, total, page: p, pages: Math.ceil(total / l) });
});

exports.mine = ah(async (req, res) => {
  const jobs = await Job.find({ recruiterId: req.user._id }).sort('-createdAt').lean();
  const counts = await Application.aggregate([{ $match: { jobId: { $in: jobs.map((j) => j._id) } } }, { $group: { _id: '$jobId', n: { $sum: 1 } } }]);
  const m = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  ok(res, jobs.map((j) => ({ ...j, applicants: m[String(j._id)] || 0 })));
});

exports.get = ah(async (req, res) => {
  const job = await Job.findById(req.params.id).populate('companyId');
  if (!job) throw new ApiError(404, 'Job not found');
  if (job.approvalStatus !== 'approved' && !(req.user && owns(req.user, job))) throw new ApiError(404, 'Job not found');
  ok(res, job);
});

exports.create = ah(async (req, res) => {
  const company = await Company.findOne({ recruiterId: req.user._id });
  if (!company) throw new ApiError(400, 'Create your company profile before posting a job');
  const job = await Job.create({ ...fields(req.body), companyId: company._id, recruiterId: req.user._id });
  ok(res, job, 'Job submitted for admin approval', 201);
});

exports.update = ah(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError(404, 'Job not found');
  if (!owns(req.user, job)) throw new ApiError(403, 'You can only edit your own jobs');
  job.set(fields(req.body));
  await job.save();
  ok(res, job, 'Job updated');
});

exports.remove = ah(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new ApiError(404, 'Job not found');
  if (!owns(req.user, job)) throw new ApiError(403, 'You can only delete your own jobs');
  await Promise.all([job.deleteOne(), Application.deleteMany({ jobId: job._id })]);
  ok(res, null, 'Job deleted');
});
