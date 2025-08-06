// Resume Data Structure
let resumeData = {
    personalInfo: {
        fullName: '',
        email: '',
        phone: '',
        location: '',
        portfolio: '',
        summary: '',
        profilePhoto: ''
    },
    template: 'classic',
    experience: [],
    education: [],
    skills: [],
    projects: []
};

// Current active section
let activeSection = 'template';

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
    updateActiveSection();
    updatePreview();
});

// Event Listeners
function initializeEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            const section = this.dataset.section;
            switchSection(section);
        });
    });

    // Template selection
    document.querySelectorAll('.template-card').forEach(card => {
        card.addEventListener('click', function() {
            const template = this.dataset.template;
            selectTemplate(template);
        });
    });

    // Personal info form
    const personalFields = ['fullName', 'email', 'phone', 'location', 'portfolio', 'summary'];
    personalFields.forEach(field => {
        const element = document.getElementById(field);
        if (element) {
            element.addEventListener('input', function() {
                resumeData.personalInfo[field] = this.value;
                updatePreview();
            });
        }
    });

    // Photo upload
    document.getElementById('photoInput').addEventListener('change', handlePhotoUpload);
    document.getElementById('removePhoto').addEventListener('click', removePhoto);

    // Add item buttons
    document.getElementById('addExperience').addEventListener('click', addExperience);
    document.getElementById('addEducation').addEventListener('click', addEducation);
    document.getElementById('addSkill').addEventListener('click', addSkillCategory);
    document.getElementById('addProject').addEventListener('click', addProject);

    // Preview and download
    document.getElementById('previewBtn').addEventListener('click', showPreview);
    document.getElementById('downloadBtn').addEventListener('click', downloadResume);
    document.getElementById('editResume').addEventListener('click', hidePreview);
    document.getElementById('downloadPDF').addEventListener('click', downloadResume);

    // Modal close
    document.getElementById('previewModal').addEventListener('click', function(e) {
        if (e.target === this) {
            hidePreview();
        }
    });
}

// Section Management
function switchSection(section) {
    activeSection = section;
    updateActiveSection();
}

function updateActiveSection() {
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.section === activeSection) {
            item.classList.add('active');
        }
    });

    // Update content sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(activeSection + '-section');
    if (targetSection) {
        targetSection.classList.add('active');
    }
}

// Template Selection
function selectTemplate(template) {
    resumeData.template = template;
    
    // Update UI
    document.querySelectorAll('.template-card').forEach(card => {
        card.classList.remove('selected');
        if (card.dataset.template === template) {
            card.classList.add('selected');
        }
    });
    
    updatePreview();
    showToast('Template Updated', `Switched to ${template} template`);
}

// Photo Upload
function handlePhotoUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            resumeData.personalInfo.profilePhoto = e.target.result;
            updatePhotoPreview();
            updatePreview();
        };
        reader.readAsDataURL(file);
    }
}

function updatePhotoPreview() {
    const preview = document.getElementById('photoPreview');
    const removeBtn = document.getElementById('removePhoto');
    
    if (resumeData.personalInfo.profilePhoto) {
        preview.innerHTML = `<img src="${resumeData.personalInfo.profilePhoto}" alt="Profile">`;
        removeBtn.style.display = 'inline-flex';
    } else {
        preview.innerHTML = '<span>No Photo</span>';
        removeBtn.style.display = 'none';
    }
}

function removePhoto() {
    resumeData.personalInfo.profilePhoto = '';
    updatePhotoPreview();
    updatePreview();
    document.getElementById('photoInput').value = '';
}

// Experience Management
function addExperience() {
    const id = Date.now().toString();
    const experience = {
        id: id,
        jobTitle: '',
        company: '',
        location: '',
        startDate: '',
        endDate: '',
        current: false,
        description: ''
    };
    
    resumeData.experience.push(experience);
    renderExperienceList();
    updatePreview();
}

