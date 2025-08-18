// نظام تسجيل الدخول للإدارة
let currentLanguage = 'ar';

// بيانات تسجيل الدخول
const LOGIN_CREDENTIALS = {
    username: '06918690622',
    password: '06918690622'
};

// تهيئة الصفحة
document.addEventListener('DOMContentLoaded', function() {
    initializeLoginPage();
    setupEventListeners();
    
    // التحقق من وجود جلسة نشطة
    checkActiveSession();
});

// تهيئة صفحة تسجيل الدخول
function initializeLoginPage() {
    updateLanguageTexts();
    
    // إضافة تأثيرات بصرية
    addVisualEffects();
}

// إعداد مستمعي الأحداث
function setupEventListeners() {
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // مستمعي الأحداث للحقول
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    
    if (usernameInput) {
        usernameInput.addEventListener('input', validateInput);
        usernameInput.addEventListener('blur', validateInput);
    }
    
    if (passwordInput) {
        passwordInput.addEventListener('input', validateInput);
        passwordInput.addEventListener('blur', validateInput);
    }
    
    // مستمعي الأحداث للتركيز
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('focus', handleInputFocus);
        input.addEventListener('blur', handleInputBlur);
    });
}

// التحقق من وجود جلسة نشطة
function checkActiveSession() {
    const isLoggedIn = sessionStorage.getItem('adminLoggedIn');
    if (isLoggedIn === 'true') {
        // المستخدم مسجل دخول بالفعل، توجيه إلى صفحة الإدارة
        redirectToAdmin();
    }
}

// معالجة تسجيل الدخول
function handleLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const username = formData.get('username');
    const password = formData.get('password');
    
    // إخفاء رسالة الخطأ السابقة
    hideErrorMessage();
    
    // التحقق من صحة البيانات
    if (validateCredentials(username, password)) {
        // تسجيل الدخول ناجح
        loginSuccess(username);
    } else {
        // تسجيل الدخول فاشل
        loginFailed();
    }
}

// التحقق من صحة بيانات الدخول
function validateCredentials(username, password) {
    return username === LOGIN_CREDENTIALS.username && 
           password === LOGIN_CREDENTIALS.password;
}

// تسجيل الدخول ناجح
function loginSuccess(username) {
    // حفظ حالة تسجيل الدخول
    sessionStorage.setItem('adminLoggedIn', 'true');
    sessionStorage.setItem('adminUsername', username);
    sessionStorage.setItem('loginTime', new Date().toISOString());
    
    // عرض رسالة نجاح
    showSuccessMessage();
    
    // تأخير قليل ثم التوجيه
    setTimeout(() => {
        redirectToAdmin();
    }, 1500);
}

// تسجيل الدخول فاشل
function loginFailed() {
    // عرض رسالة الخطأ
    showErrorMessage();
    
    // هز النموذج
    shakeForm();
    
    // مسح كلمة المرور
    document.getElementById('password').value = '';
    
    // التركيز على حقل كلمة المرور
    document.getElementById('password').focus();
}

// عرض رسالة النجاح
function showSuccessMessage() {
    const errorMessage = document.getElementById('error-message');
    if (errorMessage) {
        errorMessage.style.display = 'flex';
        errorMessage.className = 'error-message success-message';
        errorMessage.innerHTML = `
            <span class="error-icon">✅</span>
            <span data-ar="تم تسجيل الدخول بنجاح! جاري التوجيه..." data-fr="Connexion réussie! Redirection...">تم تسجيل الدخول بنجاح! جاري التوجيه...</span>
        `;
        
        // تحديث النص حسب اللغة
        updateLanguageTexts();
    }
}

// عرض رسالة الخطأ
function showErrorMessage() {
    const errorMessage = document.getElementById('error-message');
    if (errorMessage) {
        errorMessage.style.display = 'flex';
        errorMessage.className = 'error-message';
        errorMessage.innerHTML = `
            <span class="error-icon">❌</span>
            <span data-ar="اسم المستخدم أو كلمة المرور غير صحيحة" data-fr="Nom d'utilisateur ou mot de passe incorrect">اسم المستخدم أو كلمة المرور غير صحيحة</span>
        `;
        
        // تحديث النص حسب اللغة
        updateLanguageTexts();
    }
}

// إخفاء رسالة الخطأ
function hideErrorMessage() {
    const errorMessage = document.getElementById('error-message');
    if (errorMessage) {
        errorMessage.style.display = 'none';
    }
}

