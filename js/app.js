// Application Logic
const app = {
    currentUser: null, // null, 'seeker', or 'employer'
    currentSearchTerm: '',
    currentLocation: '',

    init() {
        // Load theme 
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.documentElement.classList.add('dark-mode');
            const icon = document.getElementById('theme-icon');
            if (icon) {
                icon.classList.replace('ph-moon', 'ph-sun');
            }
        }

        // Initial render
        this.renderFeaturedJobs();
        this.renderAllJobs();

        // Setup Enter key for search
        document.getElementById('hero-search-title').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.performSearch();
        });
        document.getElementById('hero-search-location').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.performSearch();
        });
    },

    // --- Theme Toggle ---
    toggleTheme() {
        const root = document.documentElement;
        const isDark = root.classList.toggle('dark-mode');

        localStorage.setItem('theme', isDark ? 'dark' : 'light');

        const icon = document.getElementById('theme-icon');
        if (icon) {
            if (isDark) {
                icon.classList.replace('ph-moon', 'ph-sun');
            } else {
                icon.classList.replace('ph-sun', 'ph-moon');
            }
        }
    },

    // --- Navigation & Routing ---
    navigate(viewId) {
        // Hide all views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
            view.classList.add('hidden');
        });

        // Show selected view
        const targetView = document.getElementById(`${viewId}-view`);
        if (targetView) {
            targetView.classList.remove('hidden');
            targetView.classList.add('active');
        }

        window.scrollTo(0, 0);
    },

    navigateToDashboard() {
        if (!this.currentUser) return;
        if (this.currentUser === 'seeker') {
            this.renderSeekerDashboard();
            this.navigate('seeker-dashboard');
        } else if (this.currentUser === 'employer') {
            this.renderEmployerDashboard();
            this.navigate('employer-dashboard');
        }
    },

    // --- Modals ---
    openModal(modalId) {
        document.getElementById(modalId).classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    },

    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
        document.body.style.overflow = 'auto'; // Restore scrolling
    },

    // --- Authentication ---
    login(role) {
        this.currentUser = role;

        // Update Navbar State
        document.getElementById('auth-actions').classList.add('hidden');
        document.getElementById('user-actions').classList.remove('hidden');

        const greeting = role === 'employer' ? 'Company Admin' : 'John Doe';
        document.getElementById('user-greeting').innerText = `Hi, ${greeting}!`;

        // Close modals
        this.closeModal('login-modal');
        this.closeModal('register-modal');
        this.closeModal('employer-login-modal');

        // Redirect to dashboard
        this.navigateToDashboard();
    },

    logout() {
        this.currentUser = null;
        document.getElementById('auth-actions').classList.remove('hidden');
        document.getElementById('user-actions').classList.add('hidden');
        this.navigate('home');
    },

    // --- Job Rendering & Searching ---
    createJobCardHTML(job, isDashboard = false, isEmployer = false) {
        const typeIcon = '<i class="ph ph-briefcase"></i>';
        const locIcon = '<i class="ph ph-map-pin"></i>';
        const moneyIcon = '<i class="ph ph-currency-inr"></i>';

        let actionButtonHTML = '';
        if (isEmployer) {
            actionButtonHTML = `
                <div class="action-buttons">
                    <button class="btn btn-outline" onclick="alert('Viewing applicants functionality not fully implemented.')">View Applicants</button>
                    <button class="btn btn-outline" style="color:var(--employer); border-color:var(--employer);" onclick="alert('Deleted job: ${job.title}')">Delete</button>
                </div>
            `;
            return `
                <div class="employer-job-item">
                    <div class="job-info">
                        <h4>${job.title}</h4>
                        <p style="color:var(--text-muted); font-size:0.9rem;">Posted: Today • Location: ${job.location}</p>
                        <div class="job-tags" style="margin-top: 0.5rem; margin-bottom: 0;">
                            <span class="tag tag-type">${job.type}</span>
                            <span class="status-badge status-active">Active</span>
                        </div>
                    </div>
                    ${actionButtonHTML}
                </div>
            `;
        }

        if (isDashboard) {
            // For seeker dashboard
            return `
                <div class="applied-job-item">
                    <div style="display: flex; gap: 1rem; align-items: center;">
                        <div class="company-logo" style="width: 40px; height: 40px; font-size: 1rem;">${job.company.substring(0, 2).toUpperCase()}</div>
                        <div>
                            <h4>${job.title}</h4>
                            <p style="color:var(--text-muted); font-size:0.9rem;">${job.company} • Applied recently</p>
                        </div>
                    </div>
                    <div>
                        <span class="status-badge status-applied">Under Review</span>
                    </div>
                </div>
            `;
        }

        // Standard job card
        return `
            <div class="job-card">
                <div class="job-header">
                    <div class="company-logo">${job.company.substring(0, 2).toUpperCase()}</div>
                    <div class="job-title-wrapper">
                        <h3 class="job-title">${job.title}</h3>
                        <div class="company-name">${job.company}</div>
                    </div>
                </div>
                <div class="job-tags">
                    <span class="tag">${locIcon} ${job.location}</span>
                    <span class="tag tag-type">${typeIcon} ${job.type}</span>
                    ${job.salary ? `<span class="tag tag-money">${moneyIcon} ${job.salary}</span>` : ''}
                </div>
                <p style="color:var(--text-muted); font-size:0.9rem; margin-bottom:1rem; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;">
                    ${job.desc}
                </p>
                <div class="job-footer">
                    <span class="posted-time">${job.posted}</span>
                    <button class="btn btn-primary" onclick="app.applyToJob(${job.id})">Apply Now</button>
                </div>
            </div>
        `;
    },

    renderFeaturedJobs() {
        const grid = document.getElementById('featured-jobs-grid');
        const featured = mockData.jobs.slice(0, 6); // First 6
        grid.innerHTML = featured.map(job => this.createJobCardHTML(job)).join('');
    },

    renderAllJobs(filteredData = mockData.jobs) {
        const list = document.getElementById('all-jobs-list');
        document.getElementById('job-count-indicator').innerText = `Showing ${filteredData.length} active jobs`;

        if (filteredData.length === 0) {
            list.innerHTML = `<div class="empty-state">No jobs found matching your criteria. Try adjusting your filters.</div>`;
            return;
        }

        list.innerHTML = filteredData.map(job => this.createJobCardHTML(job)).join('');
    },

    performSearch() {
        this.currentSearchTerm = document.getElementById('hero-search-title').value.toLowerCase();
        this.currentLocation = document.getElementById('hero-search-location').value.toLowerCase();

        // Sync values to jobs page filters
        document.getElementById('filter-keyword').value = document.getElementById('hero-search-title').value;
        document.getElementById('filter-location').value = document.getElementById('hero-search-location').value;

        this.navigate('jobs');
        this.filterJobs();
    },

    filterJobs() {
        const term = document.getElementById('filter-keyword').value.toLowerCase();
        const loc = document.getElementById('filter-location').value.toLowerCase();

        const typeCheckboxes = Array.from(document.querySelectorAll('.type-filter:checked')).map(cb => cb.value);
        const expCheckboxes = Array.from(document.querySelectorAll('.exp-filter:checked')).map(cb => cb.value);

        const filtered = mockData.jobs.filter(job => {
            const matchTerm = job.title.toLowerCase().includes(term) || job.company.toLowerCase().includes(term) || job.desc.toLowerCase().includes(term);
            const matchLoc = job.location.toLowerCase().includes(loc);

            const matchType = typeCheckboxes.length === 0 || typeCheckboxes.includes(job.type);
            const matchExp = expCheckboxes.length === 0 || expCheckboxes.includes(job.experience);

            return matchTerm && matchLoc && matchType && matchExp;
        });

        this.renderAllJobs(filtered);
    },

    // --- Seeker Actions ---
    applyToJob(jobId) {
        if (!this.currentUser) {
            this.openModal('login-modal');
            return;
        }
        if (this.currentUser === 'employer') {
            alert('Employers cannot apply to jobs. Please login as a job seeker.');
            return;
        }

        // Add to applied list
        const job = mockData.jobs.find(j => j.id === jobId);
        if (job && !mockData.seekerInfo.appliedJobs.includes(jobId)) {
            mockData.seekerInfo.appliedJobs.push(jobId);
        }

        this.openModal('success-modal');
    },

    handleResumeUpload(event) {
        const file = event.target.files[0];
        if (file) {
            document.getElementById('uploaded-file-name').innerText = file.name;
        }
    },

    renderSeekerDashboard() {
        const list = document.getElementById('applied-jobs-list');
        const appliedJobs = mockData.seekerInfo.appliedJobs.map(id => mockData.jobs.find(j => j.id === id)).filter(Boolean);

        if (appliedJobs.length === 0) {
            list.innerHTML = `<p class="empty-state">You haven't applied to any jobs yet. Start exploring!</p>`;
        } else {
            list.innerHTML = appliedJobs.map(job => this.createJobCardHTML(job, true)).join('');
        }
    },

    // --- Employer Actions ---
    renderEmployerDashboard() {
        const list = document.getElementById('employer-jobs-list');
        const employerJobs = mockData.employerInfo.myListings.map(id => mockData.jobs.find(j => j.id === id)).filter(Boolean);

        if (employerJobs.length === 0) {
            list.innerHTML = `<p class="empty-state">You don't have active listings. Post a job to attract candidates.</p>`;
        } else {
            list.innerHTML = employerJobs.map(job => this.createJobCardHTML(job, false, true)).join('');
        }
    },

    postJob() {
        const title = document.getElementById('post-job-title').value;
        const location = document.getElementById('post-job-location').value;
        const type = document.getElementById('post-job-type').value;
        const experience = document.getElementById('post-job-exp').value;
        const salary = document.getElementById('post-job-salary').value;
        const desc = document.getElementById('post-job-desc').value;

        const newId = mockData.jobs.length + 1;

        const newJob = {
            id: newId,
            title,
            company: 'Your Company',
            location,
            type,
            experience,
            salary,
            desc,
            posted: 'Just now'
        };

        mockData.jobs.unshift(newJob); // Add at top
        mockData.employerInfo.myListings.push(newId);

        this.closeModal('post-job-modal');
        document.getElementById('post-job-form').reset();

        // Refresh views
        this.renderAllJobs();
        this.renderFeaturedJobs();
        this.renderEmployerDashboard();
    }
};

// Initialize App when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
