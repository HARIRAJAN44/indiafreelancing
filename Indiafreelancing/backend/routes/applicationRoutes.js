const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const applicationController = require('../controllers/applicationController');

// @route   POST api/applications
// @desc    Apply to a job
// @access  Private
router.post('/', auth, applicationController.applyToJob);

// @route   GET api/applications/my
// @desc    Get my applications (as freelancer)
router.get('/my', auth, applicationController.getMyApplications);

// @route   GET api/applications/employer
// @desc    Get applications for jobs posted by current user (as employer)
router.get('/employer', auth, applicationController.getEmployerApplications);

// @route   PUT api/applications/:id/status
// @desc    Accept or Reject an application
router.put('/:id/status', auth, applicationController.updateApplicationStatus);

module.exports = router;
