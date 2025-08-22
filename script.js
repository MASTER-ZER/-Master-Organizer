// Global Variables
let currentTemplate = 'student';
let currentColor = '#FFD700';
let currentFont = 'Cairo';
let subjects = [];
let scheduleData = {};
let currentEditingCell = null;

// Templates Data
const templates = {
    student: {
        name: 'طلاب',
        subjects: ['العربي', 'الرياضيات', 'العلوم', 'الإنجليزي', 'الدراسات', 'التربية الرياضية'],
        timeSlots: ['8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM']
    },
    employee: {
        name: 'موظفين',
        subjects: ['الاجتماعات', 'المشاريع', 'التطوير', 'التدريب', 'الإدارة', 'العملاء'],
        timeSlots: ['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM']
    },
    custom: {
        name: 'مخصص',
        subjects: [],
        timeSlots: ['8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM']
    }
};

const days = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

function initializeApp() {
    // Set default template
    loadTemplate(currentTemplate);
    
    // Set default color
    updateThemeColor(currentColor);
    
    // Set default font
    updateFont(currentFont);
    
    // Generate schedule grid
    generateScheduleGrid();
    
    // Populate hour select for 12-hour format
    populateHourSelect();
}

function setupEventListeners() {
    // Color picker
    document.querySelectorAll('.color-option').forEach(option => {
        option.addEventListener('click', function() {
            const color = this.dataset.color;
            selectColor(color);
        });
    });
    
    // Font selector
    document.getElementById('font-family').addEventListener('change', function() {
        const font = this.value;
        selectFont(font);
    });
    
    // Template buttons
    document.querySelectorAll('.template-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const template = this.dataset.template;
            selectTemplate(template);
        });
    });
    
    // Add subject
    document.getElementById('add-subject').addEventListener('click', addSubject);
    document.getElementById('new-subject').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addSubject();
        }
    });
    
    // Download PDF
    document.getElementById('download-pdf').addEventListener('click', downloadPDF);
    
    // Modal events
    setupModalEvents();
}

function setupModalEvents() {
    const modal = document.getElementById('time-modal');
    const closeBtn = document.querySelector('.close');
    const saveBtn = document.getElementById('save-time');
    const clearBtn = document.getElementById('clear-time');
    
    closeBtn.addEventListener('click', closeModal);
    saveBtn.addEventListener('click', saveTime);
    clearBtn.addEventListener('click', clearTime);
    
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });
}

function selectColor(color) {
    currentColor = color;
    
    // Update active color
    document.querySelectorAll('.color-option').forEach(option => {
        option.classList.remove('active');
    });
    document.querySelector(`[data-color="${color}"]`).classList.add('active');
    
    // Update theme
    updateThemeColor(color);
}

function selectFont(font) {
    currentFont = font;
    updateFont(font);
}

function updateFont(font) {
    document.body.style.fontFamily = `'${font}', sans-serif`;
}

function updateThemeColor(color) {
    const root = document.documentElement;
    
    // Generate color variations
    const hsl = hexToHsl(color);
    const secondaryColor = hslToHex(hsl.h, hsl.s, Math.max(hsl.l - 0.1, 0));
    const accentColor = hslToHex(hsl.h, hsl.s, Math.max(hsl.l - 0.2, 0));
    
    root.style.setProperty('--primary-color', color);
    root.style.setProperty('--secondary-color', secondaryColor);
    root.style.setProperty('--accent-color', accentColor);
}

