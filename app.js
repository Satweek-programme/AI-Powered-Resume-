/**
 * app.js - Main logic for AI Resume Builder
 */

// State
const state = {
    personal: {
        firstName: '',
        lastName: '',
        jobTitle: '',
        email: '',
        phone: '',
        location: '',
        summary: ''
    },
    experience: [],
    education: [],
    skills: []
};

// DOM Elements
const tabs = document.querySelectorAll('.tab-btn');
const formSections = document.querySelectorAll('.form-section');
const downloadBtn = document.getElementById('download-btn');
const overlay = document.getElementById('ai-loading-overlay');

// 1. Tab Navigation
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        // Remove active class from all
        tabs.forEach(t => t.classList.remove('active'));
        formSections.forEach(s => s.classList.remove('active'));
        
        // Add active class to clicked
        tab.classList.add('active');
        const targetId = `${tab.dataset.tab}-section`;
        document.getElementById(targetId).classList.add('active');
    });
});

// 2. Personal Info Data Binding (Live Preview)
const personalInputs = document.querySelectorAll('#personal-section input, #personal-section textarea');

personalInputs.forEach(input => {
    input.addEventListener('input', (e) => {
        const field = e.target.id;
        const value = e.target.value;
        const targetId = e.target.dataset.previewTarget;
        
        // Update State
        state.personal[field] = value;
        
        // Update Preview
        const previewElement = document.getElementById(targetId);
        if (previewElement) {
            previewElement.textContent = value || getPlaceholderText(field);
        }
    });
});

function getPlaceholderText(field) {
    const placeholders = {
        firstName: 'John',
        lastName: 'Doe',
        jobTitle: 'Software Engineer',
        email: 'john.doe@example.com',
        phone: '(555) 123-4567',
        location: 'San Francisco, CA',
        summary: 'Passionate software engineer with experience building scalable web applications.'
    };
    return placeholders[field] || '';
}

// 3. Dynamic Lists (Experience & Education)

// --- Experience ---
const addExpBtn = document.getElementById('add-experience-btn');
const expList = document.getElementById('experience-list');
const expTemplate = document.getElementById('experience-form-template');
const previewExpList = document.getElementById('preview-experience-list');

addExpBtn.addEventListener('click', () => {
    const id = Date.now().toString();
    state.experience.push({ id, title: '', company: '', start: '', end: '', desc: '' });
    renderExperienceForm(id);
    renderExperiencePreview();
});

function renderExperienceForm(id) {
    const clone = expTemplate.content.cloneNode(true);
    const card = clone.querySelector('.form-item-card');
    card.dataset.id = id;
    
    // Inputs
    const titleInput = card.querySelector('.exp-title');
    const companyInput = card.querySelector('.exp-company');
    const startInput = card.querySelector('.exp-start');
    const endInput = card.querySelector('.exp-end');
    const descInput = card.querySelector('.exp-desc');
    
    // Bind inputs to State
    const updateState = (field, itemNode) => {
        const itemIndex = state.experience.findIndex(item => item.id === id);
        if(itemIndex > -1) {
            state.experience[itemIndex][field] = itemNode.value;
            renderExperiencePreview();
        }
    };
    
    titleInput.addEventListener('input', () => updateState('title', titleInput));
    companyInput.addEventListener('input', () => updateState('company', companyInput));
    startInput.addEventListener('input', () => updateState('start', startInput));
    endInput.addEventListener('input', () => updateState('end', endInput));
    descInput.addEventListener('input', () => updateState('desc', descInput));
    
    // Delete Button
    const deleteBtn = card.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => {
        state.experience = state.experience.filter(item => item.id !== id);
        card.remove();
        renderExperiencePreview();
    });

    // AI Rewrite Button
    const aiBtn = card.querySelector('.btn-ai-enhance');
    aiBtn.addEventListener('click', () => simulateAIEnhancement(descInput, 'experience'));

    expList.appendChild(card);
}

