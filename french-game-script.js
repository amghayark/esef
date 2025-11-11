// متغيرات عامة
let currentLanguage = 'ar';
let lessonData = [];
let currentGameType = '';
let currentQuestionIndex = 0;
let score = 0;
let correctAnswers = 0;
let totalQuestions = 0;

// تهيئة PDF.js
if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

// تبديل اللغة
function toggleLanguage() {
    currentLanguage = currentLanguage === 'ar' ? 'fr' : 'ar';
    updateLanguage();
}

// تحديث النصوص حسب اللغة
function updateLanguage() {
    const translations = {
        ar: {
            'lang-text': 'Français',
            'home-text': 'العودة للرئيسية',
            'upload-title': 'ارفع درسك الفرنسي',
            'upload-desc': 'قم برفع ملف PDF أو أدخل النص مباشرة لتحويله إلى لعبة تفاعلية',
            'pdf-upload-text': 'اسحب ملف PDF هنا أو اضغط للاختيار',
            'pdf-hint': 'يدعم ملفات PDF فقط',
            'or-text': 'أو',
            'clear-text': 'مسح',
            'create-game-text': 'إنشاء اللعبة',
            'options-title': 'اختر نوع اللعبة:',
            'flashcards-title': 'بطاقات الذاكرة',
            'flashcards-desc': 'احفظ المفردات والعبارات',
            'quiz-title': 'اختبار تفاعلي',
            'quiz-desc': 'اختبر فهمك للدرس',
            'fillblanks-title': 'ملء الفراغات',
            'fillblanks-desc': 'أكمل الجمل الناقصة',
            'matching-title': 'مطابقة الكلمات',
            'matching-desc': 'اربط الكلمات بمعانيها',
            'back-text': 'رجوع',
            'score-label': 'النقاط:',
            'progress-label': 'التقدم:',
            'prev-text': 'السابق',
            'next-text': 'التالي',
            'result-title': 'أحسنت!',
            'final-score-label': 'النقاط النهائية:',
            'correct-label': 'إجابات صحيحة:',
            'accuracy-label': 'نسبة النجاح:',
            'restart-text': 'إعادة اللعبة',
            'change-game-text': 'تغيير اللعبة',
            'instructions-title': 'كيف تستخدم المحول؟',
            'step1-title': 'ارفع ملف PDF أو أدخل النص:',
            'step1-desc': 'يمكنك رفع ملف PDF للدرس أو نسخ النص مباشرة',
            'step2-title': 'اختر نوع اللعبة:',
            'step2-desc': 'اختر من بين 4 أنواع مختلفة من الألعاب التفاعلية',
            'step3-title': 'ابدأ التعلم:',
            'step3-desc': 'استمتع باللعب واحفظ الدرس بطريقة ممتعة وتفاعلية',
            'tips-title': 'نصائح للحصول على أفضل النتائج:',
            'tip1': 'تأكد من أن النص يحتوي على مفردات أو عبارات مترجمة',
            'tip2': 'استخدم تنسيق واضح: "الكلمة الفرنسية - الترجمة العربية"',
            'tip3': 'يمكنك إضافة جمل كاملة لممارسة القواعد',
            'tip4': 'جرب أنواع مختلفة من الألعاب لتنويع التعلم',
            'footer-text1': 'مشروع طلابي — شعبة التربية والتكوين'
        },
        fr: {
            'lang-text': 'العربية',
            'home-text': 'Retour à l\'accueil',
            'upload-title': 'Téléchargez votre cours de français',
            'upload-desc': 'Téléchargez un fichier PDF ou entrez le texte directement pour le convertir en jeu interactif',
            'pdf-upload-text': 'Glissez le fichier PDF ici ou cliquez pour sélectionner',
            'pdf-hint': 'Supporte uniquement les fichiers PDF',
            'or-text': 'ou',
            'clear-text': 'Effacer',
            'create-game-text': 'Créer le jeu',
            'options-title': 'Choisissez le type de jeu:',
            'flashcards-title': 'Cartes mémoire',
            'flashcards-desc': 'Mémorisez le vocabulaire et les phrases',
            'quiz-title': 'Quiz interactif',
            'quiz-desc': 'Testez votre compréhension du cours',
            'fillblanks-title': 'Remplir les blancs',
            'fillblanks-desc': 'Complétez les phrases incomplètes',
            'matching-title': 'Association de mots',
            'matching-desc': 'Associez les mots à leurs significations',
            'back-text': 'Retour',
            'score-label': 'Score:',
            'progress-label': 'Progrès:',
            'prev-text': 'Précédent',
            'next-text': 'Suivant',
            'result-title': 'Bravo!',
            'final-score-label': 'Score final:',
            'correct-label': 'Réponses correctes:',
            'accuracy-label': 'Taux de réussite:',
            'restart-text': 'Rejouer',
            'change-game-text': 'Changer de jeu',
            'instructions-title': 'Comment utiliser le convertisseur?',
            'step1-title': 'Téléchargez un PDF ou entrez le texte:',
            'step1-desc': 'Vous pouvez télécharger un fichier PDF du cours ou copier le texte directement',
            'step2-title': 'Choisissez le type de jeu:',
            'step2-desc': 'Choisissez parmi 4 types différents de jeux interactifs',
            'step3-title': 'Commencez à apprendre:',
            'step3-desc': 'Amusez-vous et mémorisez le cours de manière ludique et interactive',
            'tips-title': 'Conseils pour obtenir les meilleurs résultats:',
            'tip1': 'Assurez-vous que le texte contient du vocabulaire ou des phrases traduites',
            'tip2': 'Utilisez un format clair: "Mot français - Traduction arabe"',
            'tip3': 'Vous pouvez ajouter des phrases complètes pour pratiquer la grammaire',
            'tip4': 'Essayez différents types de jeux pour diversifier l\'apprentissage',
            'footer-text1': 'Projet étudiant — Département d\'Éducation et de Formation'
        }
    };

    // تحديث جميع النصوص
    for (const [id, text] of Object.entries(translations[currentLanguage])) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = text;
        }
    }

    // تحديث اتجاه الصفحة
    document.documentElement.dir = currentLanguage === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLanguage;
}

