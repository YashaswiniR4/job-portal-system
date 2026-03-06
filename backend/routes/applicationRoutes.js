const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const { verifyToken, allowRoles } = require('../middleware/authMiddleware');

// Protected route - Candidate applies to a job
router.post('/apply/:jobId', verifyToken, allowRoles('candidate'), applicationController.applyToJob);

// Protected route - Candidate views their applications
router.get('/my-applications', verifyToken, allowRoles('candidate'), applicationController.getMyApplications);

// Protected route - Employer views applications for their job
router.get('/job/:jobId', verifyToken, allowRoles('employer'), applicationController.getJobApplications);

// Protected route - Employer updates application status
router.put('/:id/status', verifyToken, allowRoles('employer'), applicationController.updateApplicationStatus);

module.exports = router;
