const express = require('express');
const router = express.Router();
const { readData } = require('../data/dbHelper');

router.get('/', (req, res) => {
  try {
    const schemes = readData('schemes.json');
    const users = readData('users.json');
    const applications = readData('applications.json');
    const notifications = readData('notifications.json');

    // State counts
    const stateCounts = {
      'Karnataka': 0,
      'Kerala': 0,
      'Tamil Nadu': 0,
      'Andhra Pradesh': 0,
      'Telangana': 0,
      'Central': 0
    };

    // Category counts
    const categoryCounts = {};

    schemes.forEach(s => {
      if (stateCounts[s.state] !== undefined) {
        stateCounts[s.state]++;
      }
      categoryCounts[s.category] = (categoryCounts[s.category] || 0) + 1;
    });

    // Application status counts
    const appStatusCounts = {
      'Interested': 0,
      'Applied': 0,
      'Under Review': 0,
      'Approved': 0,
      'Rejected': 0
    };

    applications.forEach(a => {
      if (appStatusCounts[a.status] !== undefined) {
        appStatusCounts[a.status]++;
      }
    });

    res.json({
      success: true,
      stats: {
        totalSchemes: schemes.length,
        totalUsers: users.length,
        totalApplications: applications.length,
        totalNotifications: notifications.length,
        statesCovered: 5,
        centralCovered: true,
        estimatedBeneficiaries: '4.8 Crore+',
        stateCounts,
        categoryCounts,
        appStatusCounts
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
