const { Schema, model } = require('mongoose');
const { TYPES, LEVELS, STATUSES } = require('../utils/constants');
const T = { timestamps: true };
const ref = (m) => ({ type: Schema.Types.ObjectId, ref: m, required: true });

const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['candidate', 'recruiter', 'admin'], default: 'candidate' },
  phone: String, profileImage: String, skills: [String], resumeUrl: String,
  education: [{ degree: String, institute: String, year: Number }],
  experience: [{ title: String, company: String, years: Number }],
}, T));

const Company = model('Company', new Schema({
  name: { type: String, required: true, trim: true }, description: String, logo: String, website: String, location: String,
  recruiterId: { ...ref('User'), index: true }, isVerified: { type: Boolean, default: false },
}, T));

const jobSchema = new Schema({
  title: { type: String, required: true, trim: true }, description: { type: String, required: true },
  companyId: ref('Company'), recruiterId: ref('User'), location: { type: String, required: true },
  salaryMin: { type: Number, required: true, min: 0 }, salaryMax: { type: Number, required: true, min: 0 },
  skills: [String], experience: { type: String, enum: LEVELS, required: true },
  employmentType: { type: String, enum: TYPES, required: true }, openings: { type: Number, min: 1, default: 1 },
  applicationDeadline: { type: Date, required: true },
  status: { type: String, enum: ['open', 'closed'], default: 'open' },
  approvalStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
}, T);
jobSchema.index({ approvalStatus: 1, status: 1, createdAt: -1 });
jobSchema.index({ recruiterId: 1 });
const Job = model('Job', jobSchema);

const appSchema = new Schema({
  jobId: ref('Job'), candidateId: ref('User'), resumeUrl: { type: String, required: true }, coverLetter: String,
  status: { type: String, enum: STATUSES, default: 'Applied' },
}, T);
appSchema.index({ candidateId: 1, jobId: 1 }, { unique: true });
const Application = model('Application', appSchema);

const savedSchema = new Schema({ candidateId: ref('User'), jobId: ref('Job') }, T);
savedSchema.index({ candidateId: 1, jobId: 1 }, { unique: true });
const SavedJob = model('SavedJob', savedSchema);

const Notification = model('Notification', new Schema({
  userId: { ...ref('User'), index: true }, title: { type: String, required: true }, message: String, isRead: { type: Boolean, default: false },
}, T));

const Interview = model('Interview', new Schema({
  applicationId: ref('Application'), recruiterId: ref('User'), candidateId: ref('User'),
  interviewDate: { type: Date, required: true }, interviewMode: { type: String, enum: ['Online', 'In-person', 'Phone'], default: 'Online' },
  meetingLink: String, status: { type: String, enum: ['Scheduled', 'Completed', 'Cancelled'], default: 'Scheduled' },
}, T));

module.exports = { User, Company, Job, Application, SavedJob, Notification, Interview };
