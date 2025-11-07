const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Account = require('../models/Account');
const auth = require('../middleware/auth');

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });
    const existing = await Account.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Email in use' });
    const passwordHash = await bcrypt.hash(password, 10);
    const acc = new Account({ name, email, passwordHash, balance: 0 });
    await acc.save();
    return res.status(201).json({ id: acc._id, name: acc.name, email: acc.email });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const acc = await Account.findOne({ email });
    if (!acc) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, acc.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: acc._id, email: acc.email }, process.env.JWT_SECRET, { expiresIn: '2h' });
    return res.json({ token });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.get('/me', auth, async (req, res) => {
  try {
    const acc = await Account.findById(req.user.id).select('-passwordHash');
    if (!acc) return res.status(404).json({ message: 'Not found' });
    res.json(acc);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', async (req, res) => {
  try {
    const list = await Account.find().select('-passwordHash');
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    if (req.user.id !== id) return res.status(403).json({ message: 'Forbidden' });
    await Account.findByIdAndDelete(id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
