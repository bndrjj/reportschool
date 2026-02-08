// ===== Editor Main Logic =====

// Global Variables
let currentDocument = {
    id: null,
    title: '',
    subtitle: '',
    date: '',
    design: {
        headerStyle: 'basic',
        fontFamily: 'Cairo',
        fontSize: 'medium',
        colorScheme: 'blue-professional'
    },
    content: [],
    createdAt: null,
    updatedAt: null
};

let schoolInfo = null;
let zoomLevel = 100;
let previewZoom = 100;

// Initialize Editor
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Initialize Database
        await initDB();
        
        // Load School Info
        schoolInfo = await getSchoolInfo();
        
        if (!schoolInfo) {
            alert('يرجى إدخال معلومات المدرسة أولاً');
            window.location.href = 'index.html';
            return;
        }
        
        // Fill school info in form
        fillSchoolInfo();
        
        // Check if editing existing document or using template
        const urlParams = new URLSearchParams(window.location.search);
        const docId = urlParams.get('id');
        const templateId = urlParams.get('template');
        
        if (docId) {
            await loadDocument(parseInt(docId));
        } else if (templateId) {
            loadTemplate(templateId);
        }
        
        // Setup event listeners
        setupEditorListeners();
        
        // Initial preview render
        renderPreview();
        
    } catch (error) {
        console.error('خطأ في تهيئة المحرر:', error);
        alert('حدث خطأ في تحميل المحرر');
    }
});

// ===== Fill School Info =====
function fillSchoolInfo() {
    document.getElementById('schoolNameInput').value = schoolInfo.name || '';
    document.getElementById('sig1Title').value = schoolInfo.signature1Title || '';
    document.getElementById('sig1Name').value = schoolInfo.signature1Name || '';
    document.getElementById('sig2Title').value = schoolInfo.signature2Title || '';
    document.getElementById('sig2Name').value = schoolInfo.signature2Name || '';
}

// ===== Load Document =====
async function loadDocument(docId) {
    try {
        const doc = await getDocument(docId);
        if (doc) {
            currentDocument = doc;
            
            // Fill form fields
            document.getElementById('mainTitle').value = doc.title || '';
            document.getElementById('subtitle').value = doc.subtitle || '';
            document.getElementById('documentDate').value = doc.date || '';
            
            // Fill design options
            if (doc.design) {
                document.getElementById('headerStyle').value = doc.design.headerStyle || 'basic';
                document.getElementById('fontFamily').value = doc.design.fontFamily || 'Cairo';
                document.getElementById('fontSize').value = doc.design.fontSize || 'medium';
                document.getElementById('colorScheme').value = doc.design.colorScheme || 'blue-professional';
            }
            
            // Update title
            document.getElementById('documentTitle').textContent = `تعديل: ${doc.title || 'مستند بدون عنوان'}`;
        }
    } catch (error) {
        console.error('خطأ في تحميل المستند:', error);
    }
}

// ===== Load Template =====
function loadTemplate(templateId) {
    const template = getTemplate(templateId);
    if (template) {
        currentDocument.title = template.title;
        currentDocument.design = template.design;
        currentDocument.content = JSON.parse(JSON.stringify(template.content));
        
        // Fill form fields
        document.getElementById('mainTitle').value = template.title;
        document.getElementById('headerStyle').value = template.design.headerStyle;
        document.getElementById('fontFamily').value = template.design.fontFamily;
        document.getElementById('fontSize').value = template.design.fontSize;
        document.getElementById('colorScheme').value = template.design.colorScheme;
        
        // Update title
        document.getElementById('documentTitle').textContent = `إنشاء من قالب: ${template.title}`;
    }
}

// ===== Setup Event Listeners =====
function setupEditorListeners() {
    // Basic info fields
    document.getElementById('mainTitle').addEventListener('input', updateDocumentData);
    document.getElementById('subtitle').addEventListener('input', updateDocumentData);
    document.getElementById('documentDate').addEventListener('change', updateDocumentData);
    
    // Design options
    document.getElementById('headerStyle').addEventListener('change', updateDocumentData);
    document.getElementById('fontFamily').addEventListener('change', updateDocumentData);
    document.getElementById('fontSize').addEventListener('change', updateDocumentData);
    document.getElementById('colorScheme').addEventListener('change', updateDocumentData);
    
    // File uploads
    document.getElementById('customLogo').addEventListener('change', handleLogoUpload);
    document.getElementById('additionalLogo').addEventListener('change', handleAdditionalLogoUpload);
}

