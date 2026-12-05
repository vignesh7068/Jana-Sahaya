const express = require('express');
const router = express.Router();
const { readData, writeData } = require('../data/dbHelper');

// POST register
router.post('/register', (req, res) => {
  try {
    const { name, email, password, state, occupation, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.'
      });
    }

    const users = readData('users.json');
    const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    const newUser = {
      id: `USR-${String(users.length + 1).padStart(3, '0')}`,
      name,
      email: email.toLowerCase(),
      password, // Password field
      role: 'citizen',
      state: state || 'Karnataka',
      occupation: occupation || 'student',
      phone: phone || '',
      savedSchemes: [],
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    writeData('users.json', users);

    // Return user without password
    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json({
      success: true,
      message: 'Citizen registration successful. Welcome to JanaSahay!',
      user: userWithoutPassword,
      token: `demo-token-${newUser.id}`
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.'
      });
    }

    const users = readData('users.json');
    const user = users.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password. You can use demo accounts below.'
      });
    }

    const { password: _, ...userWithoutPassword } = user;
    res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      user: userWithoutPassword,
      token: `demo-token-${user.id}`
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/auth/me/:id
router.get('/me/:id', (req, res) => {
  try {
    const users = readData('users.json');
    const user = users.find(u => u.id === req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    const { password: _, ...userWithoutPassword } = user;
    res.json({ success: true, user: userWithoutPassword });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/toggle-save
router.post('/toggle-save', (req, res) => {
  try {
    const { userId, schemeId } = req.body;
    if (!userId || !schemeId) {
      return res.status(400).json({ success: false, message: 'userId and schemeId are required.' });
    }

    const users = readData('users.json');
    const user = users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (!user.savedSchemes) {
      user.savedSchemes = [];
    }

    const index = user.savedSchemes.indexOf(schemeId);
    let isSaved = false;
    if (index > -1) {
      user.savedSchemes.splice(index, 1);
      isSaved = false;
    } else {
      user.savedSchemes.push(schemeId);
      isSaved = true;
    }

    writeData('users.json', users);
    res.json({
      success: true,
      isSaved,
      savedSchemes: user.savedSchemes,
      message: isSaved ? 'Scheme saved to your profile.' : 'Scheme removed from saved list.'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
