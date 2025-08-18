// نظام رفع ملفات الدروس - ملف JavaScript
let currentLanguage = 'ar';
let lessons = [];
let currentLessonId = null;
let db = null;

// بيانات المواد حسب السنة والفصل
const modulesData = {
    1: { // السنة الأولى
        1: { // الفصل الأول
            'math': { ar: 'الرياضيات', fr: 'Mathématiques' },
            'arabic': { ar: 'اللغة العربية', fr: 'Langue arabe' },
            'french': { ar: 'اللغة الفرنسية', fr: 'Langue française' },
            'science': { ar: 'العلوم', fr: 'Sciences' },
            'history': { ar: 'التاريخ والجغرافيا', fr: 'Histoire et Géographie' },
            'education': { ar: 'ديداكتيك النشاط العلمي', fr: 'Didactique de l\'éveil scientifique' },
            'art': { ar: 'التربية الفنية', fr: 'Éducation artistique' },
            'sport': { ar: 'التربية البدنية', fr: 'Éducation physique' }
        },
        2: { // الفصل الثاني
            'math': { ar: 'الرياضيات', fr: 'Mathématiques' },
            'arabic': { ar: 'اللغة العربية', fr: 'Langue arabe' },
            'french': { ar: 'اللغة الفرنسية', fr: 'Langue française' },
            'science': { ar: 'العلوم', fr: 'Sciences' },
            'history': { ar: 'التاريخ والجغرافيا', fr: 'Histoire et Géographie' },
            'education': { ar: 'ديداكتيك النشاط العلمي', fr: 'Didactique de l\'éveil scientifique' },
            'art': { ar: 'التربية الفنية', fr: 'Éducation artistique' },
            'sport': { ar: 'التربية البدنية', fr: 'Éducation physique' }
        }
    },
    2: { // السنة الثانية
        1: {
            'math': { ar: 'الرياضيات', fr: 'Mathématiques' },
            'arabic': { ar: 'اللغة العربية', fr: 'Langue arabe' },
            'french': { ar: 'اللغة الفرنسية', fr: 'Langue française' },
            'science': { ar: 'العلوم', fr: 'Sciences' },
            'history': { ar: 'التاريخ والجغرافيا', fr: 'Histoire et Géographie' },
            'education': { ar: 'ديداكتيك النشاط العلمي', fr: 'Didactique de l\'éveil scientifique' },
            'art': { ar: 'التربية الفنية', fr: 'Éducation artistique' },
            'sport': { ar: 'التربية البدنية', fr: 'Éducation physique' }
        },
        2: {
            'math': { ar: 'الرياضيات', fr: 'Mathématiques' },
            'arabic': { ar: 'اللغة العربية', fr: 'Langue arabe' },
            'french': { ar: 'اللغة الفرنسية', fr: 'Langue française' },
            'science': { ar: 'العلوم', fr: 'Sciences' },
            'history': { ar: 'التاريخ والجغرافيا', fr: 'Histoire et Géographie' },
            'education': { ar: 'ديداكتيك النشاط العلمي', fr: 'Didactique de l\'éveil scientifique' },
            'art': { ar: 'التربية الفنية', fr: 'Éducation artistique' },
            'sport': { ar: 'التربية البدنية', fr: 'Éducation physique' }
        }
    },
    3: { // السنة الثالثة
        1: {
            'math': { ar: 'الرياضيات', fr: 'Mathématiques' },
            'arabic': { ar: 'اللغة العربية', fr: 'Langue arabe' },
            'french': { ar: 'اللغة الفرنسية', fr: 'Langue française' },
            'science': { ar: 'العلوم', fr: 'Sciences' },
            'history': { ar: 'التاريخ والجغرافيا', fr: 'Histoire et Géographie' },
            'education': { ar: 'ديداكتيك النشاط العلمي', fr: 'Didactique de l\'éveil scientifique' }
        },
        2: {
            'math': { ar: 'الرياضيات', fr: 'Mathématiques' },
            'arabic': { ar: 'اللغة العربية', fr: 'Langue arabe' },
            'french': { ar: 'اللغة الفرنسية', fr: 'Langue française' },
            'science': { ar: 'العلوم', fr: 'Sciences' },
            'history': { ar: 'التاريخ والجغرافيا', fr: 'Histoire et Géographie' },
            'education': { ar: 'ديداكتيك النشاط العلمي', fr: 'Didactique de l\'éveil scientifique' }
        }
    }
};

