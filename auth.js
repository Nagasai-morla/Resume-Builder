const express = require('express');
const bcrypt = require('bcryptjs');
const { User } = require('../database');

const router = express.Router();

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!strongPassword.test(password)) {
      return res.json({ success: false, message: 'Password must be 8+ chars with uppercase, lowercase, number and special character' });
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.json({ success: false, message: 'Email already registered' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword });
    await user.save();
    res.json({ success: true, message: 'Registration successful! Please login.' });
  } catch (err) {
    res.json({ success: false, message: 'Server error: ' + err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ success: false, message: 'Email not found' });
    }
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.json({ success: false, message: 'Incorrect password' });
    }
    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    user.otp = otp;
    user.otpExpiry = otpExpiry;
    await user.save();
    req.session.tempEmail = email;
    console.log(`\n🔐 OTP for ${email}: ${otp}\n`);
    res.json({ success: true, message: 'OTP sent! Check the server console.' });
  } catch (err) {
    res.json({ success: false, message: 'Server error: ' + err.message });
  }
});

router.post('/verify-otp', async (req, res) => {
  try {
    const { otp } = req.body;
    const email = req.session.tempEmail;
    if (!email) {
      return res.json({ success: false, message: 'Session expired. Please login again.' });
    }
    const user = await User.findOne({ email });
    if (user.otp !== otp) {
      return res.json({ success: false, message: 'Invalid OTP' });
    }
    if (new Date() > user.otpExpiry) {
      return res.json({ success: false, message: 'OTP expired. Please login again.' });
    }
    user.isVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    await user.save();
    req.session.userId = user._id;
    req.session.userName = user.name;
    req.session.tempEmail = null;
    res.json({ success: true, message: 'Login successful!', name: user.name });
  } catch (err) {
    res.json({ success: false, message: 'Server error: ' + err.message });
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true, message: 'Logged out successfully' });
});

router.get('/check-session', (req, res) => {
  if (req.session.userId) {
    res.json({ loggedIn: true, name: req.session.userName });
  } else {
    res.json({ loggedIn: false });
  }
});

module.exports = router;