// ===== Update Document Data =====
function updateDocumentData() {
    currentDocument.title = document.getElementById('mainTitle').value;
    currentDocument.subtitle = document.getElementById('subtitle').value;
    currentDocument.date = document.getElementById('documentDate').value;
    
    currentDocument.design = {
        headerStyle: document.getElementById('headerStyle').value,
        fontFamily: document.getElementById('fontFamily').value,
        fontSize: document.getElementById('fontSize').value,
        colorScheme: document.getElementById('colorScheme').value
    };
    
    renderPreview();
}

// ===== Handle Logo Upload =====
function handleLogoUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            currentDocument.customLogo = event.target.result;
            renderPreview();
        };
        reader.readAsDataURL(file);
    }
}

// ===== Handle Additional Logo Upload =====
function handleAdditionalLogoUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            currentDocument.additionalLogo = event.target.result;
            renderPreview();
        };
        reader.readAsDataURL(file);
    }
}

// ===== Content Builder Functions =====

// Add Heading
function addHeading() {
    const text = prompt('أدخل نص العنوان:');
    if (text) {
        currentDocument.content.push({
            type: 'heading',
            text: text
        });
        renderPreview();
    }
}

// Add Paragraph
function addParagraph() {
    const text = prompt('أدخل نص الفقرة:');
    if (text) {
        currentDocument.content.push({
            type: 'paragraph',
            text: text
        });
        renderPreview();
    }
}

// Add Icon Boxes
function addIconBoxes() {
    const count = prompt('كم عدد الصناديق؟ (2 أو 3)', '3');
    if (count === '2' || count === '3') {
        const boxes = [];
        for (let i = 0; i < parseInt(count); i++) {
            const icon = prompt(`أيقونة الصندوق ${i + 1} (مثال: user, book, calendar):`, 'circle');
            const title = prompt(`عنوان الصندوق ${i + 1}:`, `العنوان ${i + 1}`);
            const content = prompt(`محتوى الصندوق ${i + 1}:`, `المحتوى ${i + 1}`);
            
            boxes.push({ icon, title, content });
        }
        
        currentDocument.content.push({
            type: 'iconBoxes',
            count: parseInt(count),
            boxes: boxes
        });
        renderPreview();
    }
}

// Add Content Boxes
function addContentBoxes() {
    const box1Title = prompt('عنوان الصندوق الأول:', 'العنوان الأول');
    const box1Content = prompt('محتوى الصندوق الأول:', 'المحتوى الأول');
    const box2Title = prompt('عنوان الصندوق الثاني:', 'العنوان الثاني');
    const box2Content = prompt('محتوى الصندوق الثاني:', 'المحتوى الثاني');
    
    currentDocument.content.push({
        type: 'contentBoxes',
        boxes: [
            { title: box1Title, content: box1Content },
            { title: box2Title, content: box2Content }
        ]
    });
    renderPreview();
}

// Add List
function addList() {
    const ordered = confirm('هل تريد قائمة مرقمة؟ (إلغاء = قائمة نقطية)');
    const itemsText = prompt('أدخل عناصر القائمة (كل عنصر في سطر):', 'العنصر الأول\nالعنصر الثاني\nالعنصر الثالث');
    
    if (itemsText) {
        const items = itemsText.split('\n').filter(item => item.trim() !== '');
        currentDocument.content.push({
            type: 'list',
            ordered: ordered,
            items: items
        });
        renderPreview();
    }
}

// Add Check List
function addCheckList() {
    const itemsText = prompt('أدخل العناصر (كل عنصر في سطر):', 'العنصر الأول\nالعنصر الثاني\nالعنصر الثالث');
    
    if (itemsText) {
        const items = itemsText.split('\n')
            .filter(item => item.trim() !== '')
            .map(text => ({ text: text.trim(), checked: false }));
        
        currentDocument.content.push({
            type: 'checkList',
            items: items
        });
        renderPreview();
    }
}