// تهيئة قاعدة البيانات
function initDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('EducationalSiteDB', 1);
        
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
            db = request.result;
            resolve(db);
        };
        
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            
            // إنشاء جدول الدروس
            if (!db.objectStoreNames.contains('lessons')) {
                const lessonsStore = db.createObjectStore('lessons', { keyPath: 'id' });
                lessonsStore.createIndex('title', 'title', { unique: false });
                lessonsStore.createIndex('year', 'year', { unique: false });
                lessonsStore.createIndex('semester', 'semester', { unique: false });
                lessonsStore.createIndex('module', 'module', { unique: false });
            }
            
            // إنشاء جدول المستخدمين
            if (!db.objectStoreNames.contains('users')) {
                const usersStore = db.createObjectStore('users', { keyPath: 'id' });
                usersStore.createIndex('username', 'username', { unique: true });
            }
        };
    });
}

// تهيئة الصفحة
document.addEventListener('DOMContentLoaded', async function() {
    try {
        // تهيئة قاعدة البيانات
        await initDatabase();
        
        // التحقق من تسجيل الدخول أولاً
        checkLoginStatus();
        
        initializePage();
        setupEventListeners();
        loadLessons();
        updateStats();
        updateLessonsTable();
        updateUserInfo();
        
        console.log('تم تهيئة قاعدة البيانات بنجاح');
    } catch (error) {
        console.error('خطأ في تهيئة قاعدة البيانات:', error);
        // استخدام localStorage كبديل
        useLocalStorageFallback();
    }
});

// استخدام localStorage كبديل
function useLocalStorageFallback() {
    console.log('استخدام localStorage كبديل');
    loadLessonsFromLocalStorage();
    updateStats();
    updateLessonsTable();
}

// التحقق من حالة تسجيل الدخول
function checkLoginStatus() {
    // محاولة استخدام IndexedDB أولاً
    if (db) {
        const transaction = db.transaction(['users'], 'readonly');
        const store = transaction.objectStore('users');
        const request = store.get('currentUser');
        
        request.onsuccess = function() {
            if (request.result && request.result.isLoggedIn) {
                // المستخدم مسجل دخول
                console.log('المستخدم مسجل دخول من IndexedDB');
            } else {
                // التحقق من sessionStorage كبديل
                const isLoggedIn = sessionStorage.getItem('adminLoggedIn');
                if (isLoggedIn !== 'true') {
                    window.location.href = 'login.html';
                }
            }
        };
        
        request.onerror = function() {
            // استخدام sessionStorage كبديل
            const isLoggedIn = sessionStorage.getItem('adminLoggedIn');
            if (isLoggedIn !== 'true') {
                window.location.href = 'login.html';
            }
        };
    } else {
        // استخدام sessionStorage كبديل
        const isLoggedIn = sessionStorage.getItem('adminLoggedIn');
        if (isLoggedIn !== 'true') {
            window.location.href = 'login.html';
        }
    }
}

// تهيئة الصفحة
function initializePage() {
    updateLanguageTexts();
    populateSemesterSelect();
    populateModuleSelect();
    setupFileUpload();
    populateFilterOptions();
}

// إعداد مستمعي الأحداث
function setupEventListeners() {
    // نموذج إضافة درس جديد
    const addLessonForm = document.getElementById('add-lesson-form');
    if (addLessonForm) {
        addLessonForm.addEventListener('submit', handleAddLesson);
    }
    
    // تغيير السنة
    const yearSelect = document.getElementById('lesson-year');
    if (yearSelect) {
        yearSelect.addEventListener('change', populateSemesterSelect);
    }
    
    // تغيير الفصل
    const semesterSelect = document.getElementById('lesson-semester');
    if (semesterSelect) {
        semesterSelect.addEventListener('change', populateModuleSelect);
    }
    
    // البحث
    const searchInput = document.getElementById('search-lessons');
    if (searchInput) {
        searchInput.addEventListener('input', handleSearch);
    }
    
    // الفلاتر
    const filterYear = document.getElementById('filter-year');
    const filterSemester = document.getElementById('filter-semester');
    const filterModule = document.getElementById('filter-module');
    
    if (filterYear) filterYear.addEventListener('change', applyFilters);
    if (filterSemester) filterSemester.addEventListener('change', applyFilters);
    if (filterModule) filterModule.addEventListener('change', applyFilters);
    
    // مسح الفلاتر
    const clearFiltersBtn = document.querySelector('.clear-filters');
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', clearAllFilters);
    }
}

