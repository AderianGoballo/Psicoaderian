if (location.protocol === 'http:' && location.hostname !== 'localhost') {
    location.replace('https:' + location.href.substring(5));
}

document.addEventListener('DOMContentLoaded', () => {
    // --- BATCHED READS ---
    const initialInnerWidth = window.innerWidth;
    const initialScrollY = window.scrollY;
    const isBlogPost = window.location.pathname.includes('blog-post.html');
    const urlParams = new URLSearchParams(window.location.search);
    const blogId = urlParams.get('id');
    
    const header = document.getElementById('header');
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const mainNav = document.getElementById('mainNav');
    const navLinks = mainNav ? mainNav.querySelectorAll('.header__nav-link') : [];
    const darkModeToggle = document.getElementById('darkModeToggle');
    const heroCarousel = document.querySelector('.hero-carousel');
    const testimoniosList = document.getElementById('testimoniosList');
    const blogsGrid = document.getElementById('blogsGrid');
    const indexBlogsGrid = document.querySelector('.blogs__grid');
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

    // --- FUNCTIONS ---
    const closeMenu = () => {
        if (!mainNav || !mainNav.classList.contains('header__nav--open')) return;
        window.requestAnimationFrame(() => {
            mainNav.classList.remove('header__nav--open');
            hamburgerBtn.classList.remove('header__hamburger--open');
            overlay.classList.remove('header__overlay--visible');
            hamburgerBtn.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
        });
    };

    const openMenu = () => {
        window.requestAnimationFrame(() => {
            mainNav.classList.add('header__nav--open');
            hamburgerBtn.classList.add('header__hamburger--open');
            overlay.classList.add('header__overlay--visible');
            hamburgerBtn.setAttribute('aria-expanded', 'true');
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
    // Carousel arrows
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

    if (hamburgerBtn) {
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
        // IntersectionObserver for animations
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

        // Testimonios carousel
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

        // Hero carousel auto-play
        if (heroCarousel && heroSlides.length > 0) {
            setInterval(() => {
                goToSlide((currentSlide + 1) % heroSlides.length);
            }, 6000);
        }

        // Google Calendar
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

    // --- BLOG LOADING ---
    const loadBlogs = async () => {
        try {
            const res = await fetch('./blogs.json');
            const data = await res.json();
            if (!(isBlogPost && blogId)) {
                if (blogsGrid) data.forEach(b => blogsGrid.appendChild(createBlogCard(b)));
                if (indexBlogsGrid && !blogsGrid) data.slice(0, 3).forEach(b => indexBlogsGrid.appendChild(createBlogCard(b)));
            }
        } catch (err) {
            console.error('Blog load failed', err);
        }
    };

    const createBlogCard = (b) => {
        const art = document.createElement('article');
        art.className = 'blog-card';
        art.setAttribute('data-category', b.category ? b.category.toLowerCase() : 'blog');
        const d = new Date(b.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
        art.innerHTML = `<div class="blog-card__imagen"><img src="${b.image}" alt="${b.title}" loading="lazy" width="600" height="400"></div><div class="blog-card__contenido"><time>${d}</time><h3>${b.title}</h3><p>${b.excerpt}</p><a href="blog-post.html?id=${b.id}">Leer más</a></div>`;
        return art;
    };

    loadBlogs();

    // --- BLOG POST LOADING ---
    const loadBlogPost = async () => {
        const isBlogPostPage = window.location.pathname.includes('blog-post.html');
        if (!isBlogPostPage) return;

        const urlParams = new URLSearchParams(window.location.search);
        const blogId = urlParams.get('id');

        if (!blogId) {
            document.getElementById('blogTitle').textContent = 'Artículo no encontrado';
            document.getElementById('blogBody').innerHTML = '<p>No se especificó un ID de artículo.</p>';
            return;
        }

        try {
            const res = await fetch('./blogs.json');
            const data = await res.json();
            const blogPost = data.find(b => String(b.id) === String(blogId));

            if (!blogPost) {
                document.getElementById('blogTitle').textContent = 'Artículo no encontrado';
                document.getElementById('blogBody').innerHTML = '<p>El artículo solicitado no existe.</p>';
                return;
            }

            // Update page content
            document.title = `${blogPost.title} | Psicoaderian Jesús Godoy`;
            document.getElementById('blogCategory').textContent = blogPost.category || 'Blog';
            document.getElementById('blogTitle').textContent = blogPost.title;
            document.getElementById('blogDate').textContent = new Date(blogPost.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
            
            const blogImage = document.getElementById('blogImage');
            if (blogPost.image) {
                blogImage.src = blogPost.image;
                blogImage.alt = blogPost.title;
                blogImage.style.display = 'block';
            }

            document.getElementById('blogBody').innerHTML = blogPost.content || '<p>Contenido no disponible.</p>';
        } catch (err) {
            console.error('Blog post load failed', err);
            document.getElementById('blogTitle').textContent = 'Error al cargar el artículo';
            document.getElementById('blogBody').innerHTML = '<p>Hubo un error al cargar el artículo. Por favor, intenta nuevamente.</p>';
        }
    };

    loadBlogPost();

    // --- FILTER FUNCTIONALITY ---
    const initFilters = () => {
        // Blog filters
        const blogFilters = document.querySelectorAll('.blog-filter');
        const blogCards = document.querySelectorAll('.blog-card');
        
        blogFilters.forEach(filter => {
            filter.addEventListener('click', () => {
                const filterValue = filter.getAttribute('data-filter');
                
                // Update active state
                blogFilters.forEach(f => f.classList.remove('blog-filter--active'));
                filter.classList.add('blog-filter--active');
                
                // Filter cards
                blogCards.forEach(card => {
                    const cardCategory = card.getAttribute('data-category');
                    if (filterValue === 'all' || cardCategory === filterValue) {
                        card.style.display = 'block';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });

        // Servicios filters
        const servicioFilters = document.querySelectorAll('.blog-filter[data-filter]');
        const servicioCards = document.querySelectorAll('.catalogo-item');
        
        servicioFilters.forEach(filter => {
            filter.addEventListener('click', () => {
                const filterValue = filter.getAttribute('data-filter');
                
                // Update active state
                servicioFilters.forEach(f => f.classList.remove('blog-filter--active'));
                filter.classList.add('blog-filter--active');
                
                // Filter cards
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

    // Initialize filters after a short delay to ensure DOM is ready
    setTimeout(initFilters, 500);
});
