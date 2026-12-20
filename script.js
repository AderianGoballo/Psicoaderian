if (location.protocol === 'http:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
    location.replace('https:' + location.href.substring(5));
}

document.addEventListener('DOMContentLoaded', () => {
    // --- BATCHED READS ---
    const initialInnerWidth = window.innerWidth;
    const initialScrollY = window.scrollY;
    const pathname = window.location.pathname.toLowerCase();
    const isBlogPostPage = pathname.includes('blog-post.html');
    const isBlogsListPage = pathname.includes('blogs.html') && !pathname.includes('admin-blogs.html');
    const isAdminBlogsPage = pathname.includes('admin-blogs.html');

    const header = document.getElementById('header');
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const mainNav = document.getElementById('mainNav');
    const navLinks = mainNav ? mainNav.querySelectorAll('.header__nav-link') : [];
    const darkModeToggle = document.getElementById('darkModeToggle');
    const heroCarousel = document.querySelector('.hero-carousel');
    const testimoniosList = document.getElementById('testimoniosList');
    const blogsGrid = document.getElementById('blogsGrid');
    const indexBlogsGrid = !isBlogsListPage && !isBlogPostPage ? document.querySelector('.blogs__grid') : null;
    const sunIcon = document.querySelector('.sun-icon');
    const moonIcon = document.querySelector('.moon-icon');
    const headerLogo = document.querySelector('.header__logo-img');
    const allImages = document.querySelectorAll('img');
    const savedTheme = localStorage.getItem('theme') || 'light';

    let cachedHeaderHeight = initialInnerWidth > 768 ? 72 : 64;
    const overlay = document.createElement('div');

    let heroSlides = [];
    let heroDots = [];
    if (heroCarousel) {
        heroSlides = Array.from(heroCarousel.querySelectorAll('.hero-carousel__slide'));
    }

    // --- BATCHED WRITES ---
    window.requestAnimationFrame(() => {
        overlay.className = 'header__overlay';
        document.body.appendChild(overlay);

        if (header && initialScrollY > 10) {
            header.classList.add('header--scrolled');
        }

        document.documentElement.setAttribute('data-theme', savedTheme);
        const isDark = savedTheme === 'dark';

        if (sunIcon) sunIcon.style.display = isDark ? 'none' : 'block';
        if (moonIcon) moonIcon.style.display = isDark ? 'block' : 'none';
        if (headerLogo) headerLogo.src = isDark ? 'logotipo-blanco.svg' : 'isotipo.svg';

        allImages.forEach(img => {
            const src = img.getAttribute('src');
            if (src && (src.includes('logo.svg') || src.includes('logotipo-blanco.svg'))) {
                img.src = isDark ? 'logotipo-blanco.svg' : 'logo.svg';
            }
        });

        if (heroCarousel) {
            const dotsContainer = heroCarousel.querySelector('.hero-carousel__dots');
            if (dotsContainer) {
                heroSlides.forEach((_, i) => {
                    const dot = document.createElement('button');
                    dot.className = 'hero-carousel__dot' + (i === 0 ? ' hero-carousel__dot--active' : '');
                    dot.setAttribute('aria-label', `Slide ${i + 1}`);
                    dot.onclick = () => goToSlide(i);
                    dotsContainer.appendChild(dot);
                    heroDots.push(dot);
                });
            }
        }
    });

    // --- NAVIGATION & CAROUSEL FUNCTIONS ---
    const closeMenu = () => {
        if (!mainNav || !mainNav.classList.contains('header__nav--open')) return;
        window.requestAnimationFrame(() => {
            mainNav.classList.remove('header__nav--open');
            if (hamburgerBtn) {
                hamburgerBtn.classList.remove('header__hamburger--open');
                hamburgerBtn.setAttribute('aria-expanded', 'false');
            }
            overlay.classList.remove('header__overlay--visible');
            document.body.style.overflow = '';
        });
    };

    const openMenu = () => {
        window.requestAnimationFrame(() => {
            mainNav.classList.add('header__nav--open');
            if (hamburgerBtn) {
                hamburgerBtn.classList.add('header__hamburger--open');
                hamburgerBtn.setAttribute('aria-expanded', 'true');
            }
            overlay.classList.add('header__overlay--visible');
            document.body.style.overflow = 'hidden';
        });
    };

    let currentSlide = 0;
    const goToSlide = (index) => {
        if (!heroCarousel || index === currentSlide || !heroSlides[index]) return;

        window.requestAnimationFrame(() => {
            heroSlides[currentSlide].classList.remove('hero-carousel__slide--active');
            if (heroDots[currentSlide]) heroDots[currentSlide].classList.remove('hero-carousel__dot--active');
            currentSlide = index;
            heroSlides[currentSlide].classList.add('hero-carousel__slide--active');
            if (heroDots[currentSlide]) heroDots[currentSlide].classList.add('hero-carousel__dot--active');
        });
    };

    // --- EVENT LISTENERS ---
    const prevBtn = heroCarousel ? heroCarousel.querySelector('.hero-carousel__nav--prev') : null;
    const nextBtn = heroCarousel ? heroCarousel.querySelector('.hero-carousel__nav--next') : null;

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            const newIndex = (currentSlide - 1 + heroSlides.length) % heroSlides.length;
            goToSlide(newIndex);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            const newIndex = (currentSlide + 1) % heroSlides.length;
            goToSlide(newIndex);
        });
    }

    if (hamburgerBtn && mainNav) {
        hamburgerBtn.addEventListener('click', () => {
            if (mainNav.classList.contains('header__nav--open')) {
                closeMenu();
            } else {
                openMenu();
            }
        });
    }

    overlay.addEventListener('click', closeMenu);

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const top = target.getBoundingClientRect().top + window.pageYOffset;
                    closeMenu();
                    window.requestAnimationFrame(() => {
                        window.scrollTo({
                            top: top - cachedHeaderHeight - 10,
                            behavior: 'smooth'
                        });
                    });
                }
            } else {
                closeMenu();
            }
        });
    });

    let scrollTicking = false;
    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            const sy = window.scrollY;
            window.requestAnimationFrame(() => {
                if (header) {
                    if (sy > 10) header.classList.add('header--scrolled');
                    else header.classList.remove('header--scrolled');
                }
                scrollTicking = false;
            });
            scrollTicking = true;
        }
    }, { passive: true });

    window.addEventListener('resize', () => {
        cachedHeaderHeight = window.innerWidth > 768 ? 72 : 64;
    }, { passive: true });

    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', () => {
            const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            const isD = theme === 'dark';
            document.documentElement.setAttribute('data-theme', theme);
            localStorage.setItem('theme', theme);

            window.requestAnimationFrame(() => {
                if (sunIcon) sunIcon.style.display = isD ? 'none' : 'block';
                if (moonIcon) moonIcon.style.display = isD ? 'block' : 'none';
                if (headerLogo) headerLogo.src = isD ? 'logotipo-blanco.svg' : 'isotipo.svg';
                allImages.forEach(img => {
                    const s = img.getAttribute('src');
                    if (s && (s.includes('logo.svg') || s.includes('logotipo-blanco.svg'))) {
                        img.src = isD ? 'logotipo-blanco.svg' : 'logo.svg';
                    }
                });
            });
        });
    }

    // --- DEFERRED LOADING (3s delay) ---
    const initDeferred = () => {
        const obs = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    window.requestAnimationFrame(() => entry.target.classList.add('visible'));
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.section:not(.hero-carousel), .blog-card, .catalogo-item').forEach(el => {
            el.classList.add('fade-in-up');
            obs.observe(el);
        });

        if (testimoniosList) {
            const tests = testimoniosList.querySelectorAll('.testimonio-card');
            let idx = 0;
            if (tests.length > 0) {
                window.requestAnimationFrame(() => tests[0].classList.add('testimonio-card--visible'));
                setInterval(() => {
                    window.requestAnimationFrame(() => {
                        tests[idx].classList.remove('testimonio-card--visible');
                        idx = (idx + 1) % tests.length;
                        tests[idx].classList.add('testimonio-card--visible');
                    });
                }, 5000);
            }
        }

        if (heroCarousel && heroSlides.length > 0) {
            setInterval(() => {
                goToSlide((currentSlide + 1) % heroSlides.length);
            }, 6000);
        }

        const calendarContainer = document.querySelector('.agendar-cita__calendar');
        if (calendarContainer) {
            const link = document.createElement('link');
            link.href = 'https://calendar.google.com/calendar/scheduling-button-script.css';
            link.rel = 'stylesheet';
            document.head.appendChild(link);

            const script = document.createElement('script');
            script.src = 'https://calendar.google.com/calendar/scheduling-button-script.js';
            script.async = true;
            script.onload = () => {
                if (window.calendar && window.calendar.schedulingButton) {
                    window.calendar.schedulingButton.load({
                        url: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ2lR5zq9BuJNEQAFfeEv41YRksQmC7kvZxklAvXhK3-4qb5ZLjdZ9Hf2xgDqDb0KyTd7wArRlMG?gv=true',
                        color: '#DAA520',
                        label: 'Programar una cita',
                        target: calendarContainer
                    });
                }
            };
            document.body.appendChild(script);
        }
    };

    setTimeout(initDeferred, 3000);

    // --- SERVICIOS FILTERS (PRESERVED) ---
    const initServiciosFilters = () => {
        const servicioCards = document.querySelectorAll('.catalogo-item');
        if (!servicioCards.length) return;

        const servicioFilters = document.querySelectorAll('.blog-filter[data-filter]');
        servicioFilters.forEach(filter => {
            filter.addEventListener('click', () => {
                const filterValue = filter.getAttribute('data-filter');
                servicioFilters.forEach(f => f.classList.remove('blog-filter--active'));
                filter.classList.add('blog-filter--active');

                servicioCards.forEach(card => {
                    const cardCategory = card.getAttribute('data-category');
                    if (filterValue === 'all' || cardCategory === filterValue) {
                        card.style.display = 'block';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });
    };
    initServiciosFilters();

    // =========================================================================
    // BLOG ENGINE & PRIVATE IN-PAGE EDITOR MODULE
    // =========================================================================
    const BLOG_OVERRIDES_KEY = 'psico_blogs_overrides_v1';
    const EDITOR_SESSION_KEY = 'psico_blog_editor_session_v1';
    const EDITOR_LOCK_KEY = 'psico_blog_auth_lock_v1';
    const EDITOR_HASH_OVERRIDE_KEY = 'psico_blog_editor_hash_v1';
    const GITHUB_CFG_KEY = 'psico_blogs_gh_cfg_v1';
    // Default SHA-256 digest (plaintext is never stored in source code)
    const DEFAULT_EDITOR_HASH = '08b4f8643de3d2fbce42b44d53db4c3314736e5956f3f42ce5a6b78e1dcf06d0';
    const MAX_FAILED_ATTEMPTS = 5;
    const LOCKOUT_MS = 60 * 1000;
    const DEFAULT_AUTHOR = 'Lic. Jesús Godoy';
    const PRESET_CATEGORIES = ['Mindfulness', 'Relaciones', 'Bienestar', 'Salud Mental', 'Terapia', 'General'];

    // --- Pure-JS SHA-256 fallback (for non-secure contexts like file://) ---
    const sha256Fallback = (ascii) => {
        const rightRotate = (v, a) => (v >>> a) | (v << (32 - a));
        const mathPow = Math.pow;
        const maxWord = mathPow(2, 32);
        let result = '';
        const words = [];
        const utf8 = unescape(encodeURIComponent(ascii));
        const asciiBitLength = utf8.length * 8;
        const hash = [];
        const k = [];
        let primeCounter = 0;
        const isComposite = {};

        for (let candidate = 2; primeCounter < 64; candidate++) {
            if (!isComposite[candidate]) {
                for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
                hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
                k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
            }
        }

        const padded = utf8 + '\x80';
        const paddedLen = padded.length;
        const totalLen = paddedLen + ((64 - ((paddedLen + 8) % 64)) % 64);
        let msg = padded;
        while (msg.length < totalLen) msg += '\x00';

        for (let i = 0; i < msg.length; i++) {
            words[i >> 2] |= msg.charCodeAt(i) << ((3 - (i % 4)) * 8);
        }
        words[words.length] = (asciiBitLength / maxWord) | 0;
        words[words.length] = asciiBitLength | 0;

        for (let j = 0; j < words.length;) {
            const w = words.slice(j, (j += 16));
            const oldHash = hash.slice(0);
            for (let i = 0; i < 64; i++) {
                const w15 = w[i - 15], w2 = w[i - 2];
                const a = hash[0], e = hash[4];
                const temp1 = hash[7]
                    + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
                    + ((e & hash[5]) ^ ((~e) & hash[6]))
                    + k[i]
                    + (w[i] = (i < 16) ? w[i] : (
                        w[i - 16]
                        + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
                        + w[i - 7]
                        + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
                    ) | 0);
                const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
                    + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
                hash.unshift((temp1 + temp2) | 0);
                hash[4] = (hash[4] + temp1) | 0;
                hash.pop();
            }
            for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
        }

        for (let i = 0; i < 8; i++) {
            for (let j = 3; j + 1; j--) {
                const b = (hash[i] >> (j * 8)) & 255;
                result += (b < 16 ? '0' : '') + b.toString(16);
            }
        }
        return result;
    };

    const sha256Hex = async (text) => {
        try {
            if (window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
                const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
                return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
            }
        } catch (_) {
            // Fallback below
        }
        return sha256Fallback(text);
    };

    // --- Utilities ---
    const escapeHtml = (str) => String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    const sanitizeHtml = (html) => {
        const tmp = document.createElement('div');
        tmp.innerHTML = html;
        tmp.querySelectorAll('script, style, object, embed, form, input, button, textarea, select').forEach(el => el.remove());
        tmp.querySelectorAll('*').forEach(el => {
            Array.from(el.attributes).forEach(attr => {
                const name = attr.name.toLowerCase();
                const val = attr.value.trim().toLowerCase();
                if (name.startsWith('on') || ((name === 'href' || name === 'src') && val.startsWith('javascript:'))) {
                    el.removeAttribute(attr.name);
                }
            });
            if (el.tagName === 'A' && el.getAttribute('href')) {
                const href = el.getAttribute('href').trim();
                if (/^https?:\/\//i.test(href)) {
                    el.setAttribute('target', '_blank');
                    el.setAttribute('rel', 'noopener noreferrer');
                }
            }
        });
        return tmp.innerHTML;
    };

    const formatInlineMarkdown = (escapedLine) => {
        return escapedLine
            .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
            .replace(/\*([^*]+)\*/g, '<em>$1</em>');
    };

    const formatBlogContent = (raw) => {
        const text = String(raw || '').trim();
        if (!text) return '<p>Contenido no disponible.</p>';

        // If already HTML content, sanitize and return
        if (/<(p|h[1-6]|ul|ol|blockquote|div|br)\b[^>]*>/i.test(text)) {
            return sanitizeHtml(text);
        }

        const lines = text.replace(/\r\n/g, '\n').split('\n');
        const out = [];
        let inUl = false;
        let inOl = false;
        let paragraphBuf = [];

        const flushParagraph = () => {
            if (paragraphBuf.length) {
                out.push(`<p>${paragraphBuf.join('<br>')}</p>`);
                paragraphBuf = [];
            }
        };
        const closeLists = () => {
            if (inUl) { out.push('</ul>'); inUl = false; }
            if (inOl) { out.push('</ol>'); inOl = false; }
        };

        for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line) {
                flushParagraph();
                closeLists();
                continue;
            }
            if (/^---+$/.test(line)) {
                flushParagraph();
                closeLists();
                out.push('<hr>');
                continue;
            }
            if (line.startsWith('### ')) {
                flushParagraph();
                closeLists();
                out.push(`<h3>${formatInlineMarkdown(escapeHtml(line.slice(4)))}</h3>`);
                continue;
            }
            if (line.startsWith('## ')) {
                flushParagraph();
                closeLists();
                out.push(`<h2>${formatInlineMarkdown(escapeHtml(line.slice(3)))}</h2>`);
                continue;
            }
            if (line.startsWith('> ')) {
                flushParagraph();
                closeLists();
                out.push(`<blockquote>${formatInlineMarkdown(escapeHtml(line.slice(2)))}</blockquote>`);
                continue;
            }
            if (/^[-*]\s+/.test(line)) {
                flushParagraph();
                if (inOl) { out.push('</ol>'); inOl = false; }
                if (!inUl) { out.push('<ul>'); inUl = true; }
                out.push(`<li>${formatInlineMarkdown(escapeHtml(line.replace(/^[-*]\s+/, '')))}</li>`);
                continue;
            }
            if (/^\d+\.\s+/.test(line)) {
                flushParagraph();
                if (inUl) { out.push('</ul>'); inUl = false; }
                if (!inOl) { out.push('<ol>'); inOl = true; }
                out.push(`<li>${formatInlineMarkdown(escapeHtml(line.replace(/^\d+\.\s+/, '')))}</li>`);
                continue;
            }
            closeLists();
            paragraphBuf.push(formatInlineMarkdown(escapeHtml(line)));
        }
        flushParagraph();
        closeLists();
        return sanitizeHtml(out.join('\n'));
    };

    const estimateReadingTime = (content) => {
        const plain = String(content || '').replace(/<[^>]+>/g, ' ').replace(/[#*_>`-]/g, ' ');
        const words = plain.trim().split(/\s+/).filter(Boolean).length;
        return Math.max(1, Math.ceil(words / 200));
    };

    const formatBlogDate = (dateStr) => {
        if (!dateStr) return '';
        const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(dateStr));
        const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(dateStr);
        if (Number.isNaN(d.getTime())) return String(dateStr);
        return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
    };

    const todayISO = () => {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const d = String(now.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    };

    const getFallbackImage = () => 'Blog carrusel.webp';

    // --- Blog Data Store (merges blogs.json + localStorage overrides) ---
    const BlogStore = (() => {
        let baseBlogs = [];
        let loaded = false;

        const readOverrides = () => {
            try {
                const raw = localStorage.getItem(BLOG_OVERRIDES_KEY);
                if (!raw) return { updated: {}, deleted: [] };
                const parsed = JSON.parse(raw);
                return {
                    updated: parsed && typeof parsed.updated === 'object' && parsed.updated !== null ? parsed.updated : {},
                    deleted: Array.isArray(parsed && parsed.deleted) ? parsed.deleted.map(String) : []
                };
            } catch (_) {
                return { updated: {}, deleted: [] };
            }
        };

        const writeOverrides = (ov) => {
            try {
                localStorage.setItem(BLOG_OVERRIDES_KEY, JSON.stringify(ov));
                return true;
            } catch (err) {
                console.error('No se pudo guardar en localStorage:', err);
                return false;
            }
        };

        const loadBase = async () => {
            if (loaded) return baseBlogs;
            try {
                const res = await fetch('./blogs.json', { cache: 'no-cache' });
                if (!res.ok) throw new Error('HTTP ' + res.status);
                const data = await res.json();
                baseBlogs = Array.isArray(data) ? data : [];
            } catch (_) {
                baseBlogs = [];
            }
            loaded = true;
            return baseBlogs;
        };

        const getAll = () => {
            const ov = readOverrides();
            const deletedSet = new Set(ov.deleted.map(String));
            const map = new Map();

            baseBlogs.forEach(b => {
                const key = String(b.id);
                if (!deletedSet.has(key)) {
                    map.set(key, { author: DEFAULT_AUTHOR, ...b });
                }
            });

            Object.keys(ov.updated).forEach(key => {
                if (!deletedSet.has(key)) {
                    map.set(key, { author: DEFAULT_AUTHOR, ...ov.updated[key] });
                }
            });

            return Array.from(map.values()).sort((a, b) => {
                const da = String(b.date || '');
                const db = String(a.date || '');
                if (da !== db) return da.localeCompare(db);
                return Number(b.id) - Number(a.id);
            });
        };

        const getById = (id) => getAll().find(b => String(b.id) === String(id)) || null;

        const save = (post) => {
            const all = getAll();
            const ov = readOverrides();
            let id = post.id;
            if (id == null || id === '') {
                const maxBase = baseBlogs.reduce((m, b) => Math.max(m, Number(b.id) || 0), 0);
                const maxAll = all.reduce((m, b) => Math.max(m, Number(b.id) || 0), 0);
                id = Math.max(maxBase, maxAll) + 1;
            } else {
                const num = Number(id);
                if (!Number.isNaN(num)) id = num;
            }
            const cleanPost = {
                id,
                title: String(post.title || '').trim(),
                category: String(post.category || 'General').trim() || 'General',
                author: String(post.author || DEFAULT_AUTHOR).trim() || DEFAULT_AUTHOR,
                date: String(post.date || todayISO()).trim(),
                image: String(post.image || '').trim(),
                excerpt: String(post.excerpt || '').trim(),
                content: String(post.content || '').trim()
            };
            ov.deleted = ov.deleted.filter(d => String(d) !== String(id));
            ov.updated[String(id)] = cleanPost;
            const ok = writeOverrides(ov);
            return ok ? cleanPost : null;
        };

        const remove = (id) => {
            const key = String(id);
            const ov = readOverrides();
            delete ov.updated[key];
            if (!ov.deleted.includes(key)) ov.deleted.push(key);
            return writeOverrides(ov);
        };

        const hasLocalChanges = () => {
            const ov = readOverrides();
            return Object.keys(ov.updated).length > 0 || ov.deleted.length > 0;
        };

        const resetLocalChanges = () => {
            localStorage.removeItem(BLOG_OVERRIDES_KEY);
        };

        const exportJSONString = () => JSON.stringify(getAll(), null, 2);

        return { loadBase, getAll, getById, save, remove, hasLocalChanges, resetLocalChanges, exportJSONString };
    })();

    // --- Editor Auth Controller (Zero DOM footprint until triggered) ---
    const EditorAuth = (() => {
        const getExpectedHash = () => {
            const custom = localStorage.getItem(EDITOR_HASH_OVERRIDE_KEY);
            return (custom && /^[a-f0-9]{64}$/i.test(custom)) ? custom.toLowerCase() : DEFAULT_EDITOR_HASH;
        };

        const getLockState = () => {
            try {
                const raw = sessionStorage.getItem(EDITOR_LOCK_KEY);
                return raw ? JSON.parse(raw) : { attempts: 0, lockedUntil: 0 };
            } catch (_) {
                return { attempts: 0, lockedUntil: 0 };
            }
        };

        const setLockState = (st) => {
            try { sessionStorage.setItem(EDITOR_LOCK_KEY, JSON.stringify(st)); } catch (_) {}
        };

        const isAuthenticated = () => {
            try {
                const raw = sessionStorage.getItem(EDITOR_SESSION_KEY);
                if (!raw) return false;
                const parsed = JSON.parse(raw);
                return Boolean(parsed && parsed.ok === true && parsed.hashPrefix === getExpectedHash().slice(0, 12));
            } catch (_) {
                return false;
            }
        };

        const verifyPassword = async (password) => {
            const now = Date.now();
            const lock = getLockState();
            if (lock.lockedUntil && now < lock.lockedUntil) {
                const secs = Math.ceil((lock.lockedUntil - now) / 1000);
                return { ok: false, locked: true, remainingSeconds: secs };
            }
            if (lock.lockedUntil && now >= lock.lockedUntil) {
                lock.attempts = 0;
                lock.lockedUntil = 0;
            }

            const digest = await sha256Hex(String(password || ''));
            const expected = getExpectedHash();
            if (digest === expected) {
                setLockState({ attempts: 0, lockedUntil: 0 });
                sessionStorage.setItem(EDITOR_SESSION_KEY, JSON.stringify({
                    ok: true,
                    ts: now,
                    hashPrefix: expected.slice(0, 12)
                }));
                return { ok: true };
            }

            lock.attempts = (lock.attempts || 0) + 1;
            if (lock.attempts >= MAX_FAILED_ATTEMPTS) {
                lock.lockedUntil = now + LOCKOUT_MS;
                setLockState(lock);
                return { ok: false, locked: true, remainingSeconds: Math.ceil(LOCKOUT_MS / 1000) };
            }
            setLockState(lock);
            return { ok: false, locked: false, attemptsLeft: MAX_FAILED_ATTEMPTS - lock.attempts };
        };

        const logout = () => {
            sessionStorage.removeItem(EDITOR_SESSION_KEY);
        };

        const setCustomPassphrase = async (newPassphrase) => {
            const hash = await sha256Hex(String(newPassphrase));
            localStorage.setItem(EDITOR_HASH_OVERRIDE_KEY, hash);
            sessionStorage.setItem(EDITOR_SESSION_KEY, JSON.stringify({
                ok: true,
                ts: Date.now(),
                hashPrefix: hash.slice(0, 12)
            }));
            return hash;
        };

        return { isAuthenticated, verifyPassword, logout, getLockState, setCustomPassphrase };
    })();

    // --- UI State for blogs.html ---
    let activeCategory = 'all';
    let activeSearch = '';

    // --- Public Card Builder ---
    const createBlogCard = (b, options = {}) => {
        const art = document.createElement('article');
        art.className = 'blog-card';
        const cat = b.category || 'General';
        art.setAttribute('data-category', cat.toLowerCase());
        art.setAttribute('data-blog-id', String(b.id));

        const imgSrc = b.image ? b.image : getFallbackImage();
        const dateLabel = formatBlogDate(b.date);
        const readMins = estimateReadingTime(b.content);
        const author = b.author || DEFAULT_AUTHOR;
        const postUrl = `blog-post.html?id=${encodeURIComponent(b.id)}`;

        art.innerHTML = `
            <div class="blog-card__imagen">
                <a href="${postUrl}" aria-label="${escapeHtml(b.title)}">
                    <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(b.title)}" loading="lazy" width="600" height="400">
                </a>
                <span class="blog-card__categoria">${escapeHtml(cat)}</span>
                <span class="blog-card__reading-badge" title="Tiempo estimado de lectura">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    ${readMins} min
                </span>
            </div>
            <div class="blog-card__contenido">
                <div class="blog-card__meta">
                    <time datetime="${escapeHtml(b.date || '')}">${escapeHtml(dateLabel)}</time>
                    <span class="blog-card__meta-sep" aria-hidden="true">•</span>
                    <span>${escapeHtml(author)}</span>
                </div>
                <h3 class="blog-card__titulo">
                    <a href="${postUrl}">${escapeHtml(b.title)}</a>
                </h3>
                <p class="blog-card__extracto">${escapeHtml(b.excerpt || '')}</p>
                <div class="blog-card__footer">
                    <a href="${postUrl}" class="blog-card__leer-mas">Leer artículo <span aria-hidden="true">→</span></a>
                </div>
            </div>
        `;

        // Image error fallback
        const imgEl = art.querySelector('img');
        if (imgEl) {
            imgEl.addEventListener('error', () => {
                if (!imgEl.dataset.fallbackApplied) {
                    imgEl.dataset.fallbackApplied = '1';
                    imgEl.src = getFallbackImage();
                }
            });
        }

        // Only inject edit/delete controls if explicitly requested AND authenticated
        if (options.showEditorControls && EditorAuth.isAuthenticated()) {
            const actionsBar = document.createElement('div');
            actionsBar.className = 'psico-card-actions';
            actionsBar.innerHTML = `
                <button type="button" class="psico-btn psico-btn--edit" data-action="edit" data-id="${escapeHtml(b.id)}">✎ Editar</button>
                <button type="button" class="psico-btn psico-btn--delete" data-action="delete" data-id="${escapeHtml(b.id)}">🗑 Eliminar</button>
            `;
            actionsBar.querySelector('[data-action="edit"]').addEventListener('click', () => {
                PrivateEditorUI.openEditorModal(b.id);
            });
            actionsBar.querySelector('[data-action="delete"]').addEventListener('click', () => {
                PrivateEditorUI.confirmDelete(b.id, b.title);
            });
            art.querySelector('.blog-card__contenido').appendChild(actionsBar);
        }

        return art;
    };

    // --- Render blogs.html ---
    const renderCategoryFilters = (allBlogs) => {
        const filtersList = document.getElementById('blogFiltersList');
        if (!filtersList) return;

        const seen = new Map();
        ['Mindfulness', 'Relaciones', 'Bienestar'].forEach(c => seen.set(c.toLowerCase(), c));
        allBlogs.forEach(b => {
            if (b.category) {
                const key = b.category.trim().toLowerCase();
                if (!seen.has(key)) seen.set(key, b.category.trim());
            }
        });

        filtersList.innerHTML = '';
        const allBtn = document.createElement('button');
        allBtn.type = 'button';
        allBtn.className = 'blog-filter' + (activeCategory === 'all' ? ' blog-filter--active' : '');
        allBtn.dataset.filter = 'all';
        allBtn.textContent = 'Todos';
        allBtn.addEventListener('click', () => {
            activeCategory = 'all';
            renderBlogsListPage();
        });
        filtersList.appendChild(allBtn);

        seen.forEach((label, key) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'blog-filter' + (activeCategory === key ? ' blog-filter--active' : '');
            btn.dataset.filter = key;
            btn.textContent = label;
            btn.addEventListener('click', () => {
                activeCategory = key;
                renderBlogsListPage();
            });
            filtersList.appendChild(btn);
        });
    };

    const renderBlogsListPage = () => {
        if (!isBlogsListPage || !blogsGrid) return;

        const allBlogs = BlogStore.getAll();
        renderCategoryFilters(allBlogs);

        const q = activeSearch.trim().toLowerCase();
        const filtered = allBlogs.filter(b => {
            const catMatch = activeCategory === 'all' || String(b.category || 'general').toLowerCase() === activeCategory;
            if (!catMatch) return false;
            if (!q) return true;
            const hay = `${b.title || ''} ${b.excerpt || ''} ${b.category || ''} ${b.author || ''}`.toLowerCase();
            return hay.includes(q);
        });

        const countEl = document.getElementById('blogResultsCount');
        if (countEl) {
            if (filtered.length === allBlogs.length) {
                countEl.textContent = `Mostrando ${filtered.length} ${filtered.length === 1 ? 'artículo' : 'artículos'}`;
            } else {
                countEl.textContent = `Mostrando ${filtered.length} de ${allBlogs.length} artículos`;
            }
        }

        blogsGrid.innerHTML = '';
        if (filtered.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'blog-empty-state';
            empty.innerHTML = `
                <h3>No se encontraron artículos</h3>
                <p>Prueba con otra palabra clave o selecciona otra categoría.</p>
                <button type="button" class="btn btn--primary" id="clearBlogFiltersBtn">Limpiar filtros</button>
            `;
            empty.querySelector('#clearBlogFiltersBtn').addEventListener('click', () => {
                activeCategory = 'all';
                activeSearch = '';
                const sInput = document.getElementById('blogSearchInput');
                const sClear = document.getElementById('blogSearchClear');
                if (sInput) sInput.value = '';
                if (sClear) sClear.classList.remove('visible');
                renderBlogsListPage();
            });
            blogsGrid.appendChild(empty);
        } else {
            const isEd = EditorAuth.isAuthenticated();
            filtered.forEach(b => {
                blogsGrid.appendChild(createBlogCard(b, { showEditorControls: isEd }));
            });
        }

        if (EditorAuth.isAuthenticated()) {
            PrivateEditorUI.syncToolbar();
        }
    };

    // --- Render index.html preview ---
    const renderIndexBlogs = () => {
        if (!indexBlogsGrid) return;
        const allBlogs = BlogStore.getAll();
        indexBlogsGrid.innerHTML = '';
        allBlogs.slice(0, 3).forEach(b => {
            indexBlogsGrid.appendChild(createBlogCard(b, { showEditorControls: false }));
        });
    };

    // --- Render blog-post.html ---
    const renderBlogPostPage = () => {
        if (!isBlogPostPage) return;

        const urlParams = new URLSearchParams(window.location.search);
        const blogId = urlParams.get('id');
        const titleEl = document.getElementById('blogTitle');
        const catEl = document.getElementById('blogCategory');
        const dateEl = document.getElementById('blogDate');
        const authorEl = document.getElementById('blogAuthor');
        const readTimeEl = document.getElementById('blogReadingTime');
        const imageEl = document.getElementById('blogImage');
        const bodyEl = document.getElementById('blogBody');

        if (!blogId) {
            if (titleEl) titleEl.textContent = 'Artículo no encontrado';
            if (bodyEl) bodyEl.innerHTML = '<p>No se especificó un ID de artículo.</p>';
            return;
        }

        const blogPost = BlogStore.getById(blogId);
        if (!blogPost) {
            if (titleEl) titleEl.textContent = 'Artículo no encontrado';
            if (catEl) catEl.textContent = 'Blog';
            if (dateEl) dateEl.textContent = '';
            if (bodyEl) bodyEl.innerHTML = '<p>El artículo solicitado no existe o fue eliminado.</p>';
            if (imageEl) imageEl.style.display = 'none';
            return;
        }

        document.title = `${blogPost.title} | Psicoaderian Jesús Godoy`;
        if (catEl) catEl.textContent = blogPost.category || 'Blog';
        if (titleEl) titleEl.textContent = blogPost.title;
        if (authorEl) authorEl.textContent = `Por ${blogPost.author || DEFAULT_AUTHOR}`;
        if (dateEl) dateEl.textContent = formatBlogDate(blogPost.date);
        if (readTimeEl) {
            readTimeEl.textContent = `${estimateReadingTime(blogPost.content)} min de lectura`;
            readTimeEl.style.display = 'inline-flex';
        }

        if (imageEl) {
            if (blogPost.image) {
                imageEl.src = blogPost.image;
                imageEl.alt = blogPost.title;
                imageEl.style.display = 'block';
                imageEl.onerror = () => { imageEl.style.display = 'none'; };
            } else {
                imageEl.style.display = 'none';
            }
        }

        if (bodyEl) {
            bodyEl.innerHTML = formatBlogContent(blogPost.content);
        }

        // Share button
        const shareBtn = document.getElementById('blogShareBtn');
        if (shareBtn && !shareBtn.dataset.bound) {
            shareBtn.dataset.bound = '1';
            shareBtn.addEventListener('click', async () => {
                const url = window.location.href;
                try {
                    if (navigator.share) {
                        await navigator.share({ title: blogPost.title, url });
                    } else if (navigator.clipboard) {
                        await navigator.clipboard.writeText(url);
                        const span = shareBtn.querySelector('span');
                        if (span) {
                            const prev = span.textContent;
                            span.textContent = '¡Enlace copiado!';
                            setTimeout(() => { span.textContent = prev; }, 2200);
                        }
                    }
                } catch (_) {}
            });
        }

        // Related posts
        const relatedSec = document.getElementById('relatedBlogsSection');
        const relatedGrid = document.getElementById('relatedBlogsGrid');
        if (relatedSec && relatedGrid) {
            const others = BlogStore.getAll().filter(b => String(b.id) !== String(blogPost.id));
            if (others.length > 0) {
                relatedGrid.innerHTML = '';
                others.slice(0, 3).forEach(b => {
                    relatedGrid.appendChild(createBlogCard(b, { showEditorControls: false }));
                });
                relatedSec.style.display = 'block';
            } else {
                relatedSec.style.display = 'none';
            }
        }

        if (EditorAuth.isAuthenticated()) {
            PrivateEditorUI.syncPostEditorBar(blogPost);
        }
    };

    // =========================================================================
    // PRIVATE EDITOR UI (Dynamically injected ONLY on trigger / authentication)
    // =========================================================================
    const PrivateEditorUI = (() => {
        const STYLE_ID = 'psico-editor-styles';

        const injectStyles = () => {
            if (document.getElementById(STYLE_ID)) return;
            const style = document.createElement('style');
            style.id = STYLE_ID;
            style.textContent = `
                .psico-toast-wrap {
                    position: fixed; bottom: 1.5rem; right: 1.5rem; z-index: 10050;
                    display: flex; flex-direction: column; gap: 0.6rem; max-width: 360px;
                }
                .psico-toast {
                    background: #0f172a; color: #f8fafc; padding: 0.85rem 1.15rem;
                    border-radius: 10px; font-size: 0.9rem; font-weight: 500;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.28); border-left: 4px solid #0055ff;
                    animation: psicoSlideIn 0.25s ease;
                }
                .psico-toast--success { border-left-color: #16a34a; }
                .psico-toast--error { border-left-color: #dc2626; }
                @keyframes psicoSlideIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }

                .psico-editor-toolbar {
                    display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
                    gap: 0.85rem; padding: 1rem 1.25rem; margin-bottom: 1.75rem;
                    background: var(--color-bg); border: 1.5px solid var(--color-primary);
                    border-radius: 12px; box-shadow: 0 6px 20px rgba(0,51,153,0.1);
                }
                [data-theme="dark"] .psico-editor-toolbar {
                    background: var(--color-bg-soft); box-shadow: 0 6px 20px rgba(0,0,0,0.35);
                }
                .psico-editor-toolbar__status {
                    display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap;
                }
                .psico-editor-badge {
                    display: inline-flex; align-items: center; gap: 0.4rem;
                    background: var(--color-primary); color: #fff; font-size: 0.78rem;
                    font-weight: 700; padding: 0.3rem 0.75rem; border-radius: 999px;
                    letter-spacing: 0.03em; text-transform: uppercase;
                }
                .psico-editor-badge--warn {
                    background: #d97706; color: #fff;
                }
                .psico-editor-toolbar__actions {
                    display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center;
                }
                .psico-btn {
                    display: inline-flex; align-items: center; justify-content: center; gap: 0.4rem;
                    padding: 0.52rem 0.95rem; border-radius: 8px; border: 1px solid var(--color-borde);
                    background: var(--color-bg-soft); color: var(--color-texto);
                    font-family: inherit; font-size: 0.85rem; font-weight: 600; cursor: pointer;
                    transition: all 0.18s ease;
                }
                .psico-btn:hover { border-color: var(--color-primary); color: var(--color-primary); }
                .psico-btn--primary { background: var(--color-primary); color: #fff; border-color: var(--color-primary); }
                .psico-btn--primary:hover { background: var(--color-accent); color: #fff; border-color: var(--color-accent); }
                .psico-btn--success { background: #15803d; color: #fff; border-color: #15803d; }
                .psico-btn--success:hover { background: #166534; color: #fff; }
                .psico-btn--danger { background: #dc2626; color: #fff; border-color: #dc2626; }
                .psico-btn--danger:hover { background: #b91c1c; color: #fff; }
                .psico-btn--edit { flex: 1; background: var(--color-primary-light); color: var(--color-primary); border-color: transparent; }
                [data-theme="dark"] .psico-btn--edit { background: rgba(0,85,255,0.2); color: #9ec0ff; }
                .psico-btn--delete { flex: 1; background: rgba(220,38,38,0.1); color: #dc2626; border-color: transparent; }
                .psico-btn--delete:hover { background: #dc2626; color: #fff; border-color: #dc2626; }
                .psico-card-actions {
                    display: flex; gap: 0.5rem; margin-top: 0.75rem; padding-top: 0.75rem;
                    border-top: 1px dashed var(--color-borde);
                }

                .psico-modal-backdrop {
                    position: fixed; inset: 0; z-index: 10000; background: rgba(10, 15, 30, 0.72);
                    backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center;
                    padding: 1rem; overflow-y: auto;
                }
                .psico-modal {
                    background: var(--color-bg); color: var(--color-texto);
                    width: 100%; max-width: 440px; max-height: 92vh; overflow-y: auto;
                    border-radius: 14px; border: 1px solid var(--color-borde);
                    box-shadow: 0 24px 60px rgba(0,0,0,0.35); padding: 1.5rem;
                    display: flex; flex-direction: column; gap: 1rem;
                }
                [data-theme="dark"] .psico-modal { background: #222428; }
                .psico-modal--wide { max-width: 960px; }
                .psico-modal__header {
                    display: flex; align-items: center; justify-content: space-between; gap: 1rem;
                    padding-bottom: 0.75rem; border-bottom: 1px solid var(--color-borde);
                }
                .psico-modal__title { font-size: 1.2rem; font-weight: 800; margin: 0; }
                .psico-modal__close {
                    background: transparent; border: none; color: var(--color-texto-claro);
                    font-size: 1.6rem; line-height: 1; cursor: pointer; padding: 0.15rem 0.45rem;
                    border-radius: 6px;
                }
                .psico-modal__close:hover { background: var(--color-bg-warm); color: var(--color-texto); }
                .psico-form-grid {
                    display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.9rem;
                }
                .psico-field { display: flex; flex-direction: column; gap: 0.35rem; }
                .psico-field--full { grid-column: 1 / -1; }
                .psico-label { font-size: 0.84rem; font-weight: 700; color: var(--color-texto); }
                .psico-input, .psico-select, .psico-textarea {
                    width: 100%; padding: 0.65rem 0.8rem; border-radius: 8px;
                    border: 1.5px solid var(--color-borde); background: var(--color-bg-soft);
                    color: var(--color-texto); font-family: inherit; font-size: 0.92rem;
                }
                .psico-input:focus, .psico-select:focus, .psico-textarea:focus {
                    outline: none; border-color: var(--color-primary); background: var(--color-bg);
                }
                .psico-help { font-size: 0.78rem; color: var(--color-texto-claro); }
                .psico-error {
                    color: #dc2626; font-size: 0.84rem; font-weight: 600;
                    background: rgba(220,38,38,0.08); padding: 0.6rem 0.8rem; border-radius: 8px;
                }
                .psico-img-row { display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; }
                .psico-img-row .psico-input { flex: 1; min-width: 180px; }
                .psico-img-preview {
                    margin-top: 0.4rem; max-height: 140px; border-radius: 8px;
                    border: 1px solid var(--color-borde); object-fit: cover;
                }
                .psico-rich-bar {
                    display: flex; flex-wrap: wrap; gap: 0.35rem; padding: 0.5rem;
                    background: var(--color-bg-warm); border: 1.5px solid var(--color-borde);
                    border-bottom: none; border-radius: 8px 8px 0 0; align-items: center;
                }
                .psico-rich-btn {
                    padding: 0.32rem 0.6rem; border-radius: 6px; border: 1px solid var(--color-borde);
                    background: var(--color-bg); color: var(--color-texto); font-size: 0.8rem;
                    font-weight: 700; cursor: pointer; font-family: inherit;
                }
                .psico-rich-btn:hover { border-color: var(--color-primary); color: var(--color-primary); }
                .psico-rich-btn--active { background: var(--color-primary); color: #fff; border-color: var(--color-primary); }
                .psico-rich-spacer { flex: 1; }
                .psico-rich-panes {
                    display: grid; grid-template-columns: 1fr; border: 1.5px solid var(--color-borde);
                    border-radius: 0 0 8px 8px; overflow: hidden;
                }
                .psico-rich-panes--split { grid-template-columns: 1fr 1fr; }
                .psico-rich-editor {
                    min-height: 280px; padding: 0.85rem; border: none; resize: vertical;
                    background: var(--color-bg-soft); color: var(--color-texto);
                    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
                    font-size: 0.9rem; line-height: 1.6; width: 100%;
                }
                .psico-rich-editor:focus { outline: none; background: var(--color-bg); }
                .psico-rich-preview {
                    min-height: 280px; max-height: 440px; overflow-y: auto; padding: 1rem 1.2rem;
                    background: var(--color-bg); border-left: 1px solid var(--color-borde);
                    font-size: 0.95rem; line-height: 1.7;
                }
                .psico-rich-preview h2 { font-size: 1.35rem; margin: 1rem 0 0.5rem; color: var(--color-primary); }
                .psico-rich-preview h3 { font-size: 1.12rem; margin: 0.85rem 0 0.4rem; }
                .psico-rich-preview p { margin-bottom: 0.85rem; }
                .psico-rich-preview ul { list-style: disc; padding-left: 1.4rem; margin-bottom: 0.85rem; }
                .psico-rich-preview ol { list-style: decimal; padding-left: 1.4rem; margin-bottom: 0.85rem; }
                .psico-rich-preview blockquote {
                    border-left: 3px solid var(--color-primary); padding: 0.5rem 0.9rem;
                    background: var(--color-bg-soft); margin: 0.85rem 0; font-style: italic;
                }
                .psico-modal__footer {
                    display: flex; justify-content: flex-end; gap: 0.6rem; flex-wrap: wrap;
                    padding-top: 0.75rem; border-top: 1px solid var(--color-borde);
                }
                .psico-code-box {
                    background: #0f172a; color: #e2e8f0; padding: 0.9rem; border-radius: 8px;
                    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
                    font-size: 0.8rem; max-height: 300px; overflow: auto; white-space: pre;
                }
                .psico-tabs { display: flex; gap: 0.4rem; border-bottom: 1px solid var(--color-borde); padding-bottom: 0.5rem; }
                @media (max-width: 768px) {
                    .psico-form-grid { grid-template-columns: 1fr; }
                    .psico-rich-panes--split { grid-template-columns: 1fr; }
                    .psico-rich-preview { border-left: none; border-top: 1px solid var(--color-borde); }
                    .psico-editor-toolbar { flex-direction: column; align-items: stretch; }
                }
            `;
            document.head.appendChild(style);
        };

        const removeStyles = () => {
            const el = document.getElementById(STYLE_ID);
            if (el) el.remove();
        };

        const showToast = (msg, type = 'info') => {
            injectStyles();
            let wrap = document.getElementById('psicoToastWrap');
            if (!wrap) {
                wrap = document.createElement('div');
                wrap.id = 'psicoToastWrap';
                wrap.className = 'psico-toast-wrap';
                document.body.appendChild(wrap);
            }
            const t = document.createElement('div');
            t.className = `psico-toast psico-toast--${type}`;
            t.textContent = msg;
            wrap.appendChild(t);
            setTimeout(() => {
                t.remove();
                if (wrap && wrap.children.length === 0) wrap.remove();
            }, 3400);
        };

        const closeModal = (id) => {
            const m = document.getElementById(id);
            if (m) m.remove();
            if (!EditorAuth.isAuthenticated() && !document.querySelector('.psico-modal-backdrop')) {
                removeStyles();
            }
        };

        // --- Auth Modal ---
        const openAuthModal = (onSuccess) => {
            if (EditorAuth.isAuthenticated()) {
                activateEditorMode();
                if (typeof onSuccess === 'function') onSuccess();
                return;
            }
            if (document.getElementById('psicoAuthModal')) return;
            injectStyles();

            const backdrop = document.createElement('div');
            backdrop.id = 'psicoAuthModal';
            backdrop.className = 'psico-modal-backdrop';
            backdrop.innerHTML = `
                <div class="psico-modal" role="dialog" aria-modal="true" aria-labelledby="psicoAuthTitle">
                    <div class="psico-modal__header">
                        <h2 class="psico-modal__title" id="psicoAuthTitle">Acceso de Editor</h2>
                        <button type="button" class="psico-modal__close" aria-label="Cerrar">&times;</button>
                    </div>
                    <form id="psicoAuthForm" autocomplete="off">
                        <div class="psico-field">
                            <label class="psico-label" for="psicoAuthPass">Clave de acceso</label>
                            <div class="psico-img-row">
                                <input type="password" id="psicoAuthPass" class="psico-input" placeholder="Ingresa la clave del editor" required autofocus>
                                <button type="button" class="psico-btn" id="psicoTogglePass" aria-label="Mostrar u ocultar clave">👁</button>
                            </div>
                        </div>
                        <div id="psicoAuthError" class="psico-error" style="display:none; margin-top:0.75rem;"></div>
                        <div class="psico-modal__footer" style="margin-top:1rem;">
                            <button type="button" class="psico-btn" id="psicoAuthCancel">Cancelar</button>
                            <button type="submit" class="psico-btn psico-btn--primary" id="psicoAuthSubmit">Ingresar</button>
                        </div>
                    </form>
                </div>
            `;

            const close = () => closeModal('psicoAuthModal');
            backdrop.querySelector('.psico-modal__close').addEventListener('click', close);
            backdrop.querySelector('#psicoAuthCancel').addEventListener('click', close);
            backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

            const passInput = backdrop.querySelector('#psicoAuthPass');
            const toggleBtn = backdrop.querySelector('#psicoTogglePass');
            const errBox = backdrop.querySelector('#psicoAuthError');
            const form = backdrop.querySelector('#psicoAuthForm');

            toggleBtn.addEventListener('click', () => {
                passInput.type = passInput.type === 'password' ? 'text' : 'password';
                passInput.focus();
            });

            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                errBox.style.display = 'none';
                const res = await EditorAuth.verifyPassword(passInput.value);
                if (res.ok) {
                    close();
                    activateEditorMode();
                    showToast('Modo editor activado (solo para esta sesión).', 'success');
                    if (typeof onSuccess === 'function') onSuccess();
                } else if (res.locked) {
                    errBox.textContent = `Demasiados intentos fallidos. Espera ${res.remainingSeconds} segundos.`;
                    errBox.style.display = 'block';
                    passInput.value = '';
                } else {
                    errBox.textContent = `Clave incorrecta. Intentos restantes: ${res.attemptsLeft}.`;
                    errBox.style.display = 'block';
                    passInput.select();
                }
            });

            document.body.appendChild(backdrop);
            setTimeout(() => passInput.focus(), 30);
        };

        // --- Editor Toolbar on blogs.html ---
        const syncToolbar = () => {
            if (!isBlogsListPage || !EditorAuth.isAuthenticated()) return;
            injectStyles();
            const section = document.getElementById('blogsSection');
            const container = section ? section.querySelector('.container') : null;
            if (!container) return;

            let bar = document.getElementById('psicoEditorToolbar');
            if (!bar) {
                bar = document.createElement('div');
                bar.id = 'psicoEditorToolbar';
                bar.className = 'psico-editor-toolbar';
                container.insertBefore(bar, container.firstChild);
            }

            const hasChanges = BlogStore.hasLocalChanges();
            bar.innerHTML = `
                <div class="psico-editor-toolbar__status">
                    <span class="psico-editor-badge">Modo Editor Activo</span>
                    ${hasChanges ? '<span class="psico-editor-badge psico-editor-badge--warn">Cambios locales sin exportar</span>' : ''}
                </div>
                <div class="psico-editor-toolbar__actions">
                    <button type="button" class="psico-btn psico-btn--primary" id="psicoNewPostBtn">+ Nuevo Artículo</button>
                    <button type="button" class="psico-btn psico-btn--success" id="psicoExportBtn">Exportar blogs.json</button>
                    <button type="button" class="psico-btn" id="psicoSettingsBtn">Publicar / Config</button>
                    <button type="button" class="psico-btn psico-btn--danger" id="psicoLogoutBtn">Cerrar sesión de editor</button>
                </div>
            `;

            bar.querySelector('#psicoNewPostBtn').addEventListener('click', () => openEditorModal(null));
            bar.querySelector('#psicoExportBtn').addEventListener('click', () => openExportModal());
            bar.querySelector('#psicoSettingsBtn').addEventListener('click', () => openSettingsModal());
            bar.querySelector('#psicoLogoutBtn').addEventListener('click', () => deactivateEditorMode());
        };

        // --- Editor Bar on blog-post.html ---
        const syncPostEditorBar = (blogPost) => {
            if (!isBlogPostPage || !EditorAuth.isAuthenticated() || !blogPost) return;
            injectStyles();
            const detailContainer = document.querySelector('.blog-detail .container');
            if (!detailContainer) return;

            let bar = document.getElementById('psicoPostEditorBar');
            if (!bar) {
                bar = document.createElement('div');
                bar.id = 'psicoPostEditorBar';
                bar.className = 'psico-editor-toolbar';
                detailContainer.insertBefore(bar, detailContainer.firstChild);
            }

            bar.innerHTML = `
                <div class="psico-editor-toolbar__status">
                    <span class="psico-editor-badge">Modo Editor</span>
                    ${BlogStore.hasLocalChanges() ? '<span class="psico-editor-badge psico-editor-badge--warn">Cambios locales</span>' : ''}
                </div>
                <div class="psico-editor-toolbar__actions">
                    <button type="button" class="psico-btn psico-btn--primary" id="psicoPostEditBtn">✎ Editar este artículo</button>
                    <button type="button" class="psico-btn psico-btn--danger" id="psicoPostDeleteBtn">🗑 Eliminar</button>
                    <button type="button" class="psico-btn psico-btn--success" id="psicoPostExportBtn">Exportar blogs.json</button>
                    <button type="button" class="psico-btn" id="psicoPostLogoutBtn">Cerrar sesión de editor</button>
                </div>
            `;

            bar.querySelector('#psicoPostEditBtn').addEventListener('click', () => openEditorModal(blogPost.id));
            bar.querySelector('#psicoPostDeleteBtn').addEventListener('click', () => confirmDelete(blogPost.id, blogPost.title, true));
            bar.querySelector('#psicoPostExportBtn').addEventListener('click', () => openExportModal());
            bar.querySelector('#psicoPostLogoutBtn').addEventListener('click', () => deactivateEditorMode());
        };

        // --- Image Compression Helper ---
        const compressImageFile = (file) => new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
            reader.onload = () => {
                const img = new Image();
                img.onerror = () => reject(new Error('Formato de imagen no válido.'));
                img.onload = () => {
                    const maxW = 1200;
                    const scale = img.width > maxW ? maxW / img.width : 1;
                    const w = Math.round(img.width * scale);
                    const h = Math.round(img.height * scale);
                    const canvas = document.createElement('canvas');
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, w, h);
                    let dataUrl = canvas.toDataURL('image/webp', 0.8);
                    if (!dataUrl.startsWith('data:image/webp')) {
                        dataUrl = canvas.toDataURL('image/jpeg', 0.8);
                    }
                    resolve(dataUrl);
                };
                img.src = reader.result;
            };
            reader.readAsDataURL(file);
        });

        // --- Rich Article Editor Modal ---
        const openEditorModal = (id = null) => {
            if (!EditorAuth.isAuthenticated()) return;
            closeModal('psicoEditorModal');
            injectStyles();

            const existing = id != null ? BlogStore.getById(id) : null;
            const isEdit = Boolean(existing);

            const categories = Array.from(new Set([
                ...PRESET_CATEGORIES,
                ...BlogStore.getAll().map(b => b.category).filter(Boolean)
            ]));

            const backdrop = document.createElement('div');
            backdrop.id = 'psicoEditorModal';
            backdrop.className = 'psico-modal-backdrop';
            backdrop.innerHTML = `
                <div class="psico-modal psico-modal--wide" role="dialog" aria-modal="true" aria-labelledby="psicoEditorHeading">
                    <div class="psico-modal__header">
                        <h2 class="psico-modal__title" id="psicoEditorHeading">${isEdit ? 'Editar Artículo' : 'Nuevo Artículo'}</h2>
                        <button type="button" class="psico-modal__close" aria-label="Cerrar">&times;</button>
                    </div>
                    <form id="psicoPostForm">
                        <div class="psico-form-grid">
                            <div class="psico-field psico-field--full">
                                <label class="psico-label" for="edTitle">Título *</label>
                                <input type="text" id="edTitle" class="psico-input" required placeholder="Ej: Estrategias prácticas para manejar la ansiedad" value="${escapeHtml(existing ? existing.title : '')}">
                            </div>
                            <div class="psico-field">
                                <label class="psico-label" for="edCategory">Categoría *</label>
                                <input type="text" id="edCategory" list="edCategoryList" class="psico-input" required placeholder="Ej: Mindfulness" value="${escapeHtml(existing ? existing.category : 'Bienestar')}">
                                <datalist id="edCategoryList">
                                    ${categories.map(c => `<option value="${escapeHtml(c)}"></option>`).join('')}
                                </datalist>
                            </div>
                            <div class="psico-field">
                                <label class="psico-label" for="edAuthor">Autor</label>
                                <input type="text" id="edAuthor" class="psico-input" value="${escapeHtml(existing ? (existing.author || DEFAULT_AUTHOR) : DEFAULT_AUTHOR)}">
                            </div>
                            <div class="psico-field">
                                <label class="psico-label" for="edDate">Fecha de publicación *</label>
                                <input type="date" id="edDate" class="psico-input" required value="${escapeHtml(existing ? existing.date : todayISO())}">
                            </div>
                            <div class="psico-field">
                                <label class="psico-label" for="edImage">Imagen de portada (URL, archivo o subir)</label>
                                <div class="psico-img-row">
                                    <input type="text" id="edImage" class="psico-input" placeholder="ej: Mindfulness blog.webp o https://..." value="${escapeHtml(existing ? existing.image : '')}">
                                    <label class="psico-btn" for="edImageFile" style="margin:0;">Subir</label>
                                    <input type="file" id="edImageFile" accept="image/*" style="display:none;">
                                </div>
                                <img id="edImagePreview" class="psico-img-preview" alt="Vista previa de portada" style="${existing && existing.image ? '' : 'display:none;'}" src="${escapeHtml(existing ? existing.image : '')}">
                            </div>
                            <div class="psico-field psico-field--full">
                                <label class="psico-label" for="edExcerpt">Resumen / Extracto *</label>
                                <textarea id="edExcerpt" class="psico-textarea" rows="2" required placeholder="Breve descripción que aparecerá en la tarjeta del blog...">${escapeHtml(existing ? existing.excerpt : '')}</textarea>
                            </div>
                            <div class="psico-field psico-field--full">
                                <label class="psico-label" for="edContent">Contenido del artículo *</label>
                                <div class="psico-rich-bar" id="edRichBar">
                                    <button type="button" class="psico-rich-btn" data-fmt="h2" title="Subtítulo H2">H2</button>
                                    <button type="button" class="psico-rich-btn" data-fmt="h3" title="Subtítulo H3">H3</button>
                                    <button type="button" class="psico-rich-btn" data-fmt="bold" title="Negrita"><b>B</b></button>
                                    <button type="button" class="psico-rich-btn" data-fmt="italic" title="Cursiva"><i>I</i></button>
                                    <button type="button" class="psico-rich-btn" data-fmt="ul" title="Lista con viñetas">• Lista</button>
                                    <button type="button" class="psico-rich-btn" data-fmt="ol" title="Lista numerada">1. Lista</button>
                                    <button type="button" class="psico-rich-btn" data-fmt="quote" title="Cita">“ Cita</button>
                                    <button type="button" class="psico-rich-btn" data-fmt="link" title="Enlace">🔗 Enlace</button>
                                    <button type="button" class="psico-rich-btn" data-fmt="hr" title="Separador">—</button>
                                    <span class="psico-rich-spacer"></span>
                                    <button type="button" class="psico-rich-btn psico-rich-btn--active" data-mode="write">Editar</button>
                                    <button type="button" class="psico-rich-btn" data-mode="split">Dividida</button>
                                    <button type="button" class="psico-rich-btn" data-mode="preview">Vista previa</button>
                                </div>
                                <div class="psico-rich-panes" id="edRichPanes">
                                    <textarea id="edContent" class="psico-rich-editor" required placeholder="Escribe aquí el contenido del artículo...">${escapeHtml(existing ? existing.content : '')}</textarea>
                                    <div id="edPreview" class="psico-rich-preview" style="display:none;"></div>
                                </div>
                                <span class="psico-help">Soporta formato enriquecido (Markdown y HTML seguro). El tiempo de lectura se calcula automáticamente.</span>
                            </div>
                        </div>
                        <div class="psico-modal__footer" style="margin-top:1rem;">
                            <button type="button" class="psico-btn" id="edCancelBtn">Cancelar</button>
                            <button type="submit" class="psico-btn psico-btn--primary">${isEdit ? 'Guardar cambios' : 'Publicar artículo'}</button>
                        </div>
                    </form>
                </div>
            `;

            const close = () => closeModal('psicoEditorModal');
            backdrop.querySelector('.psico-modal__close').addEventListener('click', close);
            backdrop.querySelector('#edCancelBtn').addEventListener('click', close);
            backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

            const imgInput = backdrop.querySelector('#edImage');
            const imgFile = backdrop.querySelector('#edImageFile');
            const imgPreview = backdrop.querySelector('#edImagePreview');
            const contentArea = backdrop.querySelector('#edContent');
            const previewPane = backdrop.querySelector('#edPreview');
            const panesWrap = backdrop.querySelector('#edRichPanes');

            const updatePreview = () => {
                previewPane.innerHTML = formatBlogContent(contentArea.value);
            };

            imgInput.addEventListener('input', () => {
                const v = imgInput.value.trim();
                if (v) {
                    imgPreview.src = v;
                    imgPreview.style.display = 'block';
                } else {
                    imgPreview.style.display = 'none';
                }
            });

            imgFile.addEventListener('change', async () => {
                const file = imgFile.files && imgFile.files[0];
                if (!file) return;
                try {
                    const compressed = await compressImageFile(file);
                    imgInput.value = compressed;
                    imgPreview.src = compressed;
                    imgPreview.style.display = 'block';
                    showToast('Imagen optimizada y cargada.', 'success');
                } catch (err) {
                    showToast(err.message || 'Error al procesar la imagen.', 'error');
                }
            });

            // Formatting buttons
            const applyFormat = (fmt) => {
                const start = contentArea.selectionStart;
                const end = contentArea.selectionEnd;
                const val = contentArea.value;
                const sel = val.slice(start, end);
                let replacement = sel;

                switch (fmt) {
                    case 'h2': replacement = `\n## ${sel || 'Subtítulo'}\n`; break;
                    case 'h3': replacement = `\n### ${sel || 'Subtítulo secundario'}\n`; break;
                    case 'bold': replacement = `**${sel || 'texto en negrita'}**`; break;
                    case 'italic': replacement = `*${sel || 'texto en cursiva'}*`; break;
                    case 'ul': replacement = sel ? sel.split('\n').map(l => `- ${l}`).join('\n') : '\n- Elemento 1\n- Elemento 2\n'; break;
                    case 'ol': replacement = sel ? sel.split('\n').map((l, i) => `${i + 1}. ${l}`).join('\n') : '\n1. Primer paso\n2. Segundo paso\n'; break;
                    case 'quote': replacement = `\n> ${sel || 'Cita destacada'}\n`; break;
                    case 'link': {
                        const url = prompt('Ingresa la URL del enlace (https://...):', 'https://');
                        if (!url) return;
                        replacement = `[${sel || 'Texto del enlace'}](${url.trim()})`;
                        break;
                    }
                    case 'hr': replacement = '\n---\n'; break;
                }

                contentArea.value = val.slice(0, start) + replacement + val.slice(end);
                contentArea.focus();
                const pos = start + replacement.length;
                contentArea.setSelectionRange(pos, pos);
                updatePreview();
            };

            backdrop.querySelectorAll('[data-fmt]').forEach(btn => {
                btn.addEventListener('click', () => applyFormat(btn.dataset.fmt));
            });

            // Mode switcher (write / split / preview)
            const modeBtns = backdrop.querySelectorAll('[data-mode]');
            modeBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    const mode = btn.dataset.mode;
                    modeBtns.forEach(b => b.classList.remove('psico-rich-btn--active'));
                    btn.classList.add('psico-rich-btn--active');

                    if (mode === 'write') {
                        panesWrap.classList.remove('psico-rich-panes--split');
                        contentArea.style.display = 'block';
                        previewPane.style.display = 'none';
                    } else if (mode === 'preview') {
                        panesWrap.classList.remove('psico-rich-panes--split');
                        contentArea.style.display = 'none';
                        previewPane.style.display = 'block';
                        updatePreview();
                    } else {
                        panesWrap.classList.add('psico-rich-panes--split');
                        contentArea.style.display = 'block';
                        previewPane.style.display = 'block';
                        updatePreview();
                    }
                });
            });

            contentArea.addEventListener('input', () => {
                if (previewPane.style.display !== 'none') updatePreview();
            });

            backdrop.querySelector('#psicoPostForm').addEventListener('submit', (e) => {
                e.preventDefault();
                const saved = BlogStore.save({
                    id: existing ? existing.id : null,
                    title: backdrop.querySelector('#edTitle').value,
                    category: backdrop.querySelector('#edCategory').value,
                    author: backdrop.querySelector('#edAuthor').value,
                    date: backdrop.querySelector('#edDate').value,
                    image: imgInput.value,
                    excerpt: backdrop.querySelector('#edExcerpt').value,
                    content: contentArea.value
                });

                if (!saved) {
                    showToast('Error al guardar (posiblemente la imagen excede el límite de almacenamiento local).', 'error');
                    return;
                }

                close();
                refreshAllViews();
                showToast(isEdit ? 'Artículo actualizado correctamente.' : 'Nuevo artículo creado correctamente.', 'success');
            });

            document.body.appendChild(backdrop);
        };

        const confirmDelete = (id, title, redirectAfter = false) => {
            if (!EditorAuth.isAuthenticated()) return;
            if (!window.confirm(`¿Estás seguro de eliminar el artículo "${title}"?`)) return;
            BlogStore.remove(id);
            showToast('Artículo eliminado.', 'success');
            if (redirectAfter) {
                window.location.href = 'blogs.html';
            } else {
                refreshAllViews();
            }
        };

        // --- Export blogs.json Modal ---
        const openExportModal = () => {
            if (!EditorAuth.isAuthenticated()) return;
            closeModal('psicoExportModal');
            injectStyles();

            const jsonStr = BlogStore.exportJSONString();

            // Trigger immediate download
            try {
                const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'blogs.json';
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            } catch (_) {}

            const backdrop = document.createElement('div');
            backdrop.id = 'psicoExportModal';
            backdrop.className = 'psico-modal-backdrop';
            backdrop.innerHTML = `
                <div class="psico-modal psico-modal--wide" role="dialog" aria-modal="true" aria-labelledby="psicoExportTitle">
                    <div class="psico-modal__header">
                        <h2 class="psico-modal__title" id="psicoExportTitle">Exportar blogs.json</h2>
                        <button type="button" class="psico-modal__close" aria-label="Cerrar">&times;</button>
                    </div>
                    <p class="psico-help">Se inició la descarga de <strong>blogs.json</strong>. Reemplaza el archivo <code>blogs.json</code> en tu servidor/repositorio para publicar los cambios permanentemente para todos los visitantes.</p>
                    <pre class="psico-code-box" id="psicoJsonPreview"></pre>
                    <div class="psico-modal__footer">
                        <button type="button" class="psico-btn psico-btn--primary" id="psicoCopyJsonBtn">Copiar JSON</button>
                        <button type="button" class="psico-btn" id="psicoCloseExportBtn">Cerrar</button>
                    </div>
                </div>
            `;
            backdrop.querySelector('#psicoJsonPreview').textContent = jsonStr;

            const close = () => closeModal('psicoExportModal');
            backdrop.querySelector('.psico-modal__close').addEventListener('click', close);
            backdrop.querySelector('#psicoCloseExportBtn').addEventListener('click', close);
            backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
            backdrop.querySelector('#psicoCopyJsonBtn').addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(jsonStr);
                    showToast('JSON copiado al portapapeles.', 'success');
                } catch (_) {
                    showToast('No se pudo copiar automáticamente.', 'error');
                }
            });

            document.body.appendChild(backdrop);
        };

        // --- Settings & Optional GitHub Sync Modal ---
        const openSettingsModal = () => {
            if (!EditorAuth.isAuthenticated()) return;
            closeModal('psicoSettingsModal');
            injectStyles();

            let ghCfg = { owner: '', repo: '', branch: 'main', path: 'blogs.json', token: '' };
            try {
                const raw = localStorage.getItem(GITHUB_CFG_KEY);
                if (raw) ghCfg = { ...ghCfg, ...JSON.parse(raw) };
            } catch (_) {}

            const backdrop = document.createElement('div');
            backdrop.id = 'psicoSettingsModal';
            backdrop.className = 'psico-modal-backdrop';
            backdrop.innerHTML = `
                <div class="psico-modal" style="max-width:560px;" role="dialog" aria-modal="true" aria-labelledby="psicoCfgTitle">
                    <div class="psico-modal__header">
                        <h2 class="psico-modal__title" id="psicoCfgTitle">Configuración y Publicación</h2>
                        <button type="button" class="psico-modal__close" aria-label="Cerrar">&times;</button>
                    </div>
                    <div class="psico-tabs">
                        <button type="button" class="psico-btn psico-btn--primary" data-tab="gh">Publicar en GitHub</button>
                        <button type="button" class="psico-btn" data-tab="sec">Seguridad y Datos</button>
                    </div>

                    <div id="psicoTabGh">
                        <p class="psico-help" style="margin-bottom:0.75rem;">Opcional: conecta tu repositorio de GitHub para publicar <code>blogs.json</code> directamente desde aquí sin subir archivos manualmente.</p>
                        <div class="psico-form-grid">
                            <div class="psico-field">
                                <label class="psico-label" for="ghOwner">Usuario / Organización</label>
                                <input type="text" id="ghOwner" class="psico-input" placeholder="ej: jesusgodoy" value="${escapeHtml(ghCfg.owner)}">
                            </div>
                            <div class="psico-field">
                                <label class="psico-label" for="ghRepo">Repositorio</label>
                                <input type="text" id="ghRepo" class="psico-input" placeholder="ej: pagina-psicologia" value="${escapeHtml(ghCfg.repo)}">
                            </div>
                            <div class="psico-field">
                                <label class="psico-label" for="ghBranch">Rama (branch)</label>
                                <input type="text" id="ghBranch" class="psico-input" value="${escapeHtml(ghCfg.branch || 'main')}">
                            </div>
                            <div class="psico-field">
                                <label class="psico-label" for="ghPath">Ruta del archivo</label>
                                <input type="text" id="ghPath" class="psico-input" value="${escapeHtml(ghCfg.path || 'blogs.json')}">
                            </div>
                            <div class="psico-field psico-field--full">
                                <label class="psico-label" for="ghToken">GitHub Personal Access Token (permiso Contents: Write)</label>
                                <input type="password" id="ghToken" class="psico-input" placeholder="ghp_... o github_pat_..." value="${escapeHtml(ghCfg.token)}">
                            </div>
                        </div>
                        <div class="psico-modal__footer" style="margin-top:1rem;">
                            <button type="button" class="psico-btn" id="ghSaveCfgBtn">Guardar config</button>
                            <button type="button" class="psico-btn psico-btn--success" id="ghPublishBtn">Publicar blogs.json ahora</button>
                        </div>
                    </div>

                    <div id="psicoTabSec" style="display:none;">
                        <div class="psico-field" style="margin-bottom:1rem;">
                            <label class="psico-label" for="newPassInput">Cambiar clave del editor (en este navegador)</label>
                            <div class="psico-img-row">
                                <input type="password" id="newPassInput" class="psico-input" placeholder="Nueva clave (mín. 8 caracteres)">
                                <button type="button" class="psico-btn psico-btn--primary" id="saveNewPassBtn">Actualizar</button>
                            </div>
                            <div id="newHashOut" class="psico-help" style="display:none; margin-top:0.5rem; word-break:break-all;"></div>
                        </div>
                        <hr style="border:none; border-top:1px solid var(--color-borde); margin:1rem 0;">
                        <div class="psico-field">
                            <label class="psico-label">Restaurar datos locales</label>
                            <p class="psico-help">Descarta los cambios guardados localmente en este navegador y vuelve a mostrar únicamente el contenido actual de <code>blogs.json</code>.</p>
                            <div style="margin-top:0.5rem;">
                                <button type="button" class="psico-btn psico-btn--danger" id="resetLocalBtn">Restaurar desde blogs.json</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            const close = () => closeModal('psicoSettingsModal');
            backdrop.querySelector('.psico-modal__close').addEventListener('click', close);
            backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

            const tabGh = backdrop.querySelector('#psicoTabGh');
            const tabSec = backdrop.querySelector('#psicoTabSec');
            backdrop.querySelectorAll('[data-tab]').forEach(btn => {
                btn.addEventListener('click', () => {
                    backdrop.querySelectorAll('[data-tab]').forEach(b => b.classList.remove('psico-btn--primary'));
                    btn.classList.add('psico-btn--primary');
                    tabGh.style.display = btn.dataset.tab === 'gh' ? 'block' : 'none';
                    tabSec.style.display = btn.dataset.tab === 'sec' ? 'block' : 'none';
                });
            });

            const readGhForm = () => ({
                owner: backdrop.querySelector('#ghOwner').value.trim(),
                repo: backdrop.querySelector('#ghRepo').value.trim(),
                branch: backdrop.querySelector('#ghBranch').value.trim() || 'main',
                path: backdrop.querySelector('#ghPath').value.trim() || 'blogs.json',
                token: backdrop.querySelector('#ghToken').value.trim()
            });

            backdrop.querySelector('#ghSaveCfgBtn').addEventListener('click', () => {
                localStorage.setItem(GITHUB_CFG_KEY, JSON.stringify(readGhForm()));
                showToast('Configuración de GitHub guardada localmente.', 'success');
            });

            backdrop.querySelector('#ghPublishBtn').addEventListener('click', async () => {
                const cfg = readGhForm();
                if (!cfg.owner || !cfg.repo || !cfg.token) {
                    showToast('Completa usuario, repositorio y token de GitHub.', 'error');
                    return;
                }
                localStorage.setItem(GITHUB_CFG_KEY, JSON.stringify(cfg));
                const apiUrl = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${cfg.path}`;
                const headers = {
                    'Authorization': `Bearer ${cfg.token}`,
                    'Accept': 'application/vnd.github+json',
                    'Content-Type': 'application/json'
                };
                try {
                    let sha = undefined;
                    const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(cfg.branch)}`, { headers });
                    if (getRes.ok) {
                        const existingFile = await getRes.json();
                        sha = existingFile.sha;
                    }
                    const jsonStr = BlogStore.exportJSONString();
                    const b64 = btoa(unescape(encodeURIComponent(jsonStr)));
                    const putRes = await fetch(apiUrl, {
                        method: 'PUT',
                        headers,
                        body: JSON.stringify({
                            message: 'Actualizar blogs.json desde editor web',
                            content: b64,
                            branch: cfg.branch,
                            sha
                        })
                    });
                    if (!putRes.ok) {
                        const errData = await putRes.json().catch(() => ({}));
                        throw new Error(errData.message || `Error HTTP ${putRes.status}`);
                    }
                    showToast('blogs.json publicado en GitHub correctamente.', 'success');
                    close();
                } catch (err) {
                    showToast(`Error al publicar: ${err.message}`, 'error');
                }
            });

            backdrop.querySelector('#saveNewPassBtn').addEventListener('click', async () => {
                const np = backdrop.querySelector('#newPassInput').value;
                if (!np || np.length < 8) {
                    showToast('La nueva clave debe tener al menos 8 caracteres.', 'error');
                    return;
                }
                const newHash = await EditorAuth.setCustomPassphrase(np);
                const out = backdrop.querySelector('#newHashOut');
                out.style.display = 'block';
                out.innerHTML = `Clave actualizada en este navegador. Para hacerla permanente en todos los dispositivos, reemplaza <code>DEFAULT_EDITOR_HASH</code> en <code>script.js</code> por:<br><code>${newHash}</code>`;
                backdrop.querySelector('#newPassInput').value = '';
                showToast('Clave actualizada correctamente.', 'success');
            });

            backdrop.querySelector('#resetLocalBtn').addEventListener('click', () => {
                if (!window.confirm('¿Descartar todos los cambios locales y restaurar los artículos base de blogs.json?')) return;
                BlogStore.resetLocalChanges();
                close();
                refreshAllViews();
                showToast('Artículos restaurados desde blogs.json.', 'success');
            });

            document.body.appendChild(backdrop);
        };

        const activateEditorMode = () => {
            if (!EditorAuth.isAuthenticated()) return;
            injectStyles();
            refreshAllViews();
        };

        const deactivateEditorMode = () => {
            EditorAuth.logout();
            ['psicoEditorToolbar', 'psicoPostEditorBar', 'psicoEditorModal', 'psicoExportModal', 'psicoSettingsModal', 'psicoAuthModal'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.remove();
            });
            removeStyles();
            refreshAllViews();
        };

        return {
            openAuthModal,
            openEditorModal,
            openExportModal,
            openSettingsModal,
            confirmDelete,
            syncToolbar,
            syncPostEditorBar,
            activateEditorMode,
            deactivateEditorMode,
            showToast
        };
    })();

    const refreshAllViews = () => {
        if (isBlogsListPage) renderBlogsListPage();
        if (isBlogPostPage) renderBlogPostPage();
        if (indexBlogsGrid) renderIndexBlogs();
        document.dispatchEvent(new CustomEvent('psico:blogs-changed'));
    };

    // --- Hidden Unlock Triggers (Zero visual cues in DOM) ---
    const initHiddenTriggers = () => {
        if (!isBlogsListPage && !isBlogPostPage) return;

        // 1. Secret keyboard shortcut: Ctrl + Shift + Alt + B
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.altKey && (e.code === 'KeyB' || (e.key && e.key.toLowerCase() === 'b'))) {
                e.preventDefault();
                PrivateEditorUI.openAuthModal();
            }
            if (e.key === 'Escape') {
                ['psicoAuthModal', 'psicoExportModal', 'psicoSettingsModal'].forEach(id => {
                    const m = document.getElementById(id);
                    if (m) m.remove();
                });
            }
        });

        // 2. 5 rapid clicks (within 2.5s) on neutral footer copyright text
        const copyrightEl = document.querySelector('.footer__copyright p');
        if (copyrightEl) {
            let clicks = 0;
            let timer = null;
            copyrightEl.addEventListener('click', () => {
                clicks += 1;
                if (timer) clearTimeout(timer);
                if (clicks >= 5) {
                    clicks = 0;
                    PrivateEditorUI.openAuthModal();
                } else {
                    timer = setTimeout(() => { clicks = 0; }, 2500);
                }
            });
        }

        // 3. Secret URL hash trigger: #editor-acceso (immediately cleaned from URL)
        const checkHashTrigger = () => {
            const h = window.location.hash.toLowerCase();
            if (h === '#editor-acceso' || h === '#acceso-editor') {
                if (window.history && window.history.replaceState) {
                    window.history.replaceState(null, '', window.location.pathname + window.location.search);
                }
                PrivateEditorUI.openAuthModal();
            }
        };
        checkHashTrigger();
        window.addEventListener('hashchange', checkHashTrigger);
    };

    // --- Search bar binding on blogs.html ---
    const initBlogSearch = () => {
        if (!isBlogsListPage) return;
        const searchInput = document.getElementById('blogSearchInput');
        const clearBtn = document.getElementById('blogSearchClear');
        if (!searchInput) return;

        searchInput.addEventListener('input', () => {
            activeSearch = searchInput.value;
            if (clearBtn) clearBtn.classList.toggle('visible', activeSearch.length > 0);
            renderBlogsListPage();
        });

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                activeSearch = '';
                searchInput.value = '';
                clearBtn.classList.remove('visible');
                searchInput.focus();
                renderBlogsListPage();
            });
        }
    };

    // --- Expose shared API for hardened admin-blogs.html ---
    window.PsicoBlogSystem = {
        store: BlogStore,
        auth: EditorAuth,
        ui: PrivateEditorUI,
        utils: { escapeHtml, formatBlogDate, formatBlogContent, estimateReadingTime }
    };

    // --- Bootstrap Blogs ---
    const initBlogs = async () => {
        if (!isBlogsListPage && !isBlogPostPage && !indexBlogsGrid && !isAdminBlogsPage) return;
        await BlogStore.loadBase();
        initBlogSearch();
        initHiddenTriggers();
        refreshAllViews();
        if (EditorAuth.isAuthenticated() && (isBlogsListPage || isBlogPostPage)) {
            PrivateEditorUI.activateEditorMode();
        }
        document.dispatchEvent(new CustomEvent('psico:blogs-ready'));
    };

    initBlogs();
});
