require('dotenv').config();
const bcrypt = require('bcryptjs'), mongoose = require('mongoose');
const { User, Company, Job, Application, SavedJob, Notification, Interview } = require('../models');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User, Company, Job, Application, SavedJob, Notification, Interview].map((m) => m.deleteMany({})));
  const password = await bcrypt.hash(process.env.SEED_PASSWORD || 'Password@123', 10);
  const [admin, r1, r2, c1, c2] = await User.create([
    { name: 'Admin User', email: 'admin@careerhub.dev', role: 'admin', password },
    { name: 'Riya Recruiter', email: 'recruiter1@careerhub.dev', role: 'recruiter', password },
    { name: 'Rahul Recruiter', email: 'recruiter2@careerhub.dev', role: 'recruiter', password },
    { name: 'Asha Candidate', email: 'candidate1@careerhub.dev', role: 'candidate', password, skills: ['React', 'Node.js'] },
    { name: 'Karan Candidate', email: 'candidate2@careerhub.dev', role: 'candidate', password, skills: ['Python', 'SQL'] },
  ]);
  const cos = await Company.create([
    { name: 'Nimbus Labs', description: 'Cloud software studio', location: 'Mumbai', website: 'https://example.com', recruiterId: r1._id, isVerified: true },
    { name: 'Greenleaf Health', description: 'Digital healthcare platform', location: 'Pune', recruiterId: r1._id, isVerified: true },
    { name: 'Orbit Finance', description: 'Fintech payments company', location: 'Bengaluru', recruiterId: r2._id },
  ]);
  const owner = [r1, r1, r2];
  const deadline = new Date(Date.now() + 60 * 864e5);
  const rows = [
    ['React Developer', 0, 'Mumbai', 'Full-time', 'Mid', ['React', 'JavaScript'], 900000],
    ['Node.js Backend Engineer', 0, 'Remote', 'Remote', 'Senior', ['Node.js', 'MongoDB'], 1600000],
    ['Frontend Intern', 0, 'Mumbai', 'Internship', 'Fresher', ['HTML', 'CSS'], 240000],
    ['QA Automation Engineer', 1, 'Pune', 'Full-time', 'Mid', ['Selenium', 'Jest'], 800000],
    ['Data Analyst', 1, 'Pune', 'Full-time', 'Junior', ['SQL', 'Excel'], 600000],
    ['Product Designer', 1, 'Remote', 'Contract', 'Mid', ['Figma', 'UX'], 1000000],
    ['Full Stack Developer', 2, 'Bengaluru', 'Full-time', 'Mid', ['MERN', 'REST'], 1200000],
    ['DevOps Engineer', 2, 'Bengaluru', 'Full-time', 'Senior', ['Docker', 'AWS'], 1800000],
    ['Customer Support Associate', 2, 'Mumbai', 'Part-time', 'Fresher', ['Communication'], 300000],
    ['Mobile App Developer', 0, 'Mumbai', 'Contract', 'Junior', ['React Native'], 700000],
  ];
  await Job.create(rows.map(([title, i, location, employmentType, experience, skills, min]) => ({
    title, location, employmentType, experience, skills, salaryMin: min, salaryMax: Math.round(min * 1.4), openings: 2, applicationDeadline: deadline,
    description: `${cos[i].name} is hiring a ${title}. You will collaborate with a small team, ship features, and grow your skills in a supportive environment.`,
    companyId: cos[i]._id, recruiterId: owner[i]._id, approvalStatus: 'approved',
  })));
  console.log('Seeded. Admin:', admin.email); await mongoose.disconnect();
})();