// تحديث معلومات المستخدم
function updateUserInfo() {
    const username = sessionStorage.getItem('adminUsername') || 'المسؤول';
    
    // إضافة معلومات المستخدم في الهيدر
    const headerActions = document.querySelector('.header-actions');
    if (headerActions) {
        // إزالة معلومات المستخدم السابقة إذا وجدت
        const existingUserInfo = headerActions.querySelector('.user-info');
        if (existingUserInfo) {
            existingUserInfo.remove();
        }
        
        const userInfo = document.createElement('div');
        userInfo.className = 'user-info';
        userInfo.innerHTML = `
            <span class="user-name">👤 ${username}</span>
            <button class="logout-btn" onclick="logout()" data-ar="تسجيل الخروج" data-fr="Déconnexion">تسجيل الخروج</button>
        `;
        
        // إدراج معلومات المستخدم قبل أزرار اللغة والعودة
        headerActions.insertBefore(userInfo, headerActions.firstChild);
    }
}

// تسجيل الخروج
function logout() {
    // مسح بيانات الجلسة
    sessionStorage.removeItem('adminLoggedIn');
    sessionStorage.removeItem('adminUsername');
    sessionStorage.removeItem('loginTime');
    
    // مسح من IndexedDB إذا كان متاحاً
    if (db) {
        try {
            const transaction = db.transaction(['users'], 'readwrite');
            const store = transaction.objectStore('users');
            store.delete('currentUser');
        } catch (error) {
            console.log('خطأ في مسح بيانات المستخدم من IndexedDB:', error);
        }
    }
    
    // توجيه إلى صفحة تسجيل الدخول
    window.location.href = 'login.html';
}

// ملء قائمة الفصول
function populateSemesterSelect() {
    const yearSelect = document.getElementById('lesson-year');
    const semesterSelect = document.getElementById('lesson-semester');
    
    if (!yearSelect || !semesterSelect) return;
    
    const selectedYear = yearSelect.value;
    semesterSelect.innerHTML = '<option value="" data-ar="اختر الفصل" data-fr="Choisir le semestre">اختر الفصل</option>';
    
    if (selectedYear) {
        const semesters = modulesData[selectedYear];
        if (semesters) {
            Object.keys(semesters).forEach(semester => {
                const option = document.createElement('option');
                option.value = semester;
                option.textContent = semester === '1' ? 'الفصل الأول' : 'الفصل الثاني';
                option.setAttribute('data-ar', semester === '1' ? 'الفصل الأول' : 'الفصل الثاني');
                option.setAttribute('data-fr', semester === '1' ? 'Premier semestre' : 'Deuxième semestre');
                semesterSelect.appendChild(option);
            });
        }
    }
    
    populateModuleSelect();
}

// ملء قائمة المواد
function populateModuleSelect() {
    const yearSelect = document.getElementById('lesson-year');
    const semesterSelect = document.getElementById('lesson-semester');
    const moduleSelect = document.getElementById('lesson-module');
    
    if (!yearSelect || !semesterSelect || !moduleSelect) return;
    
    const selectedYear = yearSelect.value;
    const selectedSemester = semesterSelect.value;
    
    moduleSelect.innerHTML = '<option value="" data-ar="اختر المادة" data-fr="Choisir la matière">اختر المادة</option>';
    
    if (selectedYear && selectedSemester) {
        const modules = modulesData[selectedYear][selectedSemester];
        if (modules) {
            Object.entries(modules).forEach(([key, names]) => {
                const option = document.createElement('option');
                option.value = key;
                option.textContent = names[currentLanguage];
                option.setAttribute('data-ar', names.ar);
                option.setAttribute('data-fr', names.fr);
                moduleSelect.appendChild(option);
            });
        }
    }
}

// ملء خيارات الفلاتر
function populateFilterOptions() {
    // فلتر السنة
    const filterYear = document.getElementById('filter-year');
    if (filterYear) {
        filterYear.innerHTML = '<option value="" data-ar="السنة" data-fr="Année">السنة</option>';
        Object.keys(modulesData).forEach(year => {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year === '1' ? 'السنة الأولى' : year === '2' ? 'السنة الثانية' : 'السنة الثالثة';
            filterYear.appendChild(option);
        });
    }
    
    // فلتر الفصل
    const filterSemester = document.getElementById('filter-semester');
    if (filterSemester) {
        filterSemester.innerHTML = '<option value="" data-ar="الفصل" data-fr="Semestre">الفصل</option>';
        const option1 = document.createElement('option');
        option1.value = '1';
        option1.textContent = 'الفصل الأول';
        filterSemester.appendChild(option1);
        
        const option2 = document.createElement('option');
        option2.value = '2';
        option2.textContent = 'الفصل الثاني';
        filterSemester.appendChild(option2);
    }
    
    // فلتر المادة
    const filterModule = document.getElementById('filter-module');
    if (filterModule) {
        filterModule.innerHTML = '<option value="" data-ar="المادة" data-fr="Matière">المادة</option>';
        const allModules = ['math', 'arabic', 'french', 'science', 'history', 'education', 'art', 'sport'];
        allModules.forEach(module => {
            const option = document.createElement('option');
            option.value = module;
            option.textContent = modulesData[1][1][module] ? modulesData[1][1][module][currentLanguage] : module;
            filterModule.appendChild(option);
        });
    }
}

