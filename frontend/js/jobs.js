// ========================================
// Jobs Page - JavaScript
// ========================================

let allJobs = [];
let filteredJobs = [];

document.addEventListener('DOMContentLoaded', async function() {
    updateUserNavigation();
    await loadApprovedJobs();
    setupEventListeners();
});

// ========================================
// Load Jobs
// ========================================

async function loadApprovedJobs() {
    try {
        const response = await fetch(`${API_BASE_URL}/jobs/approved`);
        allJobs = await response.json();
        filteredJobs = [...allJobs];
        displayJobs(allJobs);
        updateJobsCount();
    } catch (error) {
        console.error('Error loading jobs:', error);
        document.getElementById('jobsList').innerHTML = '<p>❌ Error loading jobs</p>';
    }
}

// ========================================
// Display Jobs
// ========================================

function displayJobs(jobs) {
    const jobsList = document.getElementById('jobsList');
    const noJobs = document.getElementById('noJobs');

    if (jobs.length === 0) {
        jobsList.style.display = 'none';
        noJobs.style.display = 'block';
        return;
    }

    jobsList.style.display = 'grid';
    noJobs.style.display = 'none';

    jobsList.innerHTML = jobs.map(job => `
        <div class="job-card" onclick="openJobModal(${job.id})">
            <h3>${escapeHtml(job.title)}</h3>
            <p class="company">🏢 ${escapeHtml(job.company)}</p>
            
            <div class="details">
                <div class="detail-item">📍 ${escapeHtml(job.location)}</div>
                <div class="detail-item">💰 ${escapeHtml(job.salary)}</div>
                <div class="detail-item">📌 ${escapeHtml(job.job_type)}</div>
            </div>

            <p style="margin: 1rem 0; font-size: 0.9rem; color: #7f8c8d;">
                ${escapeHtml(job.description).substring(0, 100)}...
            </p>

            <div class="details" style="margin-top: 1rem;">
                <span class="status">⏫ ${job.experience_level}</span>
                <span class="status" style="background-color: #d4edda; color: #155724;">✅ Approved</span>
            </div>
        </div>
    `).join('');
}

function updateJobsCount() {
    const count = filteredJobs.length;
    document.getElementById('jobsCount').textContent = count > 0 
        ? `📋 Showing ${count} job${count !== 1 ? 's' : ''}` 
        : '😔 No jobs found';
}

// ========================================
// Filtering
// ========================================

function setupEventListeners() {
    // Search functionality
    document.getElementById('searchInput').addEventListener('input', handleSearch);

    // Filter checkboxes
    document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', applyFilters);
    });
}

function handleSearch(event) {
    const searchTerm = event.target.value.toLowerCase();
    applyFilters();
}

function applyFilters() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const selectedJobTypes = Array.from(document.querySelectorAll('input[name="jobType"]:checked')).map(cb => cb.value);
    const selectedExperience = Array.from(document.querySelectorAll('input[name="experience"]:checked')).map(cb => cb.value);

    filteredJobs = allJobs.filter(job => {
        // Search filter
        const matchesSearch = !searchTerm || 
            job.title.toLowerCase().includes(searchTerm) ||
            job.company.toLowerCase().includes(searchTerm) ||
            job.location.toLowerCase().includes(searchTerm) ||
            job.description.toLowerCase().includes(searchTerm);

        // Job type filter
        const matchesJobType = selectedJobTypes.length === 0 || selectedJobTypes.includes(job.job_type);

        // Experience filter
        const matchesExperience = selectedExperience.length === 0 || selectedExperience.includes(job.experience_level);

        return matchesSearch && matchesJobType && matchesExperience;
    });

    displayJobs(filteredJobs);
    updateJobsCount();
}

function resetFilters() {
    document.getElementById('searchInput').value = '';
    document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        checkbox.checked = false;
    });
    filteredJobs = [...allJobs];
    displayJobs(allJobs);
    updateJobsCount();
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