// معالجة رفع ملف PDF
document.getElementById('pdf-input')?.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
        await extractTextFromPDF(file);
    }
});

// معالجة السحب والإفلات
const dropZone = document.getElementById('pdf-drop-zone');
if (dropZone) {
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', async (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');

        const file = e.dataTransfer.files[0];
        if (file && file.type === 'application/pdf') {
            await extractTextFromPDF(file);
        }
    });
}

// استخراج النص من PDF
async function extractTextFromPDF(file) {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
        let fullText = '';

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += pageText + '\n';
        }

        document.getElementById('text-input').value = fullText;
        processText();
    } catch (error) {
        console.error('خطأ في قراءة PDF:', error);
        alert(currentLanguage === 'ar'
            ? 'حدث خطأ في قراءة ملف PDF. حاول إدخال النص يدوياً.'
            : 'Erreur lors de la lecture du PDF. Essayez d\'entrer le texte manuellement.');
    }
}

// معالجة النص وتحويله إلى بيانات
function processText() {
    const text = document.getElementById('text-input')?.value.trim();
    if (!text) {
        alert(currentLanguage === 'ar'
            ? 'الرجاء إدخال نص أولاً'
            : 'Veuillez entrer du texte d\'abord');
        return;
    }

    // تحليل النص
    lessonData = parseLesson(text);

    if (lessonData.length === 0) {
        alert(currentLanguage === 'ar'
            ? 'لم يتم العثور على محتوى مناسب. تأكد من التنسيق الصحيح.'
            : 'Aucun contenu approprié trouvé. Vérifiez le format.');
        return;
    }

    // إظهار خيارات اللعبة
    document.getElementById('game-options').style.display = 'block';
    document.getElementById('game-options').scrollIntoView({ behavior: 'smooth' });
}

