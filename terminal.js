const express = require('express');
const { Log } = require('../database');

const router = express.Router();

function isLoggedIn(req, res, next) {
  if (req.session.userId) { next(); } else { res.json({ success: false, message: 'Please login first' }); }
}

function isPalindrome(str) {
  const cleaned = str.toLowerCase().replace(/[^a-z0-9]/g, '');
  const reversed = cleaned.split('').reverse().join('');
  return cleaned === reversed;
}

router.post('/palindrome', isLoggedIn, async (req, res) => {
  try {
    const { inputString } = req.body;
    if (!inputString || inputString.trim() === '') {
      return res.json({ success: false, message: 'Please enter a string' });
    }
    const result = isPalindrome(inputString);
    const outputResult = result
      ? `✅ "${inputString}" is a Palindrome!`
      : `❌ "${inputString}" is NOT a Palindrome!`;
    const log = new Log({ userId: req.session.userId, inputString, outputResult });
    await log.save();
    res.json({ success: true, result: outputResult, isPalindrome: result });
  } catch (err) {
    res.json({ success: false, message: 'Server error: ' + err.message });
  }
});

router.get('/logs', isLoggedIn, async (req, res) => {
  try {
    const logs = await Log.find({ userId: req.session.userId }).sort({ timestamp: -1 }).limit(10);
    res.json({ success: true, logs });
  } catch (err) {
    res.json({ success: false, message: 'Server error: ' + err.message });
  }
});

module.exports = router;
