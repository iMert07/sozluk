let allWords = [];
let lastSelectedWord = null;
let currentRandomWord = null;
let isGreek = false;
let currentSelectedLetter = null;
let currentLetterPage = 0;
let sortConfig = { key: 'harf', direction: 'asc' }; 
let etySortConfig = { key: 'label', direction: 'asc' }; 
let lenSortConfig = { key: 'length', direction: 'asc', mode: 'harf' }; // mode: 'harf' | 'hece' | 'birlikte'

let activeOriginFilter = null;
let currentOriginPage = 0;

let activeLengthFilter = null; // harf/hece modunda number, birlikte modunda "5-2" string
let activeLengthMode = 'harf';
let currentLengthPage = 0;

let activeTypeFilter = null; // "Fiil", "Canlı", "Renk", "Element"
let activeTypeTitle = null;  // "Fiiller", "Canlılar", "Renkler", "Elementler"
let currentTypePage = 0;

let isNavigatingFromHash = false;
let searchHistory = JSON.parse(localStorage.getItem('orum_history')) || [];

const PAGE_SIZE = 36;
const customAlphabet = "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVXYZ".split("");
const latinToGreekMap = { "a":"Α","A":"Α", "b":"Β","B":"Β", "c":"J","C":"J", "ç":"C","Ç":"C", "d":"D","D":"D", "e":"Ε","E":"Ε", "f":"F","F":"F", "g":"G","G":"G", "ğ":"Γ","Ğ":"Γ", "h":"Η","H":"Η", "ı":"Ь","I":"Ь", "i":"Ͱ","İ":"Ͱ", "j":"Σ","J":"Σ", "k":"Κ","K":"Κ", "l":"L","L":"L", "m":"Μ","M":"Μ", "n":"Ν","N":"Ν", "o":"Q","O":"Q", "ö":"Ω","Ö":"Ω", "p":"Π","P":"Π", "r":"Ρ","R":"Ρ", "s":"S","S":"S", "ş":"Ш","Ş":"Ш", "t":"Τ","T":"Τ", "u":"U","U":"U", "ü":"Υ","Ü":"Υ", "v":"V","V":"V", "x":"Ψ","X":"Ψ", "y":"R","Y":"R", "z":"Ζ","Z":"Z" };

// ==================== SES EFEKTLERİ VE KALP KIRILMA ANİMASYONU ====================
let audioCtx = null;

function ensureQuizFXStyles() {
    if (document.getElementById('orum-quiz-fx-styles')) return;
    const style = document.createElement('style');
    style.id = 'orum-quiz-fx-styles';
    style.textContent = `
        @keyframes orumHeartBreak {
            0%   { transform: scale(1) rotate(0deg); }
            20%  { transform: scale(1.35) rotate(-14deg); }
            40%  { transform: scale(1.25) rotate(14deg); }
            60%  { transform: scale(1.1) rotate(-8deg); }
            80%  { transform: scale(1.05) rotate(6deg); }
            100% { transform: scale(1) rotate(0deg); }
        }
        .orum-heart-break {
            display: inline-block;
            animation: orumHeartBreak 0.55s ease-in-out;
        }
    `;
    document.head.appendChild(style);
}

function playFeedbackSound(isCorrect) {
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        if (!audioCtx) audioCtx = new AudioContextClass();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const now = audioCtx.currentTime;
        const gain = audioCtx.createGain();
        gain.connect(audioCtx.destination);

        if (isCorrect) {
            // Doğru sesi: yukarı çıkan neşeli iki nota
            const osc1 = audioCtx.createOscillator();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(523.25, now); // C5
            osc1.frequency.setValueAtTime(659.25, now + 0.09); // E5
            gain.gain.setValueAtTime(0.14, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
            osc1.connect(gain);
            osc1.start(now);
            osc1.stop(now + 0.28);
        } else {
            // Yanlış sesi: aşağı inen yumuşak hata tonu
            const osc = audioCtx.createOscillator();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(280, now);
            osc.frequency.exponentialRampToValueAtTime(160, now + 0.24);
            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
            osc.connect(gain);
            osc.start(now);
            osc.stop(now + 0.26);
        }
    } catch (e) {
        // Ses çalınamazsa sessizce geç
    }
}

function triggerHeartBreakAnimation() {
    ensureQuizFXStyles();
    const heartsEl = document.getElementById('orum-quiz-hearts');
    if (heartsEl && heartsEl.parentElement) {
        const container = heartsEl.parentElement;
        container.classList.remove('orum-heart-break');
        void container.offsetWidth; // Animasyonu yeniden tetikle
        container.classList.add('orum-heart-break');
    }
}

// İstatistik ve uzunluk/hece hesaplamalarında tire (-) ve sonrasını yok say
function getCountableText(str) {
    if (!str) return "";
    return str.split('-')[0].trim();
}

// Şapkalı harfleri normalize et (â->A, î->I, û->U vb.)
function normalizeCircumflex(str) {
    if (!str) return "";
    return str
        .replace(/[âÂàÀáÁäÄ]/g, 'A')
        .replace(/[êÊèÈéÉëË]/g, 'E')
        .replace(/[îÎìÌíÍïÏ]/g, 'İ')
        .replace(/[ôÔòÒóÓ]/g, 'O')
        .replace(/[ûÛùÙúÚ]/g, 'U');
}

// ==================== GLOBAL BOŞLUK DARALTMA (TÜM SİTE) ====================
function tightenGlobalSpacing() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        let p = searchInput.parentElement;
        for (let i = 0; i < 3 && p; i++) {
            p.classList.remove('mb-8', 'mb-10', 'mb-12', 'my-8', 'my-10', 'my-12', 'mt-8', 'mt-10', 'mt-12', 'py-8', 'py-10', 'py-12', 'pt-8', 'pt-10', 'pt-12', 'pb-8', 'pb-10', 'pb-12');
            if (p.tagName === 'MAIN') {
                p.style.paddingTop = '1rem';
                p.style.paddingBottom = '1.5rem';
            } else if (p.classList.contains('relative')) {
                p.style.marginBottom = '0.75rem';
                p.style.marginTop = '0';
            }
            p = p.parentElement;
        }
    }

    ['welcome-box', 'stats-card', 'random-word-card', 'alphabet-section', 'stats-section', 'ety-section', 'length-section', 'learn-section'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.classList.remove('mt-8', 'mt-10', 'mt-12', 'mb-8', 'mb-10', 'mb-12', 'my-8', 'my-10', 'my-12', 'pt-8', 'pt-10', 'pt-12', 'space-y-8', 'space-y-6', 'space-y-4');
        el.style.marginTop = id === 'welcome-box' ? '0.5rem' : (id === 'learn-section' ? '0px' : '0.75rem');
        if (id === 'learn-section') {
            el.style.setProperty('margin-top', '0px', 'important');
            el.style.setProperty('padding-top', '0px', 'important');
        }
    });
}

// #alphabet-list kutusunu (ve etrafındaki çerçeve/boşluğu) gizlemek/göstermek için yardımcı
function toggleAlphabetHeaderBox(show) {
    const list = document.getElementById('alphabet-list');
    if (!list) return;
    if (show) {
        list.style.display = '';
        list.classList.remove('hidden');
        if (list.parentElement && list.parentElement.id !== 'alphabet-section') {
            list.parentElement.style.display = '';
            list.parentElement.classList.remove('hidden');
        }
    } else {
        list.innerHTML = '';
        list.style.display = 'none';
        list.classList.add('hidden');
        const parent = list.parentElement;
        if (parent && parent.id !== 'alphabet-section' && !parent.querySelector('#letter-results') && !parent.querySelector('#alphabet-pagination')) {
            parent.style.display = 'none';
            parent.classList.add('hidden');
        }
    }
}

// ==================== ULUSLARARASI LATİN TABLOSU ====================
const GREEK_TO_INTL_MAP = {
    'Α': 'A', 'Β': 'B', 'Π': 'B', 'C': 'C', 'D': 'D',
    'Ε': 'E', 'F': 'F', 'G': 'G', 'Η': 'H', 'Ͱ': 'I',
    'Ь': 'I', 'J': 'J', 'Κ': 'K', 'L': 'L', 'Μ': 'M',
    'Ν': 'N', 'Ω': 'O', 'Q': 'Q', 'Ρ': 'P', 'S': 'S',
    'Τ': 'T', 'U': 'U', 'V': 'V', 'Ш': 'W', 'Σ': 'W',
    'Ψ': 'X', 'Γ': 'X', 'Υ': 'Y', 'R': 'R', 'Ζ': 'Z'
};

const ORUM_LATINIZATION_MAP = {};
Object.keys(latinToGreekMap).forEach(ch => {
    const up = ch.toLocaleUpperCase('tr-TR');
    const gr = latinToGreekMap[up];
    if (gr && GREEK_TO_INTL_MAP[gr]) {
        ORUM_LATINIZATION_MAP[up] = GREEK_TO_INTL_MAP[gr];
    }
});

function convertToIntlLatin(str) {
    if (!str) return "";
    const cleaned = normalizeCircumflex(str);
    return cleaned.split('').map(ch => {
        if (GREEK_TO_INTL_MAP[ch]) return GREEK_TO_INTL_MAP[ch];
        const up = ch.toLocaleUpperCase('tr-TR');
        if (ORUM_LATINIZATION_MAP[up]) return ORUM_LATINIZATION_MAP[up];
        return up;
    }).join('');
}

const CONFUSABLE_LETTERS = {
    'A': ['E', 'O', 'K', 'M'], 'B': ['R', 'D', 'V', 'F'], 'C': ['Ç', 'J', 'G', 'S'],
    'Ç': ['C', 'J', 'Ş', 'S'], 'D': ['B', 'T', 'R', 'O'], 'E': ['A', 'İ', 'F', 'L'],
    'F': ['E', 'P', 'V', 'H'], 'G': ['Ğ', 'C', 'K', 'O'], 'Ğ': ['G', 'H', 'K', 'Y'],
    'H': ['N', 'M', 'K', 'F'], 'I': ['L', 'T', 'E', 'U'], 'İ': ['L', 'E', 'Y', 'U'],
    'J': ['C', 'Ç', 'Z', 'S'], 'K': ['R', 'X', 'H', 'G'], 'L': ['I', 'İ', 'T', 'E'],
    'M': ['N', 'H', 'B', 'K'], 'N': ['M', 'H', 'R', 'İ'], 'O': ['Ö', 'U', 'D', 'A'],
    'Ö': ['O', 'Ü', 'U', 'D'], 'P': ['R', 'F', 'T', 'D'], 'R': ['Y', 'P', 'B', 'K'],
    'S': ['Ş', 'Z', 'C', 'Ç'], 'Ş': ['S', 'Ç', 'Z', 'C'], 'T': ['D', 'I', 'L', 'P'],
    'U': ['Ü', 'O', 'Ö', 'V'], 'Ü': ['Y', 'U', 'Ö', 'O'], 'V': ['U', 'Ü', 'Y', 'B'],
    'X': ['K', 'Y', 'Z', 'G'], 'Y': ['Ü', 'R', 'V', 'İ'], 'Z': ['S', 'Ş', 'N', 'J']
};

const translations = { 
    'tr': { 
        'title': 'Orum Dili', 
        'nav_learn': 'Öğren',
        'nav_stats': 'Harf Dağılımı', 
        'nav_ety': 'Köken Dağılımı',
        'nav_length': 'Uzunluk Dağılımı',
        'nav_fiiller': 'Fiiller', 
        'nav_canlilar': 'Canlılar', 
        'nav_renkler': 'Renkler', 
        'nav_elementler': 'Elementler',
        'feedback_button_text': 'Geri Bildirim', 
        'search_placeholder': 'Kelime ara...', 
        'about_title': 'Hoş Geldiniz', 
        'about_text_1': 'Bu sözlük, Orum Diline ait kelimeleri ve kökenlerini keşfetmeniz için hazırlanmıştır. Bu dil, Anadolu Türkçesinin özleştirilmesiyle ve kolaylaştırılmasıyla ve ayrıca Azerbaycan Türkçesinden esintilerle oluşturulan yapay bir dildir. Amacım, dilimizin öz zenginliğini kanıtlamaktır. Ancak yapay etkiler görebileceğinizi de unutmayın.',
        'about_text_2': 'Herhangi bir geri bildiriminiz, öneriniz veya yeni sözcük ekleme isteğiniz varsa; lütfen yukarıdaki menüden "Geri Bildirim" butonunu kullanarak bana ulaşın. Katkılarınızla bu sözlüğü daha da zenginleştirebiliriz!',
        'feedback_title': 'Geri Bildirim', 
        'feedback_placeholder': 'Mesajınız...', 
        'feedback_cancel': 'İptal', 
        'feedback_send': 'Gönder', 
        'synonyms_title': 'Eş Anlamlılar', 
        'description_title': 'Açıklama', 
        'example_title': 'Örnek', 
        'etymology_title': 'Köken', 
        'no_result': 'Sonuç bulunamadı',
        'random_title': 'Keşfet',
        'feedback_contact_label': 'Size Nasıl Ulaşabilirim?',
        'feedback_contact_placeholder': 'İsteğe bağlı'
    } 
};