// تحليل الدرس
function parseLesson(text) {
    const data = [];
    const lines = text.split('\n').filter(line => line.trim());

    for (const line of lines) {
        // البحث عن أنماط مختلفة
        // نمط 1: "كلمة فرنسية - ترجمة عربية"
        const pattern1 = line.match(/^([^-]+)\s*[-–—]\s*(.+)$/);
        if (pattern1) {
            const french = pattern1[1].trim();
            const arabic = pattern1[2].trim();
            if (french && arabic) {
                data.push({ french, arabic, type: 'word' });
            }
            continue;
        }

        // نمط 2: "كلمة فرنسية: ترجمة عربية"
        const pattern2 = line.match(/^([^:]+)\s*:\s*(.+)$/);
        if (pattern2) {
            const french = pattern2[1].trim();
            const arabic = pattern2[2].trim();
            if (french && arabic) {
                data.push({ french, arabic, type: 'word' });
            }
            continue;
        }

        // نمط 3: جملة كاملة (إذا كانت تحتوي على حرف فرنسي)
        if (line.length > 10 && /[a-zA-ZàâäéèêëïîôùûüÿœæçÀÂÄÉÈÊËÏÎÔÙÛÜŸŒÆÇ]/.test(line)) {
            data.push({ french: line, arabic: '', type: 'sentence' });
        }
    }

    return data;
}

// مسح النص
function clearTextInput() {
    document.getElementById('text-input').value = '';
    document.getElementById('game-options').style.display = 'none';
}

// بدء اللعبة
function startGame(gameType) {
    currentGameType = gameType;
    currentQuestionIndex = 0;
    score = 0;
    correctAnswers = 0;
    totalQuestions = lessonData.length;

    // إخفاء قسم الرفع وإظهار قسم اللعبة
    document.getElementById('upload-section').style.display = 'none';
    document.getElementById('game-section').style.display = 'block';
    document.getElementById('game-result').style.display = 'none';

    // تحديث عنوان اللعبة
    const gameTitles = {
        ar: {
            flashcards: '🃏 بطاقات الذاكرة',
            quiz: '❓ اختبار تفاعلي',
            fillblanks: '✍️ ملء الفراغات',
            matching: '🔗 مطابقة الكلمات'
        },
        fr: {
            flashcards: '🃏 Cartes mémoire',
            quiz: '❓ Quiz interactif',
            fillblanks: '✍️ Remplir les blancs',
            matching: '🔗 Association de mots'
        }
    };
    document.getElementById('current-game-title').textContent = gameTitles[currentLanguage][gameType];

    // تحميل اللعبة المناسبة
    switch (gameType) {
        case 'flashcards':
            loadFlashcards();
            break;
        case 'quiz':
            loadQuiz();
            break;
        case 'fillblanks':
            loadFillBlanks();
            break;
        case 'matching':
            loadMatching();
            break;
    }

    updateProgress();
}

// تحميل بطاقات الذاكرة
function loadFlashcards() {
    const item = lessonData[currentQuestionIndex];
    const gameContent = document.getElementById('game-content');

    gameContent.innerHTML = `
        <div class="flashcard" id="flashcard" onclick="flipCard()">
            <div class="flashcard-inner">
                <div class="flashcard-front">
                    <div class="card-label">${currentLanguage === 'ar' ? 'الكلمة الفرنسية' : 'Mot français'}</div>
                    <div class="card-content">${item.french}</div>
                    <div class="card-hint">${currentLanguage === 'ar' ? '👆 اضغط للقلب' : '👆 Cliquez pour retourner'}</div>
                </div>
                <div class="flashcard-back">
                    <div class="card-label">${currentLanguage === 'ar' ? 'الترجمة' : 'Traduction'}</div>
                    <div class="card-content">${item.arabic || currentLanguage === 'ar' ? 'ترجم هذه الجملة' : 'Traduisez cette phrase'}</div>
                    <div class="card-hint">${currentLanguage === 'ar' ? '👆 اضغط للعودة' : '👆 Cliquez pour revenir'}</div>
                </div>
            </div>
        </div>
    `;
}

// قلب البطاقة
function flipCard() {
    const flashcard = document.getElementById('flashcard');
    if (flashcard) {
        flashcard.classList.toggle('flipped');
    }
}

