require('dotenv').config();
const connectDB = require('./config/db');
const app = require('./app');
if (!process.env.JWT_SECRET) { console.error('JWT_SECRET is required (see .env.example)'); process.exit(1); }
connectDB().then(() => app.listen(process.env.PORT || 5000, () => console.log(`API on port ${process.env.PORT || 5000}`)));
