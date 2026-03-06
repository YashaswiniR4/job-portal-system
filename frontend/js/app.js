// ========================================
// Job Portal System - Main JavaScript
// ========================================

const API_BASE_URL = "https://job-portal-system-wbvv.onrender.com";

// ========================================
// Authentication Management
// ========================================

// Check if user is logged in
function isLoggedIn() {
    return localStorage.getItem('token') !== null;
}

// Get current user data
function getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    }
}

// Update navigation based on authentication status
function updateUserNavigation() {
    const userNav = document.getElementById('userNav');
    if (!userNav) return;

    if (isLoggedIn()) {
        const user = getCurrentUser();
        userNav.innerHTML = `
            <span class="user-greeting">${user.name}</span>
            <button class="nav-btn logout-btn" onclick="logout()">🚪 Logout</button>
        `;
    } else {
        userNav.innerHTML = `
            <a href="login.html" class="nav-link">👤 Login</a>
            <button class="nav-btn signup-btn" onclick="window.location.href='register.html'">Sign Up</button>
        `;
    }
}

// ========================================
// Dashboard Navigation
// ========================================

function setupSidebarMenu() {
    const sidebarMenu = document.getElementById('sidebarMenu');
    if (!sidebarMenu) return;

    const user = getCurrentUser();
    let menuItems = '';

    if (user.role === 'employer') {
        menuItems = `
            <a href="dashboard.html" class="active">📊 Dashboard</a>
            <a href="jobs.html">💼 Browse Jobs</a>
            <button onclick="showCreateJobModal()">➕ Post Job</button>
            <button onclick="logout()">🚪 Logout</button>
        `;
        showDashboard('employerDashboard');
    } else if (user.role === 'candidate') {
        menuItems = `
            <a href="jobs.html">💼 Browse Jobs</a>
            <a href="dashboard.html" class="active">📊 My Applications</a>
            <button onclick="logout()">🚪 Logout</button>
        `;
        showDashboard('candidateDashboard');
    } else if (user.role === 'admin') {
        menuItems = `
            <a href="dashboard.html" class="active">🔑 Admin Dashboard</a>
            <a href="jobs.html">💼 Browse Jobs</a>
            <button onclick="logout()">🚪 Logout</button>
        `;
        showDashboard('adminDashboard');
    }

    sidebarMenu.innerHTML = menuItems;
}

function showDashboard(dashboardId) {
    // Hide all dashboards
    const dashboards = ['employerDashboard', 'candidateDashboard', 'adminDashboard'];
    dashboards.forEach(id => {
        const elem = document.getElementById(id);
        if (elem) elem.style.display = 'none';
    });

    // Show selected dashboard
    const selectedDashboard = document.getElementById(dashboardId);
    if (selectedDashboard) {
        selectedDashboard.style.display = 'block';
    }
}

// ========================================
// Modal Functions
// ========================================

function showCreateJobModal() {
    document.getElementById('createJobModal').style.display = 'flex';
}

function closeCreateJobModal() {
    document.getElementById('createJobModal').style.display = 'none';
}

function openJobModal(jobId) {
    document.getElementById('jobModal').style.display = 'flex';
    localStorage.setItem('selectedJobId', jobId);
    loadJobDetails(jobId);
}

function closeJobModal() {
    document.getElementById('jobModal').style.display = 'none';
}

function redirectToApply() {
    const user = getCurrentUser();
    if (!user) {
        alert('Please login first');
        window.location.href = 'login.html';
        return;
    }

    if (user.role !== 'candidate') {
        alert('Only candidates can apply for jobs');
        return;
    }

    window.location.href = 'apply.html';
}

// ========================================
// Job Management Functions
// ========================================

async function loadJobDetails(jobId) {
    try {
        const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`);
        const job = await response.json();

        document.getElementById('modalJobTitle').textContent = job.title;
        document.getElementById('jobDetailContent').innerHTML = `
            <div>
                <h3>${job.company}</h3>
                <p><strong>📍 Location:</strong> ${job.location}</p>
                <p><strong>💰 Salary:</strong> ${job.salary}</p>
                <p><strong>📌 Type:</strong> ${job.job_type}</p>
                <p><strong>⏫ Experience:</strong> ${job.experience_level}</p>
                <p><strong>👤 Employer:</strong> ${job.employer_name}</p>
                
                <h3>📝 Job Description</h3>
                <p>${job.description.replace(/\n/g, '<br>')}</p>
                
                <h3>🛠️ Required Skills</h3>
                <p>${job.skills_required.replace(/,/g, ', ')}</p>
                
                <h3>📧 Contact</h3>
                <p>Email: ${job.employer_email}</p>
            </div>
        `;
    } catch (error) {
        console.error('Error loading job details:', error);
    }
}

async function approveJob(jobId) {
    const token = localStorage.getItem('token');

    try {
        const response = await fetch(`${API_BASE_URL}/jobs/approve/${jobId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.ok) {
            alert('✅ ' + data.message);
            location.reload();
        } else {
            alert('❌ ' + data.message);
        }
    } catch (error) {
        console.error('Error approving job:', error);
        alert('❌ Server error');
    }
}

// ========================================
// Application Management Functions
// ========================================

async function updateApplicationStatus(appId, status) {
    const token = localStorage.getItem('token');

    if (!confirm(`Are you sure you want to ${status} this application?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/applications/${appId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });

        const data = await response.json();

        if (response.ok) {
            alert('✅ ' + data.message);
            location.reload();
        } else {
            alert('❌ ' + data.message);
        }
    } catch (error) {
        console.error('Error updating application:', error);
        alert('❌ Server error');
    }
}

// ========================================
// Job Creation
// ========================================

async function createJob(event) {
    event.preventDefault();
    const token = localStorage.getItem('token');

    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    const jobData = {
        title: document.getElementById('jobTitle').value,
        description: document.getElementById('jobDescription').value,
        company: document.getElementById('jobCompany').value,
        salary: document.getElementById('jobSalary').value,
        location: document.getElementById('jobLocation').value,
        job_type: document.getElementById('jobType').value,
        skills_required: document.getElementById('jobSkills').value,
        experience_level: document.getElementById('experienceLevel').value
    };

    try {
        const response = await fetch(`${API_BASE_URL}/jobs/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(jobData)
        });

        const data = await response.json();

        if (response.ok) {
            alert('✅ ' + data.message);
            closeCreateJobModal();
            location.reload();
        } else {
            alert('❌ ' + data.message);
        }
    } catch (error) {
        console.error('Error creating job:', error);
        alert('❌ Server error creating job');
    }
}

// ========================================
// Modal Event Listeners
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    // Close modal when clicking outside
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.style.display = 'none';
            }
        });
    });

    // Create job form submission
    const createJobForm = document.getElementById('createJobForm');
    if (createJobForm) {
        createJobForm.addEventListener('submit', createJob);
    }

    // Update user navigation
    updateUserNavigation();

    // Setup sidebar menu for dashboard
    setupSidebarMenu();
});

// ========================================
// Utility Functions
// ========================================

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Format date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// Check authentication on protected pages
function requireAuth() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Check user role
function requireRole(...roles) {
    const user = getCurrentUser();
    if (!user || !roles.includes(user.role)) {
        alert('⛔ Access Denied');
        window.location.href = 'index.html';
        return false;
    }
    return true;
}