// تحميل الاختبار
function loadQuiz() {
    const item = lessonData[currentQuestionIndex];
    const gameContent = document.getElementById('game-content');

    // إنشاء خيارات (الإجابة الصحيحة + 3 إجابات خاطئة)
    const correctAnswer = item.arabic || item.french;
    const wrongAnswers = getRandomWrongAnswers(currentQuestionIndex, 3);
    const allAnswers = shuffleArray([correctAnswer, ...wrongAnswers]);

    gameContent.innerHTML = `
        <div class="quiz-container">
            <div class="quiz-question">
                <div class="question-label">${currentLanguage === 'ar' ? 'ما معنى:' : 'Que signifie:'}</div>
                <div class="question-text">${item.french}</div>
            </div>
            <div class="quiz-options">
                ${allAnswers.map((answer, index) => `
                    <button class="quiz-option" onclick="checkQuizAnswer('${answer.replace(/'/g, "\\'")}', '${correctAnswer.replace(/'/g, "\\'")}', this)">
                        ${answer}
                    </button>
                `).join('')}
            </div>
            <div class="quiz-feedback" id="quiz-feedback"></div>
        </div>
    `;
}

// فحص إجابة الاختبار
function checkQuizAnswer(selected, correct, button) {
    const feedback = document.getElementById('quiz-feedback');
    const allButtons = document.querySelectorAll('.quiz-option');

    // تعطيل جميع الأزرار
    allButtons.forEach(btn => btn.disabled = true);

    if (selected === correct) {
        button.classList.add('correct');
        feedback.innerHTML = `<div class="feedback-correct">✅ ${currentLanguage === 'ar' ? 'إجابة صحيحة!' : 'Réponse correcte!'}</div>`;
        score += 10;
        correctAnswers++;
    } else {
        button.classList.add('wrong');
        // إظهار الإجابة الصحيحة
        allButtons.forEach(btn => {
            if (btn.textContent.trim() === correct) {
                btn.classList.add('correct');
            }
        });
        feedback.innerHTML = `<div class="feedback-wrong">❌ ${currentLanguage === 'ar' ? 'إجابة خاطئة' : 'Réponse incorrecte'}</div>`;
    }

    updateProgress();
}

// تحميل ملء الفراغات
function loadFillBlanks() {
    const item = lessonData[currentQuestionIndex];
    const gameContent = document.getElementById('game-content');

    // إنشاء جملة بها فراغ
    const words = item.french.split(' ');
    if (words.length < 3) {
        // إذا كانت الجملة قصيرة جداً، استخدم الكلمة كاملة
        gameContent.innerHTML = `
            <div class="fillblanks-container">
                <div class="fillblanks-question">
                    <div class="question-label">${currentLanguage === 'ar' ? 'أكمل:' : 'Complétez:'}</div>
                    <div class="blank-sentence">
                        <span class="blank">_______</span>
                    </div>
                </div>
                <div class="fillblanks-input">
                    <input type="text" id="blank-input" placeholder="${currentLanguage === 'ar' ? 'اكتب الإجابة...' : 'Écrivez la réponse...'}">
                    <button class="btn btn-primary" onclick="checkFillBlank('${item.french.replace(/'/g, "\\'")}')">
                        ${currentLanguage === 'ar' ? 'تحقق' : 'Vérifier'}
                    </button>
                </div>
                <div class="fillblanks-hint">${currentLanguage === 'ar' ? 'الترجمة:' : 'Traduction:'} ${item.arabic}</div>
                <div class="fillblanks-feedback" id="fillblanks-feedback"></div>
            </div>
        `;
    } else {
        // اختيار كلمة عشوائية للإخفاء
        const blankIndex = Math.floor(Math.random() * words.length);
        const blankWord = words[blankIndex];
        const sentenceWithBlank = words.map((word, i) =>
            i === blankIndex ? '<span class="blank">_______</span>' : word
        ).join(' ');

        gameContent.innerHTML = `
            <div class="fillblanks-container">
                <div class="fillblanks-question">
                    <div class="question-label">${currentLanguage === 'ar' ? 'أكمل الجملة:' : 'Complétez la phrase:'}</div>
                    <div class="blank-sentence">${sentenceWithBlank}</div>
                </div>
                <div class="fillblanks-input">
                    <input type="text" id="blank-input" placeholder="${currentLanguage === 'ar' ? 'اكتب الكلمة الناقصة...' : 'Écrivez le mot manquant...'}">
                    <button class="btn btn-primary" onclick="checkFillBlank('${blankWord.replace(/'/g, "\\'")}')">
                        ${currentLanguage === 'ar' ? 'تحقق' : 'Vérifier'}
                    </button>
                </div>
                <div class="fillblanks-hint">${currentLanguage === 'ar' ? 'الترجمة:' : 'Traduction:'} ${item.arabic}</div>
                <div class="fillblanks-feedback" id="fillblanks-feedback"></div>
            </div>
        `;
    }
}

