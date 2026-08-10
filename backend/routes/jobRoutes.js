const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { createJob, getJobs, getJobMatches, getFreelancerMatches } = require('../controllers/jobController');

// Public routes
router.get('/', getJobs);

// Private routes
router.post('/', auth, createJob);
router.get('/recommendations', auth, getFreelancerMatches); // For Freelancers
router.get('/:id/matches', auth, getJobMatches); // For Employers

module.exports = router;