function renderExperiencePreview() {
    previewExpList.innerHTML = '';
    
    if (state.experience.length === 0) {
        // Show placeholder if empty
        previewExpList.innerHTML = `
            <div class="resume-item">
                <div class="resume-item-header">
                    <div class="resume-item-title-wrapper">
                        <h4 class="resume-item-title">Senior Developer</h4>
                        <span class="resume-item-subtitle">Tech Corp Inc.</span>
                    </div>
                    <div class="resume-item-date">Jan 2020 - Present</div>
                </div>
                <ul class="resume-bullets">
                    <li>Led development of core features using React and Node.js</li>
                    <li>Improved application performance by 40%</li>
                </ul>
            </div>
        `;
        return;
    }
    
    state.experience.forEach(exp => {
        // Format bullets from description (assuming new lines act as splits for bullets, or just paragraphs)
        let bulletsHtml = '';
        if (exp.desc) {
            const bullets = exp.desc.split('\n').filter(b => b.trim() !== '');
            if (bullets.length > 0) {
                 bulletsHtml = `<ul class="resume-bullets">
                    ${bullets.map(b => `<li>${b.replace(/^- /, '')}</li>`).join('')}
                 </ul>`;
            }
        }

        const html = `
            <div class="resume-item">
                <div class="resume-item-header">
                    <div class="resume-item-title-wrapper">
                        <h4 class="resume-item-title">${exp.title || 'Job Title'}</h4>
                        <span class="resume-item-subtitle">${exp.company || 'Company'}</span>
                    </div>
                    <div class="resume-item-date">${exp.start || 'Start'} - ${exp.end || 'End'}</div>
                </div>
                ${bulletsHtml}
            </div>
        `;
        previewExpList.insertAdjacentHTML('beforeend', html);
    });
}

// --- Education ---
const addEduBtn = document.getElementById('add-education-btn');
const eduList = document.getElementById('education-list');
const eduTemplate = document.getElementById('education-form-template');
const previewEduList = document.getElementById('preview-education-list');

addEduBtn.addEventListener('click', () => {
    const id = Date.now().toString();
    state.education.push({ id, degree: '', school: '', start: '', end: '' });
    renderEducationForm(id);
    renderEducationPreview();
});

function renderEducationForm(id) {
    const clone = eduTemplate.content.cloneNode(true);
    const card = clone.querySelector('.form-item-card');
    card.dataset.id = id;
    
    const degreeInput = card.querySelector('.edu-degree');
    const schoolInput = card.querySelector('.edu-school');
    const startInput = card.querySelector('.edu-start');
    const endInput = card.querySelector('.edu-end');
    
    const updateState = (field, itemNode) => {
        const itemIndex = state.education.findIndex(item => item.id === id);
        if(itemIndex > -1) {
            state.education[itemIndex][field] = itemNode.value;
            renderEducationPreview();
        }
    };
    
    degreeInput.addEventListener('input', () => updateState('degree', degreeInput));
    schoolInput.addEventListener('input', () => updateState('school', schoolInput));
    startInput.addEventListener('input', () => updateState('start', startInput));
    endInput.addEventListener('input', () => updateState('end', endInput));
    
    const deleteBtn = card.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => {
        state.education = state.education.filter(item => item.id !== id);
        card.remove();
        renderEducationPreview();
    });

    eduList.appendChild(card);
}