// فحص إجابة ملء الفراغ
function checkFillBlank(correctAnswer) {
    const input = document.getElementById('blank-input');
    const userAnswer = input.value.trim().toLowerCase();
    const correct = correctAnswer.trim().toLowerCase();
    const feedback = document.getElementById('fillblanks-feedback');

    input.disabled = true;

    if (userAnswer === correct) {
        feedback.innerHTML = `<div class="feedback-correct">✅ ${currentLanguage === 'ar' ? 'إجابة صحيحة!' : 'Réponse correcte!'}</div>`;
        score += 10;
        correctAnswers++;
    } else {
        feedback.innerHTML = `<div class="feedback-wrong">❌ ${currentLanguage === 'ar' ? 'إجابة خاطئة. الإجابة الصحيحة:' : 'Réponse incorrecte. La bonne réponse:'} ${correctAnswer}</div>`;
    }

    updateProgress();
}

// تحميل لعبة المطابقة
function loadMatching() {
    const gameContent = document.getElementById('game-content');

    // أخذ 6 عناصر للمطابقة
    const matchItems = lessonData.slice(0, Math.min(6, lessonData.length));

    gameContent.innerHTML = `
        <div class="matching-container">
            <div class="matching-instructions">
                ${currentLanguage === 'ar' ? 'اضغط على الكلمة الفرنسية ثم اضغط على ترجمتها' : 'Cliquez sur le mot français puis sur sa traduction'}
            </div>
            <div class="matching-grid">
                <div class="matching-column">
                    <h4>${currentLanguage === 'ar' ? 'الفرنسية' : 'Français'}</h4>
                    ${matchItems.map((item, i) => `
                        <button class="match-item french" data-index="${i}" onclick="selectMatch(this, 'french', ${i})">
                            ${item.french}
                        </button>
                    `).join('')}
                </div>
                <div class="matching-column">
                    <h4>${currentLanguage === 'ar' ? 'العربية' : 'Arabe'}</h4>
                    ${shuffleArray(matchItems.map((item, i) => ({arabic: item.arabic || item.french, index: i}))).map((item) => `
                        <button class="match-item arabic" data-index="${item.index}" onclick="selectMatch(this, 'arabic', ${item.index})">
                            ${item.arabic}
                        </button>
                    `).join('')}
                </div>
            </div>
            <div class="matching-feedback" id="matching-feedback"></div>
        </div>
    `;
}

let selectedFrench = null;
let selectedArabic = null;
let matchedPairs = 0;

