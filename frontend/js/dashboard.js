// ========================================
// Dashboard Page - JavaScript
// ========================================

document.addEventListener('DOMContentLoaded', async function() {
    // Check authentication
    if (!requireAuth()) return;

    const user = getCurrentUser();
    updateUserGreeting(user);
    setupSidebarMenu();

    if (user.role === 'employer') {
        loadEmployerDashboard();
    } else if (user.role === 'candidate') {
        loadCandidateDashboard();
    } else if (user.role === 'admin') {
        loadAdminDashboard();
    }
});

// ========================================
// User Greeting
// ========================================

function updateUserGreeting(user) {
    const greeting = document.getElementById('userGreeting');
    if (greeting) {
        const roleEmoji = {
            'employer': '👔',
            'candidate': '👨‍💼',
            'admin': '🔑'
        };
        greeting.textContent = `${roleEmoji[user.role]} ${user.name}`;
    }
}

// ========================================
// Employer Dashboard
// ========================================

async function loadEmployerDashboard() {
    const token = localStorage.getItem('token');

    try {
        // Load employer's jobs
        const jobsResponse = await fetch(`${API_BASE_URL}/jobs/my-jobs`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const jobs = await jobsResponse.json();
        displayEmployerJobs(jobs);
        updateEmployerStats(jobs);
    } catch (error) {
        console.error('Error loading employer dashboard:', error);
    }
}

function displayEmployerJobs(jobs) {
    const jobsList = document.getElementById('jobsList');

    if (jobs.length === 0) {
        jobsList.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 2rem;">
                <p>📭 No jobs posted yet</p>
                <button class="btn btn-primary" style="margin-top: 1rem;" onclick="showCreateJobModal()">
                    ➕ Post Your First Job
                </button>
            </div>
        `;
        return;
    }

    jobsList.innerHTML = jobs.map(job => `
        <div class="job-card ${job.status}" onclick="openJobDetailsModal(${job.id})">
            <div style="display: flex; justify-content: space-between; align-items: start;">
                <div>
                    <h3>${escapeHtml(job.title)}</h3>
                    <p style="color: #3498db; font-weight: 600; margin-bottom: 0.5rem;">
                        ${escapeHtml(job.company)}
                    </p>
                </div>
                <span class="status ${job.status}">
                    ${job.status === 'pending' ? '⏳ Pending' : '✅ Approved'}
                </span>
            </div>

            <div class="details" style="margin: 1rem 0;">
                <div class="detail-item">📍 ${escapeHtml(job.location)}</div>
                <div class="detail-item">💰 ${escapeHtml(job.salary)}</div>
                <div class="detail-item">📌 ${job.job_type}</div>
            </div>

            <p style="color: #7f8c8d; font-size: 0.9rem;">
                Posted: ${formatDate(job.created_at)}
            </p>

            ${job.status === 'pending' ? `
                <button class="btn btn-primary" style="margin-top: 1rem; width: 100%;" 
                    onclick="event.stopPropagation(); viewApplicants(${job.id})">
                    📨 View Applicants
                </button>
            ` : `
                <button class="btn btn-secondary" style="margin-top: 1rem; width: 100%;" 
                    onclick="event.stopPropagation(); viewApplicants(${job.id})">
                    📨 View Applicants
                </button>
            `}
        </div>
    `).join('');
}

function updateEmployerStats(jobs) {
    const totalJobs = jobs.length;
    const pendingJobs = jobs.filter(j => j.status === 'pending').length;
    const approvedJobs = jobs.filter(j => j.status === 'approved').length;

    document.getElementById('totalJobs').textContent = totalJobs;
    document.getElementById('pendingJobs').textContent = pendingJobs;
    document.getElementById('approvedJobs').textContent = approvedJobs;

    // TODO: Get application count from API
    // For now, we'll set a placeholder
    document.getElementById('totalApplications').textContent = '0';
}

async function viewApplicants(jobId) {
    const token = localStorage.getItem('token');

    try {
        const response = await fetch(`${API_BASE_URL}/applications/job/${jobId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const applications = await response.json();
        displayApplicantsModal(jobId, applications);
    } catch (error) {
        console.error('Error loading applicants:', error);
        alert('❌ Error loading applicants');
    }
}

function displayApplicantsModal(jobId, applications) {
    if (applications.length === 0) {
        alert('📭 No applications yet for this job');
        return;
    }

    const modalContent = `
        <div style="border-bottom: 2px solid #bdc3c7; padding-bottom: 1rem; margin-bottom: 1rem;">
            <h2>${applications[0].job_title}</h2>
            <p>${applications.length} application${applications.length !== 1 ? 's' : ''}</p>
        </div>

        <div style="max-height: 60vh; overflow-y: auto;">
            ${applications.map(app => `
                <div class="application-card ${app.status}" style="margin-bottom: 1rem;">
                    <div class="application-header">
                        <h3>${app.candidate_name}</h3>
                        <p>📧 ${app.candidate_email}</p>
                        <span class="application-status ${app.status}">
                            ${getStatusEmoji(app.status)} ${app.status.toUpperCase()}
                        </span>
                    </div>

                    <div style="margin: 1rem 0; padding: 1rem; background-color: #f5f6fa; border-radius: 0.5rem;">
                        <p><strong>Resume:</strong></p>
                        <p>${app.resume.substring(0, 200)}...</p>
                    </div>

                    <div style="margin: 1rem 0; padding: 1rem; background-color: #f5f6fa; border-radius: 0.5rem;">
                        <p><strong>Cover Letter:</strong></p>
                        <p>${app.cover_letter.substring(0, 200)}...</p>
                    </div>

                    ${app.status === 'pending' ? `
                        <div class="application-actions">
                            <button class="accept-btn" onclick="updateApplicationStatus(${app.id}, 'accepted')">
                                ✅ Accept
                            </button>
                            <button class="reject-btn" onclick="updateApplicationStatus(${app.id}, 'rejected')">
                                ❌ Reject
                            </button>
                        </div>
                    ` : ''}
                </div>
            `).join('')}
        </div>
    `;

    const modal = document.getElementById('jobModal');
    document.getElementById('modalJobTitle').textContent = '📨 Applicants';
    document.getElementById('jobDetailContent').innerHTML = modalContent;
    document.getElementById('applyBtn').style.display = 'none';
    modal.style.display = 'flex';
}

// ========================================
// Candidate Dashboard
// ========================================

async function loadCandidateDashboard() {
    const token = localStorage.getItem('token');

    try {
        const response = await fetch(`${API_BASE_URL}/applications/my-applications`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const applications = await response.json();
        displayCandidateApplications(applications);
        updateCandidateStats(applications);
    } catch (error) {
        console.error('Error loading candidate dashboard:', error);
    }
}

function displayCandidateApplications(applications) {
    const appsList = document.getElementById('applicationsList');

    if (applications.length === 0) {
        appsList.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 2rem;">
                <p>📭 You haven't applied to any jobs yet</p>
                <button class="btn btn-primary" style="margin-top: 1rem;" onclick="window.location.href='jobs.html'">
                    🔍 Browse Jobs
                </button>
            </div>
        `;
        return;
    }

    appsList.innerHTML = applications.map(app => `
        <div class="application-card ${app.status}">
            <div class="application-header">
                <h3>${app.job_title}</h3>
                <p class="company">${app.company}</p>
                <span class="application-status ${app.status}">
                    ${getStatusEmoji(app.status)} ${app.status === 'pending' ? '⏳ Pending Review' : app.status === 'accepted' ? '✅ Accepted' : '❌ Rejected'}
                </span>
            </div>

            <p style="margin: 1rem 0; font-size: 0.9rem; color: #7f8c8d;">
                Applied: ${formatDate(app.created_at)}
            </p>

            <div style="margin-top: 1rem; padding: 1rem; background-color: #f5f6fa; border-radius: 0.5rem;">
                <p><strong>Your Resume:</strong></p>
                <p style="font-size: 0.85rem; color: #7f8c8d;">
                    ${app.resume.substring(0, 150)}...
                </p>
            </div>
        </div>
    `).join('');
}

function updateCandidateStats(applications) {
    const totalApps = applications.length;
    const pendingApps = applications.filter(a => a.status === 'pending').length;
    const acceptedApps = applications.filter(a => a.status === 'accepted').length;
    const rejectedApps = applications.filter(a => a.status === 'rejected').length;

    document.getElementById('totalApplications').textContent = totalApps;
    document.getElementById('pendingApplications').textContent = pendingApps;
    document.getElementById('acceptedApplications').textContent = acceptedApps;
    document.getElementById('rejectedApplications').textContent = rejectedApps;
}

// ========================================
// Admin Dashboard
// ========================================

async function loadAdminDashboard() {
    const token = localStorage.getItem('token');

    try {
        const jobsResponse = await fetch(`${API_BASE_URL}/jobs/approved`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const jobs = await jobsResponse.json();
        
        // Filter pending jobs
        const pendingJobs = jobs.filter(j => j.status === 'pending');
        
        displayAdminPendingJobs(pendingJobs);
        updateAdminStats(jobs, pendingJobs);
    } catch (error) {
        console.error('Error loading admin dashboard:', error);
    }
}

function displayAdminPendingJobs(jobs) {
    const jobsList = document.getElementById('adminJobsList');

    if (jobs.length === 0) {
        jobsList.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 2rem;">
                <p>✅ No pending jobs</p>
            </div>
        `;
        return;
    }

    jobsList.innerHTML = jobs.map(job => `
        <div class="job-card pending">
            <h3>${escapeHtml(job.title)}</h3>
            <p style="color: #9b59b6; font-weight: 600;">🏢 ${escapeHtml(job.company)}</p>
            
            <div class="details" style="margin: 1rem 0;">
                <div class="detail-item">📍 ${escapeHtml(job.location)}</div>
                <div class="detail-item">⏫ ${job.experience_level}</div>
            </div>

            <p style="color: #7f8c8d; font-size: 0.9rem; margin-bottom: 1rem;">
                Submitted: ${formatDate(job.created_at)}
            </p>

            <button class="btn btn-primary" style="width: 100%; margin-top: 1rem;" 
                onclick="approveJob(${job.id})">
                ✅ Approve Job
            </button>
        </div>
    `).join('');
}

function updateAdminStats(jobs, pendingJobs) {
    document.getElementById('pendingJobsList').textContent = pendingJobs.length;
    document.getElementById('adminTotalJobs').textContent = jobs.length;
    document.getElementById('totalUsers').textContent = '-';
    document.getElementById('adminApplications').textContent = '-';
}

// ========================================
// Utility Functions
// ========================================

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

function getStatusEmoji(status) {
    const emojis = {
        'pending': '⏳',
        'accepted': '✅',
        'rejected': '❌'
    };
    return emojis[status] || '';
}

function openJobDetailsModal(jobId) {
    openJobModal(jobId);
    document.getElementById('applyBtn').style.display = 'none';
}
