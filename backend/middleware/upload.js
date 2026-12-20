const multer = require('multer'), path = require('path'), fs = require('fs');
const { ApiError } = require('../utils/helpers');
const dir = path.join(__dirname, '../uploads');
fs.mkdirSync(dir, { recursive: true });
const OK = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
module.exports = multer({
  storage: multer.diskStorage({
    destination: dir,
    filename: (req, f, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${path.extname(f.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, f, cb) => (OK.includes(f.mimetype) ? cb(null, true) : cb(new ApiError(400, 'Only PDF, DOC or DOCX files up to 2MB are allowed'))),
});
