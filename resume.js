const express = require('express');
const multer = require('multer');
const path = require('path');
const { Resume } = require('../database');

const router = express.Router();

const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, 'uploads/'); },
  filename: function (req, file, cb) { cb(null, Date.now() + path.extname(file.originalname)); }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png/;
    const isValid = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    if (isValid) { cb(null, true); } else { cb(new Error('Only JPG/PNG images allowed')); }
  }
});

function isLoggedIn(req, res, next) {
  if (req.session.userId) { next(); } else { res.json({ success: false, message: 'Please login first' }); }
}

router.post('/save', isLoggedIn, upload.single('photograph'), async (req, res) => {
  try {
    const { name, email, phone, address, education, skills, languageProficiency } = req.body;
    if (!name || !email || !phone || !address || !education || !skills || !languageProficiency) {
      return res.json({ success: false, message: 'All fields are required' });
    }
    if (!/^\d{10}$/.test(phone)) {
      return res.json({ success: false, message: 'Phone must be 10 digits' });
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      return res.json({ success: false, message: 'Invalid email format' });
    }
    const photograph = req.file ? req.file.filename : null;
    let resume = await Resume.findOne({ userId: req.session.userId });
    if (resume) {
      resume.name = name; resume.email = email; resume.phone = phone;
      resume.address = address; resume.education = education;
      resume.skills = skills; resume.languageProficiency = languageProficiency;
      if (photograph) resume.photograph = photograph;
      await resume.save();
    } else {
      resume = new Resume({ userId: req.session.userId, name, email, phone, address, education, skills, languageProficiency, photograph });
      await resume.save();
    }
    res.json({ success: true, message: 'Resume saved successfully!', languageProficiency });
  } catch (err) {
    res.json({ success: false, message: 'Server error: ' + err.message });
  }
});

router.get('/get', isLoggedIn, async (req, res) => {
  try {
    const resume = await Resume.findOne({ userId: req.session.userId });
    if (!resume) return res.json({ success: false, message: 'No resume found' });
    res.json({ success: true, resume });
  } catch (err) {
    res.json({ success: false, message: 'Server error: ' + err.message });
  }
});

module.exports = router;