// Add Checkmarks
function addCheckmarks() {
    const itemsText = prompt('أدخل العناصر (كل عنصر في سطر):', 'العنصر الأول ✓\nالعنصر الثاني ✓\nالعنصر الثالث ✓');
    
    if (itemsText) {
        const items = itemsText.split('\n').filter(item => item.trim() !== '');
        currentDocument.content.push({
            type: 'checkmarks',
            items: items
        });
        renderPreview();
    }
}

// Add Table
function addTable() {
    const cols = prompt('عدد الأعمدة:', '3');
    const rows = prompt('عدد الصفوف:', '3');
    
    if (cols && rows) {
        const headers = [];
        for (let i = 0; i < parseInt(cols); i++) {
            const header = prompt(`عنوان العمود ${i + 1}:`, `العمود ${i + 1}`);
            headers.push(header);
        }
        
        const tableRows = [];
        for (let i = 0; i < parseInt(rows); i++) {
            const row = [];
            for (let j = 0; j < parseInt(cols); j++) {
                row.push(`خلية ${i + 1}-${j + 1}`);
            }
            tableRows.push(row);
        }
        
        currentDocument.content.push({
            type: 'table',
            headers: headers,
            rows: tableRows
        });
        renderPreview();
    }
}

// Add Image/QR
function addImageQR() {
    const choice = confirm('هل تريد إضافة صورة؟ (إلغاء = QR Code)');
    
    if (choice) {
        // Image upload
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    currentDocument.content.push({
                        type: 'image',
                        src: event.target.result,
                        alt: file.name
                    });
                    renderPreview();
                };
                reader.readAsDataURL(file);
            }
        };
        input.click();
    } else {
        // QR Code
        const qrText = prompt('أدخل النص أو الرابط لإنشاء QR Code:');
        if (qrText) {
            currentDocument.content.push({
                type: 'qr',
                text: qrText
            });
            renderPreview();
        }
    }
}

// Add Chart
function addChart() {
    const chartType = prompt('نوع الرسم البياني (bar, line, pie, doughnut):', 'bar');
    const labelsText = prompt('أدخل التسميات (مفصولة بفاصلة):', 'يناير,فبراير,مارس,أبريل');
    const dataText = prompt('أدخل البيانات (مفصولة بفاصلة):', '12,19,3,5');
    
    if (chartType && labelsText && dataText) {
        const labels = labelsText.split(',').map(l => l.trim());
        const data = dataText.split(',').map(d => parseFloat(d.trim()));
        
        currentDocument.content.push({
            type: 'chart',
            chartType: chartType,
            labels: labels,
            data: data,
            label: 'البيانات'
        });
        renderPreview();
    }
}

// ===== Delete Content Element =====
function deleteElement(index) {
    if (confirm('هل تريد حذف هذا العنصر؟')) {
        currentDocument.content.splice(index, 1);
        renderPreview();
    }
}

// ===== Move Element Up =====
function moveElementUp(index) {
    if (index > 0) {
        const temp = currentDocument.content[index];
        currentDocument.content[index] = currentDocument.content[index - 1];
        currentDocument.content[index - 1] = temp;
        renderPreview();
    }
}

// ===== Move Element Down =====
function moveElementDown(index) {
    if (index < currentDocument.content.length - 1) {
        const temp = currentDocument.content[index];
        currentDocument.content[index] = currentDocument.content[index + 1];
        currentDocument.content[index + 1] = temp;
        renderPreview();
    }
}

// ===== Edit Element =====
function editElement(index) {
    const element = currentDocument.content[index];
    
    switch (element.type) {
        case 'heading':
            const newHeading = prompt('تعديل العنوان:', element.text);
            if (newHeading !== null) {
                element.text = newHeading;
                renderPreview();
            }
            break;
            
        case 'paragraph':
            const newParagraph = prompt('تعديل الفقرة:', element.text);
            if (newParagraph !== null) {
                element.text = newParagraph;
                renderPreview();
            }
            break;
            
        default:
            alert('هذا العنصر لا يدعم التعديل السريع حالياً');
    }
}

// ===== Zoom Controls =====
function zoomIn() {
    if (zoomLevel < 150) {
        zoomLevel += 10;
        updateZoom();
    }
}

function zoomOut() {
    if (zoomLevel > 50) {
        zoomLevel -= 10;
        updateZoom();
    }
}