// إعداد منطقة رفع الملفات
function setupFileUpload() {
    const fileInput = document.getElementById('lesson-file');
    const fileInfo = document.getElementById('file-info');
    const uploadArea = document.querySelector('.file-upload-area');
    
    if (!fileInput || !fileInfo || !uploadArea) return;
    
    // تغيير الملف
    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            updateFileInfo(file);
            uploadArea.classList.add('file-selected');
        }
    });
    
    // سحب وإفلات
    uploadArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', function(e) {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', function(e) {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            fileInput.files = files;
            updateFileInfo(files[0]);
            uploadArea.classList.add('file-selected');
        }
    });
}

// تحديث معلومات الملف
function updateFileInfo(file) {
    const fileInfo = document.getElementById('file-info');
    if (!fileInfo) return;
    
    const fileSize = (file.size / 1024 / 1024).toFixed(2);
    const fileType = getFileTypeName(file.name.split('.').pop());
    
    fileInfo.innerHTML = `
        <span>${file.name}</span>
        <small>${fileType} - ${fileSize} MB</small>
    `;
}

// الحصول على اسم نوع الملف
function getFileTypeName(extension) {
    const types = {
        'pdf': { ar: 'PDF', fr: 'PDF' },
        'docx': { ar: 'Word (DOCX)', fr: 'Word (DOCX)' },
        'pptx': { ar: 'PowerPoint (PPTX)', fr: 'PowerPoint (PPTX)' },
        'mp4': { ar: 'فيديو (MP4)', fr: 'Vidéo (MP4)' },
        'mp3': { ar: 'صوت (MP3)', fr: 'Audio (MP3)' },
        'zip': { ar: 'أرشيف (ZIP)', fr: 'Archive (ZIP)' },
        'rar': { ar: 'أرشيف (RAR)', fr: 'Archive (RAR)' }
    };
    
    const ext = extension.toLowerCase();
    if (types[ext]) {
        return types[ext][currentLanguage] || types[ext]['ar'];
    }
    return ext.toUpperCase();
}

// معالجة إضافة درس جديد
async function handleAddLesson(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const lessonData = {
        id: Date.now().toString(),
        title: formData.get('title'),
        year: parseInt(formData.get('year')),
        semester: parseInt(formData.get('semester')),
        module: formData.get('module'),
        description: formData.get('description'),
        fileName: formData.get('file').name || 'ملف من Google Drive',
        fileSize: formData.get('file').size ? (formData.get('file').size / 1024 / 1024).toFixed(2) : '0',
        fileType: formData.get('file').name ? getFileTypeName(formData.get('file').name.split('.').pop()) : 'رابط خارجي',
        uploadDate: new Date().toISOString(),
        fileUrl: '#',
        driveLink: formData.get('drive-link') || null,
        downloads: 0
    };
    
    // معالجة رابط Google Drive
    if (lessonData.driveLink) {
        lessonData.fileUrl = convertGoogleDriveLink(lessonData.driveLink);
        lessonData.fileType = getFileTypeFromDriveLink(lessonData.driveLink);
        lessonData.fileName = 'ملف من Google Drive';
        lessonData.fileSize = 'رابط مباشر';
    }
    
    try {
        // إضافة الدرس
        lessons.push(lessonData);
        
        // حفظ في قاعدة البيانات
        await saveLessons();
        
        // تحديث الواجهة
        updateLessonsTable();
        updateStats();
        
        // إعادة تعيين النموذج
        e.target.reset();
        document.querySelector('.file-upload-area').classList.remove('file-selected');
        document.getElementById('file-info').innerHTML = `
            <span data-ar="اسحب الملف هنا أو اضغط للاختيار" data-fr="Glissez le fichier ici ou cliquez pour choisir">اسحب الملف هنا أو اضغط للاختيار</span>
            <small data-ar="يدعم: PDF, Word, PowerPoint, فيديو, صوت, أرشيف" data-fr="Supporte: PDF, Word, PowerPoint, vidéo, audio, archive">يدعم: PDF, Word, PowerPoint, فيديو, صوت, أرشيف</small>
        `;
        
        // رسالة نجاح
        showMessage('تم إضافة الدرس بنجاح!', 'success');
        
        console.log('تم حفظ الدرس بنجاح:', lessonData);
    } catch (error) {
        console.error('خطأ في حفظ الدرس:', error);
        showMessage('خطأ في حفظ الدرس. يرجى المحاولة مرة أخرى.', 'error');
    }
}