function selectTemplate(template) {
    currentTemplate = template;
    
    // Update active template button
    document.querySelectorAll('.template-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-template="${template}"]`).classList.add('active');
    
    // Load template
    loadTemplate(template);
}

function loadTemplate(template) {
    const templateData = templates[template];
    subjects = [...templateData.subjects];
    
    updateSubjectsList();
    generateScheduleGrid();
}

function addSubject() {
    const input = document.getElementById('new-subject');
    const subjectName = input.value.trim();
    
    if (subjectName && !subjects.includes(subjectName)) {
        subjects.push(subjectName);
        updateSubjectsList();
        generateScheduleGrid();
        input.value = '';
    }
}

function removeSubject(subjectName) {
    const index = subjects.indexOf(subjectName);
    if (index > -1) {
        subjects.splice(index, 1);
        
        // Remove from schedule data
        delete scheduleData[subjectName];
        
        updateSubjectsList();
        generateScheduleGrid();
    }
}

function updateSubjectsList() {
    const container = document.getElementById('subjects-list');
    container.innerHTML = '';
    
    subjects.forEach(subject => {
        const item = document.createElement('div');
        item.className = 'subject-item';
        item.innerHTML = `
            <span class="subject-name">${subject}</span>
            <button class="delete-subject" onclick="removeSubject('${subject}')">
                <i class="fas fa-times"></i>
            </button>
        `;
        container.appendChild(item);
    });
}

function generateScheduleGrid() {
    const container = document.getElementById('schedule-grid');
    container.innerHTML = '';
    
    // Create header row
    const headerRow = document.createElement('div');
    headerRow.style.display = 'contents';
    
    // Subject header
    const subjectHeader = document.createElement('div');
    subjectHeader.className = 'subject-header';
    subjectHeader.textContent = 'المادة';
    headerRow.appendChild(subjectHeader);
    
    // Day headers
    days.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'day-header';
        dayHeader.textContent = day;
        headerRow.appendChild(dayHeader);
    });
    
    container.appendChild(headerRow);
    
    // Create subject rows
    subjects.forEach(subject => {
        const row = document.createElement('div');
        row.style.display = 'contents';
        
        // Subject name
        const subjectCell = document.createElement('div');
        subjectCell.className = 'subject-row-header';
        subjectCell.textContent = subject;
        row.appendChild(subjectCell);
        
        // Time slots for each day
        days.forEach(day => {
            const timeSlot = document.createElement('div');
            timeSlot.className = 'time-slot';
            timeSlot.dataset.subject = subject;
            timeSlot.dataset.day = day;
            
            // Check if there's saved data
            const savedTime = scheduleData[subject] && scheduleData[subject][day];
            if (savedTime) {
                timeSlot.textContent = savedTime;
                timeSlot.classList.add('has-class');
            } else {
                timeSlot.textContent = '-';
            }
            
            timeSlot.addEventListener('click', function() {
                openTimeModal(this);
            });
            
            row.appendChild(timeSlot);
        });
        
        container.appendChild(row);
    });
}

function openTimeModal(cell) {
    currentEditingCell = cell;
    const modal = document.getElementById('time-modal');
    
    // Reset form
    document.getElementById('hour-select').value = '';
    document.getElementById('minute-select').value = '00';
    document.getElementById('period-select').value = 'AM';
    
    // If cell has time, populate form
    if (cell.classList.contains('has-class')) {
        const time = cell.textContent;
        const [timepart, period] = time.split(' ');
        const [hour, minute] = timepart.split(':');
        
        document.getElementById('hour-select').value = hour;
        document.getElementById('minute-select').value = minute;
        document.getElementById('period-select').value = period;
    }
    
    modal.style.display = 'block';
}

function closeModal() {
    document.getElementById('time-modal').style.display = 'none';
    currentEditingCell = null;
}

function saveTime() {
    if (!currentEditingCell) return;
    
    const hour = document.getElementById('hour-select').value;
    const minute = document.getElementById('minute-select').value;
    const period = document.getElementById('period-select').value;
    
    if (hour) {
        const time = `${hour}:${minute} ${period}`;
        const subject = currentEditingCell.dataset.subject;
        const day = currentEditingCell.dataset.day;
        
        // Save to data
        if (!scheduleData[subject]) {
            scheduleData[subject] = {};
        }
        scheduleData[subject][day] = time;
        
        // Update cell
        currentEditingCell.textContent = time;
        currentEditingCell.classList.add('has-class');
    }
    
    closeModal();
}

function clearTime() {
    if (!currentEditingCell) return;
    
    const subject = currentEditingCell.dataset.subject;
    const day = currentEditingCell.dataset.day;
    
    // Remove from data
    if (scheduleData[subject] && scheduleData[subject][day]) {
        delete scheduleData[subject][day];
    }
    
    // Update cell
    currentEditingCell.textContent = '-';
    currentEditingCell.classList.remove('has-class');
    
    closeModal();
}

