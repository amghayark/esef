// الموقع التعليمي - ملف JavaScript الرئيسي
let currentLanguage = 'ar';
let isAllLessonsMode = false;
let isSearchMode = false;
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

// بيانات الدروس (سيتم تحميلها من IndexedDB)
let lessons = [];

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
        };
    });
}

// تهيئة الصفحة
document.addEventListener('DOMContentLoaded', async function() {
    try {
        // تهيئة قاعدة البيانات
        await initDatabase();
        console.log('تم تهيئة قاعدة البيانات بنجاح');
        
        // تحميل الدروس
        await loadLessons();
        
        // إعداد الصفحة
        setupEventListeners();
        updateLanguageTexts();
        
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
    setupEventListeners();
    updateLanguageTexts();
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

// إعداد مستمعي الأحداث
function setupEventListeners() {
    // أزرار اللغة
    const langButtons = document.querySelectorAll('.lang-btn');
    langButtons.forEach(btn => {
        btn.addEventListener('click', toggleLanguage);
    });
    
    // البحث السريع
    const quickSearchInput = document.querySelector('.quick-search-input');
    if (quickSearchInput) {
        quickSearchInput.addEventListener('input', performQuickSearch);
    }
    
    // زر عرض جميع الدروس
    const showAllBtn = document.querySelector('.show-all-btn');
    if (showAllBtn) {
        showAllBtn.addEventListener('click', showAllLessons);
    }
    
    // أزرار العودة
    const backBtns = document.querySelectorAll('.back-btn');
    backBtns.forEach(btn => {
        btn.addEventListener('click', hideContent);
    });
}

// تبديل اللغة
function toggleLanguage() {
    currentLanguage = currentLanguage === 'ar' ? 'fr' : 'ar';
    
    // تحديث اتجاه الصفحة
    document.documentElement.dir = currentLanguage === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLanguage === 'ar' ? 'ar' : 'fr';
    
    // تحديث جميع النصوص
    updateLanguageTexts();
    
    // إعادة عرض المحتوى إذا كان في وضع عرض جميع الدروس
    if (isAllLessonsMode) {
        showAllLessons();
    }
    
    // إعادة عرض نتائج البحث إذا كان في وضع البحث
    if (isSearchMode) {
        const searchInput = document.querySelector('.quick-search-input');
        if (searchInput && searchInput.value.trim()) {
            performQuickSearch();
        }
    }
}

// تحديث النصوص حسب اللغة
function updateLanguageTexts() {
    // تحديث النصوص الثابتة
    updateStaticTexts();
    
    // تحديث النصوص الديناميكية
    updateDynamicTexts();
    
    // تحديث أزرار الإجراءات
    updateActionButtons();
    
    // تحديث نصوص التذييل
    updateFooterTexts();
    
    // تحديث عنوان الصفحة
    document.title = currentLanguage === 'ar' 
        ? 'الموقع التعليمي - شعبة التربية والتكوين'
        : 'Site éducatif - Section Éducation et Formation';
}

// تحديث النصوص الثابتة
function updateStaticTexts() {
    const langElements = document.querySelectorAll('[data-ar], [data-fr]');
    langElements.forEach(element => {
        if (currentLanguage === 'ar') {
            element.textContent = element.getAttribute('data-ar');
        } else {
            element.textContent = element.getAttribute('data-fr');
        }
    });
}

// تحديث النصوص الديناميكية
function updateDynamicTexts() {
    // تحديث أسماء المواد في البطاقات
    const moduleElements = document.querySelectorAll('[data-module]');
    moduleElements.forEach(element => {
        const moduleKey = element.getAttribute('data-module');
        const year = element.getAttribute('data-year');
        const semester = element.getAttribute('data-semester');
        
        if (modulesData[year] && modulesData[year][semester] && modulesData[year][semester][moduleKey]) {
            element.textContent = modulesData[year][semester][moduleKey][currentLanguage];
        }
    });
}

// تحديث أزرار الإجراءات
function updateActionButtons() {
    const actionButtons = document.querySelectorAll('.btn-text');
    actionButtons.forEach(btn => {
        const action = btn.getAttribute('data-action');
        if (action === 'view') {
            btn.textContent = currentLanguage === 'ar' ? 'عرض' : 'Voir';
        } else if (action === 'back') {
            btn.textContent = currentLanguage === 'ar' ? 'عودة' : 'Retour';
        }
    });
}

// تحديث نصوص التذييل
function updateFooterTexts() {
    const footerTexts = document.querySelectorAll('.footer-text');
    footerTexts.forEach(element => {
        const textKey = element.getAttribute('data-text');
        if (textKey === 'copyright') {
            element.textContent = currentLanguage === 'ar' 
                ? '© 2025 جميع الحقوق محفوظة - شعبة التربية والتكوين'
                : '© 2025 Tous droits réservés - Section Éducation et Formation';
        } else if (textKey === 'university') {
            element.textContent = currentLanguage === 'ar' 
                ? 'جامعة ابن زهر - أكادير'
                : 'Université Ibn Zohr - Agadir';
        }
    });
}

// البحث السريع
function performQuickSearch() {
    const searchInput = document.querySelector('.quick-search-input');
    const searchTerm = searchInput.value.trim().toLowerCase();
    
    if (searchTerm === '') {
        hideContent();
        return;
    }
    
    isSearchMode = true;
    isAllLessonsMode = false;
    
    // البحث في الدروس المحملة
    const searchResults = lessons.filter(lesson => 
        lesson.title.toLowerCase().includes(searchTerm) ||
        (modulesData[lesson.year] && 
         modulesData[lesson.year][lesson.semester] && 
         modulesData[lesson.year][lesson.semester][lesson.module] &&
         modulesData[lesson.year][lesson.semester][lesson.module][currentLanguage].toLowerCase().includes(searchTerm))
    );
    
    // عرض نتائج البحث
    displaySearchResults(searchResults, searchTerm);
}

// عرض نتائج البحث
function displaySearchResults(results, searchTerm) {
    const mainContent = document.querySelector('main');
    const searchSection = document.querySelector('.search-section');
    
    if (mainContent && searchSection) {
        // إخفاء المحتوى الرئيسي
        mainContent.style.display = 'none';
        
        // عرض قسم البحث
        searchSection.style.display = 'block';
        
        // تحديث عنوان البحث
        const searchTitle = searchSection.querySelector('.search-title');
        if (searchTitle) {
            searchTitle.textContent = currentLanguage === 'ar' 
                ? `نتائج البحث عن: "${searchTerm}"`
                : `Résultats de recherche pour: "${searchTerm}"`;
        }
        
        // عرض النتائج
        const resultsContainer = searchSection.querySelector('.search-results');
        if (resultsContainer) {
            if (results.length === 0) {
                resultsContainer.innerHTML = `
                    <div class="no-results">
                        <p>${currentLanguage === 'ar' ? 'لم يتم العثور على نتائج' : 'Aucun résultat trouvé'}</p>
                    </div>
                `;
            } else {
                resultsContainer.innerHTML = '';
                results.forEach(lesson => {
                    const lessonCard = createLessonCard(lesson);
                    resultsContainer.appendChild(lessonCard);
                });
            }
        }
    }
}

// عرض جميع الدروس
function showAllLessons() {
    isAllLessonsMode = true;
    isSearchMode = false;
    
    const mainContent = document.querySelector('main');
    const allLessonsSection = document.querySelector('.all-lessons');
    
    if (mainContent && allLessonsSection) {
        // إخفاء المحتوى الرئيسي
        mainContent.style.display = 'none';
        
        // عرض قسم جميع الدروس
        allLessonsSection.style.display = 'block';
        
        // تحديث عنوان القسم
        const sectionTitle = allLessonsSection.querySelector('.section-title');
        if (sectionTitle) {
            sectionTitle.textContent = currentLanguage === 'ar' 
                ? 'جميع الدروس والموارد'
                : 'Tous les cours et ressources';
        }
        
        // عرض الدروس
        const lessonsGrid = allLessonsSection.querySelector('.lessons-grid');
        if (lessonsGrid) {
            lessonsGrid.innerHTML = '';
            
            if (lessons.length === 0) {
                lessonsGrid.innerHTML = `
                    <div class="no-lessons">
                        <p>${currentLanguage === 'ar' ? 'لا توجد دروس مضافة بعد' : 'Aucun cours ajouté pour le moment'}</p>
                    </div>
                `;
            } else {
                lessons.forEach(lesson => {
                    const lessonCard = createLessonCard(lesson);
                    lessonsGrid.appendChild(lessonCard);
                });
            }
        }
    }
}

// إنشاء بطاقة درس
function createLessonCard(lesson) {
    const card = document.createElement('div');
    card.className = 'lesson-card';
    
    const yearName = lesson.year === 1 ? 'السنة الأولى' : lesson.year === 2 ? 'السنة الثانية' : 'السنة الثالثة';
    const semesterName = lesson.semester === 1 ? 'الفصل الأول' : 'الفصل الثاني';
    const moduleName = modulesData[lesson.year] && modulesData[lesson.year][lesson.semester] && modulesData[lesson.year][lesson.semester][lesson.module] 
        ? modulesData[lesson.year][lesson.semester][lesson.module][currentLanguage] 
        : lesson.module;
    
    card.innerHTML = `
        <div class="lesson-header">
            <h3 class="lesson-title">${lesson.title}</h3>
            <span class="lesson-module">${moduleName}</span>
        </div>
        <div class="lesson-meta">
            <span class="lesson-type">${getFileTypeName(lesson.fileType)}</span>
            <span class="lesson-date">${formatDate(lesson.uploadDate)}</span>
            <span class="lesson-location">${yearName} - ${semesterName}</span>
        </div>
        <div class="lesson-actions">
            <button class="lesson-open-btn" onclick="goToLessonLocation('${lesson.year}', '${lesson.semester}', '${lesson.module}')">
                ${currentLanguage === 'ar' ? 'عرض في الموقع' : 'Voir sur le site'}
            </button>
            <button class="lesson-goto-btn" onclick="goToLessonLocation('${lesson.year}', '${lesson.semester}', '${lesson.module}')">
                ${currentLanguage === 'ar' ? 'انتقال' : 'Aller'}
            </button>
        </div>
    `;
    
    return card;
}

// الانتقال لموقع الدرس
function goToLessonLocation(year, semester, module) {
    // إخفاء المحتوى الحالي
    hideContent();
    
    // عرض السنة المطلوبة
    showYear(year);
    
    // انتظار قليل ثم عرض الفصل
    setTimeout(() => {
        const semesterElement = document.querySelector(`[data-semester="${semester}"]`);
        if (semesterElement) {
            semesterElement.click();
        }
    }, 100);
}

// إخفاء المحتوى
function hideContent() {
    isAllLessonsMode = false;
    isSearchMode = false;
    
    const mainContent = document.querySelector('main');
    const allLessonsSection = document.querySelector('.all-lessons');
    const searchSection = document.querySelector('.search-section');
    
    if (mainContent) mainContent.style.display = 'block';
    if (allLessonsSection) allLessonsSection.style.display = 'none';
    if (searchSection) searchSection.style.display = 'none';
}

// عرض السنة
function showYear(year) {
    hideContent();
    
    const yearSection = document.querySelector(`[data-year="${year}"]`);
    if (yearSection) {
        yearSection.style.display = 'block';
        
        // إخفاء السنوات الأخرى
        document.querySelectorAll('[data-year]').forEach(section => {
            if (section !== yearSection) {
                section.style.display = 'none';
            }
        });
    }
}

// الحصول على اسم نوع الملف
function getFileTypeName(fileType) {
    const types = {
        'PDF': { ar: 'PDF', fr: 'PDF' },
        'Word (DOCX)': { ar: 'Word (DOCX)', fr: 'Word (DOCX)' },
        'PowerPoint (PPTX)': { ar: 'PowerPoint (PPTX)', fr: 'PowerPoint (PPTX)' },
        'فيديو (MP4)': { ar: 'فيديو (MP4)', fr: 'Vidéo (MP4)' },
        'صوت (MP3)': { ar: 'صوت (MP3)', fr: 'Audio (MP3)' },
        'أرشيف (ZIP)': { ar: 'أرشيف (ZIP)', fr: 'Archive (ZIP)' },
        'أرشيف (RAR)': { ar: 'أرشيف (RAR)', fr: 'Archive (RAR)' }
    };
    
    if (types[fileType]) {
        return types[fileType][currentLanguage] || types[fileType]['ar'];
    }
    return fileType;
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

// إنشاء عنصر المورد
function createResourceElement(resource, index) {
    const resourceDiv = document.createElement('div');
    resourceDiv.className = 'resource';
    resourceDiv.setAttribute('data-resource-index', index);
    
    const fileType = getFileTypeName(resource.type);
    const formattedDate = formatDate(resource.date);
    
    // إضافة أزرار العرض والتحميل
    let actionButtons = '';
    if (resource.driveLink) {
        actionButtons = `
            <div class="resource-actions">
                <button class="resource-btn view-btn" onclick="viewFile('${resource.driveLink}', '${resource.type}')">
                    ${currentLanguage === 'ar' ? 'عرض' : 'Voir'}
                </button>
                <button class="resource-btn download-btn" onclick="downloadFile('${resource.driveLink}', '${resource.title}')">
                    ${currentLanguage === 'ar' ? 'تحميل' : 'Télécharger'}
                </button>
            </div>
        `;
    } else {
        actionButtons = `
            <div class="resource-actions">
                <button class="resource-btn" onclick="openResource(${index})">
                    ${currentLanguage === 'ar' ? 'فتح' : 'Ouvrir'}
                </button>
            </div>
        `;
    }
    
    resourceDiv.innerHTML = `
        <div class="resource-icon">${getFileIcon(resource.type)}</div>
        <div class="resource-info">
            <h4>${resource.title}</h4>
            <p class="resource-meta">
                <span class="resource-type">${fileType}</span>
                <span class="resource-date">${formattedDate}</span>
                ${resource.driveLink ? '<span class="resource-source">🌐 Google Drive</span>' : ''}
            </p>
        </div>
        ${actionButtons}
    `;
    
    return resourceDiv;
}

// عرض الملف من Google Drive
function viewFile(driveLink, fileType) {
    const directLink = convertGoogleDriveLink(driveLink);
    
    // إنشاء نافذة منبثقة لعرض الملف
    const modal = document.createElement('div');
    modal.className = 'file-viewer-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
    `;
    
    let content = '';
    
    // تحديد نوع المحتوى حسب نوع الملف
    if (fileType.includes('PDF') || fileType.includes('pdf')) {
        content = `
            <iframe src="${directLink}" width="100%" height="100%" style="border: none; border-radius: 10px;"></iframe>
        `;
    } else if (fileType.includes('فيديو') || fileType.includes('MP4') || fileType.includes('mp4')) {
        content = `
            <video controls width="100%" height="100%" style="border-radius: 10px;">
                <source src="${directLink}" type="video/mp4">
                ${currentLanguage === 'ar' ? 'المتصفح لا يدعم تشغيل الفيديو' : 'Le navigateur ne supporte pas la lecture vidéo'}
            </video>
        `;
    } else if (fileType.includes('صوت') || fileType.includes('MP3') || fileType.includes('mp3')) {
        content = `
            <audio controls style="width: 100%; margin: 20px 0;">
                <source src="${directLink}" type="audio/mpeg">
                ${currentLanguage === 'ar' ? 'المتصفح لا يدعم تشغيل الصوت' : 'Le navigateur ne supporte pas la lecture audio'}
            </audio>
        `;
    } else if (fileType.includes('صورة') || fileType.includes('jpg') || fileType.includes('png')) {
        content = `
            <img src="${directLink}" alt="صورة" style="max-width: 100%; max-height: 100%; border-radius: 10px;">
        `;
    } else {
        // للملفات الأخرى، عرض رابط التحميل
        content = `
            <div style="text-align: center; color: white; padding: 40px;">
                <h3>${currentLanguage === 'ar' ? 'لا يمكن عرض هذا النوع من الملفات' : 'Ce type de fichier ne peut pas être affiché'}</h3>
                <p>${currentLanguage === 'ar' ? 'يمكنك تحميل الملف بدلاً من ذلك' : 'Vous pouvez télécharger le fichier à la place'}</p>
                <a href="${directLink}" target="_blank" style="color: #60a5fa; text-decoration: none; font-weight: bold;">
                    ${currentLanguage === 'ar' ? 'تحميل الملف' : 'Télécharger le fichier'}
                </a>
            </div>
        `;
    }
    
    modal.innerHTML = `
        <div style="position: relative; width: 90%; height: 90%; max-width: 1200px;">
            <button onclick="this.parentElement.parentElement.remove()" style="
                position: absolute;
                top: -40px;
                right: 0;
                background: #ef4444;
                color: white;
                border: none;
                border-radius: 50%;
                width: 40px;
                height: 40px;
                font-size: 20px;
                cursor: pointer;
                z-index: 10001;
            ">×</button>
            ${content}
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // إغلاق النافذة عند النقر خارجها
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// تحميل الملف من Google Drive
function downloadFile(driveLink, fileName) {
    const directLink = convertGoogleDriveLink(driveLink);
    
    // إنشاء رابط تحميل
    const link = document.createElement('a');
    link.href = directLink;
    link.download = fileName || 'ملف من Google Drive';
    link.target = '_blank';
    
    // إضافة الرابط للصفحة والنقر عليه
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // رسالة تأكيد
    showMessage(
        currentLanguage === 'ar' 
            ? `جاري تحميل: ${fileName}` 
            : `Téléchargement en cours: ${fileName}`, 
        'success'
    );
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

// عرض رسالة
function showMessage(message, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message`;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
    `;
    
    if (type === 'success') {
        messageDiv.style.background = '#10b981';
    } else if (type === 'error') {
        messageDiv.style.background = '#ef4444';
    } else {
        messageDiv.style.background = '#3b82f6';
    }
    
    messageDiv.textContent = message;
    
    document.body.appendChild(messageDiv);
    
    // إزالة الرسالة بعد 3 ثوان
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

// إضافة CSS للرسائل
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .file-viewer-modal {
        backdrop-filter: blur(10px);
    }
    
    .resource-source {
        background: #3b82f6;
        color: white;
        padding: 2px 8px;
        border-radius: 12px;
        font-size: 0.8rem;
        margin-left: 8px;
    }
    
    .view-btn {
        background: #10b981 !important;
        margin-right: 5px;
    }
    
    .download-btn {
        background: #3b82f6 !important;
    }
`;
document.head.appendChild(style);