function updateZoom() {
    document.getElementById('zoomLevel').textContent = zoomLevel + '%';
    const preview = document.querySelector('.preview-document');
    if (preview) {
        preview.style.transform = `scale(${zoomLevel / 100})`;
    }
}

// ===== Preview Zoom Controls =====
function previewZoomIn() {
    if (previewZoom < 150) {
        previewZoom += 10;
        updatePreviewZoom();
    }
}

function previewZoomOut() {
    if (previewZoom > 50) {
        previewZoom -= 10;
        updatePreviewZoom();
    }
}

function updatePreviewZoom() {
    document.getElementById('previewZoomLevel').textContent = previewZoom + '%';
    const preview = document.querySelector('#fullPreview .preview-document');
    if (preview) {
        preview.style.transform = `scale(${previewZoom / 100})`;
    }
}

// ===== Navigation =====
function goBack() {
    if (confirm('هل تريد المغادرة؟ تأكد من حفظ التغييرات أولاً.')) {
        window.location.href = 'index.html';
    }
}

// ===== Save Document =====
async function saveDocument() {
    try {
        // Update document data
        updateDocumentData();
        
        // Validate
        if (!currentDocument.title) {
            alert('يرجى إدخال عنوان للمستند');
            return;
        }
        
        // Set timestamps
        if (!currentDocument.id) {
            currentDocument.id = Date.now();
            currentDocument.createdAt = Date.now();
        }
        currentDocument.updatedAt = Date.now();
        
        // Save to database
        await saveDocument_DB(currentDocument);
        
        showNotification('تم حفظ المستند بنجاح', 'success');
    } catch (error) {
        console.error('خطأ في الحفظ:', error);
        showNotification('حدث خطأ أثناء الحفظ', 'error');
    }
}

async function saveDocument_DB(doc) {
    const transaction = db.transaction(['documents'], 'readwrite');
    const store = transaction.objectStore('documents');
    await store.put(doc);
}

// ===== Save and Preview =====
async function saveAndPreview() {
    await saveDocument();
    openPreviewModal();
}

// ===== Save and Close =====
async function saveAndClose() {
    await saveDocument();
    window.location.href = 'index.html';
}

// ===== JSON Modal Functions =====
function openJSONModal() {
    document.getElementById('jsonModal').classList.add('active');
}

function closeJSONModal() {
    document.getElementById('jsonModal').classList.remove('active');
}

function importJSON() {
    try {
        const jsonText = document.getElementById('jsonInput').value;
        const data = JSON.parse(jsonText);
        
        if (data.content && Array.isArray(data.content)) {
            currentDocument.content = data.content;
            renderPreview();
            closeJSONModal();
            showNotification('تم استيراد المحتوى بنجاح', 'success');
        } else {
            throw new Error('صيغة JSON غير صحيحة');
        }
    } catch (error) {
        alert('خطأ في صيغة JSON. يرجى التحقق من البيانات المدخلة.');
    }
}

// ===== Preview Modal Functions =====
function openPreviewModal() {
    const modal = document.getElementById('previewModal');
    modal.classList.add('active');
    
    // Render full preview
    const fullPreview = document.getElementById('fullPreview');
    fullPreview.innerHTML = renderFullDocument();
    
    // Render QR codes and charts
    setTimeout(() => {
        renderQRCodes();
        renderCharts();
    }, 100);
}

function closePreviewModal() {
    document.getElementById('previewModal').classList.remove('active');
}

// ===== Share Document =====
async function shareDocument() {
    if (navigator.share) {
        try {
            await navigator.share({
                title: currentDocument.title,
                text: 'مشاركة: ' + currentDocument.title,
                url: window.location.href
            });
        } catch (error) {
            console.log('تم إلغاء المشاركة');
        }
    } else {
        // Fallback: Copy link
        const link = window.location.href;
        navigator.clipboard.writeText(link);
        showNotification('تم نسخ الرابط', 'success');
    }
}

// ===== Open PDF =====
function openPDF() {
    generatePDF(true); // Open in new tab
}

// ===== Download PDF =====
function downloadPDF() {
    generatePDF(false); // Download
}

// ===== Show Notification =====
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
        z-index: 10001;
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

