require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');
const multer = require('multer');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Resume upload storage
const resumeStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, 'public/uploads/resumes');
    require('fs').mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ref = req.body.reference_no || Date.now();
    cb(null, `${ref}-resume.pdf`);
  }
});
const upload = multer({
  storage: resumeStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files are allowed'));
  }
});

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session
app.use(session({
  secret: process.env.SESSION_SECRET || 'nsb-dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000
  },
}));

// Serve static frontend
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Resume upload endpoint
app.post('/api/upload/resume', upload.single('resume'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.json({ success: true, filename: req.file.filename, path: `/uploads/resumes/${req.file.filename}` });
});

// API Routes
app.use('/api/auth',        require('./routes/auth'));
app.use('/api/positions',   require('./routes/positions'));
app.use('/api/applicants',  require('./routes/applicants'));
app.use('/api/aqr',         require('./routes/aqr'));
app.use('/api/interviews',  require('./routes/interviews'));
app.use('/api/schedule',    require('./routes/schedule'));
app.use('/api/messages',    require('./routes/messages'));
app.use('/api/bot',         require('./routes/bot'));

// Explicit page routes
app.get('/interview.html', (req, res) => res.sendFile(path.join(__dirname, 'public/pages/interview.html')));
app.get('/careers.html',   (req, res) => res.sendFile(path.join(__dirname, 'public/pages/careers.html')));
app.get('/apply.html',     (req, res) => res.sendFile(path.join(__dirname, 'public/pages/apply.html')));
app.get('/hr/login.html',      (req, res) => res.sendFile(path.join(__dirname, 'public/pages/hr/login.html')));
app.get('/hr/dashboard.html', (req, res) => res.sendFile(path.join(__dirname, 'public/pages/hr/dashboard.html')));
app.get('/hr/applicants.html',(req, res) => res.sendFile(path.join(__dirname, 'public/pages/hr/applicants.html')));
app.get('/hr/schedule.html',  (req, res) => res.sendFile(path.join(__dirname, 'public/pages/hr/schedule.html')));
app.get('/hr/interviews.html',(req, res) => res.sendFile(path.join(__dirname, 'public/pages/hr/interviews.html')));
app.get('/hr/positions.html', (req, res) => res.sendFile(path.join(__dirname, 'public/pages/hr/positions.html')));
app.get('/hr/bot-logs.html',  (req, res) => res.sendFile(path.join(__dirname, 'public/pages/hr/bot-logs.html')));
app.get('/hr/reports.html',   (req, res) => res.sendFile(path.join(__dirname, 'public/pages/hr/reports.html')));

// Catch-all — serve frontend for HR routes
app.get(/^\/hr(\/.*)?$/, (req, res) => {
  res.sendFile(path.join(__dirname, 'public/pages/hr/dashboard.html'));
});

app.get(/^\/(?!api).*$/, (req, res) => {
  res.sendFile(path.join(__dirname, 'public/pages/index.html'));
});

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`[SERVER] NSB HR System running on http://localhost:${PORT}`));