function renderExperienceList() {
    const container = document.getElementById('experienceList');
    
    if (resumeData.experience.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No work experience added yet. Click "Add Experience" to get started.</p></div>';
        return;
    }
    
    container.innerHTML = resumeData.experience.map((exp, index) => `
        <div class="item-card">
            <div class="item-header">
                <h3>Experience #${index + 1}</h3>
                <button class="btn btn-destructive btn-sm" onclick="removeExperience('${exp.id}')">×</button>
            </div>
            <div class="form-grid">
                <div class="form-group">
                    <label>Job Title</label>
                    <input type="text" value="${exp.jobTitle}" onchange="updateExperience('${exp.id}', 'jobTitle', this.value)" placeholder="Software Engineer">
                </div>
                <div class="form-group">
                    <label>Company</label>
                    <input type="text" value="${exp.company}" onchange="updateExperience('${exp.id}', 'company', this.value)" placeholder="Tech Corp">
                </div>
                <div class="form-group">
                    <label>Location</label>
                    <input type="text" value="${exp.location}" onchange="updateExperience('${exp.id}', 'location', this.value)" placeholder="San Francisco, CA">
                </div>
                <div class="form-group">
                    <label>Start Date</label>
                    <input type="month" value="${exp.startDate}" onchange="updateExperience('${exp.id}', 'startDate', this.value)">
                </div>
                <div class="form-group">
                    <label>End Date</label>
                    <input type="month" value="${exp.endDate}" onchange="updateExperience('${exp.id}', 'endDate', this.value)" ${exp.current ? 'disabled' : ''}>
                </div>
                <div class="checkbox-group">
                    <input type="checkbox" id="current-${exp.id}" ${exp.current ? 'checked' : ''} onchange="updateExperience('${exp.id}', 'current', this.checked)">
                    <label for="current-${exp.id}">Currently working here</label>
                </div>
                <div class="form-group full-width">
                    <label>Job Description</label>
                    <textarea rows="3" onchange="updateExperience('${exp.id}', 'description', this.value)" placeholder="Describe your responsibilities and achievements...">${exp.description}</textarea>
                </div>
            </div>
        </div>
    `).join('');
}

function updateExperience(id, field, value) {
    const exp = resumeData.experience.find(e => e.id === id);
    if (exp) {
        exp[field] = value;
        if (field === 'current' && value) {
            exp.endDate = '';
        }
        renderExperienceList();
        updatePreview();
    }
}

function removeExperience(id) {
    resumeData.experience = resumeData.experience.filter(e => e.id !== id);
    renderExperienceList();
    updatePreview();
}

// Education Management
function addEducation() {
    const id = Date.now().toString();
    const education = {
        id: id,
        degree: '',
        school: '',
        location: '',
        graduationDate: '',
        gpa: ''
    };
    
    resumeData.education.push(education);
    renderEducationList();
    updatePreview();
}

function renderEducationList() {
    const container = document.getElementById('educationList');
    
    if (resumeData.education.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No education added yet. Click "Add Education" to get started.</p></div>';
        return;
    }
    
    container.innerHTML = resumeData.education.map((edu, index) => `
        <div class="item-card">
            <div class="item-header">
                <h3>Education #${index + 1}</h3>
                <button class="btn btn-destructive btn-sm" onclick="removeEducation('${edu.id}')">×</button>
            </div>
            <div class="form-grid">
                <div class="form-group">
                    <label>Degree</label>
                    <input type="text" value="${edu.degree}" onchange="updateEducation('${edu.id}', 'degree', this.value)" placeholder="Bachelor of Science in Computer Science">
                </div>
                <div class="form-group">
                    <label>School</label>
                    <input type="text" value="${edu.school}" onchange="updateEducation('${edu.id}', 'school', this.value)" placeholder="University Name">
                </div>
                <div class="form-group">
                    <label>Location</label>
                    <input type="text" value="${edu.location}" onchange="updateEducation('${edu.id}', 'location', this.value)" placeholder="City, State">
                </div>
                <div class="form-group">
                    <label>Graduation Date</label>
                    <input type="month" value="${edu.graduationDate}" onchange="updateEducation('${edu.id}', 'graduationDate', this.value)">
                </div>
                <div class="form-group full-width">
                    <label>GPA (Optional)</label>
                    <input type="text" value="${edu.gpa}" onchange="updateEducation('${edu.id}', 'gpa', this.value)" placeholder="3.8">
                </div>
            </div>
        </div>
    `).join('');
}

function updateEducation(id, field, value) {
    const edu = resumeData.education.find(e => e.id === id);
    if (edu) {
        edu[field] = value;
        updatePreview();
    }
}

function removeEducation(id) {
    resumeData.education = resumeData.education.filter(e => e.id !== id);
    renderEducationList();
    updatePreview();
}

// Skills Management
function addSkillCategory() {
    const id = Date.now().toString();
    const skillCategory = {
        id: id,
        category: '',
        skills: []
    };
    
    resumeData.skills.push(skillCategory);
    renderSkillsList();
    updatePreview();
}

