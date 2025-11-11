// إعدادات عامة
let pdfData = null;
let extractedText = '';
let vocabulary = [];
let currentGame = null;
let gameData = {};

// تهيئة PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// التعامل مع رفع ملف PDF
document.getElementById('pdf-input').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
        await processPDF(file);
    }
});

// السحب والإفلات
const uploadZone = document.getElementById('upload-zone');
uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.style.borderColor = 'var(--primary-color)';
});

uploadZone.addEventListener('dragleave', () => {
    uploadZone.style.borderColor = 'var(--border-color)';
});

uploadZone.addEventListener('drop', async (e) => {
    e.preventDefault();
    uploadZone.style.borderColor = 'var(--border-color)';
    const file = e.dataTransfer.files[0];
    if (file && file.type === 'application/pdf') {
        await processPDF(file);
    }
});

// معالجة ملف PDF
async function processPDF(file) {
    const progressBar = document.getElementById('progress-bar');
    const progressFill = document.getElementById('progress-fill');
    const progressText = document.getElementById('progress-text');

    progressBar.style.display = 'block';
    progressFill.style.width = '0%';
    progressText.textContent = '0%';

    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
        let fullText = '';

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += pageText + '\n';

            const progress = Math.round((i / pdf.numPages) * 100);
            progressFill.style.width = progress + '%';
            progressText.textContent = progress + '%';
        }

        extractedText = fullText;
        processExtractedText(fullText);

        setTimeout(() => {
            document.getElementById('upload-section').style.display = 'none';
            document.getElementById('game-selection').style.display = 'block';
        }, 500);

    } catch (error) {
        console.error('Error processing PDF:', error);
        alert('حدث خطأ في معالجة ملف PDF. يرجى المحاولة مرة أخرى.');
        progressBar.style.display = 'none';
    }
}

