<!DOCTYPE html>
<html class="dark" lang="tr">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Orum Dili</title>
    <link href="https://fonts.googleapis.com" rel="preconnect"/>
    <link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/>
    <link href="https://fonts.googleapis.com/css2?family=Clear+Sans:wght@400;700&display=swap" rel="stylesheet"/>
    <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
    <script>
        tailwind.config = {
            darkMode: "class",
            theme: {
                extend: {
                    colors: {
                        "primary": "#1193d4",
                        "background-light": "#f6f7f8",
                        "background-dark": "#101c22",
                        "foreground-light": "#101c22",
                        "foreground-dark": "#f6f7f8",
                        "subtle-light": "#e3e5e7",
                        "subtle-dark": "#1d2b33",
                        "muted-light": "#6b7280",
                        "muted-dark": "#9ca3af"
                    },
                    fontFamily: { "display": ["Clear Sans", "sans-serif"] },
                    borderRadius: { "DEFAULT": "0.25rem", "lg": "0.5rem", "xl": "0.75rem", "full": "9999px" },
                },
            },
        }
        if (localStorage.getItem('color-theme') === 'dark' || (!('color-theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark')
        }
    </script>
    <link rel="stylesheet" href="style.css">
</head>
<body class="bg-background-light dark:bg-background-dark font-display text-foreground-light dark:text-foreground-dark">
    <div class="flex flex-col min-h-screen">
        <header class="border-b border-subtle-light dark:border-subtle-dark sticky top-0 z-40 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md">
            <div class="container mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex items-center justify-between h-16">
                    <div class="flex items-center gap-4 md:gap-8">
                        <div class="flex items-center gap-2 text-foreground-light dark:text-foreground-dark cursor-pointer group" onclick="showPage('home')">
                            <svg class="h-8 w-8 text-primary transition-transform group-hover:scale-105" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                                <path d="M39.5563 34.1455V13.8546C39.5563 15.708 36.8773 17.3437 32.7927 18.3189C30.2914 18.916 27.263 19.2655 24 19.2655C20.737 19.2655 17.7086 18.916 15.2073 18.3189C11.1227 17.3437 8.44365 15.708 8.44365 13.8546V34.1455C8.44365 35.9988 11.1227 37.6346 15.2073 38.6098C17.7086 39.2069 20.737 39.5564 24 39.5564C27.1288 39.5564 30.2914 39.2069 32.7927 38.6098C36.8773 37.6346 39.5563 35.9988 39.5563 34.1455Z" fill="currentColor"></path>
                                <path clip-rule="evenodd" d="M10.4485 13.8519C10.4749 13.9271 10.6203 14.246 11.379 14.7361C12.298 15.3298 13.7492 15.9145 15.6717 16.3735C18.0007 16.9296 20.8712 17.2655 24 17.2655C27.1288 17.2655 29.9993 16.9296 32.3283 16.3735C34.2508 15.9145 35.702 15.3298 36.621 14.7361C37.3796 14.246 37.5251 13.9271 37.5515 13.8519C37.5287 13.7876 37.4333 13.5973 37.0635 13.2931C36.5266 12.8516 35.6288 12.3647 34.343 11.9175C31.79 11.0295 28.1333 10.4437 24 10.4437C19.8667 10.4437 16.2099 11.0295 13.657 11.9175C12.3712 12.3647 11.4734 12.8516 10.9365 13.2931C10.5667 13.5973 10.4713 13.7876 10.4485 13.8519ZM37.5563 18.7877C36.3176 19.3925 34.8502 19.8839 33.2571 20.2642C30.5836 20.9025 27.3973 21.2655 24 21.2655C20.6027 21.2655 17.4164 20.9025 14.7429 20.2642C13.1498 19.8839 11.6824 19.3925 10.4485 18.7877V34.1275C10.4515 34.1545 10.5427 34.4867 11.379 35.027C12.298 35.6207 13.7492 36.2054 15.6717 36.6644C18.0007 37.2205 20.8712 37.5564 24 37.5564C27.1288 37.5564 29.9993 37.2205 32.3283 36.6644C34.2508 36.2054 35.702 35.6207 36.621 35.027C37.4573 34.4867 37.5485 34.1546 37.5563 34.1275V18.7877ZM41.5563 13.8546V34.1455C41.5563 36.1078 40.158 37.5042 38.7915 38.3869C37.3498 39.3182 35.4192 40.0389 33.2571 40.5551C30.5836 41.1934 27.3973 41.5564 24 41.5564C20.6027 41.5564 17.4164 41.1934 14.7429 40.5551C12.5808 40.0389 10.6502 39.3182 9.20848 38.3869C7.84205 37.5042 6.44365 36.1078 6.44365 34.1455L6.44365 13.8546C6.44365 12.2684 7.37223 11.0454 8.39581 10.2036C9.43325 9.3505 10.8137 8.67141 12.343 8.13948C15.4203 7.06909 19.5418 6.44366 24 6.44366C28.4582 6.44366 32.5797 7.06909 35.657 8.13948C37.1863 8.67141 38.5667 9.3505 39.6042 10.2036C40.6278 11.0454 41.5563 12.2684 41.5563 13.8546Z" fill="currentColor" fill-rule="evenodd"></path>
                            </svg>
                            <h1 class="text-xl font-bold" data-key="title">Orum Dili</h1>
                        </div>
                        <nav class="hidden md:flex items-center gap-6">
                            <a class="text-base font-bold text-primary hover:opacity-80 transition-opacity cursor-pointer flex items-center gap-1" onclick="showLearnPage()" data-key="nav_learn">Öğren</a>
                            <a class="text-base font-medium hover:text-primary transition-colors cursor-pointer" onclick="showStatsPage()" data-key="nav_stats">Harf Dağılımı</a>
                            <a class="text-base font-medium hover:text-primary transition-colors cursor-pointer" onclick="showEtyPage()" data-key="nav_ety">Köken Dağılımı</a>
                            <a class="text-base font-medium hover:text-primary transition-colors cursor-pointer" onclick="showFiillerPage()" data-key="nav_fiiller">Fiiller</a>
                            <a class="text-base font-medium hover:text-primary transition-colors cursor-pointer" onclick="showCanlilarPage()" data-key="nav_canlilar">Canlılar</a>
                            <a class="text-base font-medium hover:text-primary transition-colors cursor-pointer" onclick="showRenklerPage()" data-key="nav_renkler">Renkler</a>
                            <a class="text-base font-medium hover:text-primary transition-colors cursor-pointer" onclick="showElementlerPage()" data-key="nav_elementler">Elementler</a>
                            <a class="text-base font-medium hover:text-primary transition-colors cursor-pointer" href="https://cevirici.vercel.app/" target="_blank" data-key="about_page_text">Çeviri</a>
                            <a class="text-base font-medium hover:text-primary transition-colors cursor-pointer" onclick="toggleFeedbackForm()" data-key="feedback_button_text">Geri Bildirim</a>
                        </nav>
                    </div>
                    <div class="flex items-center gap-2">
                        <button class="p-2 rounded-full hover:bg-subtle-light dark:hover:bg-subtle-dark transition-colors" id="alphabet-toggle" title="Alfabe Değiştir">
                            <span id="alphabet-toggle-latin" class="w-6 h-6 text-lg font-bold">Σ</span>
                            <span id="alphabet-toggle-cyrillic" class="w-6 h-6 text-lg font-bold hidden">S</span>
                        </button>
                        <button class="p-2 rounded-full hover:bg-subtle-light dark:hover:bg-subtle-dark transition-colors" id="theme-toggle" title="Tema Değiştir">
                            <svg class="w-6 h-6 text-muted-light dark:text-muted-dark hidden" fill="currentColor" id="theme-toggle-dark-icon" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"></path></svg>
                            <svg class="w-6 h-6 text-muted-light dark:text-muted-dark hidden" fill="none" id="theme-toggle-light-icon" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="12" cy="12" r="5"></circle>
                                <line x1="12" x2="12" y1="1" y2="3"></line>
                                <line x1="12" x2="12" y1="21" y2="23"></line>
                                <line x1="4.22" x2="5.64" y1="4.22" y2="5.64"></line>
                                <line x1="18.36" x2="19.78" y1="18.36" y2="19.78"></line>
                                <line x1="1" x2="3" y1="12" y2="12"></line>
                                <line x1="21" x2="23" y1="12" y2="12"></line>
                                <line x1="4.22" x2="5.64" y1="19.78" y2="18.36"></line>
                                <line x1="18.36" x2="19.78" y1="5.64" y2="4.22"></line>
                            </svg>
                        </button>
                        <button class="md:hidden p-2 rounded-md hover:bg-subtle-light dark:hover:bg-subtle-dark transition-colors" onclick="toggleMobileMenu()">
                            <svg class="w-6 h-6 text-muted-light dark:text-muted-dark" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
            <div id="mobile-menu" class="md:hidden hidden bg-subtle-light dark:bg-subtle-dark border-b border-subtle-light dark:border-subtle-dark py-2 px-4 shadow-md">
                <a class="block text-base font-bold text-primary transition-colors cursor-pointer px-4 py-2" onclick="showLearnPage(); toggleMobileMenu();" data-key="nav_learn">Öğren</a>
                <a class="block text-base font-medium hover:text-primary transition-colors cursor-pointer px-4 py-2" onclick="showStatsPage(); toggleMobileMenu();" data-key="nav_stats">Harf Dağılımı</a>
                <a class="block text-base font-medium hover:text-primary transition-colors cursor-pointer px-4 py-2" onclick="showEtyPage(); toggleMobileMenu();" data-key="nav_ety">Köken Dağılımı</a>
                <a class="block text-base font-medium hover:text-primary transition-colors cursor-pointer px-4 py-2" onclick="showFiillerPage(); toggleMobileMenu();" data-key="nav_fiiller">Fiiller</a>
                <a class="block text-base font-medium hover:text-primary transition-colors cursor-pointer px-4 py-2" onclick="showCanlilarPage(); toggleMobileMenu();" data-key="nav_canlilar">Canlılar</a>
                <a class="block text-base font-medium hover:text-primary transition-colors cursor-pointer px-4 py-2" onclick="showRenklerPage(); toggleMobileMenu();" data-key="nav_renkler">Renkler</a>
                <a class="block text-base font-medium hover:text-primary transition-colors cursor-pointer px-4 py-2" onclick="showElementlerPage(); toggleMobileMenu();" data-key="nav_elementler">Elementler</a>
                <a class="block text-base font-medium hover:text-primary transition-colors cursor-pointer px-4 py-2" href="https://cevirici.vercel.app/" target="_blank" data-key="about_page_text">Çeviri</a>
                <a class="block text-base font-medium hover:text-primary transition-colors cursor-pointer px-4 py-2" onclick="toggleFeedbackForm(); toggleMobileMenu();" data-key="feedback_button_text">Geri Bildirim</a>
            </div>
        </header>

        <main class="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
            <div id="home-content" class="max-w-4xl mx-auto">
                <div class="relative mb-8 md:mb-12">
                    <div class="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                        <svg class="h-5 w-5 sm:h-6 sm:w-6 text-primary" fill="currentColor" viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg">
                            <path d="M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z"></path>
                        </svg>
                    </div>
                    <input class="w-full h-14 sm:h-16 pl-10 sm:pl-14 pr-4 text-base sm:text-lg bg-subtle-light dark:bg-subtle-dark border-0 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-primary focus:outline-none placeholder:text-foreground-light dark:placeholder:text-foreground-dark font-semibold shadow-sm" id="searchInput" type="search" autocomplete="off" data-key="search_placeholder">
                    <div id="suggestions-container" class="absolute top-full left-0 right-0 z-30 mt-2 rounded-lg sm:rounded-xl bg-subtle-light dark:bg-subtle-dark border border-subtle-light dark:border-subtle-dark shadow-xl hidden overflow-hidden">
                        <div id="suggestions" class="max-h-[20rem] overflow-y-auto p-2"></div>
                    </div>
                </div>

                <!-- ==================== YENİ: ÖĞREN / OYUN BÖLÜMÜ ==================== -->
                <div id="learn-section" class="hidden animate-fade-in">
                    <!-- Üst Durum Çubuğu -->
                    <div class="bg-primary text-white rounded-2xl p-6 mb-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-4 border-[#0d73a8]">
                        <div>
                            <span class="text-xs font-bold uppercase tracking-wider opacity-85">Orum Dili Öğrenme Yolu</span>
                            <h2 class="text-2xl sm:text-3xl font-bold mt-1">Eğlenerek Öğren</h2>
                            <p class="text-sm opacity-90 mt-1">Özel Orum harflerini ve sözlükteki kelimeleri düğümlere tıklayarak keşfet.</p>
                        </div>
                        <div class="flex items-center gap-3 shrink-0">
                            <div class="bg-white/15 border border-white/25 rounded-xl px-4 py-2 text-center">
                                <div class="text-[11px] uppercase font-bold opacity-80">XP</div>
                                <div id="learn-xp" class="text-xl font-bold">0</div>
                            </div>
                            <div class="bg-white/15 border border-white/25 rounded-xl px-4 py-2 text-center">
                                <div class="text-[11px] uppercase font-bold opacity-80">Akçe</div>
                                <div id="learn-coins" class="text-xl font-bold">0</div>
                            </div>
                        </div>
                    </div>

                    <!-- Hızlı Alfabe & Sınırsız Pratik -->
                    <div class="flex flex-wrap items-center justify-between gap-3 mb-8">
                        <div class="flex gap-2">
                            <button onclick="toggleAlphabetGuide()" class="px-4 py-2 rounded-xl bg-subtle-light dark:bg-subtle-dark border border-subtle-light dark:border-subtle-dark hover:border-primary font-bold text-sm transition-colors">
                                Alfabe Rehberi
                            </button>
                            <button onclick="startEndlessPractice()" class="px-4 py-2 rounded-xl bg-primary/15 text-primary border border-primary/30 hover:bg-primary hover:text-white font-bold text-sm transition-colors">
                                Sınırsız Kelime Pratiği
                            </button>
                        </div>
                        <button onclick="resetLearnProgress()" class="text-xs text-muted-light dark:text-muted-dark hover:text-red-500 transition-colors">
                            İlerlemeyi Sıfırla
                        </button>
                    </div>

                    <!-- Açılır/Kapanır Alfabe Rehberi -->
                    <div id="alphabet-guide-panel" class="hidden mb-8 p-5 bg-subtle-light dark:bg-subtle-dark rounded-2xl border border-subtle-light dark:border-subtle-dark shadow-sm animate-fade-in">
                        <h3 class="font-bold text-primary mb-3">Orum Alfabesi Dönüşüm Tablosu</h3>
                        <div id="alphabet-guide-grid" class="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-10 gap-2"></div>
                    </div>

                    <!-- Kıvrımlı Düğüm Yolu -->
                    <div id="orum-path-container" class="py-6 flex flex-col items-center gap-8"></div>
                </div>

                <div id="alphabet-section" class="hidden">
                    <div id="alphabet-menu" class="mb-8 p-6 bg-subtle-light dark:bg-subtle-dark rounded-xl shadow-sm border border-subtle-light dark:border-subtle-dark">
                        <div id="alphabet-list" class="flex flex-wrap justify-center gap-2"></div>
                    </div>
                    <div id="letter-results" class="mb-8 grid grid-cols-2 md:grid-cols-3 gap-4"></div>
                    <div id="alphabet-pagination" class="mt-8 flex flex-wrap justify-center items-center gap-4 py-8 border-t border-subtle-light dark:border-subtle-dark hidden"></div>
                </div>

                <div id="stats-section" class="hidden">
                    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4" id="stats-container"></div>
                </div>

                <div id="ety-section" class="hidden">
                    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3" id="ety-container"></div>
                </div>

                <div id="welcome-box" class="mb-6 p-6 bg-subtle-light dark:bg-subtle-dark rounded-lg sm:rounded-xl border-l-4 border-primary shadow-sm">
                    <h2 class="text-xl font-bold mb-3 text-primary" data-key="about_title">Hoş Geldiniz</h2>
                    <p class="text-base leading-relaxed mb-4" data-key="about_text_1">Bu sözlük, Orum Diline ait kelimeleri ve kökenlerini keşfetmeniz için hazırlanmıştır. Bu dil, Anadolu Türkçesinin özleştirilmesiyle ve kolaylaştırılmasıyla ve ayrıca Azerbaycan Türkçesinden esintilerle oluşturulan yapay bir dildir. Amacım, dilimizin öz zenginliğini kanıtlamaktır. Ancak yapay etkiler görebileceğinizi de unutmayın.</p>
                    <p class="text-sm text-muted-light dark:text-muted-dark" data-key="about_text_2">Herhangi bir geri bildiriminiz, öneriniz veya yeni sözcük ekleme isteğiniz varsa; lütfen yukarıdaki menüden "Geri Bildirim" butonunu kullanarak bana ulaşın. Katkılarınızla bu sözlüğü daha da zenginleştirebiliriz!</p>
                </div>

                <!-- Rastgele Keşfet Kartı -->
                <div id="random-word-card" class="mb-6 p-6 bg-subtle-light dark:bg-subtle-dark rounded-lg sm:rounded-xl border border-subtle-light dark:border-subtle-dark shadow-sm cursor-pointer hover:border-primary transition-all group">
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-xs font-bold uppercase tracking-wider text-primary" data-key="random_title">Keşfet</span>
                        <svg class="w-4 h-4 text-muted-light dark:text-muted-dark group-hover:text-primary transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                    </div>
                    <h3 id="random-word-title" class="text-2xl font-bold text-foreground-light dark:text-foreground-dark mb-1"></h3>
                    <p id="random-word-desc" class="text-base text-muted-light dark:text-muted-dark line-clamp-2"></p>
                </div>

                <div id="stats-card" class="mb-8 p-4 bg-subtle-light/50 dark:bg-subtle-dark/50 rounded-lg sm:rounded-xl border border-subtle-light dark:border-subtle-dark text-center shadow-sm">
                    <p id="stats-sentence" class="text-sm sm:text-base font-medium opacity-90"></p>
                </div>

                <div id="result" class="mb-8 md:mb-12"></div>
            </div>
        </main>
    </div>

    <!-- ==================== QUIZ MODAL (Tur İçi 3 Can) ==================== -->
    <div id="orum-quiz-modal" class="fixed inset-0 z-50 bg-background-light dark:bg-background-dark flex flex-col hidden">
        <div class="border-b border-subtle-light dark:border-subtle-dark px-4 sm:px-8 py-4">
            <div class="max-w-3xl mx-auto flex items-center gap-4">
                <button onclick="closeOrumQuiz()" class="p-2 rounded-full hover:bg-subtle-light dark:hover:bg-subtle-dark transition-colors" title="Kapat">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
                <div class="flex-1 h-3 bg-subtle-light dark:bg-subtle-dark rounded-full overflow-hidden">
                    <div id="orum-quiz-progress" class="h-full w-0 bg-primary rounded-full transition-all duration-300"></div>
                </div>
                <div class="inline-flex items-center gap-1.5 font-bold text-red-500">
                    <span>❤️</span>
                    <span id="orum-quiz-hearts">3</span>
                </div>
            </div>
        </div>

        <div class="flex-1 overflow-y-auto px-4 sm:px-8 py-8 sm:py-12">
            <div id="orum-quiz-body" class="max-w-2xl mx-auto space-y-6 animate-fade-in"></div>
        </div>

        <div id="orum-quiz-footer" class="border-t border-subtle-light dark:border-subtle-dark bg-subtle-light/50 dark:bg-subtle-dark/50 px-4 sm:px-8 py-4">
            <div class="max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                <div id="orum-quiz-feedback" class="text-center sm:text-left">
                    <div id="orum-quiz-feedback-title" class="font-bold text-lg"></div>
                    <div id="orum-quiz-feedback-sub" class="text-sm opacity-85"></div>
                </div>
                <button id="orum-quiz-action-btn" onclick="triggerOrumQuizAction()" disabled class="w-full sm:w-auto px-8 py-3 rounded-xl font-bold bg-primary text-white border-b-4 border-[#0d73a8] disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                    Kontrol Et
                </button>
            </div>
        </div>
    </div>

    <div id="feedbackModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 hidden">
        <div class="bg-white dark:bg-subtle-dark w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-subtle-light dark:border-subtle-dark p-6 relative animate-fade-in">
            <button class="absolute top-4 right-4 p-2 rounded-full hover:bg-background-light dark:hover:bg-background-dark transition-colors" onclick="toggleFeedbackForm()">
                <svg class="w-6 h-6 text-muted-light dark:text-muted-dark" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
            <h2 class="text-2xl font-bold mb-6 text-primary" data-key="feedback_title">Geri Bildirim</h2>
            <div class="space-y-4">
                <div>
                    <textarea id="feedback-message" rows="4" class="w-full p-3 bg-background-light dark:bg-background-dark border-0 rounded-xl focus:ring-2 focus:ring-primary focus:outline-none placeholder:text-muted-light dark:placeholder:text-muted-dark" placeholder="Mesajınız..." data-key="feedback_placeholder"></textarea>
                </div>
                <div>
                    <label class="block text-sm font-bold mb-1 text-foreground-light dark:text-foreground-dark" data-key="feedback_contact_label">Size Nasıl Ulaşabilirim?</label>
                    <input type="text" id="feedback-contact" class="w-full p-3 bg-background-light dark:bg-background-dark border-0 rounded-xl focus:ring-2 focus:ring-primary focus:outline-none placeholder:text-muted-light dark:placeholder:text-muted-dark" placeholder="İsteğe bağlı" data-key="feedback_contact_placeholder">
                </div>
            </div>
            <div class="flex gap-3 mt-6">
                <button class="flex-1 px-4 py-3 rounded-xl font-bold bg-muted-light/20 dark:bg-muted-dark/20 hover:opacity-80 transition-opacity" onclick="toggleFeedbackForm()" data-key="feedback_cancel">İptal</button>
                <button id="feedback-submit-btn" class="flex-1 px-4 py-3 rounded-xl font-bold bg-primary text-white hover:opacity-90 transition-opacity shadow-md" onclick="submitFeedback()" data-key="feedback_send">Gönder</button>
            </div>
        </div>
    </div>

    <div id="notificationModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 hidden">
        <div class="bg-white dark:bg-subtle-dark w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden border border-subtle-light dark:border-subtle-dark p-6 text-center animate-fade-in">
            <h3 id="notificationTitle" class="text-xl font-bold text-primary mb-3">Bilgilendirme</h3>
            <p id="notificationMessage" class="text-base text-foreground-light dark:text-foreground-dark mb-6 leading-relaxed"></p>
            <button onclick="closeNotification()" class="w-full px-5 py-3 rounded-xl font-bold bg-primary text-white hover:opacity-90 transition-opacity shadow-md">Tamam</button>
        </div>
    </div>

    <script src="script.js"></script>
</body>
</html>
