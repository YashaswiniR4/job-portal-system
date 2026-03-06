const pool = require('../config/db');

// Apply to a job (Candidate only)
const applyToJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { resume, cover_letter } = req.body;

    if (!resume || !cover_letter) {
      return res.status(400).json({ message: 'Resume and cover letter are required' });
    }

    const connection = await pool.getConnection();

    try {
      // Check if job exists
      const [jobs] = await connection.query('SELECT id FROM jobs WHERE id = ?', [jobId]);
      if (jobs.length === 0) {
        return res.status(404).json({ message: 'Job not found' });
      }

      // Check if candidate already applied
      const [existingApplication] = await connection.query(
        'SELECT id FROM applications WHERE job_id = ? AND candidate_id = ?',
        [jobId, req.user.id]
      );

      if (existingApplication.length > 0) {
        return res.status(409).json({ message: 'You have already applied to this job' });
      }

      // Insert application
      const [result] = await connection.query(
        'INSERT INTO applications (job_id, candidate_id, resume, cover_letter, status, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
        [jobId, req.user.id, resume, cover_letter, 'pending']
      );

      res.status(201).json({
        message: '✅ Application submitted successfully',
        applicationId: result.insertId
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Apply to job error:', error);
    res.status(500).json({ message: 'Server error submitting application' });
  }
};

// Get candidate's own applications
const getMyApplications = async (req, res) => {
  try {
    const connection = await pool.getConnection();

    try {
      const [applications] = await connection.query(
        `SELECT a.*, j.title as job_title, j.company, u.name as employer_name
         FROM applications a
         JOIN jobs j ON a.job_id = j.id
         JOIN users u ON j.employer_id = u.id
         WHERE a.candidate_id = ?
         ORDER BY a.created_at DESC`,
        [req.user.id]
      );

      res.json(applications);
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get my applications error:', error);
    res.status(500).json({ message: 'Server error fetching applications' });
  }
};

// Get applicants for a job (Employer only)
const getJobApplications = async (req, res) => {
  try {
    const { jobId } = req.params;
    const connection = await pool.getConnection();

    try {
      // Verify that the job belongs to the employer
      const [jobs] = await connection.query(
        'SELECT id FROM jobs WHERE id = ? AND employer_id = ?',
        [jobId, req.user.id]
      );

      if (jobs.length === 0) {
        return res.status(403).json({ message: 'Unauthorized. This job does not belong to you.' });
      }

      // Get all applications for this job
      const [applications] = await connection.query(
        `SELECT a.*, u.name as candidate_name, u.email as candidate_email, j.title as job_title
         FROM applications a
         JOIN users u ON a.candidate_id = u.id
         JOIN jobs j ON a.job_id = j.id
         WHERE a.job_id = ?
         ORDER BY a.created_at DESC`,
        [jobId]
      );

      res.json(applications);
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get job applications error:', error);
    res.status(500).json({ message: 'Server error fetching applications' });
  }
};

// Update application status (Employer only - accept/reject)
const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ['pending', 'accepted', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const connection = await pool.getConnection();

    try {
      // Get the application
      const [applications] = await connection.query(
        'SELECT a.*, j.employer_id FROM applications a JOIN jobs j ON a.job_id = j.id WHERE a.id = ?',
        [id]
      );

      if (applications.length === 0) {
        return res.status(404).json({ message: 'Application not found' });
      }

      // Verify ownership
      if (applications[0].employer_id !== req.user.id) {
        return res.status(403).json({ message: 'Unauthorized. Cannot update this application.' });
      }

      // Update application status
      await connection.query(
        'UPDATE applications SET status = ? WHERE id = ?',
        [status, id]
      );

      const statusEmoji = status === 'accepted' ? '✅' : status === 'rejected' ? '❌' : '⏳';
      res.json({ message: `${statusEmoji} Application status updated to ${status}` });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update application status error:', error);
    res.status(500).json({ message: 'Server error updating application' });
  }
};

module.exports = {
  applyToJob,
  getMyApplications,
  getJobApplications,
  updateApplicationStatus
};