// ==================== ANA SAYFA DÜZENİ (KELİME SAYISI -> ÖĞRENME KUTUSU -> KEŞFET) ====================
function setupHomeLayout() {
    const statsCard = document.getElementById('stats-card');
    const randomCard = document.getElementById('random-word-card');
    if (!statsCard || !randomCard || !randomCard.parentElement) return;

    const parent = randomCard.parentElement;
    parent.insertBefore(statsCard, randomCard);

    let banner = document.getElementById('home-learn-banner');
    if (!banner) {
        banner = document.createElement('button');
        banner.type = 'button';
        banner.id = 'home-learn-banner';
        banner.className = 'w-full text-left bg-[#1294d4] hover:bg-[#0f85bf] text-white rounded-2xl p-5 sm:p-6 shadow-md border-b-4 border-[#0d73a8] transition-all cursor-pointer my-3 flex items-center justify-between gap-4';
        banner.onclick = () => showLearnPage();
    }
    statsCard.insertAdjacentElement('afterend', banner);

    updateHomeLearnBanner();
}

function updateHomeLearnBanner() {
    const banner = document.getElementById('home-learn-banner');
    if (!banner) return;
    const conv = (t) => isGreek ? convertToGreek(t) : t;
    const ptsText = `${learnState.points} Puan`;

    banner.innerHTML = `
        <div class="space-y-1">
            <div class="text-2xl sm:text-3xl font-bold leading-tight">${conv('Eğlenerek Öğren')}</div>
            <div class="text-xs sm:text-sm opacity-90">${conv('Orum Dili harflerini ve kelimelerini keşfetmek için tıkla!')}</div>
        </div>
        <div class="shrink-0 bg-white/15 border border-white/30 px-4 py-2 rounded-xl font-bold text-sm sm:text-base whitespace-nowrap">
            ${conv(ptsText)}
        </div>
    `;
}

// ==================== ÜST MENÜYÜ DÜZENLE ====================
function customizeHeaderNav() {
    document.querySelectorAll('a, button').forEach(el => {
        if (el.getAttribute('data-key') === 'about_page_text') {
            el.remove();
        }
    });

    const navGroups = document.querySelectorAll('header nav, #mobile-menu');
    navGroups.forEach(nav => {
        const learnEl = nav.querySelector('[data-key="nav_learn"]');
        const etyEl = nav.querySelector('[data-key="nav_ety"]');
        const statsEl = nav.querySelector('[data-key="nav_stats"]');

        if (learnEl && etyEl && statsEl) {
            const parent = learnEl.parentElement;
            if (!parent) return;

            learnEl.classList.add('text-primary', 'font-bold');
            parent.insertBefore(learnEl, parent.firstChild);

            learnEl.after(etyEl);
            etyEl.after(statsEl);

            if (!parent.querySelector('[data-key="nav_length"]')) {
                const lenBtn = document.createElement(statsEl.tagName);
                lenBtn.className = statsEl.className;
                lenBtn.setAttribute('data-key', 'nav_length');
                if (lenBtn.tagName === 'A') lenBtn.href = '#uzunluk-dagilimi';
                lenBtn.textContent = isGreek ? convertToGreek('Uzunluk Dağılımı') : 'Uzunluk Dağılımı';
                lenBtn.onclick = (e) => {
                    e.preventDefault();
                    showLengthPage();
                    document.getElementById('mobile-menu')?.classList.add('hidden');
                };
                statsEl.after(lenBtn);
            }
        }
    });
}

// ==================== URL YÖNLENDİRİCİ ====================
function setRoute(hash) {
    if (isNavigatingFromHash) return;
    const targetHash = hash === '' ? '' : (hash.startsWith('#') ? hash : '#' + hash);
    if (window.location.hash !== targetHash) {
        if (targetHash === '') {
            window.history.pushState('', document.title, window.location.pathname + window.location.search);
        } else {
            window.location.hash = targetHash;
        }
    }
}