// معالجة النص المستخرج
function processExtractedText(text) {
    // استخراج المفردات والجمل
    vocabulary = [];

    // البحث عن الأنماط الشائعة في دروس الفرنسية
    // نمط 1: كلمة: ترجمة
    const pattern1 = /([A-Za-zÀ-ÿ\s'-]+)\s*[:：]\s*([أ-ي\s]+)/g;
    let matches = text.matchAll(pattern1);
    for (const match of matches) {
        vocabulary.push({
            french: match[1].trim(),
            arabic: match[2].trim(),
            type: 'word'
        });
    }

    // نمط 2: كلمة - ترجمة
    const pattern2 = /([A-Za-zÀ-ÿ\s'-]+)\s*[-–—]\s*([أ-ي\s]+)/g;
    matches = text.matchAll(pattern2);
    for (const match of matches) {
        vocabulary.push({
            french: match[1].trim(),
            arabic: match[2].trim(),
            type: 'word'
        });
    }

    // نمط 3: جمل طويلة
    const pattern3 = /([A-Za-zÀ-ÿ\s',.-]+\?)\s*[:\-–—]?\s*([أ-ي\s؟]+)/g;
    matches = text.matchAll(pattern3);
    for (const match of matches) {
        if (match[1].length > 15) {
            vocabulary.push({
                french: match[1].trim(),
                arabic: match[2].trim(),
                type: 'sentence'
            });
        }
    }

    // إزالة التكرارات
    vocabulary = vocabulary.filter((item, index, self) =>
        index === self.findIndex((t) => t.french === item.french)
    );

    // إذا لم يتم العثور على مفردات، إضافة أمثلة افتراضية
    if (vocabulary.length === 0) {
        vocabulary = getDefaultVocabulary();
    }

    console.log(`تم استخراج ${vocabulary.length} عنصر`);
}

// مفردات افتراضية للتجربة
function getDefaultVocabulary() {
    return [
        { french: 'Bonjour', arabic: 'مرحبا', type: 'word' },
        { french: 'Merci', arabic: 'شكرا', type: 'word' },
        { french: 'Au revoir', arabic: 'وداعا', type: 'word' },
        { french: 'S\'il vous plaît', arabic: 'من فضلك', type: 'word' },
        { french: 'Oui', arabic: 'نعم', type: 'word' },
        { french: 'Non', arabic: 'لا', type: 'word' },
        { french: 'Comment allez-vous?', arabic: 'كيف حالك؟', type: 'sentence' },
        { french: 'Je m\'appelle', arabic: 'اسمي', type: 'word' },
        { french: 'Enchanté', arabic: 'سعيد بلقائك', type: 'word' },
        { french: 'Bonne journée', arabic: 'يوم سعيد', type: 'word' },
        { french: 'Pardon', arabic: 'عفوا', type: 'word' },
        { french: 'Excusez-moi', arabic: 'اعذرني', type: 'word' },
        { french: 'Je ne comprends pas', arabic: 'لا أفهم', type: 'sentence' },
        { french: 'Pouvez-vous répéter?', arabic: 'هل يمكنك الإعادة؟', type: 'sentence' },
        { french: 'Bonsoir', arabic: 'مساء الخير', type: 'word' }
    ];
}

// تبديل الإدخال اليدوي
function toggleManualInput() {
    const optionsCard = document.getElementById('options-card');
    const toggleText = document.getElementById('toggle-text');

    if (optionsCard.style.display === 'none' || !optionsCard.style.display) {
        optionsCard.style.display = 'block';
        toggleText.textContent = 'إخفاء الإدخال اليدوي';
    } else {
        optionsCard.style.display = 'none';
        toggleText.textContent = 'إدخال نص يدوياً';
    }
}

// معالجة النص اليدوي
function processManualText() {
    const text = document.getElementById('manual-text').value;
    if (text.trim() === '') {
        alert('الرجاء إدخال نص');
        return;
    }

    extractedText = text;
    processExtractedText(text);

    document.getElementById('upload-section').style.display = 'none';
    document.getElementById('game-selection').style.display = 'block';
}

// بدء اللعبة
function startGame(gameType) {
    currentGame = gameType;
    document.getElementById('game-selection').style.display = 'none';
    document.getElementById('game-area').style.display = 'block';

    // إخفاء جميع الألعاب
    document.querySelectorAll('.game-content').forEach(game => {
        game.classList.remove('active');
    });

    // إظهار اللعبة المختارة
    const gameElement = document.getElementById(gameType + '-game');
    if (gameElement) {
        gameElement.classList.add('active');
    }

    // تهيئة اللعبة المختارة
    switch(gameType) {
        case 'flashcards':
            initFlashcards();
            break;
        case 'quiz':
            initQuiz();
            break;
        case 'matching':
            initMatching();
            break;
        case 'typing':
            initTyping();
            break;
        case 'listening':
            initListening();
            break;
        case 'memory':
            initMemory();
            break;
    }
}

// ========== لعبة بطاقات التذكر ==========
function initFlashcards() {
    gameData.flashcards = {
        currentIndex: 0,
        cards: [...vocabulary],
        knowledge: {}
    };

    updateFlashcard();
}

function updateFlashcard() {
    const data = gameData.flashcards;
    const card = data.cards[data.currentIndex];

    document.getElementById('card-front').textContent = card.french;
    document.getElementById('card-back').textContent = card.arabic;
    document.getElementById('card-counter').textContent = `${data.currentIndex + 1} / ${data.cards.length}`;

    const progress = ((data.currentIndex + 1) / data.cards.length) * 100;
    document.getElementById('flashcard-progress').style.width = progress + '%';

    // إزالة الانقلاب
    document.getElementById('flashcard').classList.remove('flipped');

    // تحديث الأزرار
    document.getElementById('prev-btn').disabled = data.currentIndex === 0;
    document.getElementById('next-btn').disabled = data.currentIndex === data.cards.length - 1;
}

function flipCard() {
    document.getElementById('flashcard').classList.toggle('flipped');
}

function previousCard() {
    if (gameData.flashcards.currentIndex > 0) {
        gameData.flashcards.currentIndex--;
        updateFlashcard();
    }
}

function nextCard() {
    if (gameData.flashcards.currentIndex < gameData.flashcards.cards.length - 1) {
        gameData.flashcards.currentIndex++;
        updateFlashcard();
    }
}

function speakCard() {
    const card = gameData.flashcards.cards[gameData.flashcards.currentIndex];
    const utterance = new SpeechSynthesisUtterance(card.french);
    utterance.lang = 'fr-FR';
    speechSynthesis.speak(utterance);
}

function markCard(level) {
    const cardId = gameData.flashcards.currentIndex;
    gameData.flashcards.knowledge[cardId] = level;

    if (gameData.flashcards.currentIndex < gameData.flashcards.cards.length - 1) {
        nextCard();
    } else {
        showResults('flashcards');
    }
}

// ========== اختبار تفاعلي ==========
function initQuiz() {
    gameData.quiz = {
        currentQuestion: 0,
        score: 0,
        questions: generateQuizQuestions(vocabulary),
        answered: false
    };

    showQuestion();
}

function generateQuizQuestions(vocab) {
    const questions = [];
    const shuffled = [...vocab].sort(() => Math.random() - 0.5);

    shuffled.forEach((item, index) => {
        if (index < 10) { // 10 أسئلة كحد أقصى
            const wrongAnswers = vocab
                .filter(v => v.arabic !== item.arabic)
                .sort(() => Math.random() - 0.5)
                .slice(0, 3)
                .map(v => v.arabic);

            const options = [item.arabic, ...wrongAnswers].sort(() => Math.random() - 0.5);

            questions.push({
                question: `ما معنى: ${item.french}`,
                options: options,
                correct: item.arabic
            });
        }
    });

    return questions;
}

function showQuestion() {
    const data = gameData.quiz;
    const question = data.questions[data.currentQuestion];

    document.getElementById('question-text').textContent = question.question;
    document.getElementById('quiz-counter').textContent = `${data.currentQuestion + 1}/${data.questions.length}`;
    document.getElementById('quiz-score').textContent = data.score;

    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';

    question.options.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = option;
        btn.onclick = () => selectAnswer(option, btn);
        optionsContainer.appendChild(btn);
    });

    document.getElementById('feedback-message').textContent = '';
    data.answered = false;
}

function selectAnswer(answer, btn) {
    if (gameData.quiz.answered) return;

    const data = gameData.quiz;
    const question = data.questions[data.currentQuestion];
    const feedback = document.getElementById('feedback-message');

    data.answered = true;

    if (answer === question.correct) {
        btn.classList.add('correct');
        feedback.textContent = '✓ إجابة صحيحة!';
        feedback.className = 'feedback-message correct';
        data.score++;
        document.getElementById('quiz-score').textContent = data.score;
    } else {
        btn.classList.add('wrong');
        feedback.textContent = `✗ خطأ! الإجابة الصحيحة: ${question.correct}`;
        feedback.className = 'feedback-message wrong';

        // إظهار الإجابة الصحيحة
        document.querySelectorAll('.option-btn').forEach(b => {
            if (b.textContent === question.correct) {
                b.classList.add('correct');
            }
        });
    }
}

function nextQuestion() {
    if (!gameData.quiz.answered) {
        alert('الرجاء اختيار إجابة أولاً');
        return;
    }

    const data = gameData.quiz;
    if (data.currentQuestion < data.questions.length - 1) {
        data.currentQuestion++;
        showQuestion();
    } else {
        showResults('quiz');
    }
}

// ========== مطابقة الكلمات ==========
function initMatching() {
    const items = [...vocabulary].slice(0, 8).sort(() => Math.random() - 0.5);

    gameData.matching = {
        items: items,
        selected: null,
        matched: [],
        startTime: Date.now(),
        timer: null
    };

    createMatchingBoard();
    startTimer();
}

function createMatchingBoard() {
    const frenchColumn = document.getElementById('french-column');
    const arabicColumn = document.getElementById('arabic-column');

    frenchColumn.innerHTML = '';
    arabicColumn.innerHTML = '';

    const shuffledArabic = [...gameData.matching.items].sort(() => Math.random() - 0.5);

    gameData.matching.items.forEach((item, index) => {
        const frenchItem = document.createElement('div');
        frenchItem.className = 'match-item';
        frenchItem.textContent = item.french;
        frenchItem.dataset.id = index;
        frenchItem.onclick = () => selectMatch(frenchItem, 'french', index);
        frenchColumn.appendChild(frenchItem);
    });

    shuffledArabic.forEach((item, shuffledIndex) => {
        const originalIndex = gameData.matching.items.indexOf(item);
        const arabicItem = document.createElement('div');
        arabicItem.className = 'match-item';
        arabicItem.textContent = item.arabic;
        arabicItem.dataset.id = originalIndex;
        arabicItem.onclick = () => selectMatch(arabicItem, 'arabic', originalIndex);
        arabicColumn.appendChild(arabicItem);
    });

    updateMatchingStats();
}

function selectMatch(element, side, id) {
    if (element.classList.contains('matched')) return;

    const data = gameData.matching;

    if (!data.selected) {
        element.classList.add('selected');
        data.selected = { element, side, id };
    } else {
        if (data.selected.side === side) {
            data.selected.element.classList.remove('selected');
            element.classList.add('selected');
            data.selected = { element, side, id };
        } else {
            if (data.selected.id === id) {
                // مطابقة صحيحة
                element.classList.add('matched');
                data.selected.element.classList.add('matched');
                data.matched.push(id);
                data.selected = null;

                updateMatchingStats();

                if (data.matched.length === data.items.length) {
                    stopTimer();
                    showResults('matching');
                }
            } else {
                // مطابقة خاطئة
                element.classList.add('selected');
                setTimeout(() => {
                    element.classList.remove('selected');
                    data.selected.element.classList.remove('selected');
                    data.selected = null;
                }, 500);
            }
        }
    }
}

function updateMatchingStats() {
    const remaining = gameData.matching.items.length - gameData.matching.matched.length;
    document.getElementById('remaining-matches').textContent = remaining;
}

function startTimer() {
    gameData.matching.timer = setInterval(() => {
        const elapsed = Math.floor((Date.now() - gameData.matching.startTime) / 1000);
        const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
        const seconds = (elapsed % 60).toString().padStart(2, '0');
        document.getElementById('timer').textContent = `${minutes}:${seconds}`;
    }, 1000);
}

function stopTimer() {
    if (gameData.matching && gameData.matching.timer) {
        clearInterval(gameData.matching.timer);
    }
}

// ========== تمرين الكتابة ==========
function initTyping() {
    gameData.typing = {
        currentIndex: 0,
        correct: 0,
        words: [...vocabulary].sort(() => Math.random() - 0.5)
    };

    showTypingWord();

    document.getElementById('typing-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            checkTyping();
        }
    });
}

function showTypingWord() {
    const data = gameData.typing;
    const word = data.words[data.currentIndex];

    document.getElementById('arabic-word').textContent = word.arabic;
    document.getElementById('typing-counter').textContent = `${data.currentIndex + 1}/${data.words.length}`;
    document.getElementById('typing-correct').textContent = data.correct;
    document.getElementById('typing-input').value = '';
    document.getElementById('typing-feedback').textContent = '';
    document.getElementById('typing-input').focus();
}

function checkTyping() {
    const data = gameData.typing;
    const word = data.words[data.currentIndex];
    const input = document.getElementById('typing-input').value.trim();
    const feedback = document.getElementById('typing-feedback');

    if (input === '') {
        alert('الرجاء كتابة الإجابة');
        return;
    }

    if (input.toLowerCase() === word.french.toLowerCase()) {
        feedback.textContent = '✓ صحيح! ' + word.french;
        feedback.className = 'typing-feedback correct';
        data.correct++;
        document.getElementById('typing-correct').textContent = data.correct;
    } else {
        feedback.textContent = `✗ خطأ! الإجابة الصحيحة: ${word.french}`;
        feedback.className = 'typing-feedback wrong';
    }

    setTimeout(() => {
        if (data.currentIndex < data.words.length - 1) {
            data.currentIndex++;
            showTypingWord();
        } else {
            showResults('typing');
        }
    }, 2000);
}

function skipWord() {
    const data = gameData.typing;
    if (data.currentIndex < data.words.length - 1) {
        data.currentIndex++;
        showTypingWord();
    } else {
        showResults('typing');
    }
}

// ========== الاستماع والنطق ==========
function initListening() {
    gameData.listening = {
        currentIndex: 0,
        words: [...vocabulary].sort(() => Math.random() - 0.5),
        showingAnswer: false
    };

    showListenWord();
}

function showListenWord() {
    const data = gameData.listening;
    const word = data.words[data.currentIndex];

    document.getElementById('listening-counter').textContent = `${data.currentIndex + 1}/${data.words.length}`;
    document.getElementById('word-display').style.display = 'none';
    document.getElementById('word-display').textContent = word.french;

    const optionsContainer = document.getElementById('listen-options');
    optionsContainer.innerHTML = '';

    const wrongOptions = vocabulary
        .filter(v => v.arabic !== word.arabic)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map(v => v.arabic);

    const options = [word.arabic, ...wrongOptions].sort(() => Math.random() - 0.5);

    options.forEach(option => {
        const btn = document.createElement('div');
        btn.className = 'listen-option';
        btn.textContent = option;
        btn.onclick = () => checkListenAnswer(option, btn, word.arabic);
        optionsContainer.appendChild(btn);
    });

    data.showingAnswer = false;
}

function playAudio() {
    const word = gameData.listening.words[gameData.listening.currentIndex];
    const utterance = new SpeechSynthesisUtterance(word.french);
    utterance.lang = 'fr-FR';
    speechSynthesis.speak(utterance);
}

function checkListenAnswer(answer, btn, correct) {
    if (gameData.listening.showingAnswer) return;

    gameData.listening.showingAnswer = true;

    if (answer === correct) {
        btn.classList.add('correct');
    } else {
        btn.classList.add('wrong');
        document.querySelectorAll('.listen-option').forEach(b => {
            if (b.textContent === correct) {
                b.classList.add('correct');
            }
        });
    }
}

function showListenAnswer() {
    document.getElementById('word-display').style.display = 'block';
    gameData.listening.showingAnswer = true;
}

function nextListenWord() {
    const data = gameData.listening;
    if (data.currentIndex < data.words.length - 1) {
        data.currentIndex++;
        showListenWord();
    } else {
        showResults('listening');
    }
}

// ========== لعبة الذاكرة ==========
function initMemory() {
    const items = [...vocabulary].slice(0, 8);
    const cards = [];

    items.forEach((item, index) => {
        cards.push({ id: index, content: item.french, type: 'french' });
        cards.push({ id: index, content: item.arabic, type: 'arabic' });
    });

    gameData.memory = {
        cards: cards.sort(() => Math.random() - 0.5),
        flipped: [],
        matched: [],
        moves: 0
    };

    createMemoryGrid();
}

function createMemoryGrid() {
    const grid = document.getElementById('memory-grid');
    grid.innerHTML = '';

    gameData.memory.cards.forEach((card, index) => {
        const cardElement = document.createElement('div');
        cardElement.className = 'memory-card';
        cardElement.dataset.index = index;
        cardElement.onclick = () => flipMemoryCard(index);

        const inner = document.createElement('div');
        inner.className = 'memory-card-inner';

        const front = document.createElement('div');
        front.className = 'memory-card-front';
        front.textContent = '?';

        const back = document.createElement('div');
        back.className = 'memory-card-back';
        back.textContent = card.content;

        inner.appendChild(front);
        inner.appendChild(back);
        cardElement.appendChild(inner);
        grid.appendChild(cardElement);
    });

    updateMemoryStats();
}

function flipMemoryCard(index) {
    const data = gameData.memory;
    const card = data.cards[index];
    const cardElement = document.querySelector(`[data-index="${index}"]`);

    if (data.flipped.length >= 2 || data.flipped.includes(index) ||
        data.matched.includes(card.id)) {
        return;
    }

    cardElement.classList.add('flipped');
    data.flipped.push(index);

    if (data.flipped.length === 2) {
        data.moves++;
        updateMemoryStats();

        const card1 = data.cards[data.flipped[0]];
        const card2 = data.cards[data.flipped[1]];

        if (card1.id === card2.id) {
            // مطابقة صحيحة
            data.matched.push(card1.id);
            data.flipped.forEach(i => {
                document.querySelector(`[data-index="${i}"]`).classList.add('matched');
            });
            data.flipped = [];

            updateMemoryStats();

            if (data.matched.length === vocabulary.slice(0, 8).length) {
                showResults('memory');
            }
        } else {
            // مطابقة خاطئة
            setTimeout(() => {
                data.flipped.forEach(i => {
                    document.querySelector(`[data-index="${i}"]`).classList.remove('flipped');
                });
                data.flipped = [];
            }, 1000);
        }
    }
}

function updateMemoryStats() {
    document.getElementById('moves-counter').textContent = gameData.memory.moves;
    document.getElementById('pairs-counter').textContent =
        `${gameData.memory.matched.length}/${vocabulary.slice(0, 8).length}`;
}

// ========== النتائج ==========
function showResults(gameType) {
    const modal = document.getElementById('results-modal');
    const statsDiv = document.getElementById('results-stats');
    let html = '';

    switch(gameType) {
        case 'flashcards':
            const knowledge = gameData.flashcards.knowledge;
            const know = Object.values(knowledge).filter(v => v === 'know').length;
            const review = Object.values(knowledge).filter(v => v === 'review').length;
            const learn = Object.values(knowledge).filter(v => v === 'learn').length;
            html = `
                <div class="results-stat">أعرفها: <strong>${know}</strong></div>
                <div class="results-stat">أراجعها: <strong>${review}</strong></div>
                <div class="results-stat">أتعلمها: <strong>${learn}</strong></div>
            `;
            break;

        case 'quiz':
            const score = gameData.quiz.score;
            const total = gameData.quiz.questions.length;
            const percentage = Math.round((score / total) * 100);
            html = `
                <div class="results-stat">النتيجة: <strong>${score}/${total}</strong></div>
                <div class="results-stat">النسبة المئوية: <strong>${percentage}%</strong></div>
            `;
            break;

        case 'matching':
            const elapsed = Math.floor((Date.now() - gameData.matching.startTime) / 1000);
            const minutes = Math.floor(elapsed / 60);
            const seconds = elapsed % 60;
            html = `
                <div class="results-stat">الوقت: <strong>${minutes}:${seconds.toString().padStart(2, '0')}</strong></div>
                <div class="results-stat">المطابقات: <strong>${gameData.matching.matched.length}</strong></div>
            `;
            break;

        case 'typing':
            const correct = gameData.typing.correct;
            const totalWords = gameData.typing.words.length;
            const accuracy = Math.round((correct / totalWords) * 100);
            html = `
                <div class="results-stat">الصحيحة: <strong>${correct}/${totalWords}</strong></div>
                <div class="results-stat">الدقة: <strong>${accuracy}%</strong></div>
            `;
            break;

        case 'memory':
            html = `
                <div class="results-stat">المحاولات: <strong>${gameData.memory.moves}</strong></div>
                <div class="results-stat">الأزواج: <strong>${gameData.memory.matched.length}</strong></div>
            `;
            break;
    }

    statsDiv.innerHTML = html;
    modal.classList.add('show');
}

// ========== التنقل ==========
function backToUpload() {
    document.getElementById('game-selection').style.display = 'none';
    document.getElementById('upload-section').style.display = 'block';
    document.getElementById('progress-bar').style.display = 'none';
}

function backToGameSelection() {
    document.getElementById('game-area').style.display = 'none';
    document.getElementById('game-selection').style.display = 'block';
    document.getElementById('results-modal').classList.remove('show');

    // إيقاف المؤقت إذا كان يعمل
    if (gameData.matching && gameData.matching.timer) {
        clearInterval(gameData.matching.timer);
    }
}

function restartGame() {
    document.getElementById('results-modal').classList.remove('show');
    startGame(currentGame);
}