function renderSkillsList() {
    const container = document.getElementById('skillsList');
    
    if (resumeData.skills.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No skills added yet. Click "Add Skill Category" to get started.</p></div>';
        return;
    }
    
    container.innerHTML = resumeData.skills.map((skill, index) => `
        <div class="item-card">
            <div class="item-header">
                <h3>Skill Category #${index + 1}</h3>
                <button class="btn btn-destructive btn-sm" onclick="removeSkillCategory('${skill.id}')">×</button>
            </div>
            <div class="form-grid">
                <div class="form-group">
                    <label>Category</label>
                    <input type="text" value="${skill.category}" onchange="updateSkillCategory('${skill.id}', 'category', this.value)" placeholder="Programming Languages">
                </div>
                <div class="form-group">
                    <label>Skills (comma-separated)</label>
                    <input type="text" value="${skill.skills.join(', ')}" onchange="updateSkills('${skill.id}', this.value)" placeholder="JavaScript, Python, Java">
                </div>
            </div>
        </div>
    `).join('');
}

function updateSkillCategory(id, field, value) {
    const skill = resumeData.skills.find(s => s.id === id);
    if (skill) {
        skill[field] = value;
        updatePreview();
    }
}

function updateSkills(id, skillsString) {
    const skill = resumeData.skills.find(s => s.id === id);
    if (skill) {
        skill.skills = skillsString.split(',').map(s => s.trim()).filter(Boolean);
        updatePreview();
    }
}

function removeSkillCategory(id) {
    resumeData.skills = resumeData.skills.filter(s => s.id !== id);
    renderSkillsList();
    updatePreview();
}

// Projects Management
function addProject() {
    const id = Date.now().toString();
    const project = {
        id: id,
        name: '',
        description: '',
        technologies: '',
        link: ''
    };
    
    resumeData.projects.push(project);
    renderProjectsList();
    updatePreview();
}

function renderProjectsList() {
    const container = document.getElementById('projectsList');
    
    if (resumeData.projects.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No projects added yet. Click "Add Project" to get started.</p></div>';
        return;
    }
    
    container.innerHTML = resumeData.projects.map((project, index) => `
        <div class="item-card">
            <div class="item-header">
                <h3>Project #${index + 1}</h3>
                <button class="btn btn-destructive btn-sm" onclick="removeProject('${project.id}')">×</button>
            </div>
            <div class="form-grid">
                <div class="form-group">
                    <label>Project Name</label>
                    <input type="text" value="${project.name}" onchange="updateProject('${project.id}', 'name', this.value)" placeholder="My Awesome Project">
                </div>
                <div class="form-group">
                    <label>Technologies</label>
                    <input type="text" value="${project.technologies}" onchange="updateProject('${project.id}', 'technologies', this.value)" placeholder="React, Node.js, MongoDB">
                </div>
                <div class="form-group full-width">
                    <label>Project Link (Optional)</label>
                    <input type="text" value="${project.link}" onchange="updateProject('${project.id}', 'link', this.value)" placeholder="https://github.com/username/project">
                </div>
                <div class="form-group full-width">
                    <label>Description</label>
                    <textarea rows="3" onchange="updateProject('${project.id}', 'description', this.value)" placeholder="Describe the project and your role...">${project.description}</textarea>
                </div>
            </div>
        </div>
    `).join('');
}

function updateProject(id, field, value) {
    const project = resumeData.projects.find(p => p.id === id);
    if (project) {
        project[field] = value;
        updatePreview();
    }
}

function removeProject(id) {
    resumeData.projects = resumeData.projects.filter(p => p.id !== id);
    renderProjectsList();
    updatePreview();
}

// Preview Functions
function updatePreview() {
    const preview = document.getElementById('resumePreview');
    preview.innerHTML = generateResumeHTML();
}

