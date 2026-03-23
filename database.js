const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/resume_builder')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.log('❌ MongoDB Error:', err));

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  otp: String,
  otpExpiry: Date,
  isVerified: { type: Boolean, default: false }
});

const resumeSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  name: String,
  email: String,
  phone: String,
  address: String,
  education: String,
  skills: String,
  languageProficiency: String,
  photograph: String,
  createdAt: { type: Date, default: Date.now }
});

const logSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  inputString: String,
  outputResult: String,
  timestamp: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Resume = mongoose.model('Resume', resumeSchema);
const Log = mongoose.model('Log', logSchema);

module.exports = { User, Resume, Log };
