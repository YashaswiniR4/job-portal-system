const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const { verifyToken, allowRoles } = require('../middleware/authMiddleware');

// Public route - Get approved jobs
router.get('/approved', jobController.getApprovedJobs);

// Get job by ID
router.get('/:id', jobController.getJobById);

// Protected routes - Employer functions
router.post('/create', verifyToken, allowRoles('employer'), jobController.createJob);

// Get employer's own jobs
router.get('/my-jobs', verifyToken, allowRoles('employer'), jobController.getMyJobs);

// Protected routes - Admin functions
router.put('/approve/:id', verifyToken, allowRoles('admin'), jobController.approveJob);

module.exports = router;