function renderEducationPreview() {
    previewEduList.innerHTML = '';
    
    if (state.education.length === 0) {
        previewEduList.innerHTML = `
            <div class="resume-item">
                 <div class="resume-item-header">
                    <div class="resume-item-title-wrapper">
                        <h4 class="resume-item-title">B.S. Computer Science</h4>
                        <span class="resume-item-subtitle">University of Technology</span>
                    </div>
                    <div class="resume-item-date">2016 - 2020</div>
                </div>
            </div>
        `;
        return;
    }
    
    state.education.forEach(edu => {
        const html = `
             <div class="resume-item">
                 <div class="resume-item-header">
                    <div class="resume-item-title-wrapper">
                        <h4 class="resume-item-title">${edu.degree || 'Degree'}</h4>
                        <span class="resume-item-subtitle">${edu.school || 'School'}</span>
                    </div>
                    <div class="resume-item-date">${edu.start || 'Start'} - ${edu.end || 'End'}</div>
                </div>
            </div>
        `;
        previewEduList.insertAdjacentHTML('beforeend', html);
    });
}

// --- Skills ---
const skillsInput = document.getElementById('skills-input');
const previewSkillsList = document.getElementById('preview-skills-list');

skillsInput.addEventListener('input', (e) => {
    state.skills = e.target.value.split(',').map(s => s.trim()).filter(s => s !== '');
    renderSkillsPreview();
});

function renderSkillsPreview() {
    previewSkillsList.innerHTML = '';
    
    if (state.skills.length === 0) {
        previewSkillsList.innerHTML = `
            <span>JavaScript</span>
            <span>React</span>
            <span>CSS</span>
            <span>HTML</span>
        `;
        return;
    }
    
    state.skills.forEach(skill => {
        const span = document.createElement('span');
        span.textContent = skill;
        previewSkillsList.appendChild(span);
    });
}

// 4. Mock AI Integration
const aiSummaryBtn = document.querySelector('.btn-ai-enhance[data-target="summary"]');
const summaryInput = document.getElementById('summary');

aiSummaryBtn.addEventListener('click', () => {
    simulateAIEnhancement(summaryInput, 'summary');
});

const aiSkillsBtn = document.querySelector('.btn-ai-enhance[data-action="suggest-skills"]');
aiSkillsBtn.addEventListener('click', () => {
    simulateAIEnhancement(skillsInput, 'skills');
});

function simulateAIEnhancement(inputElement, type) {
    // Show overlay
    overlay.classList.remove('hidden');
    
    // Simulate API Call delay
    setTimeout(() => {
        let enhancedText = '';
        
        switch(type) {
            case 'summary':
                enhancedText = "A results-driven professional with a proven track record of designing and implementing innovative software solutions. Adept at leveraging modern web technologies to deliver scalable, high-performance applications that enhance user experience and drive business growth.";
                break;
            case 'experience':
                enhancedText = "- Spearheaded the architectural design and deployment of a full-stack web application, increasing user engagement by 35%.\n- Optimized database queries and implemented caching strategies, reducing latency by 50%.\n- Mentored junior developers and led code review processes to ensure adherence to best practices.";
                break;
            case 'skills':
                enhancedText = "JavaScript, TypeScript, React, Next.js, Node.js, Express, PostgreSQL, MongoDB, Docker, AWS, Git, Agile Methodologies";
                break;
        }
        
        // Update Input
        inputElement.value = enhancedText;
        
        // Trigger generic input event to update state and preview automatically
        const event = new Event('input', { bubbles: true });
        inputElement.dispatchEvent(event);
        
        // Hide overlay
        overlay.classList.add('hidden');
        
    }, 1500); // 1.5s delay for realistic feel
}

// 5. PDF Download Integration
downloadBtn.addEventListener('click', () => {
    const element = document.getElementById('resume-preview');
    const opt = {
      margin:       0,
      filename:     `${state.personal.firstName || 'My'}_${state.personal.lastName || 'Resume'}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
    };

    // Temporarily adjust styles for better PDF output if needed
    // The library renders what it sees.
    
    html2pdf().set(opt).from(element).save();
});

// Initialize with a blank exp/edu item
window.addEventListener('DOMContentLoaded', () => {
    // We start with raw placeholders so no items are forcefully added, 
    // unless you want the user to start with empty inputs.
    // The preview handles empty states beautifully.
});
