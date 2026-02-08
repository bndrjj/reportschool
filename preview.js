// ===== Preview Rendering System =====

// Render Preview (Live Preview in Editor)
function renderPreview() {
    const previewContainer = document.getElementById('livePreview');
    previewContainer.innerHTML = renderDocument(true); // true = show edit controls
    
    // Render QR codes and charts after DOM is ready
    setTimeout(() => {
        renderQRCodes();
        renderCharts();
    }, 100);
}

// Render Full Document (For Modal Preview and PDF)
function renderFullDocument() {
    return renderDocument(false); // false = hide edit controls
}

// Main Render Function
function renderDocument(showControls = false) {
    const design = currentDocument.design;
    const colorClass = `color-${design.colorScheme}`;
    const fontClass = `font-size-${design.fontSize}`;
    
    let html = `
        <div class="preview-document ${colorClass} ${fontClass}" style="font-family: '${design.fontFamily}', sans-serif;">
            ${renderHeader()}
            ${renderContent(showControls)}
            ${renderFooter()}
        </div>
    `;
    
    return html;
}

// Render Header
function renderHeader() {
    const design = currentDocument.design;
    const headerClass = design.headerStyle === 'light' ? 'light' : 'basic';
    
    let logos = '';
    
    // Custom logo or default
    const mainLogo = currentDocument.customLogo || 'https://tahdiri.com/assets/img/jj.jpg';
    
    if (currentDocument.additionalLogo) {
        logos = `
            <div class="header-logos">
                <div class="header-logo">
                    <img src="${mainLogo}" alt="الشعار الرئيسي">
                </div>
                <div class="header-logo">
                    <img src="${currentDocument.additionalLogo}" alt="الشعار الإضافي">
                </div>
            </div>
        `;
    } else {
        logos = `
            <div class="header-logos">
                <div class="header-logo">
                    <img src="${mainLogo}" alt="الشعار">
                </div>
            </div>
        `;
    }
    
    return `
        <div class="document-header ${headerClass}">
            ${logos}
            ${currentDocument.title ? `<h1 class="document-title">${currentDocument.title}</h1>` : ''}
            ${schoolInfo.name ? `<h2 class="document-subtitle">${schoolInfo.name}</h2>` : ''}
            ${currentDocument.subtitle ? `<h3 class="document-subtitle">${currentDocument.subtitle}</h3>` : ''}
            ${currentDocument.date ? `<p class="document-date">${formatDateArabic(currentDocument.date)}</p>` : ''}
        </div>
    `;
}

// Render Content
function renderContent(showControls) {
    if (currentDocument.content.length === 0) {
        return `
            <div style="text-align: center; padding: 60px 20px; color: #7f8c8d;">
                <i class="fas fa-file-alt" style="font-size: 3rem; margin-bottom: 20px; opacity: 0.5;"></i>
                <p style="font-size: 1.2rem;">لا يوجد محتوى بعد. ابدأ بإضافة المحتوى من الأدوات على اليسار.</p>
            </div>
        `;
    }
    
    let html = '';
    
    currentDocument.content.forEach((element, index) => {
        const controls = showControls ? `
            <div class="element-controls">
                <button class="edit-element" onclick="editElement(${index})" title="تعديل">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="delete-element" onclick="deleteElement(${index})" title="حذف">
                    <i class="fas fa-trash"></i>
                </button>
                <button class="move-up" onclick="moveElementUp(${index})" title="تحريك لأعلى">
                    <i class="fas fa-arrow-up"></i>
                </button>
                <button class="move-down" onclick="moveElementDown(${index})" title="تحريك لأسفل">
                    <i class="fas fa-arrow-down"></i>
                </button>
            </div>
        ` : '';
        
        html += `
            <div class="content-element" data-index="${index}">
                ${controls}
                ${renderContentElement(element, index)}
            </div>
        `;
    });
    
    return html;
}

// Render Individual Content Element
function renderContentElement(element, index) {
    switch (element.type) {
        case 'heading':
            return `<h2 class="preview-heading">${element.text}</h2>`;
            
        case 'paragraph':
            return `<p class="preview-paragraph">${element.text}</p>`;
            
        case 'iconBoxes':
            return renderIconBoxes(element);
            
        case 'contentBoxes':
            return renderContentBoxes(element);
            
        case 'list':
            return renderList(element);
            
        case 'checkList':
            return renderCheckList(element);
            
        case 'checkmarks':
            return renderCheckmarks(element);
            
        case 'table':
            return renderTable(element);
            
        case 'image':
            return renderImage(element);
            
        case 'qr':
            return renderQRPlaceholder(element, index);
            
        case 'chart':
            return renderChartPlaceholder(element, index);
            
        default:
            return '<p>عنصر غير معروف</p>';
    }
}

// Render Icon Boxes
function renderIconBoxes(element) {
    const boxes = element.boxes.map(box => `
        <div class="icon-box">
            <i class="fas fa-${box.icon}"></i>
            <h4>${box.title}</h4>
            <p>${box.content}</p>
        </div>
    `).join('');
    
    return `<div class="preview-icon-boxes">${boxes}</div>`;
}