// تحويل رابط Google Drive إلى رابط مباشر
function convertGoogleDriveLink(originalLink) {
    // رابط Google Drive العادي: https://drive.google.com/file/d/FILE_ID/view
    // رابط مباشر: https://drive.google.com/uc?export=download&id=FILE_ID
    
    if (originalLink.includes('drive.google.com/file/d/')) {
        const fileId = originalLink.match(/\/file\/d\/([a-zA-Z0-9-_]+)/);
        if (fileId && fileId[1]) {
            return `https://drive.google.com/uc?export=download&id=${fileId[1]}`;
        }
    }
    
    // إذا كان الرابط بالفعل مباشر
    if (originalLink.includes('uc?export=download')) {
        return originalLink;
    }
    
    return originalLink;
}

// تحديد نوع الملف من رابط Google Drive
function getFileTypeFromDriveLink(link) {
    const url = link.toLowerCase();
    
    if (url.includes('.pdf')) return 'PDF';
    if (url.includes('.docx') || url.includes('.doc')) return 'Word (DOCX)';
    if (url.includes('.pptx') || url.includes('.ppt')) return 'PowerPoint (PPTX)';
    if (url.includes('.mp4')) return 'فيديو (MP4)';
    if (url.includes('.mp3')) return 'صوت (MP3)';
    if (url.includes('.jpg') || url.includes('.jpeg') || url.includes('.png')) return 'صورة';
    if (url.includes('.zip')) return 'أرشيف (ZIP)';
    if (url.includes('.rar')) return 'أرشيف (RAR)';
    
    return 'ملف من Google Drive';
}