function generateResumeHTML() {
    const { personalInfo, template } = resumeData;
    
    return `
        <div class="resume-preview">
            <div class="resume-content">
                <!-- Header -->
                <header class="resume-header ${template}">
                    ${personalInfo.profilePhoto ? `
                        <div class="profile-photo ${template}">
                            <img src="${personalInfo.profilePhoto}" alt="Profile">
                        </div>
                    ` : ''}
                    
                    <div class="${template === 'modern' ? 'flex-1' : ''}">
                        <h1 class="resume-name ${template}">
                            ${personalInfo.fullName || 'Your Name'}
                        </h1>
                        <div class="resume-contact ${template}">
                            ${personalInfo.email ? `<span>${personalInfo.email}</span>` : ''}
                            ${personalInfo.phone ? `<span>${personalInfo.phone}</span>` : ''}
                            ${personalInfo.location ? `<span>${personalInfo.location}</span>` : ''}
                            ${personalInfo.portfolio ? `<span>${personalInfo.portfolio}</span>` : ''}
                        </div>
                    </div>
                </header>

                ${personalInfo.summary ? `
                    <section class="resume-section">
                        <h2>Professional Summary</h2>
                        <p>${personalInfo.summary}</p>
                    </section>
                ` : ''}

                ${resumeData.experience.length > 0 ? `
                    <section class="resume-section">
                        <h2>Professional Experience</h2>
                        ${resumeData.experience.map(exp => `
                            <div class="resume-item">
                                <div class="resume-item-header">
                                    <div>
                                        <h3>${exp.jobTitle}</h3>
                                        <h4>${exp.company}</h4>
                                    </div>
                                    <div class="resume-item-meta">
                                        <p>${exp.location}</p>
                                        <p>${formatDate(exp.startDate)} - ${exp.current ? 'Present' : formatDate(exp.endDate)}</p>
                                    </div>
                                </div>
                                ${exp.description ? `<p>${exp.description.replace(/\n/g, '<br>')}</p>` : ''}
                            </div>
                        `).join('')}
                    </section>
                ` : ''}

                ${resumeData.education.length > 0 ? `
                    <section class="resume-section">
                        <h2>Education</h2>
                        ${resumeData.education.map(edu => `
                            <div class="resume-item">
                                <div class="resume-item-header">
                                    <div>
                                        <h3>${edu.degree}</h3>
                                        <h4>${edu.school}</h4>
                                        ${edu.gpa ? `<p>GPA: ${edu.gpa}</p>` : ''}
                                    </div>
                                    <div class="resume-item-meta">
                                        <p>${edu.location}</p>
                                        <p>${formatDate(edu.graduationDate)}</p>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </section>
                ` : ''}

                ${resumeData.skills.length > 0 ? `
                    <section class="resume-section">
                        <h2>Technical Skills</h2>
                        <div class="skills-grid">
                            ${resumeData.skills.map(skillCat => `
                                <div class="skill-category">
                                    <h3>${skillCat.category}</h3>
                                    <div class="skill-tags">
                                        ${skillCat.skills.map(skill => `
                                            <span class="skill-tag">${skill}</span>
                                        `).join('')}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </section>
                ` : ''}

                ${resumeData.projects.length > 0 ? `
                    <section class="resume-section">
                        <h2>Projects</h2>
                        ${resumeData.projects.map(project => `
                            <div class="resume-item">
                                <div class="resume-item-header">
                                    <h3>${project.name}</h3>
                                    ${project.link ? `
                                        <a href="${project.link}" target="_blank" rel="noopener noreferrer">View Project</a>
                                    ` : ''}
                                </div>
                                ${project.technologies ? `
                                    <p><strong>Technologies:</strong> ${project.technologies}</p>
                                ` : ''}
                                ${project.description ? `<p>${project.description}</p>` : ''}
                            </div>
                        `).join('')}
                    </section>
                ` : ''}

                <footer style="text-align: center; color: var(--muted-foreground); font-size: 0.875rem; margin-top: 3rem; padding-top: 1.5rem; border-top: 1px solid rgba(0, 0, 0, 0.1);">
                    <p>Generated with Resume Builder</p>
                </footer>
            </div>
        </div>
    `;
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString + '-01');
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function showPreview() {
    updatePreview();
    document.getElementById('previewModal').classList.add('active');
}

function hidePreview() {
    document.getElementById('previewModal').classList.remove('active');
}

function downloadResume() {
    window.print();
    showToast('Resume Downloaded', 'Your resume has been downloaded successfully!');
}

// Toast Notifications
function showToast(title, message) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast toast-success';
    toast.innerHTML = `
        <h4>${title}</h4>
        <p>${message}</p>
    `;
    
    container.appendChild(toast);
    
    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => container.removeChild(toast), 300);
    }, 3000);
}

// Initialize lists on page load
document.addEventListener('DOMContentLoaded', function() {
    renderExperienceList();
    renderEducationList();
    renderSkillsList();
    renderProjectsList();
    updatePhotoPreview();
});