// Render Content Boxes
function renderContentBoxes(element) {
    const boxes = element.boxes.map(box => `
        <div class="content-box">
            <h4>${box.title}</h4>
            <p>${box.content}</p>
        </div>
    `).join('');
    
    return `<div class="preview-content-boxes">${boxes}</div>`;
}

// Render List
function renderList(element) {
    const tag = element.ordered ? 'ol' : 'ul';
    const className = element.ordered ? 'ordered' : 'unordered';
    const items = element.items.map(item => `<li>${item}</li>`).join('');
    
    return `<${tag} class="preview-list ${className}">${items}</${tag}>`;
}

// Render Check List
function renderCheckList(element) {
    const items = element.items.map(item => {
        const icon = item.checked ? 'check-square' : 'square';
        const color = item.checked ? 'green' : 'gray';
        return `
            <li>
                <i class="fas fa-${icon}" style="color: ${color};"></i>
                <span>${item.text}</span>
            </li>
        `;
    }).join('');
    
    return `<ul class="preview-checklist">${items}</ul>`;
}

// Render Checkmarks
function renderCheckmarks(element) {
    const items = element.items.map(item => `
        <li>
            <i class="fas fa-check" style="color: green;"></i>
            <span>${item}</span>
        </li>
    `).join('');
    
    return `<ul class="preview-checklist">${items}</ul>`;
}

// Render Table
function renderTable(element) {
    const headers = element.headers.map(h => `<th>${h}</th>`).join('');
    const rows = element.rows.map(row => {
        const cells = row.map(cell => `<td>${cell}</td>`).join('');
        return `<tr>${cells}</tr>`;
    }).join('');
    
    return `
        <table class="preview-table">
            <thead><tr>${headers}</tr></thead>
            <tbody>${rows}</tbody>
        </table>
    `;
}

// Render Image
function renderImage(element) {
    return `
        <div class="preview-image-container">
            <img src="${element.src}" alt="${element.alt || 'صورة'}">
        </div>
    `;
}

// Render QR Placeholder
function renderQRPlaceholder(element, index) {
    return `
        <div class="preview-qr">
            <div id="qr-${index}" class="qr-code"></div>
            <p style="margin-top: 10px; color: #7f8c8d; font-size: 0.9rem;">${element.text}</p>
        </div>
    `;
}

// Render Chart Placeholder
function renderChartPlaceholder(element, index) {
    return `
        <div class="preview-chart">
            <canvas id="chart-${index}" width="400" height="200"></canvas>
        </div>
    `;
}

// Render QR Codes (After DOM is ready)
function renderQRCodes() {
    currentDocument.content.forEach((element, index) => {
        if (element.type === 'qr') {
            const container = document.getElementById(`qr-${index}`);
            if (container) {
                container.innerHTML = ''; // Clear previous
                new QRCode(container, {
                    text: element.text,
                    width: 200,
                    height: 200
                });
            }
        }
    });
}

// Render Charts (After DOM is ready)
function renderCharts() {
    currentDocument.content.forEach((element, index) => {
        if (element.type === 'chart') {
            const canvas = document.getElementById(`chart-${index}`);
            if (canvas) {
                const ctx = canvas.getContext('2d');
                
                // Destroy previous chart if exists
                if (canvas.chart) {
                    canvas.chart.destroy();
                }
                
                canvas.chart = new Chart(ctx, {
                    type: element.chartType,
                    data: {
                        labels: element.labels,
                        datasets: [{
                            label: element.label,
                            data: element.data,
                            backgroundColor: [
                                'rgba(52, 152, 219, 0.6)',
                                'rgba(46, 204, 113, 0.6)',
                                'rgba(155, 89, 182, 0.6)',
                                'rgba(241, 196, 15, 0.6)',
                                'rgba(231, 76, 60, 0.6)',
                                'rgba(26, 188, 156, 0.6)'
                            ],
                            borderColor: [
                                'rgba(52, 152, 219, 1)',
                                'rgba(46, 204, 113, 1)',
                                'rgba(155, 89, 182, 1)',
                                'rgba(241, 196, 15, 1)',
                                'rgba(231, 76, 60, 1)',
                                'rgba(26, 188, 156, 1)'
                            ],
                            borderWidth: 2
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: true,
                        plugins: {
                            legend: {
                                display: true,
                                position: 'top'
                            }
                        },
                        scales: element.chartType !== 'pie' && element.chartType !== 'doughnut' ? {
                            y: {
                                beginAtZero: true
                            }
                        } : {}
                    }
                });
            }
        }
    });
}

// Render Footer
function renderFooter() {
    if (!schoolInfo) return '';
    
    return `
        <div class="document-footer">
            <div class="signature-block">
                <div class="signature-title">${schoolInfo.signature1Title || ''}</div>
                <div class="signature-line">${schoolInfo.signature1Name || ''}</div>
            </div>
            <div class="signature-block">
                <div class="signature-title">${schoolInfo.signature2Title || ''}</div>
                <div class="signature-line">${schoolInfo.signature2Name || ''}</div>
            </div>
        </div>
    `;
}

// Format Date in Arabic
function formatDateArabic(dateString) {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
    return date.toLocaleDateString('ar-SA', options);
}
