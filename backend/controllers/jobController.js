const pool = require('../config/db');

// Create a new job (Employer only)
const createJob = async (req, res) => {
  try {
    const { title, description, company, salary, location, job_type, skills_required, experience_level } = req.body;

    // Validate input
    if (!title || !description || !company || !salary || !location || !job_type || !skills_required || !experience_level) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const connection = await pool.getConnection();

    try {
      // Insert job with status 'pending' (awaiting admin approval)
      const [result] = await connection.query(
        'INSERT INTO jobs (title, description, company, salary, location, job_type, skills_required, experience_level, status, employer_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())',
        [title, description, company, salary, location, job_type, skills_required, experience_level, 'pending', req.user.id]
      );

      res.status(201).json({
        message: '✅ Job created successfully. Waiting for admin approval.',
        jobId: result.insertId
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ message: 'Server error creating job' });
  }
};

// Approve a job (Admin only)
const approveJob = async (req, res) => {
  try {
    const { id } = req.params;

    const connection = await pool.getConnection();

    try {
      // Update job status to approved
      const [result] = await connection.query(
        'UPDATE jobs SET status = ? WHERE id = ?',
        ['approved', id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Job not found' });
      }

      res.json({ message: '✅ Job approved successfully' });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Approve job error:', error);
    res.status(500).json({ message: 'Server error approving job' });
  }
};

// Get all approved jobs (Public - for candidates)
const getApprovedJobs = async (req, res) => {
  try {
    const connection = await pool.getConnection();

    try {
      const [jobs] = await connection.query(
        `SELECT j.id, j.title, j.description, j.company, j.salary, j.location, 
                j.job_type, j.skills_required, j.experience_level, j.created_at, u.name as employer_name
         FROM jobs j 
         JOIN users u ON j.employer_id = u.id 
         WHERE j.status = ? 
         ORDER BY j.created_at DESC`,
        ['approved']
      );

      res.json(jobs);
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get approved jobs error:', error);
    res.status(500).json({ message: 'Server error fetching jobs' });
  }
};

// Get employer's own jobs
const getMyJobs = async (req, res) => {
  try {
    const connection = await pool.getConnection();

    try {
      const [jobs] = await connection.query(
        `SELECT * FROM jobs WHERE employer_id = ? ORDER BY created_at DESC`,
        [req.user.id]
      );

      res.json(jobs);
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get my jobs error:', error);
    res.status(500).json({ message: 'Server error fetching your jobs' });
  }
};

// Get job by ID (with all details)
const getJobById = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();

    try {
      const [jobs] = await connection.query(
        `SELECT j.*, u.name as employer_name, u.email as employer_email
         FROM jobs j 
         JOIN users u ON j.employer_id = u.id 
         WHERE j.id = ?`,
        [id]
      );

      if (jobs.length === 0) {
        return res.status(404).json({ message: 'Job not found' });
      }

      res.json(jobs[0]);
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get job by ID error:', error);
    res.status(500).json({ message: 'Server error fetching job' });
  }
};

module.exports = {
  createJob,
  approveJob,
  getApprovedJobs,
  getMyJobs,
  getJobById
};
