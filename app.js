// ===== Main Application Logic =====

// Global Variables
let schoolInfo = null;
let documents = [];

// Initialize App
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Initialize Database
        await initDB();
        
        // Load School Info
        schoolInfo = await getSchoolInfo();
        
        // Load Documents
        documents = await getAllDocuments();
        
        // Render UI
        renderMyDocuments();
        renderTemplates();
        
        // Setup Event Listeners
        setupEventListeners();
        
        // Hide Loading Screen
        hideLoadingScreen();
        
        // Check if school info exists
        if (!schoolInfo) {
            openSchoolInfoModal();
        }
    } catch (error) {
        console.error('خطأ في تهيئة التطبيق:', error);
        hideLoadingScreen();
    }
});

// ===== Loading Screen =====
function hideLoadingScreen() {
    const loadingScreen = document.getElementById('loadingScreen');
    loadingScreen.classList.add('hidden');
    setTimeout(() => {
        loadingScreen.style.display = 'none';
    }, 500);
}

// ===== Event Listeners =====
function setupEventListeners() {
    // Create New Document
    document.getElementById('createNewDoc').addEventListener('click', createNewDocument);
    
    // Edit School Info
    document.getElementById('editSchoolInfo').addEventListener('click', openSchoolInfoModal);
    
    // Delete All Documents
    document.getElementById('deleteAllDocs').addEventListener('click', confirmDeleteAll);
    
    // School Info Form Submit
    document.getElementById('schoolInfoForm').addEventListener('submit', handleSchoolInfoSubmit);
}

// ===== Render Functions =====

