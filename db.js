// ===== IndexedDB Manager =====

const DB_NAME = 'ReportsDB';
const DB_VERSION = 1;
let db = null;

// Initialize Database
function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        
        request.onerror = () => {
            console.error('فشل في فتح قاعدة البيانات');
            reject(request.error);
        };
        
        request.onsuccess = () => {
            db = request.result;
            console.log('تم فتح قاعدة البيانات بنجاح');
            resolve(db);
        };
        
        request.onupgradeneeded = (event) => {
            db = event.target.result;
            
            // Create Documents Store
            if (!db.objectStoreNames.contains('documents')) {
                const documentsStore = db.createObjectStore('documents', { keyPath: 'id' });
                documentsStore.createIndex('title', 'title', { unique: false });
                documentsStore.createIndex('createdAt', 'createdAt', { unique: false });
            }
            
            // Create School Info Store
            if (!db.objectStoreNames.contains('schoolInfo')) {
                db.createObjectStore('schoolInfo', { keyPath: 'id' });
            }
            
            console.log('تم إنشاء قاعدة البيانات');
        };
    });
}

// ===== School Info Functions =====

// Save School Info
function saveSchoolInfo(data) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['schoolInfo'], 'readwrite');
        const store = transaction.objectStore('schoolInfo');
        
        const schoolData = {
            id: 1,
            name: data.name,
            signature1Title: data.signature1Title,
            signature1Name: data.signature1Name,
            signature2Title: data.signature2Title,
            signature2Name: data.signature2Name,
            logo: data.logo || null,
            additionalLogo: data.additionalLogo || null,
            updatedAt: Date.now()
        };
        
        const request = store.put(schoolData);
        
        request.onsuccess = () => {
            console.log('تم حفظ معلومات المدرسة');
            resolve(schoolData);
        };
        
        request.onerror = () => {
            console.error('فشل في حفظ معلومات المدرسة');
            reject(request.error);
        };
    });
}

// Get School Info
function getSchoolInfo() {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['schoolInfo'], 'readonly');
        const store = transaction.objectStore('schoolInfo');
        const request = store.get(1);
        
        request.onsuccess = () => {
            resolve(request.result || null);
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

// ===== Documents Functions =====

// Save Document
function saveDocument(data) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['documents'], 'readwrite');
        const store = transaction.objectStore('documents');
        
        const document = {
            id: data.id || Date.now(),
            title: data.title,
            subtitle: data.subtitle || '',
            date: data.date || '',
            design: data.design || {},
            content: data.content || [],
            createdAt: data.createdAt || Date.now(),
            updatedAt: Date.now()
        };
        
        const request = store.put(document);
        
        request.onsuccess = () => {
            console.log('تم حفظ المستند');
            resolve(document);
        };
        
        request.onerror = () => {
            console.error('فشل في حفظ المستند');
            reject(request.error);
        };
    });
}

// Get All Documents
function getAllDocuments() {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['documents'], 'readonly');
        const store = transaction.objectStore('documents');
        const request = store.getAll();
        
        request.onsuccess = () => {
            resolve(request.result || []);
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

// Get Document by ID
function getDocument(id) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['documents'], 'readonly');
        const store = transaction.objectStore('documents');
        const request = store.get(id);
        
        request.onsuccess = () => {
            resolve(request.result || null);
        };
        
        request.onerror = () => {
            reject(request.error);
        };
    });
}

// Delete Document
function deleteDocument(id) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['documents'], 'readwrite');
        const store = transaction.objectStore('documents');
        const request = store.delete(id);
        
        request.onsuccess = () => {
            console.log('تم حذف المستند');
            resolve(true);
        };
        
        request.onerror = () => {
            console.error('فشل في حذف المستند');
            reject(request.error);
        };
    });
}

// Delete All Documents
function deleteAllDocuments() {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['documents'], 'readwrite');
        const store = transaction.objectStore('documents');
        const request = store.clear();
        
        request.onsuccess = () => {
            console.log('تم حذف جميع المستندات');
            resolve(true);
        };
        
        request.onerror = () => {
            console.error('فشل في حذف المستندات');
            reject(request.error);
        };
    });
}

// Export All Data (for backup)
function exportAllData() {
    return new Promise(async (resolve, reject) => {
        try {
            const documents = await getAllDocuments();
            const schoolInfo = await getSchoolInfo();
            
            const data = {
                documents,
                schoolInfo,
                exportedAt: Date.now()
            };
            
            resolve(data);
        } catch (error) {
            reject(error);
        }
    });
}

// Import Data (for restore)
function importData(data) {
    return new Promise(async (resolve, reject) => {
        try {
            // Import School Info
            if (data.schoolInfo) {
                await saveSchoolInfo(data.schoolInfo);
            }
            
            // Import Documents
            if (data.documents && Array.isArray(data.documents)) {
                for (const doc of data.documents) {
                    await saveDocument(doc);
                }
            }
            
            resolve(true);
        } catch (error) {
            reject(error);
        }
    });
}
