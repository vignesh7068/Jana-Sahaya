const express = require('express');
const router = express.Router();
const { readData, writeData } = require('../data/dbHelper');

// GET applications for a user or all
router.get('/', (req, res) => {
  try {
    let applications = readData('applications.json');
    const { userId, status, state } = req.query;

    if (userId) {
      applications = applications.filter(a => a.userId === userId);
    }
    if (status && status !== 'All') {
      applications = applications.filter(a => a.status.toLowerCase() === status.toLowerCase());
    }
    if (state && state !== 'All') {
      applications = applications.filter(a => a.state.toLowerCase() === state.toLowerCase());
    }

    res.json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST add new application record
router.post('/', (req, res) => {
  try {
    const { userId, schemeId, schemeName, state, referenceNumber, appliedDate, status, notes } = req.body;

    if (!userId || !schemeName) {
      return res.status(400).json({
        success: false,
        message: 'userId and schemeName are required to create an application tracking record.'
      });
    }

    const applications = readData('applications.json');
    const newRecord = {
      id: `APP-${Date.now().toString().slice(-6)}`,
      userId,
      schemeId: schemeId || 'CUSTOM',
      schemeName,
      state: state || 'Central',
      referenceNumber: referenceNumber || `REF-${Math.floor(100000 + Math.random() * 900000)}`,
      appliedDate: appliedDate || new Date().toISOString().split('T')[0],
      status: status || 'Interested',
      notes: notes || 'Citizen application record created.',
      lastUpdated: new Date().toISOString().split('T')[0]
    };

    applications.unshift(newRecord);
    writeData('applications.json', applications);

    res.status(201).json({
      success: true,
      message: 'Application tracker record successfully created.',
      data: newRecord
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT update status and notes
router.put('/:id', (req, res) => {
  try {
    const applications = readData('applications.json');
    const index = applications.findIndex(a => a.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Application record not found.' });
    }

    const { status, notes, referenceNumber } = req.body;
    if (status) applications[index].status = status;
    if (notes !== undefined) applications[index].notes = notes;
    if (referenceNumber !== undefined) applications[index].referenceNumber = referenceNumber;
    applications[index].lastUpdated = new Date().toISOString().split('T')[0];

    writeData('applications.json', applications);

    res.json({
      success: true,
      message: 'Application status updated.',
      data: applications[index]
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE application record
router.delete('/:id', (req, res) => {
  try {
    let applications = readData('applications.json');
    const index = applications.findIndex(a => a.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Application record not found.' });
    }

    const deleted = applications.splice(index, 1)[0];
    writeData('applications.json', applications);

    res.json({
      success: true,
      message: 'Application record deleted.',
      data: deleted
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