// Render My Documents
function renderMyDocuments() {
    const container = document.getElementById('myDocuments');
    
    if (documents.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-file-alt"></i>
                <p>لا توجد تقارير بعد. ابدأ بإنشاء تقرير جديد!</p>
            </div>
        `;
        return;
    }
    
    // Sort by updated date (newest first)
    const sortedDocs = documents.sort((a, b) => b.updatedAt - a.updatedAt);
    
    container.innerHTML = sortedDocs.map(doc => `
        <div class="document-card">
            <div class="icon">
                <i class="fas fa-file-alt"></i>
            </div>
            <h3>${doc.title || 'مستند بدون عنوان'}</h3>
            <div class="date">
                <i class="fas fa-clock"></i>
                ${formatDate(doc.updatedAt)}
            </div>
            <div class="actions">
                <button class="edit-btn" onclick="editDocument(${doc.id})">
                    <i class="fas fa-edit"></i> تعديل
                </button>
                <button class="delete-btn" onclick="confirmDeleteDocument(${doc.id})">
                    <i class="fas fa-trash"></i> حذف
                </button>
            </div>
        </div>
    `).join('');
}

// Render Templates
function renderTemplates() {
    const container = document.getElementById('templates');
    const templates = getAllTemplates();
    
    container.innerHTML = templates.map(template => `
        <div class="document-card" onclick="createFromTemplate('${template.id}')">
            <div class="icon">
                <i class="${template.icon}"></i>
            </div>
            <h3>${template.title}</h3>
            <p style="color: #7f8c8d; margin-top: 10px;">
                <i class="fas fa-copy"></i> استخدام هذا القالب
            </p>
        </div>
    `).join('');
}

// ===== Document Functions =====

// Create New Document
async function createNewDocument() {
    // Check if school info exists
    if (!schoolInfo) {
        openSchoolInfoModal();
        return;
    }
    
    // Redirect to editor
    window.location.href = 'editor.html';
}

// Create From Template
async function createFromTemplate(templateId) {
    // Check if school info exists
    if (!schoolInfo) {
        openSchoolInfoModal();
        return;
    }
    
    // Redirect to editor with template ID
    window.location.href = `editor.html?template=${templateId}`;
}

// Edit Document
async function editDocument(docId) {
    window.location.href = `editor.html?id=${docId}`;
}

// Confirm Delete Document
async function confirmDeleteDocument(docId) {
    if (confirm('هل أنت متأكد من حذف هذا المستند؟ لا يمكن التراجع عن هذا الإجراء.')) {
        try {
            await deleteDocument(docId);
            
            // Reload documents
            documents = await getAllDocuments();
            renderMyDocuments();
            
            // Show success message
            showNotification('تم حذف المستند بنجاح', 'success');
        } catch (error) {
            console.error('خطأ في حذف المستند:', error);
            showNotification('حدث خطأ أثناء الحذف', 'error');
        }
    }
}

// Confirm Delete All
async function confirmDeleteAll() {
    if (documents.length === 0) {
        showNotification('لا توجد تقارير لحذفها', 'info');
        return;
    }
    
    if (confirm('هل أنت متأكد من حذف جميع تقاريرك؟ لا يمكن التراجع عن هذا الإجراء.')) {
        if (confirm('تأكيد مرة أخرى: سيتم حذف جميع التقارير نهائياً!')) {
            try {
                await deleteAllDocuments();
                
                // Reload documents
                documents = await getAllDocuments();
                renderMyDocuments();
                
                // Show success message
                showNotification('تم حذف جميع التقارير بنجاح', 'success');
            } catch (error) {
                console.error('خطأ في حذف التقارير:', error);
                showNotification('حدث خطأ أثناء الحذف', 'error');
            }
        }
    }
}

// ===== School Info Modal =====

function openSchoolInfoModal() {
    const modal = document.getElementById('schoolInfoModal');
    modal.classList.add('active');
    
    // Fill form if data exists
    if (schoolInfo) {
        document.getElementById('schoolName').value = schoolInfo.name || '';
        document.getElementById('signature1Title').value = schoolInfo.signature1Title || '';
        document.getElementById('signature1Name').value = schoolInfo.signature1Name || '';
        document.getElementById('signature2Title').value = schoolInfo.signature2Title || '';
        document.getElementById('signature2Name').value = schoolInfo.signature2Name || '';
    }
}

function closeSchoolInfoModal() {
    const modal = document.getElementById('schoolInfoModal');
    modal.classList.remove('active');
}

async function handleSchoolInfoSubmit(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('schoolName').value.trim(),
        signature1Title: document.getElementById('signature1Title').value.trim(),
        signature1Name: document.getElementById('signature1Name').value.trim(),
        signature2Title: document.getElementById('signature2Title').value.trim(),
        signature2Name: document.getElementById('signature2Name').value.trim()
    };
    
    try {
        schoolInfo = await saveSchoolInfo(formData);
        closeSchoolInfoModal();
        showNotification('تم حفظ معلومات المدرسة بنجاح', 'success');
    } catch (error) {
        console.error('خطأ في حفظ المعلومات:', error);
        showNotification('حدث خطأ أثناء الحفظ', 'error');
    }
}

// Close modal when clicking outside
document.addEventListener('click', (e) => {
    const modal = document.getElementById('schoolInfoModal');
    if (e.target === modal) {
        closeSchoolInfoModal();
    }
});

// ===== Utility Functions =====

// Format Date
function formatDate(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
        return 'اليوم';
    } else if (diffDays === 1) {
        return 'أمس';
    } else if (diffDays < 7) {
        return `منذ ${diffDays} أيام`;
    } else {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return date.toLocaleDateString('ar-SA', options);
    }
}

// Show Notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: ${type === 'success' ? '#2ecc71' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        padding: 15px 30px;
        border-radius: 10px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        z-index: 10000;
        display: flex;
        align-items: center;
        gap: 10px;
        font-weight: 600;
        animation: slideDown 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideUp 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Add CSS for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translate(-50%, -20px);
        }
        to {
            opacity: 1;
            transform: translate(-50%, 0);
        }
    }
    
    @keyframes slideUp {
        from {
            opacity: 1;
            transform: translate(-50%, 0);
        }
        to {
            opacity: 0;
            transform: translate(-50%, -20px);
        }
    }
`;
document.head.appendChild(style);