// تحديث جدول الدروس
function updateLessonsTable(filteredLessons = null) {
    const tbody = document.getElementById('lessons-table-body');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    const lessonsToShow = filteredLessons || lessons;
    
    if (lessonsToShow.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 40px; color: var(--text-secondary);">
                    ${currentLanguage === 'ar' ? 'لا توجد دروس مضافة بعد' : 'Aucun cours ajouté pour le moment'}
                </td>
            </tr>
        `;
        return;
    }
    
    lessonsToShow.forEach(lesson => {
        const row = createLessonRow(lesson);
        tbody.appendChild(row);
    });
}

// إنشاء صف درس
function createLessonRow(lesson) {
    const row = document.createElement('tr');
    
    const yearName = lesson.year === 1 ? 'السنة الأولى' : lesson.year === 2 ? 'السنة الثانية' : 'السنة الثالثة';
    const semesterName = lesson.semester === 1 ? 'الفصل الأول' : 'الفصل الثاني';
    const moduleName = modulesData[lesson.year] && modulesData[lesson.year][lesson.semester] && modulesData[lesson.year][lesson.semester][lesson.module] 
        ? modulesData[lesson.year][lesson.semester][lesson.module][currentLanguage] 
        : lesson.module;
    
    row.innerHTML = `
        <td>${lesson.title}</td>
        <td>${yearName}</td>
        <td>${semesterName}</td>
        <td>${moduleName}</td>
        <td>${lesson.fileType}</td>
        <td>${formatDate(lesson.uploadDate)}</td>
        <td>
            <div class="action-buttons">
                <button class="btn-edit" onclick="editLesson('${lesson.id}')" data-ar="تعديل" data-fr="Modifier">تعديل</button>
                <button class="btn-delete" onclick="deleteLesson('${lesson.id}')" data-ar="حذف" data-fr="Supprimer">حذف</button>
            </div>
        </td>
    `;
    
    return row;
}

// تنسيق التاريخ
function formatDate(dateString) {
    const date = new Date(dateString);
    
    if (currentLanguage === 'ar') {
        const options = {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            calendar: 'gregory'
        };
        const dateStr = date.toLocaleDateString('ar-SA', options);
        return convertNumbersToArabicWords(dateStr);
    } else {
        const options = {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        const dateStr = date.toLocaleDateString('fr-FR', options);
        return convertNumbersToFrenchWords(dateStr);
    }
}

// تحويل الأرقام إلى كلمات عربية
function convertNumbersToArabicWords(dateStr) {
    const dayMatch = dateStr.match(/(\d+)/);
    if (dayMatch) {
        const day = parseInt(dayMatch[1]);
        const dayInWords = convertDayToArabicWords(day);
        dateStr = dateStr.replace(dayMatch[1], dayInWords);
    }
    
    const yearMatch = dateStr.match(/(\d{4})/);
    if (yearMatch) {
        const year = parseInt(yearMatch[1]);
        const yearInWords = convertYearToArabicWords(year);
        dateStr = dateStr.replace(yearMatch[1], yearInWords);
    }
    
    return dateStr;
}

// تحويل اليوم إلى كلمات عربية
function convertDayToArabicWords(day) {
    if (day === 1) return 'الأول';
    if (day === 2) return 'الثاني';
    if (day === 3) return 'الثالث';
    if (day === 4) return 'الرابع';
    if (day === 5) return 'الخامس';
    if (day === 6) return 'السادس';
    if (day === 7) return 'السابع';
    if (day === 8) return 'الثامن';
    if (day === 9) return 'التاسع';
    if (day === 10) return 'العاشر';
    if (day === 11) return 'الحادي عشر';
    if (day === 12) return 'الثاني عشر';
    if (day === 13) return 'الثالث عشر';
    if (day === 14) return 'الرابع عشر';
    if (day === 15) return 'الخامس عشر';
    if (day === 16) return 'السادس عشر';
    if (day === 17) return 'السابع عشر';
    if (day === 18) return 'الثامن عشر';
    if (day === 19) return 'التاسع عشر';
    if (day === 20) return 'العشرون';
    if (day === 21) return 'الحادي والعشرون';
    if (day === 22) return 'الثاني والعشرون';
    if (day === 23) return 'الثالث والعشرون';
    if (day === 24) return 'الرابع والعشرون';
    if (day === 25) return 'الخامس والعشرون';
    if (day === 26) return 'السادس والعشرون';
    if (day === 27) return 'السابع والعشرون';
    if (day === 28) return 'الثامن والعشرون';
    if (day === 29) return 'التاسع والعشرون';
    if (day === 30) return 'الثلاثون';
    if (day === 31) return 'الحادي والثلاثون';
    return day.toString();
}

// تحويل السنة إلى كلمات عربية
function convertYearToArabicWords(year) {
    if (year === 2024) return 'ألفين وأربعة وعشرون';
    if (year === 2025) return 'ألفين وخمسة وعشرون';
    if (year === 2026) return 'ألفين وستة وعشرون';
    return year.toString();
}

// تحويل الأرقام إلى كلمات فرنسية
function convertNumbersToFrenchWords(dateStr) {
    const dayMatch = dateStr.match(/(\d+)/);
    if (dayMatch) {
        const day = parseInt(dayMatch[1]);
        const dayInWords = convertDayToFrenchWords(day);
        dateStr = dateStr.replace(dayMatch[1], dayInWords);
    }
    
    const yearMatch = dateStr.match(/(\d{4})/);
    if (yearMatch) {
        const year = parseInt(yearMatch[1]);
        const yearInWords = convertYearToFrenchWords(year);
        dateStr = dateStr.replace(yearMatch[1], yearInWords);
    }
    
    return dateStr;
}

// تحويل اليوم إلى كلمات فرنسية
function convertDayToFrenchWords(day) {
    if (day === 1) return 'premier';
    if (day === 2) return 'deuxième';
    if (day === 3) return 'troisième';
    if (day === 4) return 'quatrième';
    if (day === 5) return 'cinquième';
    if (day === 6) return 'sixième';
    if (day === 7) return 'septième';
    if (day === 8) return 'huitième';
    if (day === 9) return 'neuvième';
    if (day === 10) return 'dixième';
    if (day === 11) return 'onzième';
    if (day === 12) return 'douzième';
    if (day === 13) return 'treizième';
    if (day === 14) return 'quatorzième';
    if (day === 15) return 'quinzième';
    if (day === 16) return 'seizième';
    if (day === 17) return 'dix-septième';
    if (day === 18) return 'dix-huitième';
    if (day === 19) return 'dix-neuvième';
    if (day === 20) return 'vingtième';
    if (day === 21) return 'vingt-et-unième';
    if (day === 22) return 'vingt-deuxième';
    if (day === 23) return 'vingt-troisième';
    if (day === 24) return 'vingt-quatrième';
    if (day === 25) return 'vingt-cinquième';
    if (day === 26) return 'vingt-sixième';
    if (day === 27) return 'vingt-septième';
    if (day === 28) return 'vingt-huitième';
    if (day === 29) return 'vingt-neuvième';
    if (day === 30) return 'trentième';
    if (day === 31) return 'trente-et-unième';
    return day.toString();
}

// تحويل السنة إلى كلمات فرنسية
function convertYearToFrenchWords(year) {
    if (year === 2024) return 'deux mille vingt-quatre';
    if (year === 2025) return 'deux mille vingt-cinq';
    if (year === 2026) return 'deux mille vingt-six';
    return year.toString();
}

// البحث في الدروس
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    const filteredLessons = lessons.filter(lesson => 
        lesson.title.toLowerCase().includes(searchTerm) ||
        (modulesData[lesson.year] && 
         modulesData[lesson.year][lesson.semester] && 
         modulesData[lesson.year][lesson.semester][lesson.module] &&
         modulesData[lesson.year][lesson.semester][lesson.module][currentLanguage].toLowerCase().includes(searchTerm))
    );
    
    updateLessonsTable(filteredLessons);
}

// تطبيق الفلاتر
function applyFilters() {
    const filterYear = document.getElementById('filter-year').value;
    const filterSemester = document.getElementById('filter-semester').value;
    const filterModule = document.getElementById('filter-module').value;
    
    let filteredLessons = lessons;
    
    if (filterYear) {
        filteredLessons = filteredLessons.filter(lesson => lesson.year.toString() === filterYear);
    }
    
    if (filterSemester) {
        filteredLessons = filteredLessons.filter(lesson => lesson.semester.toString() === filterSemester);
    }
    
    if (filterModule) {
        filteredLessons = filteredLessons.filter(lesson => lesson.module === filterModule);
    }
    
    updateLessonsTable(filteredLessons);
}

// مسح جميع الفلاتر
function clearAllFilters() {
    document.getElementById('filter-year').value = '';
    document.getElementById('filter-semester').value = '';
    document.getElementById('filter-module').value = '';
    
    updateLessonsTable(lessons);
}

// تعديل درس
function editLesson(lessonId) {
    const lesson = lessons.find(l => l.id === lessonId);
    if (!lesson) return;
    
    currentLessonId = lessonId;
    
    // ملء نموذج التعديل
    document.getElementById('lesson-title').value = lesson.title;
    document.getElementById('lesson-year').value = lesson.year;
    populateSemesterSelect();
    document.getElementById('lesson-semester').value = lesson.semester;
    populateModuleSelect();
    document.getElementById('lesson-module').value = lesson.module;
    document.getElementById('lesson-description').value = lesson.description;
    
    // فتح النافذة المنبثقة
    document.getElementById('edit-modal').style.display = 'block';
}

// حذف درس
function deleteLesson(lessonId) {
    currentLessonId = lessonId;
    document.getElementById('confirm-modal').style.display = 'block';
}

// تأكيد الحذف
async function confirmDelete() {
    if (currentLessonId) {
        lessons = lessons.filter(l => l.id !== currentLessonId);
        
        try {
            await saveLessons();
            updateLessonsTable();
            updateStats();
            showMessage('تم حذف الدرس بنجاح!', 'success');
        } catch (error) {
            console.error('خطأ في حذف الدرس:', error);
            showMessage('خطأ في حذف الدرس. يرجى المحاولة مرة أخرى.', 'error');
        }
    }
    
    closeConfirmModal();
}

// إغلاق نافذة التأكيد
function closeConfirmModal() {
    document.getElementById('confirm-modal').style.display = 'none';
    currentLessonId = null;
}

// إغلاق نافذة التعديل
function closeEditModal() {
    document.getElementById('edit-modal').style.display = 'none';
    currentLessonId = null;
}

// تحديث الإحصائيات
function updateStats() {
    const totalLessons = lessons.length;
    const totalFiles = lessons.reduce((sum, lesson) => sum + parseFloat(lesson.fileSize || 0), 0);
    const today = new Date().toDateString();
    const todayUploads = lessons.filter(lesson => 
        new Date(lesson.uploadDate).toDateString() === today
    ).length;
    
    const totalLessonsElement = document.getElementById('total-lessons');
    const totalFilesElement = document.getElementById('total-files');
    const todayUploadsElement = document.getElementById('today-uploads');
    
    if (totalLessonsElement) totalLessonsElement.textContent = totalLessons;
    if (totalFilesElement) totalFilesElement.textContent = totalFiles.toFixed(2) + ' MB';
    if (todayUploadsElement) todayUploadsElement.textContent = todayUploads;
}

// حفظ الدروس في IndexedDB
async function saveLessons() {
    if (db) {
        try {
            const transaction = db.transaction(['lessons'], 'readwrite');
            const store = transaction.objectStore('lessons');
            
            // مسح جميع الدروس السابقة
            await clearObjectStore(store);
            
            // إضافة جميع الدروس
            for (const lesson of lessons) {
                await addToObjectStore(store, lesson);
            }
            
            console.log('تم حفظ الدروس في IndexedDB بنجاح');
            
            // حفظ نسخة احتياطية في localStorage
            localStorage.setItem('lessons', JSON.stringify(lessons));
            
        } catch (error) {
            console.error('خطأ في حفظ الدروس في IndexedDB:', error);
            // استخدام localStorage كبديل
            localStorage.setItem('lessons', JSON.stringify(lessons));
        }
    } else {
        // استخدام localStorage كبديل
        localStorage.setItem('lessons', JSON.stringify(lessons));
    }
}

// مسح جدول في IndexedDB
function clearObjectStore(store) {
    return new Promise((resolve, reject) => {
        const request = store.clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
}

// إضافة عنصر إلى جدول في IndexedDB
function addToObjectStore(store, item) {
    return new Promise((resolve, reject) => {
        const request = store.add(item);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
}

// تحميل الدروس من IndexedDB
async function loadLessons() {
    if (db) {
        try {
            const transaction = db.transaction(['lessons'], 'readonly');
            const store = transaction.objectStore('lessons');
            const request = store.getAll();
            
            request.onsuccess = function() {
                lessons = request.result || [];
                console.log('تم تحميل الدروس من IndexedDB:', lessons.length);
                updateStats();
                updateLessonsTable();
            };
            
            request.onerror = function() {
                console.error('خطأ في تحميل الدروس من IndexedDB:', request.error);
                loadLessonsFromLocalStorage();
            };
            
        } catch (error) {
            console.error('خطأ في تحميل الدروس من IndexedDB:', error);
            loadLessonsFromLocalStorage();
        }
    } else {
        loadLessonsFromLocalStorage();
    }
}

// تحميل الدروس من localStorage كبديل
function loadLessonsFromLocalStorage() {
    try {
        const saved = localStorage.getItem('lessons');
        if (saved) {
            lessons = JSON.parse(saved);
            console.log('تم تحميل الدروس من localStorage:', lessons.length);
        } else {
            lessons = [];
            console.log('لا توجد دروس محفوظة');
        }
    } catch (error) {
        console.error('خطأ في تحميل الدروس من localStorage:', error);
        lessons = [];
    }
}

// تبديل اللغة
function toggleLanguage() {
    currentLanguage = currentLanguage === 'ar' ? 'fr' : 'ar';
    updateLanguageTexts();
    updateLessonsTable();
    updateStats();
    populateFilterOptions();
}

// تحديث النصوص حسب اللغة
function updateLanguageTexts() {
    const langElements = document.querySelectorAll('[data-ar], [data-fr]');
    langElements.forEach(element => {
        if (currentLanguage === 'ar') {
            element.textContent = element.getAttribute('data-ar');
        } else {
            element.textContent = element.getAttribute('data-fr');
        }
    });
    
    // تحديث عنوان الصفحة
    document.title = currentLanguage === 'ar' 
        ? 'إدارة الموقع - رفع ملفات الدروس'
        : 'Administration du site - Téléchargement des cours';
    
    // تحديث أسماء المواد
    populateModuleSelect();
}

// عرض رسالة
function showMessage(message, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `${type}-message`;
    messageDiv.innerHTML = `
        <span>${type === 'success' ? '✅' : '❌'}</span>
        <span>${message}</span>
    `;
    
    const container = document.querySelector('.admin-main .container');
    if (container) {
        container.insertBefore(messageDiv, container.firstChild);
    } else {
        document.body.appendChild(messageDiv);
    }
    
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

// تصدير البيانات
function exportToJSON() {
    const dataStr = JSON.stringify(lessons, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lessons.json';
    link.click();
    URL.revokeObjectURL(url);
    
    showMessage('تم تصدير البيانات إلى ملف JSON بنجاح!', 'success');
}

function exportToCSV() {
    const headers = ['Title', 'Year', 'Semester', 'Module', 'Description', 'File Name', 'File Size', 'File Type', 'Upload Date'];
    const csvContent = [
        headers.join(','),
        ...lessons.map(lesson => [
            lesson.title,
            lesson.year,
            lesson.semester,
            modulesData[lesson.year] && modulesData[lesson.year][lesson.semester] && modulesData[lesson.year][lesson.semester][lesson.module] 
                ? modulesData[lesson.year][lesson.semester][lesson.module][currentLanguage] 
                : lesson.module,
            lesson.description,
            lesson.fileName,
            lesson.fileSize,
            lesson.fileType,
            lesson.uploadDate
        ].join(','))
    ].join('\n');
    
    const dataBlob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lessons.csv';
    link.click();
    URL.revokeObjectURL(url);
    
    showMessage('تم تصدير البيانات إلى ملف CSV بنجاح!', 'success');
}

function exportToExcel() {
    alert('تصدير Excel يتطلب مكتبة إضافية. استخدم JSON أو CSV في الوقت الحالي.');
}
