const express = require('express');
const router = express.Router();
const { readData, writeData } = require('../data/dbHelper');

// GET all notifications
router.get('/', (req, res) => {
  try {
    let notifications = readData('notifications.json');
    const { state, category } = req.query;

    if (state && state !== 'All') {
      notifications = notifications.filter(n => n.state.toLowerCase() === state.toLowerCase());
    }
    if (category && category !== 'All') {
      notifications = notifications.filter(n => n.category.toLowerCase() === category.toLowerCase());
    }

    res.json({
      success: true,
      count: notifications.length,
      data: notifications
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST new notification (Admin)
router.post('/', (req, res) => {
  try {
    const { title, state, category, description, deadline, schemeId } = req.body;

    if (!title || !description || !state) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, and state are required.'
      });
    }

    const notifications = readData('notifications.json');
    const newNotif = {
      id: `NOTIF-${String(notifications.length + 1).padStart(3, '0')}`,
      title,
      state,
      category: category || 'General',
      date: new Date().toISOString().split('T')[0],
      deadline: deadline || 'Open',
      description,
      isNew: true,
      schemeId: schemeId || ''
    };

    notifications.unshift(newNotif);
    writeData('notifications.json', notifications);

    res.status(201).json({
      success: true,
      message: 'Announcement published successfully.',
      data: newNotif
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE notification (Admin)
router.delete('/:id', (req, res) => {
  try {
    let notifications = readData('notifications.json');
    const index = notifications.findIndex(n => n.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }

    const deleted = notifications.splice(index, 1)[0];
    writeData('notifications.json', notifications);

    res.json({
      success: true,
      message: 'Notification removed.',
      data: deleted
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