function populateHourSelect() {
    const select = document.getElementById('hour-select');
    
    // Generate hours for 12-hour format
    for (let i = 1; i <= 12; i++) {
        const option = document.createElement('option');
        option.value = i.toString();
        option.textContent = i.toString();
        select.appendChild(option);
    }
}

async function downloadPDF() {
    try {
        // Show loading state
        const downloadBtn = document.getElementById('download-pdf');
        const originalText = downloadBtn.innerHTML;
        downloadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري التحميل...';
        downloadBtn.disabled = true;
        
        // Hide control panel temporarily
        const controlPanel = document.querySelector('.control-panel');
        controlPanel.style.display = 'none';
        
        // Adjust layout for PDF
        const mainContent = document.querySelector('.main-content');
        const originalGridTemplate = mainContent.style.gridTemplateColumns;
        mainContent.style.gridTemplateColumns = '1fr';
        
        // Create PDF
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('l', 'mm', 'a4'); // Landscape orientation
        
        // Get the schedule container
        const scheduleContainer = document.querySelector('.schedule-container');
        
        // Use html2canvas to capture the schedule
        const canvas = await html2canvas(scheduleContainer, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            backgroundColor: '#ffffff'
        });
        
        const imgData = canvas.toDataURL('image/png');
        const imgWidth = 280; // A4 landscape width minus margins
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        // Add image to PDF
        pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
        
        // Get schedule title
        const scheduleTitle = document.getElementById('schedule-title').value || 'جدول الدروس الأسبوعي';
        
        // Save PDF
        pdf.save(`${scheduleTitle}.pdf`);
        
        // Restore layout
        controlPanel.style.display = 'block';
        mainContent.style.gridTemplateColumns = originalGridTemplate;
        
        // Restore button
        downloadBtn.innerHTML = originalText;
        downloadBtn.disabled = false;
        
    } catch (error) {
        console.error('Error generating PDF:', error);
        alert('حدث خطأ أثناء إنشاء ملف PDF');
        
        // Restore button
        const downloadBtn = document.getElementById('download-pdf');
        downloadBtn.innerHTML = '<i class="fas fa-file-pdf"></i> تحميل PDF';
        downloadBtn.disabled = false;
    }
}

// Utility Functions
function hexToHsl(hex) {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    
    if (max === min) {
        h = s = 0;
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }
    
    return { h, s, l };
}

function hslToHex(h, s, l) {
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h * 6) % 2 - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    
    if (0 <= h && h < 1/6) {
        r = c; g = x; b = 0;
    } else if (1/6 <= h && h < 1/3) {
        r = x; g = c; b = 0;
    } else if (1/3 <= h && h < 1/2) {
        r = 0; g = c; b = x;
    } else if (1/2 <= h && h < 2/3) {
        r = 0; g = x; b = c;
    } else if (2/3 <= h && h < 5/6) {
        r = x; g = 0; b = c;
    } else if (5/6 <= h && h < 1) {
        r = c; g = 0; b = x;
    }
    
    r = Math.round((r + m) * 255);
    g = Math.round((g + m) * 255);
    b = Math.round((b + m) * 255);
    
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// Save and Load Functions
function saveSchedule() {
    const data = {
        template: currentTemplate,
        color: currentColor,
        font: currentFont,
        subjects: subjects,
        scheduleData: scheduleData,
        title: document.getElementById('schedule-title').value
    };
    
    localStorage.setItem('weeklySchedule', JSON.stringify(data));
}

function loadSchedule() {
    const saved = localStorage.getItem('weeklySchedule');
    if (saved) {
        const data = JSON.parse(saved);
        
        currentTemplate = data.template || 'student';
        currentColor = data.color || '#FFD700';
        currentFont = data.font || 'Cairo';
        subjects = data.subjects || [];
        scheduleData = data.scheduleData || {};
        
        if (data.title) {
            document.getElementById('schedule-title').value = data.title;
        }
        
        // Update UI
        selectTemplate(currentTemplate);
        selectColor(currentColor);
        selectFont(currentFont);
        updateSubjectsList();
        generateScheduleGrid();
    }
}

// Auto-save functionality
setInterval(saveSchedule, 30000); // Save every 30 seconds

// Load saved data on page load
window.addEventListener('load', loadSchedule);

// Save before page unload
window.addEventListener('beforeunload', saveSchedule);

