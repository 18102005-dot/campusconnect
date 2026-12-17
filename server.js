// SECURE VERSION
const express = require('express');
const session = require('express-session');
const multer = require('multer');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const db = require('./db');

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(express.static('public'));
app.use(session({
  secret: crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'strict' }
}));

// ---------- TASK 1: secure login ----------
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  // SECURE: ? placeholders, values are sent separately from the SQL
  const sql = 'SELECT * FROM students WHERE username = ? AND password = ?';
  const user = db.prepare(sql).get(String(username ?? ''), String(password ?? ''));

  if (!user) return res.status(401).send('Invalid username or password');

  req.session.username = user.username;
  res.send(`Login successful. Welcome ${user.username}. <a href="/">Go back to upload a picture</a>`);
});

function requireLogin(req, res, next) {
  if (!req.session.username) return res.status(401).send('Please log in first');
  next();
}

// ---------- TASK 2: secure file upload ----------
// Folder is OUTSIDE public/, so files cannot be opened by URL
const UPLOAD_DIR = path.join(__dirname, 'private_uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const upload = multer({
  storage: multer.memoryStorage(),          // check the file before saving it
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },   // 2 MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const okExt = ['.jpg', '.jpeg', '.png'].includes(ext);
    const okType = ['image/jpeg', 'image/png'].includes(file.mimetype);
    if (okExt && okType) return cb(null, true);
    cb(new Error('Only JPG and PNG images are allowed'));
  }
});

// Reads the first bytes of the file to find its real type
function realType(buf) {
  if (buf.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return '.jpg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return '.png';
  return null;
}

app.post('/upload', requireLogin, (req, res) => {
  upload.single('picture')(req, res, (err) => {
    if (err) {
      const msg = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large (maximum 2 MB)' : err.message;
      return res.status(400).send('Upload rejected: ' + msg);
    }
    if (!req.file) return res.status(400).send('Upload rejected: no file selected');

    const ext = realType(req.file.buffer);
    if (!ext) return res.status(400).send('Upload rejected: file content is not a real JPG/PNG');

    const filename = crypto.randomUUID() + ext;   // controlled, unique name
    fs.writeFileSync(path.join(UPLOAD_DIR, filename), req.file.buffer);
    req.session.picture = filename;
    res.send(`Upload successful. Saved as ${filename}. <a href="/my-picture">View my picture</a>`);
  });
});

// Only the logged-in student can view their own picture
app.get('/my-picture', requireLogin, (req, res) => {
  if (!req.session.picture) return res.status(404).send('No picture uploaded yet');
  res.sendFile(path.join(UPLOAD_DIR, req.session.picture));
});

app.listen(3000, '127.0.0.1', () => console.log('SECURE app: http://localhost:3000'));
