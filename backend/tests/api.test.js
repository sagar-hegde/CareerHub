process.env.JWT_SECRET = 'test-secret'; process.env.NODE_ENV = 'test';
const request = require('supertest'), mongoose = require('mongoose'), bcrypt = require('bcryptjs');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const { User } = require('../models');

let mongo; const tok = {}; let jobId, appId;
const PW = 'Passw0rd!';
const auth = (r, t) => r.set('Authorization', `Bearer ${tok[t]}`);
const jobBody = { title: 'Node Developer', description: 'Build and maintain REST APIs for our platform.', location: 'Mumbai', salaryMin: 500000, salaryMax: 900000,
  skills: ['node'], experience: 'Mid', employmentType: 'Full-time', openings: 2, applicationDeadline: new Date(Date.now() + 864e6).toISOString() };

beforeAll(async () => {
  mongo = await MongoMemoryServer.create(); await mongoose.connect(mongo.getUri());
  await User.create({ name: 'Admin', email: 'admin@t.com', role: 'admin', password: await bcrypt.hash(PW, 10) });
});
afterAll(async () => { await mongoose.disconnect(); await mongo.stop(); });

test('register, duplicate email, login, wrong password', async () => {
  for (const role of ['candidate', 'recruiter']) {
    const r = await request(app).post('/api/auth/register').send({ name: role, email: `${role}@t.com`, password: PW, role });
    expect(r.status).toBe(201); tok[role] = r.body.data.token;
  }
  expect((await request(app).post('/api/auth/register').send({ name: 'x', email: 'candidate@t.com', password: PW, role: 'candidate' })).status).toBe(409);
  expect((await request(app).post('/api/auth/register').send({ name: 'x', email: 'bad', password: '1', role: 'candidate' })).status).toBe(400);
  expect((await request(app).post('/api/auth/login').send({ email: 'candidate@t.com', password: 'wrong' })).status).toBe(401);
  tok.admin = (await request(app).post('/api/auth/login').send({ email: 'admin@t.com', password: PW })).body.data.token;
});

test('authorization: no token 401, wrong role 403', async () => {
  expect((await request(app).get('/api/auth/me')).status).toBe(401);
  expect((await auth(request(app).post('/api/jobs'), 'candidate').send(jobBody)).status).toBe(403);
  expect((await auth(request(app).get('/api/admin/dashboard'), 'recruiter')).status).toBe(403);
});

test('recruiter creates job; hidden until admin approves; then searchable', async () => {
  expect((await auth(request(app).post('/api/jobs'), 'recruiter').send(jobBody)).status).toBe(400); // no company yet
  await auth(request(app).post('/api/companies'), 'recruiter').send({ name: 'Acme' }).expect(201);
  const c = await auth(request(app).post('/api/jobs'), 'recruiter').send(jobBody);
  expect(c.status).toBe(201); jobId = c.body.data._id;
  expect((await request(app).get('/api/jobs?q=node')).body.data.total).toBe(0);
  await auth(request(app).patch(`/api/admin/jobs/${jobId}/approval`), 'admin').send({ approvalStatus: 'approved' }).expect(200);
  expect((await request(app).get('/api/jobs?q=node&company=acme')).body.data.total).toBe(1);
  expect((await request(app).get('/api/jobs/000000000000000000000000')).status).toBe(404);
});

test('candidate applies, duplicate blocked, bad file rejected', async () => {
  const pdf = Buffer.from('%PDF-1.4 test');
  const a = await auth(request(app).post(`/api/applications/${jobId}`), 'candidate').field('coverLetter', 'Hi').attach('resume', pdf, { filename: 'cv.pdf', contentType: 'application/pdf' });
  expect(a.status).toBe(201); appId = a.body.data._id;
  expect((await auth(request(app).post(`/api/applications/${jobId}`), 'candidate').attach('resume', pdf, { filename: 'cv.pdf', contentType: 'application/pdf' })).status).toBe(409);
  expect((await auth(request(app).post('/api/users/resume'), 'candidate').attach('resume', Buffer.from('x'), { filename: 'a.exe', contentType: 'application/x-msdownload' })).status).toBe(400);
  expect((await auth(request(app).get('/api/applications/my'), 'candidate')).body.data).toHaveLength(1);
});

test('recruiter updates status; candidate cannot', async () => {
  expect((await auth(request(app).patch(`/api/applications/${appId}/status`), 'candidate').send({ status: 'Selected' })).status).toBe(403);
  expect((await auth(request(app).patch(`/api/applications/${appId}/status`), 'recruiter').send({ status: 'Bogus' })).status).toBe(400);
  const r = await auth(request(app).patch(`/api/applications/${appId}/status`), 'recruiter').send({ status: 'Shortlisted' });
  expect(r.body.data.status).toBe('Shortlisted');
});