// هز النموذج
function shakeForm() {
    const loginCard = document.querySelector('.login-card');
    if (loginCard) {
        loginCard.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            loginCard.style.animation = '';
        }, 500);
    }
}

// التوجيه إلى صفحة الإدارة
function redirectToAdmin() {
    window.location.href = 'admin.html';
}

// تبديل إظهار/إخفاء كلمة المرور
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const eyeIcon = document.querySelector('.eye-icon');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        eyeIcon.textContent = '🙈';
        eyeIcon.title = 'إخفاء كلمة المرور';
    } else {
        passwordInput.type = 'password';
        eyeIcon.textContent = '👁️';
        eyeIcon.title = 'إظهار كلمة المرور';
    }
}

// التحقق من صحة الحقل
function validateInput(e) {
    const input = e.target;
    const value = input.value.trim();
    
    if (value === '') {
        input.classList.remove('valid', 'invalid');
    } else if (input.id === 'username') {
        if (value === LOGIN_CREDENTIALS.username) {
            input.classList.add('valid');
            input.classList.remove('invalid');
        } else {
            input.classList.add('invalid');
            input.classList.remove('valid');
        }
    } else if (input.id === 'password') {
        if (value === LOGIN_CREDENTIALS.password) {
            input.classList.add('valid');
            input.classList.remove('invalid');
        } else {
            input.classList.add('invalid');
            input.classList.remove('valid');
        }
    }
}

// معالجة تركيز الحقل
function handleInputFocus(e) {
    const input = e.target;
    input.parentElement.classList.add('focused');
}

// معالجة فقدان التركيز
function handleInputBlur(e) {
    const input = e.target;
    input.parentElement.classList.remove('focused');
}

// تبديل اللغة
function toggleLanguage() {
    currentLanguage = currentLanguage === 'ar' ? 'fr' : 'ar';
    updateLanguageTexts();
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
        ? 'تسجيل الدخول - إدارة الموقع'
        : 'Connexion - Administration du site';
}

// إضافة تأثيرات بصرية
function addVisualEffects() {
    // تأثير الكتابة في الحقول
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                document.getElementById('login-form').dispatchEvent(new Event('submit'));
            }
        });
    });
    
    // تأثير النقر على الأزرار
    const buttons = document.querySelectorAll('button');
    buttons.forEach(button => {
        button.addEventListener('mousedown', function() {
            this.style.transform = 'scale(0.95)';
        });
        
        button.addEventListener('mouseup', function() {
            this.style.transform = 'scale(1)';
        });
        
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
        });
    });
}

// منع النسخ واللصق في حقل كلمة المرور (اختياري)
document.addEventListener('DOMContentLoaded', function() {
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('copy', function(e) {
            e.preventDefault();
            return false;
        });
        
        passwordInput.addEventListener('paste', function(e) {
            e.preventDefault();
            return false;
        });
        
        passwordInput.addEventListener('cut', function(e) {
            e.preventDefault();
            return false;
        });
    }
});

// إضافة تأثيرات CSS ديناميكية
function addDynamicStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .success-message {
            background: #f0fdf4 !important;
            border-color: #bbf7d0 !important;
            color: #166534 !important;
        }
        
        .input-wrapper.focused .input-icon {
            color: #2563eb;
            transform: scale(1.1);
        }
        
        .form-group input.valid {
            border-color: #10b981;
            background: #f0fdf4;
        }
        
        .form-group input.invalid {
            border-color: #ef4444;
            background: #fef2f2;
        }
        
        .input-wrapper.focused input {
            border-color: #2563eb;
            box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }
    `;
    document.head.appendChild(style);
}

// تشغيل التأثيرات الديناميكية
document.addEventListener('DOMContentLoaded', function() {
    addDynamicStyles();
});

// منع الوصول المباشر لصفحة الإدارة
function preventDirectAccess() {
    // هذا الكود سيعمل في صفحة الإدارة
    if (window.location.pathname.includes('admin.html')) {
        const isLoggedIn = sessionStorage.getItem('adminLoggedIn');
        if (isLoggedIn !== 'true') {
            // المستخدم غير مسجل دخول، توجيه إلى صفحة تسجيل الدخول
            window.location.href = 'login.html';
        }
    }
}

// تشغيل حماية الوصول
if (typeof window !== 'undefined') {
    preventDirectAccess();
}
