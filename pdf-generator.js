// ===== PDF Generator using html2canvas and jsPDF =====

// Load jsPDF library
const script = document.createElement('script');
script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
document.head.appendChild(script);

// Load html2canvas library
const script2 = document.createElement('script');
script2.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
document.head.appendChild(script2);

// Generate PDF
async function generatePDF(openInNewTab = false) {
    try {
        // Show loading message
        showNotification('جاري إنشاء ملف PDF...', 'info');
        
        // Create a temporary container for PDF generation
        const container = document.createElement('div');
        container.style.cssText = `
            position: fixed;
            left: -9999px;
            top: 0;
            width: 210mm;
            background: white;
            padding: 20mm;
            font-family: '${currentDocument.design.fontFamily}', sans-serif;
        `;
        document.body.appendChild(container);
        
        // Render document in container
        container.innerHTML = renderFullDocument();
        
        // Wait for images to load
        await waitForImages(container);
        
        // Render QR codes and charts in the temporary container
        await new Promise(resolve => {
            setTimeout(() => {
                renderQRCodesInContainer(container);
                renderChartsInContainer(container);
                setTimeout(resolve, 500);
            }, 200);
        });
        
        // Generate PDF using html2canvas and jsPDF
        const canvas = await html2canvas(container, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
        });
        
        // Remove temporary container
        document.body.removeChild(container);
        
        // Create PDF
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });
        
        const imgData = canvas.toDataURL('image/png');
        const imgWidth = 210; // A4 width in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        let position = 0;
        const pageHeight = 297; // A4 height in mm
        
        // Add first page
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        
        // Add additional pages if content is long
        let heightLeft = imgHeight - pageHeight;
        
        while (heightLeft > 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }
        
        // Generate filename
        const filename = `${currentDocument.title || 'مستند'}_${new Date().getTime()}.pdf`;
        
        if (openInNewTab) {
            // Open in new tab
            const pdfBlob = pdf.output('blob');
            const url = URL.createObjectURL(pdfBlob);
            window.open(url, '_blank');
            showNotification('تم فتح PDF في نافذة جديدة', 'success');
        } else {
            // Download
            pdf.save(filename);
            showNotification('تم تحميل PDF بنجاح', 'success');
        }
        
    } catch (error) {
        console.error('خطأ في إنشاء PDF:', error);
        showNotification('حدث خطأ أثناء إنشاء PDF', 'error');
    }
}

// Wait for all images to load
function waitForImages(container) {
    return new Promise((resolve) => {
        const images = container.getElementsByTagName('img');
        if (images.length === 0) {
            resolve();
            return;
        }
        
        let loadedCount = 0;
        const totalImages = images.length;
        
        Array.from(images).forEach(img => {
            if (img.complete) {
                loadedCount++;
                if (loadedCount === totalImages) {
                    resolve();
                }
            } else {
                img.onload = () => {
                    loadedCount++;
                    if (loadedCount === totalImages) {
                        resolve();
                    }
                };
                img.onerror = () => {
                    loadedCount++;
                    if (loadedCount === totalImages) {
                        resolve();
                    }
                };
            }
        });
    });
}

// Render QR codes in temporary container
function renderQRCodesInContainer(container) {
    const elements = container.querySelectorAll('.qr-code');
    let index = 0;
    
    currentDocument.content.forEach((element) => {
        if (element.type === 'qr') {
            const qrContainer = elements[index];
            if (qrContainer) {
                qrContainer.innerHTML = '';
                new QRCode(qrContainer, {
                    text: element.text,
                    width: 200,
                    height: 200
                });
            }
            index++;
        }
    });
}

// Render charts in temporary container
function renderChartsInContainer(container) {
    const canvases = container.querySelectorAll('canvas[id^="chart-"]');
    let index = 0;
    
    currentDocument.content.forEach((element) => {
        if (element.type === 'chart') {
            const canvas = canvases[index];
            if (canvas) {
                const ctx = canvas.getContext('2d');
                
                new Chart(ctx, {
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
                        responsive: false,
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
            index++;
        }
    });
}

// Alternative: Simple PDF generation (text-based)
async function generateSimplePDF() {
    try {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });
        
        // Add Arabic font support (if available)
        let y = 20;
        const margin = 20;
        const maxWidth = 170;
        
        // Title
        pdf.setFontSize(20);
        pdf.text(currentDocument.title || 'مستند', 105, y, { align: 'center' });
        y += 15;
        
        // Subtitle
        if (currentDocument.subtitle) {
            pdf.setFontSize(14);
            pdf.text(currentDocument.subtitle, 105, y, { align: 'center' });
            y += 10;
        }
        
        // School name
        if (schoolInfo && schoolInfo.name) {
            pdf.setFontSize(12);
            pdf.text(schoolInfo.name, 105, y, { align: 'center' });
            y += 10;
        }
        
        y += 10;
        
        // Content
        pdf.setFontSize(12);
        
        currentDocument.content.forEach(element => {
            if (y > 270) {
                pdf.addPage();
                y = 20;
            }
            
            switch (element.type) {
                case 'heading':
                    pdf.setFontSize(16);
                    pdf.text(element.text, margin, y);
                    pdf.setFontSize(12);
                    y += 10;
                    break;
                    
                case 'paragraph':
                    const lines = pdf.splitTextToSize(element.text, maxWidth);
                    pdf.text(lines, margin, y);
                    y += lines.length * 7;
                    break;
                    
                case 'list':
                    element.items.forEach((item, i) => {
                        const prefix = element.ordered ? `${i + 1}. ` : '• ';
                        pdf.text(prefix + item, margin, y);
                        y += 7;
                    });
                    break;
            }
            
            y += 5;
        });
        
        // Signatures
        if (y > 230) {
            pdf.addPage();
            y = 20;
        }
        
        y = 260;
        
        if (schoolInfo) {
            pdf.text(schoolInfo.signature1Title || '', 40, y);
            pdf.text(schoolInfo.signature2Title || '', 140, y);
            y += 10;
            pdf.text(schoolInfo.signature1Name || '', 40, y);
            pdf.text(schoolInfo.signature2Name || '', 140, y);
        }
        
        // Save
        const filename = `${currentDocument.title || 'مستند'}_${new Date().getTime()}.pdf`;
        pdf.save(filename);
        
        showNotification('تم تحميل PDF بنجاح', 'success');
        
    } catch (error) {
        console.error('خطأ في إنشاء PDF:', error);
        showNotification('حدث خطأ أثناء إنشاء PDF', 'error');
    }
}