function selectMatch(button, type, index) {
    if (button.classList.contains('matched')) return;

    if (type === 'french') {
        // إزالة التحديد السابق
        document.querySelectorAll('.match-item.french').forEach(btn => btn.classList.remove('selected'));
        button.classList.add('selected');
        selectedFrench = { button, index };
    } else {
        // إزالة التحديد السابق
        document.querySelectorAll('.match-item.arabic').forEach(btn => btn.classList.remove('selected'));
        button.classList.add('selected');
        selectedArabic = { button, index };
    }

    // فحص المطابقة
    if (selectedFrench && selectedArabic) {
        const feedback = document.getElementById('matching-feedback');

        if (selectedFrench.index === selectedArabic.index) {
            // مطابقة صحيحة
            selectedFrench.button.classList.add('matched');
            selectedArabic.button.classList.add('matched');
            selectedFrench.button.classList.remove('selected');
            selectedArabic.button.classList.remove('selected');

            matchedPairs++;
            score += 10;
            correctAnswers++;

            feedback.innerHTML = `<div class="feedback-correct">✅ ${currentLanguage === 'ar' ? 'مطابقة صحيحة!' : 'Bonne correspondance!'}</div>`;

            // فحص إذا انتهت اللعبة
            const totalPairs = Math.min(6, lessonData.length);
            if (matchedPairs === totalPairs) {
                setTimeout(() => {
                    showGameResult();
                }, 1000);
            }
        } else {
            // مطابقة خاطئة
            feedback.innerHTML = `<div class="feedback-wrong">❌ ${currentLanguage === 'ar' ? 'مطابقة خاطئة' : 'Mauvaise correspondance'}</div>`;

            setTimeout(() => {
                selectedFrench.button.classList.remove('selected');
                selectedArabic.button.classList.remove('selected');
                feedback.innerHTML = '';
            }, 1000);
        }

        selectedFrench = null;
        selectedArabic = null;
        updateProgress();
    }
}

// الحصول على إجابات خاطئة عشوائية
function getRandomWrongAnswers(currentIndex, count) {
    const wrongAnswers = [];
    const availableAnswers = lessonData
        .filter((_, i) => i !== currentIndex)
        .map(item => item.arabic || item.french);

    while (wrongAnswers.length < count && wrongAnswers.length < availableAnswers.length) {
        const randomIndex = Math.floor(Math.random() * availableAnswers.length);
        const answer = availableAnswers[randomIndex];
        if (!wrongAnswers.includes(answer)) {
            wrongAnswers.push(answer);
        }
    }

    return wrongAnswers;
}

// خلط المصفوفة
function shuffleArray(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

// السؤال السابق
function previousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        reloadCurrentQuestion();
    }
}

// السؤال التالي
function nextQuestion() {
    if (currentQuestionIndex < lessonData.length - 1) {
        currentQuestionIndex++;
        reloadCurrentQuestion();
    } else {
        showGameResult();
    }
}

// إعادة تحميل السؤال الحالي
function reloadCurrentQuestion() {
    switch (currentGameType) {
        case 'flashcards':
            loadFlashcards();
            break;
        case 'quiz':
            loadQuiz();
            break;
        case 'fillblanks':
            loadFillBlanks();
            break;
        case 'matching':
            matchedPairs = 0;
            loadMatching();
            break;
    }
    updateProgress();
}

// تحديث التقدم
function updateProgress() {
    document.getElementById('score-value').textContent = score;
    document.getElementById('progress-value').textContent = `${currentQuestionIndex + 1}/${totalQuestions}`;
}

// إظهار نتيجة اللعبة
function showGameResult() {
    document.getElementById('game-content').style.display = 'none';
    document.getElementById('game-controls').style.display = 'none';
    document.getElementById('game-result').style.display = 'block';

    const accuracy = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

    document.getElementById('final-score').textContent = score;
    document.getElementById('correct-answers').textContent = `${correctAnswers}/${totalQuestions}`;
    document.getElementById('accuracy').textContent = accuracy + '%';
}

// إعادة اللعبة
function restartGame() {
    currentQuestionIndex = 0;
    score = 0;
    correctAnswers = 0;
    matchedPairs = 0;

    document.getElementById('game-content').style.display = 'block';
    document.getElementById('game-controls').style.display = 'flex';
    document.getElementById('game-result').style.display = 'none';

    reloadCurrentQuestion();
}

// العودة للخيارات
function backToOptions() {
    document.getElementById('upload-section').style.display = 'block';
    document.getElementById('game-section').style.display = 'none';
    document.getElementById('game-options').style.display = 'block';
}

// تهيئة الصفحة
document.addEventListener('DOMContentLoaded', () => {
    updateLanguage();
});