function handleRouteChange() {
    if (allWords.length === 0) return;

    isNavigatingFromHash = true;
    const rawHash = window.location.hash.replace(/^#/, '');
    const hash = decodeURIComponent(rawHash);
    const parts = hash.split('/');

    if (!hash || hash === 'ana-sayfa') {
        showPage('home', true);
    } else if (hash === 'ogren') {
        showLearnPage(true);
    } else if (hash === 'harf-dagilimi') {
        showStatsPage(true);
    } else if (hash === 'koken-dagilimi') {
        showEtyPage(true);
    } else if (hash === 'uzunluk-dagilimi') {
        showLengthPage(true);
    } else if (parts[0] === 'uzunluk') {
        if (parts[1] === 'birlikte') {
            const pair = parts[2] || '1-0';
            const page = parts[3] ? Math.max(0, parseInt(parts[3], 10) - 1) : 0;
            showLengthWordList(pair, page, true, 'birlikte');
        } else if (parts[1] === 'harf' || parts[1] === 'hece') {
            const mode = parts[1];
            const len = parseInt(parts[2], 10);
            const targetLen = isNaN(len) ? 0 : len;
            const page = parts[3] ? Math.max(0, parseInt(parts[3], 10) - 1) : 0;
            showLengthWordList(targetLen, page, true, mode);
        } else {
            const len = parseInt(parts[1], 10);
            const targetLen = isNaN(len) ? 1 : len;
            const page = parts[2] ? Math.max(0, parseInt(parts[2], 10) - 1) : 0;
            showLengthWordList(targetLen, page, true, 'harf');
        }
    } else if (parts[0] === 'fiiller') {
        const page = parts[1] ? Math.max(0, parseInt(parts[1], 10) - 1) : 0;
        showTypeWordList('Fiil', 'Fiiller', page, true);
    } else if (parts[0] === 'canlilar') {
        const page = parts[1] ? Math.max(0, parseInt(parts[1], 10) - 1) : 0;
        showTypeWordList('Canlı', 'Canlılar', page, true);
    } else if (parts[0] === 'renkler') {
        const page = parts[1] ? Math.max(0, parseInt(parts[1], 10) - 1) : 0;
        showTypeWordList('Renk', 'Renkler', page, true);
    } else if (parts[0] === 'elementler') {
        const page = parts[1] ? Math.max(0, parseInt(parts[1], 10) - 1) : 0;
        showTypeWordList('Element', 'Elementler', page, true);
    } else if (parts[0] === 'harf') {
        const letter = parts[1] || 'A';
        const page = parts[2] ? Math.max(0, parseInt(parts[2], 10) - 1) : 0;
        showKelimelerPage(letter, page, true);
    } else if (parts[0] === 'koken') {
        let originParts = parts.slice(1);
        let page = 0;
        if (originParts.length > 1 && /^\d+$/.test(originParts[originParts.length - 1])) {
            page = Math.max(0, parseInt(originParts.pop(), 10) - 1);
        }
        const originName = originParts.join('/');
        showEtymologyWordList(originName, page, true);
    } else {
        const found = allWords.find(w => normalizeString(w.Sözcük) === normalizeString(hash));
        if (found) {
            selectWord(found, found.Sözcük, true, null, true, true);
        } else {
            showPage('home', true);
        }
    }

    isNavigatingFromHash = false;
}

window.addEventListener('hashchange', handleRouteChange);

function showNotification(message, title = "Bilgilendirme") {
    const modal = document.getElementById('notificationModal');
    const titleEl = document.getElementById('notificationTitle');
    const msgEl = document.getElementById('notificationMessage');
    if (title) {
        titleEl.innerText = title;
        titleEl.classList.remove('hidden');
    } else {
        titleEl.innerText = '';
        titleEl.classList.add('hidden');
    }
    msgEl.innerText = message;
    modal.classList.remove('hidden');
}

function closeNotification() {
    document.getElementById('notificationModal').classList.add('hidden');
}

function initButtons() {
    ['theme-toggle', 'alphabet-toggle'].forEach(id => {
        const btn = document.getElementById(id);
        if(btn) {
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
        }
    });

    document.getElementById('theme-toggle')?.addEventListener('click', () => {
        document.documentElement.classList.toggle('dark');
        localStorage.setItem('color-theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
        updateThemeIcons();
    });

    document.getElementById('alphabet-toggle')?.addEventListener('click', () => {
        isGreek = !isGreek;
        document.getElementById('alphabet-toggle-latin')?.classList.toggle('hidden', isGreek);
        document.getElementById('alphabet-toggle-cyrillic')?.classList.toggle('hidden', !isGreek);
        updateText(isGreek ? 'gr' : 'tr');
        calculateStats(); 
        renderRandomWord(false);
        updateHomeLearnBanner();

        const resultDiv = document.getElementById('result');
        if (lastSelectedWord && resultDiv && resultDiv.innerHTML.trim() !== "") {
            showResult(lastSelectedWord);
            return;
        }

        if (!document.getElementById('alphabet-section').classList.contains('hidden')) {
            if (activeOriginFilter) {
                showEtymologyWordList(activeOriginFilter, currentOriginPage, true);
            } else if (activeLengthFilter !== null) {
                showLengthWordList(activeLengthFilter, currentLengthPage, true, activeLengthMode);
            } else if (activeTypeFilter) {
                showTypeWordList(activeTypeFilter, activeTypeTitle, currentTypePage, true);
            } else if (currentSelectedLetter) {
                toggleAlphabetHeaderBox(true);
                renderAlphabet();
                showLetterResults(currentSelectedLetter, currentLetterPage);
            }
        }
        if (!document.getElementById('stats-section')?.classList.contains('hidden')) renderAlphabetStats();
        if (!document.getElementById('ety-section')?.classList.contains('hidden')) renderEtymologyStats();
        if (!document.getElementById('length-section')?.classList.contains('hidden')) renderLengthStats();
    });
    updateThemeIcons();
}

function updateThemeIcons() {
    const isDark = document.documentElement.classList.contains('dark');
    document.getElementById('theme-toggle-dark-icon')?.classList.toggle('hidden', isDark);
    document.getElementById('theme-toggle-light-icon')?.classList.toggle('hidden', !isDark);
}

function addToHistory(wordData, clickedText, subText = null) {
    searchHistory = searchHistory.filter(h => h.clickedText !== clickedText);
    searchHistory.unshift({ wordData, clickedText, subText });
    if (searchHistory.length > 12) searchHistory.pop();
    localStorage.setItem('orum_history', JSON.stringify(searchHistory));
}

function renderHistory() {
    const div = document.getElementById('suggestions');
    const cont = document.getElementById('suggestions-container');
    div.innerHTML = '';
    if (searchHistory.length === 0) return;
    searchHistory.forEach(item => {
        const d = document.createElement('div');
        d.className = 'suggestion cursor-pointer p-4 hover:bg-background-light dark:hover:bg-background-dark border-b border-subtle-light dark:border-subtle-dark last:border-b-0 select-none flex items-baseline gap-2 bg-transparent';
        const display = isGreek ? convertToGreek(item.clickedText) : item.clickedText;
        const subDisplay = item.subText ? (isGreek ? convertToGreek(item.subText) : item.subText) : '';
        d.innerHTML = `<span class="font-bold text-foreground-light dark:text-foreground-dark">${display}</span>${item.subText ? `<span class="opacity-50 ml-2 text-sm text-muted-light dark:text-muted-dark">${subDisplay}</span>` : ''}`;
        d.onclick = () => selectWord(item.wordData, item.clickedText, false, item.subText, true);
        div.appendChild(d);
    });
    cont.classList.remove('hidden');
}

function setupSearch() {
    const input = document.getElementById('searchInput');
    const container = document.getElementById('suggestions-container');

    input?.addEventListener('focus', () => { if (!input.value.trim()) renderHistory(); });

    input?.addEventListener('input', function () {
        const q = normalizeString(this.value.trim());
        if (!q) { renderHistory(); return; }
        const matches = allWords.filter(row => {
            const sozcuk = normalizeString(row.Sözcük || "");
            const bilimsel = normalizeString(row.Bilimsel || "");
            const esAnlam = normalizeString(row['Eş Anlamlılar'] || "");
            const synArray = esAnlam.split(',').map(s => s.trim());
            return sozcuk.startsWith(q) || bilimsel.startsWith(q) || synArray.some(s => s.startsWith(q));
        });
        displaySuggestions(matches, q);
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.relative')) container.classList.add('hidden');
    });
}

function displaySuggestions(matches, q) {
    const div = document.getElementById('suggestions');
    const cont = document.getElementById('suggestions-container');
    div.innerHTML = '';
    if (matches.length === 0) { 
        div.innerHTML = `<div class="p-4 text-sm opacity-50 bg-transparent">Sonuç bulunamadı</div>`; 
        cont.classList.remove('hidden'); return; 
    }
    matches.slice(0, 15).forEach(m => {
        const d = document.createElement('div');
        d.className = 'suggestion cursor-pointer p-4 bg-transparent hover:bg-background-light dark:hover:bg-background-dark border-b border-subtle-light dark:border-subtle-dark last:border-b-0 select-none flex items-baseline gap-2';
        let displayMain = m.Sözcük;
        let displaySub = "";
        const sozcuk = normalizeString(m.Sözcük || "");
        const bilimsel = normalizeString(m.Bilimsel || "");
        if (!sozcuk.startsWith(q)) {
            if (bilimsel.startsWith(q)) {
                displayMain = m.Bilimsel; displaySub = m.Sözcük;
            } else {
                const foundSyn = m['Eş Anlamlılar']?.split(',').map(s => s.trim()).find(s => normalizeString(s).startsWith(q));
                if(foundSyn) { displayMain = foundSyn; displaySub = m.Sözcük; }
            }
        }
        const mainText = isGreek ? convertToGreek(displayMain) : displayMain;
        const subText = displaySub ? (isGreek ? convertToGreek(displaySub) : displaySub) : "";
        d.innerHTML = `<span class="font-bold text-foreground-light dark:text-foreground-dark">${mainText}</span>${subText ? `<span class="opacity-50 ml-2 text-sm text-muted-light dark:text-muted-dark">${subText}</span>` : ''}`;
        d.onclick = () => selectWord(m, displayMain, false, displaySub, true);
        div.appendChild(d);
    });
    cont.classList.remove('hidden');
}

function selectWord(wordData, pText, forceNoHistory = false, subText = null, fromSearch = false, fromHash = false) { 
    lastSelectedWord = wordData; 
    document.getElementById('searchInput').value = isGreek ? convertToGreek(pText) : pText; 
    document.getElementById('suggestions-container').classList.add('hidden'); 
    if (!forceNoHistory) addToHistory(wordData, pText, subText);
    if (fromSearch) {
        hideAllSections();
    } else {
        document.getElementById('welcome-box')?.classList.add('hidden');
        document.getElementById('home-learn-banner')?.classList.add('hidden');
        document.getElementById('random-word-card')?.classList.add('hidden');
        document.getElementById('stats-card')?.classList.add('hidden');
        document.getElementById('learn-section')?.classList.add('hidden');
        document.getElementById('length-section')?.classList.add('hidden');
    }
    showResult(wordData); 
    if (!fromHash) setRoute(encodeURIComponent(wordData.Sözcük));
    setTimeout(() => { document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 100); 
}

function hideAllSections() {
    activeOriginFilter = null;
    activeLengthFilter = null;
    activeTypeFilter = null;
    activeTypeTitle = null;
    currentSelectedLetter = null;
    ['welcome-box', 'home-learn-banner', 'random-word-card', 'stats-card', 'alphabet-section', 'stats-section', 'ety-section', 'length-section', 'learn-section'].forEach(id => {
        document.getElementById(id)?.classList.add('hidden');
    });
    const res = document.getElementById('result');
    if(res) res.innerHTML = '';
}

function showPage(pageId, fromHash = false) {
    hideAllSections();
    if (pageId === 'home') {
        setupHomeLayout();
        tightenGlobalSpacing();
        document.getElementById('welcome-box')?.classList.remove('hidden');
        document.getElementById('stats-card')?.classList.remove('hidden');
        document.getElementById('home-learn-banner')?.classList.remove('hidden');
        document.getElementById('random-word-card')?.classList.remove('hidden');
        document.getElementById('searchInput').value = '';
        updateHomeLearnBanner();
        renderRandomWord(false);
        if (!fromHash) setRoute('');
    }
}

function showKelimelerPage(letter = "A", page = 0, fromHash = false) { 
    hideAllSections(); 
    document.getElementById('alphabet-section').classList.remove('hidden'); 
    toggleAlphabetHeaderBox(true);
    currentSelectedLetter = letter; 
    currentLetterPage = page;
    renderAlphabet(); 
    showLetterResults(letter, page); 
    if (!fromHash) {
        const pageSuffix = page > 0 ? '/' + (page + 1) : '';
        setRoute('harf/' + encodeURIComponent(letter) + pageSuffix);
    }
}

function showStatsPage(fromHash = false) { 
    hideAllSections(); 
    document.getElementById('stats-section').classList.remove('hidden'); 
    renderAlphabetStats(); 
    if (!fromHash) setRoute('harf-dagilimi');
}

function showEtyPage(fromHash = false) { 
    hideAllSections(); 
    document.getElementById('ety-section').classList.remove('hidden'); 
    renderEtymologyStats(); 
    if (!fromHash) setRoute('koken-dagilimi');
}

// ==================== UZUNLUK DAĞILIMI BÖLÜMÜ (HARF & HECE & BİRLİKTE) ====================
function ensureLengthSection() {
    let sec = document.getElementById('length-section');
    if (!sec) {
        const statsSec = document.getElementById('stats-section');
        if (!statsSec) return null;
        sec = document.createElement('section');
        sec.id = 'length-section';
        sec.className = 'hidden mt-3 animate-fade-in';
        sec.innerHTML = `<div id="length-container" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4"></div>`;
        statsSec.parentNode.insertBefore(sec, statsSec.nextSibling);
    }
    return sec;
}

function showLengthPage(fromHash = false) {
    hideAllSections();
    const sec = ensureLengthSection();
    if (sec) sec.classList.remove('hidden');
    tightenGlobalSpacing();
    renderLengthStats();
    if (!fromHash) setRoute('uzunluk-dagilimi');
}

function isLetterTypeEntry(wordObj) {
    if (!wordObj || !wordObj.Tür) return false;
    return normalizeString(wordObj.Tür.trim()) === 'harf';
}

function getWordLengthCount(word) {
    const countable = getCountableText(word);
    if (!countable) return 0;
    return countable.replace(/\s/g, '').length;
}

function getSyllableCount(word) {
    const countable = getCountableText(word);
    if (!countable) return 0;
    const cleaned = normalizeCircumflex(countable).toLocaleLowerCase('tr-TR');
    const matches = cleaned.match(/[aeıioöuü]/g);
    return matches ? matches.length : 0;
}

function getMetricValue(wordObj, mode) {
    if (mode === 'birlikte') {
        const h = getMetricValue(wordObj, 'harf');
        const hc = getMetricValue(wordObj, 'hece');
        return `${h}-${hc}`;
    }
    if (isLetterTypeEntry(wordObj)) {
        return mode === 'hece' ? 0 : 1;
    }
    const word = wordObj.Sözcük ? wordObj.Sözcük.trim() : "";
    return mode === 'hece' ? getSyllableCount(word) : getWordLengthCount(word);
}

function renderLengthStats() {
    const container = document.getElementById('length-container');
    if (!container) return;

    const mode = lenSortConfig.mode || 'harf';
    let lenMap = {};
    let totalEntries = 0;

    allWords.forEach(w => {
        if (!w.Sözcük || w.Sözcük.trim() === "") return;
        const val = getMetricValue(w, mode);
        if (mode === 'birlikte') {
            totalEntries++;
            lenMap[val] = (lenMap[val] || 0) + 1;
        } else if (val >= 0) {
            totalEntries++;
            lenMap[val] = (lenMap[val] || 0) + 1;
        }
    });

    let lenData = Object.keys(lenMap).map(k => {
        const count = lenMap[k];
        if (mode === 'birlikte') {
            const [harf, hece] = k.split('-').map(n => parseInt(n, 10));
            return { key: k, harf, hece, label: `${harf} Harf ${hece} Hece`, count, percent: totalEntries > 0 ? (count / totalEntries * 100).toFixed(1) : '0.0' };
        }
        const length = parseInt(k, 10);
        return { key: length, length, label: `${length}`, count, percent: totalEntries > 0 ? (count / totalEntries * 100).toFixed(1) : '0.0' };
    });

    lenData.sort((a, b) => {
        if (lenSortConfig.key === 'length') {
            if (mode === 'birlikte') {
                const diff = a.harf !== b.harf ? a.harf - b.harf : a.hece - b.hece;
                return lenSortConfig.direction === 'asc' ? diff : -diff;
            }
            return lenSortConfig.direction === 'asc' ? a.length - b.length : b.length - a.length;
        }
        return lenSortConfig.direction === 'asc' ? b.count - a.count : a.count - b.count;
    });

    const t_harf = isGreek ? convertToGreek('Harf') : 'Harf';
    const t_hece = isGreek ? convertToGreek('Hece') : 'Hece';
    const t_birlikte = isGreek ? convertToGreek('Birlikte') : 'Birlikte';
    const t_uzunluk = isGreek ? convertToGreek('Uzunluk') : 'Uzunluk';
    const t_adet = isGreek ? convertToGreek('Adet') : 'Adet';
    const t_oran = isGreek ? convertToGreek('Oran') : 'Oran';

    container.innerHTML = `
        <div class="col-span-full mb-5 flex flex-wrap justify-center items-center gap-3 select-none">
            <div class="inline-flex items-center bg-subtle-light dark:bg-subtle-dark p-1.5 rounded-2xl border border-subtle-light dark:border-subtle-dark shadow-sm gap-2 h-[52px]">
                <button onclick="setLenMode('harf')" class="h-10 px-4 flex items-center justify-center rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${mode === 'harf' ? 'bg-primary text-white shadow-md' : 'opacity-50 hover:opacity-100'}">${t_harf}</button>
                <button onclick="setLenMode('hece')" class="h-10 px-4 flex items-center justify-center rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${mode === 'hece' ? 'bg-primary text-white shadow-md' : 'opacity-50 hover:opacity-100'}">${t_hece}</button>
                <button onclick="setLenMode('birlikte')" class="h-10 px-4 flex items-center justify-center rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${mode === 'birlikte' ? 'bg-primary text-white shadow-md' : 'opacity-50 hover:opacity-100'}">${t_birlikte}</button>
            </div>
            <div class="inline-flex items-center bg-subtle-light dark:bg-subtle-dark p-1.5 rounded-2xl border border-subtle-light dark:border-subtle-dark shadow-sm gap-2 h-[52px]">
                <button onclick="setLenSort('length')" class="h-10 px-4 flex items-center justify-center rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${lenSortConfig.key === 'length' ? 'bg-primary text-white shadow-md' : 'opacity-50 hover:opacity-100'}">${t_uzunluk}</button>
                <button onclick="setLenSort('count')" class="h-10 px-4 flex items-center justify-center rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${lenSortConfig.key === 'count' ? 'bg-primary text-white shadow-md' : 'opacity-50 hover:opacity-100'}">${t_adet}</button>
                <div class="h-8 w-[1px] bg-foreground-light/10 dark:bg-foreground-dark/10 mx-1"></div>
                <button onclick="toggleLenDirection()" class="w-10 h-10 flex items-center justify-center rounded-xl bg-primary text-white shadow-md"><span class="text-xl font-bold">${lenSortConfig.direction === 'asc' ? '↓' : '↑'}</span></button>
            </div>
        </div>
    `;

    lenData.forEach(item => {
        const box = document.createElement('div');
        box.className = "bg-subtle-light dark:bg-subtle-dark rounded-xl border border-subtle-light dark:border-subtle-dark overflow-hidden shadow-sm select-none hover:border-primary transition-all flex flex-col h-full cursor-pointer group";
        box.onclick = () => showLengthWordList(item.key, 0, false, mode);
        const headerText = isGreek ? convertToGreek(item.label) : item.label;
        const headerClass = mode === 'birlikte' ? 'text-sm sm:text-base py-2.5 px-2' : 'text-xl py-2';
        box.innerHTML = `<div class="bg-primary group-hover:opacity-90 text-white text-center font-bold transition-opacity ${headerClass}">${headerText}</div><div class="flex divide-x divide-subtle-light dark:divide-subtle-dark text-center mt-auto"><div class="flex-1 py-3 leading-tight"><p class="text-[10px] opacity-50 uppercase font-bold mb-1">${t_adet}</p><p class="text-lg font-bold text-primary">${item.count}</p></div><div class="flex-1 py-3 leading-tight"><p class="text-[10px] opacity-50 uppercase font-bold mb-1">${t_oran}</p><p class="text-lg font-bold">%${item.percent}</p></div></div>`;
        container.appendChild(box);
    });
}

function setLenMode(mode) { lenSortConfig.mode = mode; renderLengthStats(); }
function setLenSort(key) { lenSortConfig.key = key; renderLengthStats(); }
function toggleLenDirection() { lenSortConfig.direction = lenSortConfig.direction === 'asc' ? 'desc' : 'asc'; renderLengthStats(); }

function showLengthWordList(targetLength, page = 0, fromHash = false, mode = 'harf') {
    activeLengthFilter = targetLength;
    activeLengthMode = mode;
    lenSortConfig.mode = mode;
    currentLengthPage = page;
    activeOriginFilter = null;
    activeTypeFilter = null;
    activeTypeTitle = null;
    currentSelectedLetter = null;

    ['welcome-box', 'home-learn-banner', 'random-word-card', 'stats-card', 'stats-section', 'ety-section', 'length-section', 'learn-section'].forEach(id => {
        document.getElementById(id)?.classList.add('hidden');
    });
    const res = document.getElementById('result');
    if (res) res.innerHTML = '';

    const section = document.getElementById('alphabet-section');
    section.classList.remove('hidden');

    toggleAlphabetHeaderBox(false);

    const resultsDiv = document.getElementById('letter-results');
    const pagDiv = document.getElementById('alphabet-pagination');
    resultsDiv.innerHTML = "";
    pagDiv.innerHTML = "";

    const filtered = allWords.filter(w => {
        if (!w.Sözcük || w.Sözcük.trim() === "") return false;
        return String(getMetricValue(w, mode)) === String(targetLength);
    }).sort((a, b) => a.Sözcük.localeCompare(b.Sözcük, 'tr'));

    const start = page * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    filtered.slice(start, end).forEach(item => {
        const b = document.createElement('button');
        b.className = "text-left p-3 rounded bg-white/5 border border-subtle-light dark:border-subtle-dark hover:border-primary transition-all truncate font-semibold text-sm select-none text-foreground-light dark:text-foreground-dark shadow-sm";
        b.innerText = isGreek ? convertToGreek(item.Sözcük) : item.Sözcük;
        b.onclick = () => selectWord(item, item.Sözcük, false, null, false);
        resultsDiv.appendChild(b);
    });

    if (filtered.length > PAGE_SIZE) {
        pagDiv.classList.remove('hidden');
        for (let i = 0; i < Math.ceil(filtered.length / PAGE_SIZE); i++) {
            const pBtn = document.createElement('button');
            pBtn.className = `w-10 h-10 flex items-center justify-center rounded font-bold transition-all select-none ${i === page ? 'bg-primary text-white' : 'bg-subtle-light/50 dark:bg-subtle-dark hover:bg-primary/20'}`;
            pBtn.innerText = i + 1;
            pBtn.onclick = () => { showLengthWordList(targetLength, i, false, mode); };
            pagDiv.appendChild(pBtn);
        }
    }

    if (!fromHash) {
        const pageSuffix = page > 0 ? '/' + (page + 1) : '';
        setRoute(`uzunluk/${mode}/${targetLength}${pageSuffix}`);
    }
}

function showFiillerPage() { showTypeWordList("Fiil", "Fiiller", 0); }
function showCanlilarPage() { showTypeWordList("Canlı", "Canlılar", 0); }
function showRenklerPage() { showTypeWordList("Renk", "Renkler", 0); }
function showElementlerPage() { showTypeWordList("Element", "Elementler", 0); }

function showTypeWordList(targetType, titleName, page = 0, fromHash = false) {
    activeTypeFilter = targetType;
    activeTypeTitle = titleName;
    currentTypePage = page;
    activeOriginFilter = null;
    activeLengthFilter = null;
    currentSelectedLetter = null;

    ['welcome-box', 'home-learn-banner', 'random-word-card', 'stats-card', 'stats-section', 'ety-section', 'length-section', 'learn-section'].forEach(id => {
        document.getElementById(id)?.classList.add('hidden');
    });
    const res = document.getElementById('result');
    if(res) res.innerHTML = '';

    const section = document.getElementById('alphabet-section');
    section.classList.remove('hidden');

    toggleAlphabetHeaderBox(false);
    
    const resultsDiv = document.getElementById('letter-results'); 
    const pagDiv = document.getElementById('alphabet-pagination');
    resultsDiv.innerHTML = ""; 
    pagDiv.innerHTML = "";

    const filtered = allWords.filter(w => {
        if (!w.Sözcük || w.Sözcük.trim() === "") return false;
        const wordType = w.Tür ? w.Tür.trim() : "";
        return normalizeString(wordType).includes(normalizeString(targetType));
    }).sort((a,b) => a.Sözcük.localeCompare(b.Sözcük, 'tr'));

    const start = page * PAGE_SIZE; 
    const end = start + PAGE_SIZE;
    filtered.slice(start, end).forEach(item => {
        const b = document.createElement('button'); 
        b.className = "text-left p-3 rounded bg-white/5 border border-subtle-light dark:border-subtle-dark hover:border-primary transition-all truncate font-semibold text-sm select-none text-foreground-light dark:text-foreground-dark shadow-sm";
        b.innerText = isGreek ? convertToGreek(item.Sözcük) : item.Sözcük;
        b.onclick = () => selectWord(item, item.Sözcük, false, null, false); 
        resultsDiv.appendChild(b);
    });

    if (filtered.length > PAGE_SIZE) {
        pagDiv.classList.remove('hidden');
        for (let i = 0; i < Math.ceil(filtered.length / PAGE_SIZE); i++) {
            const pBtn = document.createElement('button'); 
            pBtn.className = `w-10 h-10 flex items-center justify-center rounded font-bold transition-all select-none ${i === page ? 'bg-primary text-white' : 'bg-subtle-light/50 dark:bg-subtle-dark hover:bg-primary/20'}`;
            pBtn.innerText = i + 1; 
            pBtn.onclick = () => { showTypeWordList(targetType, titleName, i); };
            pagDiv.appendChild(pBtn);
        }
    }

    const slugMap = { 'Fiil': 'fiiller', 'Canlı': 'canlilar', 'Renk': 'renkler', 'Element': 'elementler' };
    if (!fromHash) {
        const baseSlug = slugMap[targetType] || targetType.toLowerCase();
        const pageSuffix = page > 0 ? '/' + (page + 1) : '';
        setRoute(baseSlug + pageSuffix);
    }
}

function showResult(word) {
    const resultDiv = document.getElementById('result');
    const convert = (val) => isGreek ? convertToGreek(val) : val;

    let colorHex = "";
    const textToCheck = (word.Bilimsel || "") + " " + (word.Köken || "");
    const colorMatch = textToCheck.match(/#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})/);
    if (colorMatch) { colorHex = colorMatch[0]; }

    let bilimselText = word.Bilimsel || "";
    if (colorHex && bilimselText.trim().replace(/\//g, '') === colorHex.replace('#', '')) {
        bilimselText = "";
    }

    resultDiv.innerHTML = `
        <div class="bg-subtle-light dark:bg-subtle-dark rounded-lg sm:rounded-xl overflow-hidden shadow-md border border-subtle-light dark:border-subtle-dark mt-4 animate-fade-in">
            ${colorHex ? `<div class="w-full h-4" style="background-color: ${colorHex};" title="${colorHex}"></div>` : ''}
            <div class="p-4 sm:p-6">
                <div class="mb-5">
                    <h2 class="text-4xl font-bold text-primary">${convert(word.Sözcük)}</h2>
                    ${bilimselText ? `<p class="text-base text-muted-light dark:text-muted-dark opacity-70 mt-1">${bilimselText}</p>` : ''}
                    ${word.Tür ? `<p class="text-sm opacity-60 mt-0.5">${convert(word.Tür)}</p>` : ''}
                </div>
                <hr class="border-t border-subtle-light dark:border-subtle-dark my-5">
                <div class="space-y-6">
                    ${word.Açıklama ? `<div><h3 class="text-primary font-bold text-lg mb-1">Açıklama</h3><p class="text-base leading-relaxed">${convert(word.Açıklama)}</p></div>` : ''}
                    ${word.Köken ? `<div><h3 class="text-primary font-bold text-lg mb-1">Köken</h3><p class="text-base leading-relaxed">${convert(word.Köken)}</p></div>` : ''}
                    ${word.Örnek ? `<div><h3 class="text-primary font-bold text-lg mb-1">Örnek</h3><p class="text-base border-l-4 border-primary/40 pl-4 py-1">${convert(word.Örnek)}</p></div>` : ''}
                    ${word['Eş Anlamlılar'] ? `<div><h3 class="text-primary font-bold text-lg mb-1">Eş Anlamlılar</h3><p class="text-base">${convert(word['Eş Anlamlılar'])}</p></div>` : ''}
                </div>
            </div>
        </div>`;
}

function renderEtymologyStats() {
    const container = document.getElementById('ety-container'); if (!container) return;
    let etyMap = {}; let totalValidEntries = 0;
    
    allWords.forEach(w => {
        if (!w.Sözcük || w.Sözcük.trim() === "") return;
        totalValidEntries++;
        let origin = "Türkçe"; let etyText = w.Köken ? w.Köken.trim() : "";
        if (etyText !== "") {
            if (etyText.toLowerCase().includes("kökenli")) {
                let parts = etyText.split(/kökenli/i);
                origin = parts[parts.length - 1].trim() || parts[parts.length - 2].trim().split(" ").pop();
            } else { origin = etyText; }
            if (origin.toLowerCase() === "türkçe") origin = "Türkçe (Melez)";
        }
        etyMap[origin] = (etyMap[origin] || 0) + 1;
    });

    let etyData = Object.keys(etyMap).map(key => ({ label: key, count: etyMap[key], percent: (etyMap[key] / totalValidEntries * 100).toFixed(1) }));
    etyData.sort((a, b) => etySortConfig.key === 'label' ? (etySortConfig.direction === 'asc' ? a.label.localeCompare(b.label, 'tr') : b.label.localeCompare(a.label, 'tr')) : (etySortConfig.direction === 'asc' ? b.count - a.count : a.count - b.count));
    
    const t_dil = isGreek ? convertToGreek('Dil') : 'Dil';
    const t_adet = isGreek ? convertToGreek('Adet') : 'Adet';
    const t_oran = isGreek ? convertToGreek('Oran') : 'Oran';
    
    container.innerHTML = `<div class="col-span-full mb-5 flex justify-center items-center select-none"><div class="inline-flex items-center bg-subtle-light dark:bg-subtle-dark p-1.5 rounded-2xl border border-subtle-light dark:border-subtle-dark shadow-sm gap-2 h-[52px]"><button onclick="setEtySort('label')" class="h-10 px-4 flex items-center justify-center rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${etySortConfig.key === 'label' ? 'bg-primary text-white shadow-md' : 'opacity-50 hover:opacity-100'}">${t_dil}</button><button onclick="setEtySort('count')" class="h-10 px-4 flex items-center justify-center rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${etySortConfig.key === 'count' ? 'bg-primary text-white shadow-md' : 'opacity-50 hover:opacity-100'}">${t_adet}</button><div class="h-8 w-[1px] bg-foreground-light/10 dark:bg-foreground-dark/10 mx-1"></div><button onclick="toggleEtyDirection()" class="w-10 h-10 flex items-center justify-center rounded-xl bg-primary text-white shadow-md"><span class="text-xl font-bold">${etySortConfig.direction === 'asc' ? '↓' : '↑'}</span></button></div></div>`;
    
    etyData.forEach(item => {
        const box = document.createElement('div'); 
        box.className = "bg-subtle-light dark:bg-subtle-dark rounded-xl border border-subtle-light dark:border-subtle-dark overflow-hidden shadow-sm select-none hover:border-primary transition-all flex flex-col h-full cursor-pointer group";
        box.onclick = () => showEtymologyWordList(item.label, 0);
        box.innerHTML = `<div class="bg-primary/90 group-hover:bg-primary text-white text-center py-3 px-2 font-bold text-[13px] sm:text-sm leading-tight flex items-center justify-center min-h-[48px] transition-colors">${isGreek ? convertToGreek(item.label) : item.label}</div><div class="flex divide-x divide-subtle-light dark:divide-subtle-dark text-center mt-auto"><div class="flex-1 py-2 leading-tight"><p class="text-[9px] opacity-50 uppercase font-bold mb-0.5">${t_adet}</p><p class="text-base font-bold text-primary">${item.count}</p></div><div class="flex-1 py-2 leading-tight"><p class="text-[9px] opacity-50 uppercase font-bold mb-0.5">${t_oran}</p><p class="text-base font-bold">%${item.percent}</p></div></div>`;
        container.appendChild(box);
    });
}

function showEtymologyWordList(originName, page = 0, fromHash = false) {
    activeOriginFilter = originName;
    currentOriginPage = page;
    activeLengthFilter = null;
    activeTypeFilter = null;
    activeTypeTitle = null;
    currentSelectedLetter = null;

    ['welcome-box', 'home-learn-banner', 'random-word-card', 'stats-card', 'stats-section', 'ety-section', 'length-section', 'learn-section'].forEach(id => {
        document.getElementById(id)?.classList.add('hidden');
    });
    const res = document.getElementById('result');
    if(res) res.innerHTML = '';

    const section = document.getElementById('alphabet-section');
    section.classList.remove('hidden');

    toggleAlphabetHeaderBox(false);
    
    const resultsDiv = document.getElementById('letter-results'); 
    const pagDiv = document.getElementById('alphabet-pagination');
    resultsDiv.innerHTML = ""; 
    pagDiv.innerHTML = "";

    const filtered = allWords.filter(w => {
        if (!w.Sözcük || w.Sözcük.trim() === "") return false;
        let origin = "Türkçe"; let etyText = w.Köken ? w.Köken.trim() : "";
        if (etyText !== "") {
            if (etyText.toLowerCase().includes("kökenli")) {
                let parts = etyText.split(/kökenli/i);
                origin = parts[parts.length - 1].trim() || parts[parts.length - 2].trim().split(" ").pop();
            } else { origin = etyText; }
            if (origin.toLowerCase() === "türkçe") origin = "Türkçe (Melez)";
        }
        return origin === originName;
    }).sort((a,b) => a.Sözcük.localeCompare(b.Sözcük, 'tr'));

    const start = page * PAGE_SIZE; 
    const end = start + PAGE_SIZE;
    filtered.slice(start, end).forEach(item => {
        const b = document.createElement('button'); 
        b.className = "text-left p-3 rounded bg-white/5 border border-subtle-light dark:border-subtle-dark hover:border-primary transition-all truncate font-semibold text-sm select-none text-foreground-light dark:text-foreground-dark shadow-sm";
        b.innerText = isGreek ? convertToGreek(item.Sözcük) : item.Sözcük;
        b.onclick = () => selectWord(item, item.Sözcük, false, null, false); 
        resultsDiv.appendChild(b);
    });

    if (filtered.length > PAGE_SIZE) {
        pagDiv.classList.remove('hidden');
        for (let i = 0; i < Math.ceil(filtered.length / PAGE_SIZE); i++) {
            const pBtn = document.createElement('button'); 
            pBtn.className = `w-10 h-10 flex items-center justify-center rounded font-bold transition-all select-none ${i === page ? 'bg-primary text-white' : 'bg-subtle-light/50 dark:bg-subtle-dark hover:bg-primary/20'}`;
            pBtn.innerText = i + 1; 
            pBtn.onclick = () => { showEtymologyWordList(originName, i); };
            pagDiv.appendChild(pBtn);
        }
    }

    if (!fromHash) {
        const pageSuffix = page > 0 ? '/' + (page + 1) : '';
        setRoute('koken/' + encodeURIComponent(originName) + pageSuffix);
    }
}

function setEtySort(key) { etySortConfig.key = key; renderEtymologyStats(); }
function toggleEtyDirection() { etySortConfig.direction = etySortConfig.direction === 'asc' ? 'desc' : 'asc'; renderEtymologyStats(); }

function renderAlphabetStats() {
    const container = document.getElementById('stats-container'); if (!container) return;
    let totalChars = 0; let totalEntries = 0;
    allWords.forEach(w => {
        if (w.Sözcük) {
            const countable = getCountableText(w.Sözcük);
            if (countable) {
                totalEntries++;
                totalChars += countable.replace(/\s/g, '').length;
            }
        }
    });
    
    let statsData = customAlphabet.filter(h => h !== " ").map(harf => {
        const normHarf = normalizeString(harf);
        const startsWithCount = allWords.filter(w => {
            if (!w.Sözcük) return false;
            const countable = getCountableText(w.Sözcük);
            return countable && normalizeString(countable).startsWith(normHarf);
        }).length;
        let totalOccurrence = 0; 
        allWords.forEach(w => {
            if (w.Sözcük) {
                const countable = getCountableText(w.Sözcük);
                if (countable) totalOccurrence += (normalizeString(countable).split(normHarf).length - 1);
            }
        });
        return {
            harf,
            başta: startsWithCount,
            baştaPct: totalEntries > 0 ? (startsWithCount / totalEntries * 100).toFixed(1) : '0.0',
            toplam: totalOccurrence,
            toplamPct: totalChars > 0 ? (totalOccurrence / totalChars * 100).toFixed(1) : '0.0'
        };
    });

    statsData.sort((a, b) => {
        let dirMultiplier = sortConfig.direction === 'asc' ? 1 : -1;
        if (sortConfig.key === 'harf') {
            return a.harf.localeCompare(b.harf, 'tr') * dirMultiplier;
        } else if (sortConfig.key === 'toplam') {
            if (b.toplam !== a.toplam) return (b.toplam - a.toplam) * dirMultiplier;
            if (b.başta !== a.başta) return (b.başta - a.başta) * dirMultiplier;
            return a.harf.localeCompare(b.harf, 'tr');
        } else if (sortConfig.key === 'başta') {
            if (b.başta !== a.başta) return (b.başta - a.başta) * dirMultiplier;
            if (b.toplam !== a.toplam) return (b.toplam - a.toplam) * dirMultiplier;
            return a.harf.localeCompare(b.harf, 'tr');
        }
        return 0;
    });

    const t_harf = isGreek ? convertToGreek('Harf') : 'Harf';
    const t_basta = isGreek ? convertToGreek('Başta') : 'Başta';
    const t_toplam = isGreek ? convertToGreek('Toplam') : 'Toplam';
    
    container.innerHTML = `<div class="col-span-full mb-5 flex justify-center items-center select-none"><div class="inline-flex items-center bg-subtle-light dark:bg-subtle-dark p-1.5 rounded-2xl border border-subtle-light dark:border-subtle-dark shadow-sm gap-2 h-[52px]"><div class="flex gap-1"><button onclick="setSortKey('harf')" class="h-10 px-4 flex items-center justify-center rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${sortConfig.key === 'harf' ? 'bg-primary text-white shadow-md' : 'opacity-50 hover:opacity-100'}">${t_harf}</button><button onclick="setSortKey('başta')" class="h-10 px-4 flex items-center justify-center rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${sortConfig.key === 'başta' ? 'bg-primary text-white shadow-md' : 'opacity-50 hover:opacity-100'}">${t_basta}</button><button onclick="setSortKey('toplam')" class="h-10 px-4 flex items-center justify-center rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all ${sortConfig.key === 'toplam' ? 'bg-primary text-white shadow-md' : 'opacity-50 hover:opacity-100'}">${t_toplam}</button></div><div class="h-8 w-[1px] bg-foreground-light/10 dark:bg-foreground-dark/10 mx-1"></div><button onclick="toggleSortDirection()" class="w-10 h-10 flex items-center justify-center rounded-xl bg-primary text-white shadow-md"><span class="text-xl font-bold">${sortConfig.direction === 'asc' ? '↓' : '↑'}</span></button></div></div>`;
    
    statsData.forEach(item => {
        const box = document.createElement('div'); 
        box.className = "bg-subtle-light dark:bg-subtle-dark rounded-xl border border-subtle-light dark:border-subtle-dark overflow-hidden shadow-sm select-none hover:border-primary transition-all flex flex-col h-full cursor-pointer group";
        box.onclick = () => showKelimelerPage(item.harf, 0);
        box.innerHTML = `<div class="bg-primary group-hover:opacity-90 text-white text-center py-2 font-bold text-xl transition-opacity">${isGreek ? convertToGreek(item.harf) : item.harf}</div><div class="flex divide-x divide-subtle-light dark:divide-subtle-dark text-center"><div class="flex-1 py-3 leading-tight"><p class="text-[10px] opacity-50 uppercase font-bold mb-1">${t_basta}</p><p class="text-lg font-bold text-primary">${item.başta}</p><p class="text-[11px] opacity-70 mt-0.5">%${item.baştaPct}</p></div><div class="flex-1 py-3 leading-tight"><p class="text-[10px] opacity-50 uppercase font-bold mb-1">${t_toplam}</p><p class="text-lg font-bold">${item.toplam}</p><p class="text-[11px] opacity-70 mt-0.5">%${item.toplamPct}</p></div></div>`;
        container.appendChild(box);
    });
}
function setSortKey(k) { sortConfig.key = k; renderAlphabetStats(); }
function toggleSortDirection() { sortConfig.direction = sortConfig.direction === 'asc' ? 'desc' : 'asc'; renderAlphabetStats(); }

function renderAlphabet() {
    const list = document.getElementById('alphabet-list'); if (!list) return;
    list.innerHTML = ""; list.className = "grid grid-cols-5 md:grid-cols-10 gap-2 justify-items-center";
    customAlphabet.forEach(harf => {
        if(harf === " ") return;
        const btn = document.createElement('button');
        const isActive = currentSelectedLetter === harf;
        btn.className = `w-10 h-10 flex items-center justify-center font-bold rounded transition-all select-none ${isActive ? 'bg-primary text-white shadow-md scale-110' : 'bg-subtle-light/50 dark:bg-subtle-dark hover:bg-primary hover:text-white'}`;
        btn.innerText = isGreek ? convertToGreek(harf) : harf;
        btn.onclick = () => { 
            currentSelectedLetter = harf; 
            currentLetterPage = 0;
            document.getElementById('result').innerHTML = ''; 
            setRoute('harf/' + encodeURIComponent(harf));
            renderAlphabet(); 
            showLetterResults(harf, 0); 
        };
        list.appendChild(btn);
    });
}

function showLetterResults(harf, page, showAll = false) {
    currentLetterPage = page;
    const resultsDiv = document.getElementById('letter-results'); const pagDiv = document.getElementById('alphabet-pagination');
    resultsDiv.innerHTML = ""; pagDiv.innerHTML = "";
    const filtered = allWords.filter(w => w.Sözcük && normalizeString(w.Sözcük).startsWith(normalizeString(harf))).sort((a,b) => a.Sözcük.localeCompare(b.Sözcük, 'tr'));
    const start = page * PAGE_SIZE; const end = showAll ? filtered.length : start + PAGE_SIZE;
    filtered.slice(start, end).forEach(item => {
        const b = document.createElement('button'); b.className = "text-left p-3 rounded bg-white/5 border border-subtle-light dark:border-subtle-dark hover:border-primary transition-all truncate font-semibold text-sm select-none text-foreground-light dark:text-foreground-dark shadow-sm";
        b.innerText = isGreek ? convertToGreek(item.Sözcük) : item.Sözcük;
        b.onclick = () => selectWord(item, item.Sözcük, false, null, false); 
        resultsDiv.appendChild(b);
    });
    if (filtered.length > 0) {
        pagDiv.classList.remove('hidden');
        if (!showAll && filtered.length > PAGE_SIZE) {
            for (let i = 0; i < Math.ceil(filtered.length / PAGE_SIZE); i++) {
                const pBtn = document.createElement('button'); pBtn.className = `w-10 h-10 flex items-center justify-center rounded font-bold transition-all select-none ${i === page ? 'bg-primary text-white' : 'bg-subtle-light/50 dark:bg-subtle-dark hover:bg-primary/20'}`;
                pBtn.innerText = i + 1; 
                pBtn.onclick = () => { 
                    const pageSuffix = i > 0 ? '/' + (i + 1) : '';
                    setRoute('harf/' + encodeURIComponent(harf) + pageSuffix);
                    showLetterResults(harf, i); 
                };
                pagDiv.appendChild(pBtn);
            }
        }
    }
}

function toggleFeedbackForm() { 
    const modal = document.getElementById('feedbackModal');
    modal.classList.toggle('hidden');
    const messageInput = document.getElementById('feedback-message');
    const contactInput = document.getElementById('feedback-contact');
    if (!modal.classList.contains('hidden')) {
        messageInput.value = ''; contactInput.value = '';
        messageInput.placeholder = isGreek ? convertToGreek("Mesajınız...") : "Mesajınız...";
        contactInput.placeholder = isGreek ? convertToGreek("İsteğe bağlı") : "İsteğe bağlı";
    }
}

function submitFeedback() {
    const message = document.getElementById('feedback-message').value.trim();
    const contact = document.getElementById('feedback-contact').value.trim();
    const scriptURL = 'https://script.google.com/macros/s/AKfycbww1GhijmHLc81d6-K7lp6muodrlxk_PKm71S1inisYwZ_sAPgBj5l5iondTPTShZnV/exec';
    if (!message) { showNotification("Lütfen bir mesaj yazın.", "Uyarı"); return; }

    const btn = document.getElementById('feedback-submit-btn');
    btn.disabled = true; btn.innerText = "Gönderiliyor...";

    const params = new URLSearchParams();
    params.append('message', message);
    params.append('contact', "'" + contact);

    fetch(scriptURL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: params.toString() })
    .then(() => { showNotification("Geri bildiriminiz başarıyla iletildi. Teşekkür ederiz!", "Başarılı"); toggleFeedbackForm(); })
    .catch(() => { showNotification("Bir sorun oluştu, lütfen daha sonra tekrar deneyiniz.", "Hata"); })
    .finally(() => { btn.disabled = false; btn.innerText = "Gönder"; });
}

function renderRandomWord(pickNew = true) {
    const validWords = allWords.filter(w => w.Sözcük && w.Sözcük.trim() !== "" && w.Açıklama && w.Açıklama.trim() !== "");
    if (validWords.length === 0) return;
    if (pickNew || !currentRandomWord) { currentRandomWord = validWords[Math.floor(Math.random() * validWords.length)]; }
    const card = document.getElementById('random-word-card');
    const titleEl = document.getElementById('random-word-title');
    const descEl = document.getElementById('random-word-desc');
    if (!card || !titleEl || !descEl) return;
    titleEl.textContent = isGreek ? convertToGreek(currentRandomWord.Sözcük) : currentRandomWord.Sözcük;
    descEl.textContent = isGreek ? convertToGreek(currentRandomWord.Açıklama) : currentRandomWord.Açıklama;
    card.onclick = () => selectWord(currentRandomWord, currentRandomWord.Sözcük, false, null, false);
}

function calculateStats() {
    const s = document.getElementById('stats-sentence'); if (!s) return;
    const valid = allWords.filter(r => r.Sözcük && r.Sözcük.trim() !== "");
    const eCount = valid.length; let tWord = 0;
    valid.forEach(r => { tWord += 1; if (r['Eş Anlamlılar']) tWord += r['Eş Anlamlılar'].split(',').filter(x => x.trim() !== '').length; });
    let sent = `Şu an bu sözlükte ${eCount} madde altında toplam ${tWord} kelime bulunmaktadır.`;
    if (isGreek) sent = convertToGreek(sent);
    s.innerHTML = sent.replace(eCount, `<span class="text-primary font-bold">${eCount}</span>`).replace(tWord, `<span class="text-primary font-bold">${tWord}</span>`);
}

function normalizeString(str) { return str ? str.toLocaleLowerCase('tr-TR') : ''; }
function convertToGreek(str) {
    if (!str) return "";
    return normalizeCircumflex(str).split('').map(char => latinToGreekMap[char] || char).join('');
}

function updateText(lang) { 
    document.querySelectorAll('[data-key]').forEach(el => { 
        const key = el.getAttribute('data-key'); 
        if (translations['tr'][key]) { 
            let f = translations['tr'][key]; 
            if (lang === 'gr') f = convertToGreek(f); 
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = f; 
            else el.textContent = f; 
        } 
    }); 
    calculateStats(); 
}

function toggleMobileMenu() { document.getElementById('mobile-menu').classList.toggle('hidden'); }

// ==================== ORUM DİLİ ÖĞRENME OYUNU (KALICI İLERLEME) ====================
const ORUM_GAME_KEY = 'orum_learn_state';
const QUESTIONS_PER_ROUND = 12;

function getPointsForNode(node, heartsLeft) {
    const h = Math.max(1, Math.min(3, heartsLeft));
    if (node.type === 'letters_latin' || node.type === 'mixed_latin_threshold' || node.type === 'word_latin') {
        return [4, 5, 6][h - 1];
    }
    if (node.type === 'synonym_only') {
        return [12, 18, 24][h - 1];
    }
    if (node.type === 'definition_only') {
        return [48, 54, 60][h - 1];
    }
    return h;
}

function loadLearnState() {
    const saved = localStorage.getItem(ORUM_GAME_KEY);
    if (saved) return JSON.parse(saved);

    const legacyKeys = ['orum_learn_v8_state', 'orum_learn_v7_state', 'orum_learn_v6_state', 'orum_learn_v5_state'];
    for (const k of legacyKeys) {
        const old = localStorage.getItem(k);
        if (old) {
            localStorage.setItem(ORUM_GAME_KEY, old);
            return JSON.parse(old);
        }
    }
    return {
        points: 0,
        unlockedStep: 1,
        completedKeys: [],
        weakKeys: [],
        testsUnlocked: false
    };
}

let learnState = loadLearnState();

function saveLearnState() {
    localStorage.setItem(ORUM_GAME_KEY, JSON.stringify(learnState));
}

const MEB_GROUPS = [
    ['E', 'L', 'A', 'K', 'İ', 'N'],
    ['O', 'M', 'U', 'T', 'Ü', 'Y'],
    ['Ö', 'R', 'I', 'D', 'S', 'B'],
    ['Z', 'Ç', 'G', 'Ş', 'C', 'P'],
    ['H', 'V', 'Ğ', 'F', 'J', 'X']
];

function groupToOrumLabel(arr) {
    return arr.map(ch => latinToGreekMap[ch] || ch).join(', ');
}

function findLessonKeyForLetter(lat, groupOffset) {
    for (let i = 0; i < MEB_GROUPS.length; i++) {
        if (MEB_GROUPS[i].includes(lat)) return String(i + 1 + groupOffset);
    }
    return null;
}

const ORUM_PATH_NODES = [
    { key: '1', step: 1, icon: 'Ͱ', label: `1. ${groupToOrumLabel(MEB_GROUPS[0])}`, title: `1. Grup (Orum): ${groupToOrumLabel(MEB_GROUPS[0])}`, offset: '-translate-x-4 sm:-translate-x-8', type: 'letters_orum', letters: MEB_GROUPS[0] },
    { key: '2', step: 2, icon: 'Q', label: `2. ${groupToOrumLabel(MEB_GROUPS[1])}`, title: `2. Grup (Orum): ${groupToOrumLabel(MEB_GROUPS[1])}`, offset: 'translate-x-6 sm:translate-x-10', type: 'letters_orum', letters: MEB_GROUPS[1] },
    { key: '3', step: 3, icon: 'Ω', label: `3. ${groupToOrumLabel(MEB_GROUPS[2])}`, title: `3. Grup (Orum): ${groupToOrumLabel(MEB_GROUPS[2])}`, offset: '-translate-x-4 sm:-translate-x-8', type: 'letters_orum', letters: MEB_GROUPS[2] },
    { key: '4', step: 4, icon: 'Ш', label: `4. ${groupToOrumLabel(MEB_GROUPS[3])}`, title: `4. Grup (Orum): ${groupToOrumLabel(MEB_GROUPS[3])}`, offset: 'translate-x-6 sm:translate-x-10', type: 'letters_orum', letters: MEB_GROUPS[3] },
    { key: '5', step: 5, icon: 'Γ', label: `5. ${groupToOrumLabel(MEB_GROUPS[4])}`, title: `5. Grup (Orum): ${groupToOrumLabel(MEB_GROUPS[4])}`, offset: '-translate-x-2 sm:-translate-x-4', type: 'letters_orum', letters: MEB_GROUPS[4] },
    { key: '6', step: 6, icon: '★', label: '6. Karışık Orum', title: '6. Ders: Karışık Orum', offset: 'translate-x-0', type: 'mixed_orum_threshold', alwaysOpen: true, prevKeys: ['1','2','3','4','5'], groupOffset: 0 },

    { key: '7', step: 7, icon: 'E', label: '7. E, L, A, K, İ, N', title: '7. Grup (Latin): E, L, A, K, İ, N', offset: '-translate-x-4 sm:-translate-x-8', type: 'letters_latin', letters: MEB_GROUPS[0] },
    { key: '8', step: 8, icon: 'O', label: '8. O, M, U, T, Ü, Y', title: '8. Grup (Latin): O, M, U, T, Ü, Y', offset: 'translate-x-6 sm:translate-x-10', type: 'letters_latin', letters: MEB_GROUPS[1] },
    { key: '9', step: 9, icon: 'Ö', label: '9. Ö, R, I, D, S, B', title: '9. Grup (Latin): Ö, R, I, D, S, B', offset: '-translate-x-4 sm:-translate-x-8', type: 'letters_latin', letters: MEB_GROUPS[2] },
    { key: '10', step: 10, icon: 'Z', label: '10. Z, Ç, G, Ş, C, P', title: '10. Grup (Latin): Z, Ç, G, Ş, C, P', offset: 'translate-x-6 sm:translate-x-10', type: 'letters_latin', letters: MEB_GROUPS[3] },
    { key: '11', step: 11, icon: 'H', label: '11. H, V, Ğ, F, J, X', title: '11. Grup (Latin): H, V, Ğ, F, J, X', offset: '-translate-x-2 sm:-translate-x-4', type: 'letters_latin', letters: MEB_GROUPS[4] },
    { key: '12', step: 12, icon: '★', label: '12. Karışık Latin', title: '12. Ders: Karışık Latin', offset: 'translate-x-0', type: 'mixed_latin_threshold', alwaysOpen: true, prevKeys: ['7','8','9','10','11'], groupOffset: 6 }
];

const ENDLESS_TESTS = [
    { key: 'test_orum', title: 'Orum Testi', desc: 'Türe göre Türkçe ↔ Orum', type: 'orum_words', icon: 'Α', ptsLabel: '1–3 Puan' },
    { key: 'test_lat', title: 'Latin Testi', desc: 'Türe göre uluslararası Latin', type: 'word_latin', icon: 'W', ptsLabel: '4–6 Puan' },
    { key: 'test_syn', title: 'Eş Anlamlı Testi', desc: 'Aynı türde eş anlamlı seçme', type: 'synonym_only', icon: '≡', ptsLabel: '12–24 Puan' },
    { key: 'test_def', title: 'Tanım Testi', desc: 'Tanımdan aynı türde kelime bulma', type: 'definition_only', icon: '?', ptsLabel: '48–60 Puan' }
];

function isTestsUnlocked() {
    const orumDone = ['1','2','3','4','5'].every(k => learnState.completedKeys.includes(k)) || learnState.completedKeys.includes('6');
    const latinDone = ['7','8','9','10','11'].every(k => learnState.completedKeys.includes(k)) || learnState.completedKeys.includes('12');
    return orumDone && latinDone;
}

function showLearnPage(fromHash = false) {
    hideAllSections();
    tightenGlobalSpacing();
    const learnSec = document.getElementById('learn-section');
    if (learnSec) {
        learnSec.classList.remove('hidden');
        learnSec.style.setProperty('margin-top', '0px', 'important');
        learnSec.style.setProperty('padding-top', '0px', 'important');

        learnSec.querySelectorAll('div, section, header').forEach(el => {
            if (el.id === 'orum-endless-tests-bar' || el.id === 'orum-path-container') return;
            const txt = (el.textContent || '').toLocaleLowerCase('tr-TR');
            if (txt.includes('eğlenerek öğren') && (txt.includes('düğümlere tıklayarak') || txt.includes('keşfetmek için'))) {
                el.style.setProperty('display', 'none', 'important');
                el.style.setProperty('margin', '0px', 'important');
                el.style.setProperty('padding', '0px', 'important');
                return;
            }
            if (el.querySelector('#orum-path-container') || el.querySelector('#orum-endless-tests-bar')) {
                el.style.setProperty('margin-top', '0px', 'important');
                el.style.setProperty('padding-top', '0px', 'important');
                el.style.setProperty('row-gap', '0px', 'important');
                el.style.setProperty('gap', '0px', 'important');
            }
        });
    }

    document.getElementById('alphabet-guide-panel')?.classList.add('hidden');
    document.querySelectorAll('#learn-section button').forEach(btn => {
        const txt = (btn.textContent || '').toLocaleLowerCase('tr-TR');
        if (txt.includes('alfabe rehberi') || txt.includes('sınırsız') || txt.includes('ilerlemeyi sıfırla') || txt.includes('sıfırla')) {
            btn.style.setProperty('display', 'none', 'important');
            if (btn.parentElement && btn.parentElement.children.length === 1) {
                btn.parentElement.style.setProperty('display', 'none', 'important');
                btn.parentElement.style.setProperty('margin', '0px', 'important');
                btn.parentElement.style.setProperty('padding', '0px', 'important');
            }
        }
    });

    const coinsEl = document.getElementById('learn-coins');
    if (coinsEl && coinsEl.parentElement) coinsEl.parentElement.style.setProperty('display', 'none', 'important');

    syncLearnUI();
    renderEndlessTestsBar();

    const bar = document.getElementById('orum-endless-tests-bar');
    if (bar) {
        bar.style.setProperty('margin-top', '0px', 'important');
        bar.style.setProperty('padding-top', '0px', 'important');
        let p = bar.parentElement;
        while (p && p.id !== 'learn-section') {
            p.style.setProperty('margin-top', '0px', 'important');
            p.style.setProperty('padding-top', '0px', 'important');
            p.style.setProperty('gap', '0px', 'important');
            p.style.setProperty('row-gap', '0px', 'important');
            p = p.parentElement;
        }
        let prev = bar.previousElementSibling;
        while (prev) {
            prev.style.setProperty('display', 'none', 'important');
            prev.style.setProperty('margin', '0px', 'important');
            prev.style.setProperty('padding', '0px', 'important');
            prev = prev.previousElementSibling;
        }
    }

    renderOrumPath();
    if (!fromHash) setRoute('ogren');
}

function syncLearnUI() {
    const xpEl = document.getElementById('learn-xp');
    if (xpEl) {
        xpEl.textContent = learnState.points;
        const parent = xpEl.parentElement;
        if (parent && parent.innerHTML.includes('XP')) {
            parent.innerHTML = `<span id="learn-xp">${learnState.points}</span> Puan`;
        }
    }
    const barPts = document.getElementById('learn-page-points-badge');
    if (barPts) {
        barPts.textContent = `${learnState.points} Puan`;
    }
    updateHomeLearnBanner();
}

function renderEndlessTestsBar() {
    const pathContainer = document.getElementById('orum-path-container');
    if (!pathContainer) return;

    let bar = document.getElementById('orum-endless-tests-bar');
    if (!bar) {
        bar = document.createElement('div');
        bar.id = 'orum-endless-tests-bar';
        bar.className = 'mb-3';
        pathContainer.parentElement.insertBefore(bar, pathContainer);
    }

    const unlocked = isTestsUnlocked();
    bar.innerHTML = `
        <div class="flex items-center justify-between mb-2 gap-2">
            <div class="flex items-center gap-2">
                <h3 class="text-sm font-bold uppercase tracking-wider text-primary">Sürekli Yapılabilir Testler</h3>
                <span class="text-xs font-bold ${unlocked ? 'text-green-600' : 'text-muted-light dark:text-muted-dark'}">
                    (${unlocked ? 'Açık' : 'Kilitli'})
                </span>
            </div>
            <span id="learn-page-points-badge" class="px-3 py-1 rounded-full bg-primary/15 text-primary font-bold text-xs whitespace-nowrap">${learnState.points} Puan</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            ${ENDLESS_TESTS.map(t => `
                <button type="button" data-test-key="${t.key}" class="orum-endless-btn p-3 rounded-xl border-2 text-left transition-all flex flex-col gap-1 ${unlocked ? 'bg-subtle-light dark:bg-subtle-dark border-subtle-light dark:border-subtle-dark hover:border-primary shadow-sm cursor-pointer' : 'bg-subtle-light/40 dark:bg-subtle-dark/40 border-subtle-light/50 dark:border-subtle-dark/50 opacity-60 cursor-not-allowed'}">
                    <div class="flex items-center justify-between">
                        <span class="w-8 h-8 rounded-lg bg-primary/15 text-primary font-bold flex items-center justify-center text-base">${t.icon}</span>
                        <span class="text-[11px] font-bold text-primary">${t.ptsLabel}</span>
                    </div>
                    <div class="font-bold text-sm mt-1">${t.title}</div>
                    <div class="text-xs opacity-70 leading-snug">${t.desc}</div>
                </button>
            `).join('')}
        </div>
    `;

    bar.querySelectorAll('.orum-endless-btn').forEach(btn => {
        btn.onclick = () => {
            if (!unlocked) {
                showNotification("Bu testleri açmak için hem 6. hem de 12. eşik dersi tamamlamalısın.", "Kilitli");
                return;
            }
            const t = ENDLESS_TESTS.find(x => x.key === btn.dataset.testKey);
            if (t) openOrumQuiz(t);
        };
    });
}

function renderOrumPath() {
    const container = document.getElementById('orum-path-container');
    if (!container) return;
    container.innerHTML = '';

    ORUM_PATH_NODES.forEach(node => {
        const isWeak = (learnState.weakKeys || []).includes(node.key);
        const isCompleted = learnState.completedKeys.includes(node.key);
        const isUnlocked = node.alwaysOpen || isCompleted || isWeak || node.step <= learnState.unlockedStep;
        const isCurrent = isUnlocked && !isCompleted && !isWeak;

        const wrap = document.createElement('div');
        wrap.className = `flex flex-col items-center gap-1.5 ${node.offset}`;

        if (isWeak) {
            wrap.innerHTML += `<div class="px-3 py-1 rounded-full bg-orange-500/20 text-orange-600 dark:text-orange-400 text-xs font-bold uppercase tracking-wider mb-1">Eksik</div>`;
        } else if (node.alwaysOpen && !isCompleted) {
            wrap.innerHTML += `<div class="px-3 py-1 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold uppercase tracking-wider mb-1">Eşik Test</div>`;
        } else if (isCurrent) {
            wrap.innerHTML += `<div class="px-3 py-1 rounded-full bg-primary/15 text-primary text-xs font-bold uppercase tracking-wider mb-1">Başla</div>`;
        }

        const btn = document.createElement('button');
        let style = 'bg-subtle-light dark:bg-subtle-dark text-muted-light dark:text-muted-dark border-subtle-light dark:border-subtle-dark';
        if (isWeak) {
            style = 'bg-orange-500 text-white border-orange-700 ring-4 ring-orange-500/25';
        } else if (isCompleted) {
            style = 'bg-green-600 text-white border-green-800';
        } else if (node.alwaysOpen) {
            style = 'bg-amber-500 text-white border-amber-700 ring-4 ring-amber-500/25';
        } else if (isCurrent) {
            style = 'bg-primary text-white border-[#0d73a8] ring-4 ring-primary/25';
        }

        btn.className = `${isCurrent || isWeak ? 'w-24 h-24 text-3xl' : 'w-20 h-20 text-2xl'} rounded-full border-b-4 font-bold flex items-center justify-center relative hover:scale-105 active:translate-y-0.5 transition-all cursor-pointer shadow-md ${style}`;
        btn.innerHTML = node.icon + (isCompleted && !isWeak ? `<span class="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-white text-green-600 text-sm font-bold flex items-center justify-center border shadow">✓</span>` : '');

        btn.onclick = () => {
            if (!isUnlocked) {
                showNotification("Bu adımı açmak için önceki dersleri tamamlamalısın.", "Kilitli");
                return;
            }
            openOrumQuiz(node);
        };

        const lbl = document.createElement('span');
        lbl.className = 'text-xs font-bold text-muted-light dark:text-muted-dark text-center';
        lbl.textContent = node.label;

        wrap.appendChild(btn);
        wrap.appendChild(lbl);
        container.appendChild(wrap);
    });
}

function resetLearnProgress() {
    localStorage.removeItem(ORUM_GAME_KEY);
    learnState = { points: 0, unlockedStep: 1, completedKeys: [], weakKeys: [], testsUnlocked: false };
    syncLearnUI();
    renderEndlessTestsBar();
    renderOrumPath();
    showNotification("Oyun ilerlemesi sıfırlandı.", "Bilgi");
}

function shuffleArr(arr) { return arr.slice().sort(() => Math.random() - 0.5); }

function pickConfusableDistractors(targetLat, pool, excludeSameIntl = false) {
    const targetIntl = ORUM_LATINIZATION_MAP[targetLat];
    const isForbidden = (l) => l === targetLat || (excludeSameIntl && ORUM_LATINIZATION_MAP[l] === targetIntl);

    const preferred = (CONFUSABLE_LETTERS[targetLat] || []).filter(l => !isForbidden(l));
    const chosen = shuffleArr(preferred).slice(0, 3);
    if (chosen.length < 3) {
        const rest = shuffleArr(pool.filter(l => !isForbidden(l) && !chosen.includes(l)));
        while (chosen.length < 3 && rest.length > 0) chosen.push(rest.pop());
    }
    return chosen;
}

function sampleWithRepeats(arr, count) {
    const out = [];
    while (out.length < count) {
        const batch = shuffleArr(arr);
        for (const item of batch) {
            if (out.length >= count) break;
            out.push(item);
        }
    }
    return out;
}

function getWordTypeKey(wordObj) {
    if (!wordObj || !wordObj.Tür) return "";
    return normalizeString(wordObj.Tür.split(/[,/]/)[0].trim());
}

function pickSameTypeDistractors(targetObj, pool, count = 3) {
    const targetType = getWordTypeKey(targetObj);
    const targetWordNorm = normalizeString(targetObj.Sözcük || "");
    const others = pool.filter(w => normalizeString(w.Sözcük || "") !== targetWordNorm);
    const sameType = targetType ? others.filter(w => getWordTypeKey(w) === targetType) : [];
    const chosen = shuffleArr(sameType).slice(0, count);
    if (chosen.length < count) {
        const chosenSet = new Set(chosen.map(c => normalizeString(c.Sözcük || "")));
        const fallback = shuffleArr(others.filter(w => !chosenSet.has(normalizeString(w.Sözcük || ""))));
        while (chosen.length < count && fallback.length > 0) chosen.push(fallback.pop());
    }
    return chosen;
}

function formatColoredLetterNote(lat, gr, intl = null) {
    const trSpan = `<span class="text-red-600 dark:text-red-400 font-bold">${lat}</span>`;
    const orSpan = `<span class="text-blue-600 dark:text-blue-400 font-bold">${gr}</span>`;
    const arrow = (sym) => `<span class="text-black dark:text-white font-bold mx-1">${sym}</span>`;
    if (intl) {
        const latSpan = `<span class="text-amber-600 dark:text-amber-400 font-bold">${intl}</span>`;
        return `${trSpan}${arrow('→')}${orSpan}${arrow('→')}${latSpan}`;
    }
    return `${trSpan}${arrow('↔')}${orSpan}`;
}

function buildOrumLetterQuestion(lat, allOrumLetters) {
    const gr = latinToGreekMap[lat] || lat;
    const distractors = pickConfusableDistractors(lat, allOrumLetters, false);
    const toTurkish = Math.random() > 0.5;
    const opts = shuffleArr([lat, ...distractors]).map(o => ({ label: toTurkish ? o : (latinToGreekMap[o] || o), val: o }));
    return {
        q: 'Bu harfin karşılığı nedir?',
        dirLabel: toTurkish ? 'Orum → Türkçe' : 'Türkçe → Orum',
        promptTheme: toTurkish ? 'blue' : 'red',
        optTheme: toTurkish ? 'red' : 'blue',
        prompt: toTurkish ? gr : lat,
        opts, ans: lat, sourceLetter: lat, isLetter: true,
        noteHtml: formatColoredLetterNote(lat, gr)
    };
}

function buildLatinLetterQuestion(lat, allOrumLetters) {
    const gr = latinToGreekMap[lat] || lat;
    const intl = ORUM_LATINIZATION_MAP[lat] || lat;
    const allIntlValues = [...new Set(Object.values(ORUM_LATINIZATION_MAP))];
    const mode = Math.floor(Math.random() * 4);

    if (mode === 0 || mode === 1) {
        const fromOrum = mode === 1;
        const confVals = (CONFUSABLE_LETTERS[lat] || []).map(c => ORUM_LATINIZATION_MAP[c]).filter(v => v && v !== intl);
        const distractors = [...new Set(confVals)].slice(0, 3);
        if (distractors.length < 3) {
            const rest = shuffleArr(allIntlValues.filter(v => v !== intl && !distractors.includes(v)));
            while (distractors.length < 3 && rest.length > 0) distractors.push(rest.pop());
        }
        const opts = shuffleArr([intl, ...distractors]).map(v => ({ label: v, val: v }));
        return {
            q: 'Bu harfin Latin karşılığı nedir?',
            dirLabel: fromOrum ? 'Orum → Latin' : 'Türkçe → Latin',
            promptTheme: fromOrum ? 'blue' : 'red',
            optTheme: 'yellow',
            prompt: fromOrum ? gr : lat,
            opts, ans: intl, sourceLetter: lat, isLetter: true,
            noteHtml: formatColoredLetterNote(lat, gr, intl)
        };
    }

    const toOrum = mode === 3;
    const distractors = pickConfusableDistractors(lat, allOrumLetters, true);
    const opts = shuffleArr([lat, ...distractors]).map(o => ({ label: toOrum ? (latinToGreekMap[o] || o) : o, val: o }));
    return {
        q: 'Bu Latin harfin karşılığı nedir?',
        dirLabel: toOrum ? 'Latin → Orum' : 'Latin → Türkçe',
        promptTheme: 'yellow',
        optTheme: toOrum ? 'blue' : 'red',
        prompt: intl, opts, ans: lat, sourceLetter: lat, isLetter: true,
        noteHtml: formatColoredLetterNote(lat, gr, intl)
    };
}

function generateQuestionsForNode(node) {
    const validWords = allWords.filter(w => w.Sözcük && w.Sözcük.trim().length > 1);
    const allOrumLetters = Object.keys(ORUM_LATINIZATION_MAP);

    if (node.type === 'letters_orum') return sampleWithRepeats(node.letters, QUESTIONS_PER_ROUND).map(lat => buildOrumLetterQuestion(lat, allOrumLetters));
    if (node.type === 'mixed_orum_threshold') return shuffleArr(allOrumLetters).slice(0, QUESTIONS_PER_ROUND).map(lat => buildOrumLetterQuestion(lat, allOrumLetters));
    if (node.type === 'letters_latin') return sampleWithRepeats(node.letters, QUESTIONS_PER_ROUND).map(lat => buildLatinLetterQuestion(lat, allOrumLetters));
    if (node.type === 'mixed_latin_threshold') return shuffleArr(allOrumLetters).slice(0, QUESTIONS_PER_ROUND).map(lat => buildLatinLetterQuestion(lat, allOrumLetters));

    if (node.type === 'orum_words') {
        if (validWords.length < 4) return [];
        return sampleWithRepeats(validWords, QUESTIONS_PER_ROUND).map(targetObj => {
            const target = targetObj.Sözcük.trim();
            const distractors = pickSameTypeDistractors(targetObj, validWords, 3).map(w => w.Sözcük.trim());
            const toTurkish = Math.random() > 0.5;
            const opts = shuffleArr([target, ...distractors]).map(w => ({ label: toTurkish ? w : convertToGreek(w), val: w }));
            return {
                q: 'Bu kelimenin karşılığı nedir?',
                dirLabel: toTurkish ? 'Orum → Türkçe' : 'Türkçe → Orum',
                promptTheme: toTurkish ? 'blue' : 'red', optTheme: toTurkish ? 'red' : 'blue',
                prompt: toTurkish ? convertToGreek(target) : target,
                opts, ans: target, isLetter: false
            };
        });
    }

    if (node.type === 'word_latin') {
        if (validWords.length < 4) return [];
        return sampleWithRepeats(validWords, QUESTIONS_PER_ROUND).map(targetObj => {
            const target = targetObj.Sözcük.trim();
            const targetIntl = convertToIntlLatin(target);
            const sameTypeOthers = pickSameTypeDistractors(targetObj, validWords, 12).filter(w => convertToIntlLatin(w.Sözcük.trim()) !== targetIntl).slice(0, 3);
            const showGreek = Math.random() > 0.5;
            const opts = shuffleArr([target, ...sameTypeOthers.map(w => w.Sözcük.trim())]).map(w => { const intl = convertToIntlLatin(w); return { label: intl, val: intl }; });
            return {
                q: 'Bu kelimenin Latin karşılığı nedir?',
                dirLabel: showGreek ? 'Orum → Latin' : 'Türkçe → Latin',
                promptTheme: showGreek ? 'blue' : 'red', optTheme: 'yellow',
                prompt: showGreek ? convertToGreek(target) : target,
                opts, ans: targetIntl, isLetter: false
            };
        });
    }

    if (node.type === 'synonym_only') {
        const validSyn = validWords.filter(w => w['Eş Anlamlılar'] && w['Eş Anlamlılar'].trim().length > 1);
        if (validSyn.length < 4) return [];
        return sampleWithRepeats(validSyn, QUESTIONS_PER_ROUND).map(targetObj => {
            const synList = targetObj['Eş Anlamlılar'].split(',').map(s => s.trim()).filter(Boolean);
            const correctSyn = synList[Math.floor(Math.random() * synList.length)];
            const usedLabels = new Set([normalizeString(correctSyn)]);
            synList.forEach(s => usedLabels.add(normalizeString(s)));

            const candidates = pickSameTypeDistractors(targetObj, validSyn, 30);
            const distractors = [];
            for (const cand of candidates) {
                if (distractors.length >= 3) break;
                const candSyns = cand['Eş Anlamlılar'].split(',').map(s => s.trim()).filter(Boolean);
                const pick = candSyns.find(s => !usedLabels.has(normalizeString(s)));
                if (pick) { usedLabels.add(normalizeString(pick)); distractors.push(pick); }
            }
            const opts = shuffleArr([correctSyn, ...distractors]).map(s => ({ label: s, val: s }));
            return {
                q: 'Bu kelimenin eş anlamlısı hangisidir?',
                dirLabel: targetObj.Tür ? targetObj.Tür.trim() : 'Eş Anlamlı',
                promptTheme: 'neutral', optTheme: 'neutral',
                prompt: targetObj.Sözcük.trim(),
                opts, ans: correctSyn, isLetter: false
            };
        });
    }

    if (node.type === 'definition_only') {
        const validMeaning = validWords.filter(w => w.Açıklama && w.Açıklama.trim().length > 5);
        if (validMeaning.length < 4) return [];
        return sampleWithRepeats(validMeaning, QUESTIONS_PER_ROUND).map(targetObj => {
            const targetWord = targetObj.Sözcük.trim();
            const distractors = pickSameTypeDistractors(targetObj, validMeaning, 3).map(w => w.Sözcük.trim());
            const opts = shuffleArr([targetWord, ...distractors]).map(w => ({ label: w, val: w }));
            return {
                q: 'Bu tanım hangi kelimeye aittir?',
                dirLabel: targetObj.Tür ? targetObj.Tür.trim() : 'Tanım',
                promptTheme: 'neutral', optTheme: 'neutral', isLongPrompt: true,
                prompt: targetObj.Açıklama.trim(),
                opts, ans: targetWord, isLetter: false
            };
        });
    }
    return [];
}

let orumQuiz = { node: null, questions: [], idx: 0, hearts: 3, wrongs: 0, selected: null, checked: false, failed: false };

function openOrumQuiz(node) {
    ensureQuizFXStyles();
    const questions = generateQuestionsForNode(node);
    if (questions.length === 0) {
        showNotification("Kelime verileri henüz yüklenmedi, lütfen birkaç saniye bekleyin.", "Uyarı");
        return;
    }
    orumQuiz = { node, questions, idx: 0, hearts: 3, wrongs: 0, selected: null, checked: false, failed: false };
    document.getElementById('orum-quiz-modal').classList.remove('hidden');
    renderOrumQuestion();
}

function closeOrumQuiz() { document.getElementById('orum-quiz-modal').classList.add('hidden'); }

function themeClasses(theme) {
    if (theme === 'red') return { box: 'bg-red-500/10 border-red-500/40 text-red-600 dark:text-red-400', badge: 'bg-red-500 text-white', opt: 'bg-red-500/5 border-red-500/30 hover:border-red-500' };
    if (theme === 'blue') return { box: 'bg-blue-500/10 border-blue-500/40 text-blue-600 dark:text-blue-400', badge: 'bg-blue-500 text-white', opt: 'bg-blue-500/5 border-blue-500/30 hover:border-blue-500' };
    if (theme === 'yellow') return { box: 'bg-amber-500/10 border-amber-500/40 text-amber-600 dark:text-amber-400', badge: 'bg-amber-500 text-white', opt: 'bg-amber-500/5 border-amber-500/30 hover:border-amber-500' };
    return { box: 'bg-subtle-light dark:bg-subtle-dark border-subtle-light dark:border-subtle-dark text-primary', badge: 'bg-primary text-white', opt: 'bg-subtle-light dark:bg-subtle-dark border-subtle-light dark:border-subtle-dark hover:border-primary' };
}

function renderOrumQuestion() {
    const q = orumQuiz.questions[orumQuiz.idx];
    orumQuiz.selected = null;
    orumQuiz.checked = false;

    document.getElementById('orum-quiz-hearts').textContent = orumQuiz.hearts;
    document.getElementById('orum-quiz-progress').style.width = `${(orumQuiz.idx / orumQuiz.questions.length) * 100}%`;
    document.getElementById('orum-quiz-feedback-title').innerHTML = '';
    document.getElementById('orum-quiz-feedback-sub').innerHTML = '';
    const footer = document.getElementById('orum-quiz-footer');
    footer.className = 'border-t border-subtle-light dark:border-subtle-dark bg-subtle-light/50 dark:bg-subtle-dark/50 px-4 sm:px-8 py-4';

    const btn = document.getElementById('orum-quiz-action-btn');
    btn.textContent = 'Kontrol Et';
    btn.disabled = true;

    const pTheme = themeClasses(q.promptTheme);
    const oTheme = themeClasses(q.optTheme);
    const promptTextClass = q.isLongPrompt
        ? 'text-lg sm:text-xl font-semibold leading-relaxed text-foreground-light dark:text-foreground-dark'
        : 'text-4xl sm:text-5xl font-bold break-words';

    const body = document.getElementById('orum-quiz-body');
    body.innerHTML = `
        <div>
            <div class="text-xs font-bold uppercase tracking-wider text-primary mb-1">${orumQuiz.node.title} · Soru ${orumQuiz.idx + 1}/${orumQuiz.questions.length}</div>
            <h2 class="text-2xl sm:text-3xl font-bold">${q.q}</h2>
        </div>
        <div class="border-2 rounded-2xl p-6 sm:p-8 text-center shadow-sm flex flex-col items-center gap-3 ${pTheme.box}">
            <span class="px-3 py-1 rounded-full text-xs font-bold tracking-wide ${pTheme.badge}">${q.dirLabel}</span>
            <span class="${promptTextClass}">${q.prompt}</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${q.opts.map(o => `<button type="button" data-val="${o.val}" class="orum-opt p-4 rounded-xl border-2 border-b-4 text-left font-bold text-sm leading-snug break-words transition-all ${oTheme.opt}">${o.label}</button>`).join('')}
        </div>
    `;

    body.querySelectorAll('.orum-opt').forEach(optBtn => {
        optBtn.onclick = () => {
            if (orumQuiz.checked) return;
            orumQuiz.selected = optBtn.dataset.val;
            body.querySelectorAll('.orum-opt').forEach(b => b.classList.remove('ring-2', 'ring-primary', 'scale-[1.01]'));
            optBtn.classList.add('ring-2', 'ring-primary', 'scale-[1.01]');
            btn.disabled = false;
        };
    });
}

function triggerOrumQuizAction() {
    if (orumQuiz.failed) { closeOrumQuiz(); return; }
    const q = orumQuiz.questions[orumQuiz.idx];
    const btn = document.getElementById('orum-quiz-action-btn');
    const footer = document.getElementById('orum-quiz-footer');
    const fTitle = document.getElementById('orum-quiz-feedback-title');
    const fSub = document.getElementById('orum-quiz-feedback-sub');

    if (!orumQuiz.checked) {
        orumQuiz.checked = true;
        const isCorrect = orumQuiz.selected === q.ans;
        document.querySelectorAll('.orum-opt').forEach(b => {
            if (b.dataset.val === q.ans) b.classList.add('border-green-500', 'bg-green-500/20');
            else if (b.dataset.val === orumQuiz.selected && !isCorrect) b.classList.add('border-red-500', 'bg-red-500/20');
        });
        if (isCorrect) {
            playFeedbackSound(true);
            footer.className = 'border-t border-green-500 bg-green-500/15 px-4 sm:px-8 py-4 text-green-700 dark:text-green-300';
            fTitle.textContent = 'Doğru!';
            fSub.innerHTML = q.isLetter && q.noteHtml ? q.noteHtml : '';
            btn.textContent = 'Devam Et';
        } else {
            playFeedbackSound(false);
            orumQuiz.wrongs++;
            orumQuiz.hearts = Math.max(0, orumQuiz.hearts - 1);
            document.getElementById('orum-quiz-hearts').textContent = orumQuiz.hearts;
            triggerHeartBreakAnimation();
            if (orumQuiz.node.prevKeys && q.sourceLetter) {
                const weakKey = findLessonKeyForLetter(q.sourceLetter, orumQuiz.node.groupOffset || 0);
                if (weakKey) {
                    if (!learnState.weakKeys) learnState.weakKeys = [];
                    if (!learnState.weakKeys.includes(weakKey)) {
                        learnState.weakKeys.push(weakKey);
                        saveLearnState();
                    }
                }
            }
            footer.className = 'border-t border-red-500 bg-red-500/15 px-4 sm:px-8 py-4 text-red-700 dark:text-red-300';
            fTitle.innerHTML = orumQuiz.hearts === 0
                ? `<span class="inline-flex items-center gap-2"><span class="orum-heart-break">💔</span> Canların bitti!</span>`
                : `<span class="inline-flex items-center gap-2"><span class="orum-heart-break">💔</span> Yanlış!</span>`;
            if (q.isLetter && q.noteHtml) {
                fSub.innerHTML = q.noteHtml;
            } else {
                fSub.innerHTML = '';
            }
            btn.textContent = orumQuiz.hearts === 0 ? 'Sonucu Gör' : 'Devam Et';
        }
    } else {
        if (orumQuiz.hearts === 0) {
            orumQuiz.failed = true;
            renderOrumPath();
            document.getElementById('orum-quiz-body').innerHTML = `
                <div class="bg-subtle-light dark:bg-subtle-dark border border-subtle-light dark:border-subtle-dark rounded-2xl p-8 text-center space-y-4">
                    <div class="text-5xl orum-heart-break">💔</div>
                    <h2 class="text-2xl font-bold">Bu turda canların bitti</h2>
                    <p class="text-sm opacity-80">Hata yaptığın ders grupları turuncu olarak işaretlendi. İstediğin kadar tekrar deneyebilirsin!</p>
                    <button onclick="openOrumQuiz(orumQuiz.node)" class="px-8 py-3 rounded-xl bg-primary text-white font-bold border-b-4 border-[#0d73a8]">Tekrar Dene</button>
                </div>
            `;
            btn.textContent = 'Kapat';
            return;
        }
        orumQuiz.idx++;
        if (orumQuiz.idx >= orumQuiz.questions.length) {
            const node = orumQuiz.node;
            if (node.step) {
                if (!learnState.completedKeys.includes(node.key)) learnState.completedKeys.push(node.key);
                learnState.weakKeys = (learnState.weakKeys || []).filter(k => k !== node.key);
                if (node.prevKeys) {
                    node.prevKeys.forEach(pk => { if (!learnState.completedKeys.includes(pk)) learnState.completedKeys.push(pk); });
                }
                if (node.step >= learnState.unlockedStep && node.step < ORUM_PATH_NODES.length) {
                    learnState.unlockedStep = node.step + 1;
                }
            }
            if (isTestsUnlocked()) learnState.testsUnlocked = true;
            const earnedPoints = getPointsForNode(node, orumQuiz.hearts);
            learnState.points += earnedPoints;
            saveLearnState();
            syncLearnUI();
            renderEndlessTestsBar();
            renderOrumPath();
            closeOrumQuiz();
            showNotification(`+${earnedPoints} Puan`, '');
        } else {
            renderOrumQuestion();
        }
    }
}

async function fetchWords() { 
    const url = `https://opensheet.elk.sh/1R01aIajx6dzHlO-KBiUXUmld2AEvxjCQkUTFGYB3EDM/Sözlük`; 
    try { 
        const res = await fetch(url); 
        allWords = await res.json(); 
        customizeHeaderNav();
        setupHomeLayout();
        tightenGlobalSpacing();
        initButtons(); 
        setupSearch(); 
        calculateStats(); 
        renderRandomWord(true); 
        updateText('tr');
        handleRouteChange();
    } catch (e) { console.error(e); } 
}
fetchWords();
