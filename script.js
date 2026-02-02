function initApp() {
    // 1. Digital Monkey Canvas Init (Check if class exists to avoid error)
    if (typeof DigitalMonkey !== 'undefined') {
        new DigitalMonkey('monkey-canvas');
    }

    // 2. Mobile Menu
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            hamburger.textContent = navLinks.classList.contains('active') ? '✕' : '☰';
        });
    }

    // 3. Scroll Effects
    const header = document.getElementById('header');
    const backTop = document.getElementById('back-top');
    const progressBar = document.getElementById('progress-bar');
    const mouseIcon = document.querySelector('.scroll-indicator');

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;

        // Sticky Header
        if (header) {
            if (scrollY > 50) header.classList.add('scrolled');
            else header.classList.remove('scrolled');
        }

        // Back to Top Link
        if (backTop) {
            if (scrollY > 500) backTop.classList.add('visible');
            else backTop.classList.remove('visible');
        }

        // Hide scroll indicator
        if (mouseIcon) {
            if (scrollY > 100) mouseIcon.style.opacity = '0';
            else mouseIcon.style.opacity = '0.7';
        }

        // Progress Bar
        if (progressBar) {
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const scrolled = (scrollY / height) * 100;
            progressBar.style.width = scrolled + "%";
        }


    });

    // Reveal Animations (Intersection Observer)
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, observerOptions);

    document.querySelectorAll('.glass-card').forEach((el, index) => {
        el.style.transitionDelay = `${index % 3 * 100}ms`; // Stagger effect
        observer.observe(el);
    });

    // 4. Slider Logic
    const track = document.getElementById('slider-track');
    if (track) {
        // Sample Data - In production, this might come from API or static HTML
        const slidesData = [
            { title: "Charlie Chaplin", desc: "Homenaje al Cine Mudo", image: "Imagenes/charly.jpeg" },
            { title: "Dragón Fantástico", desc: "Atracción Temática", image: "Imagenes/Dragon.jpeg" },
            { title: "Vida Marina", desc: "Acuario Interactivo", image: "Imagenes/ballena.jpeg" },
            { title: "Mundo Jurásico", desc: "Museo de Historia Natural", image: "Imagenes/Dinosaurios.jpeg" },
            { title: "Humanoide Avanzado", desc: "Interacción Natural", image: "Imagenes/humanoide.jpeg" }
        ];

        let currentSlide = 0;

        function initSlider() {
            track.innerHTML = ''; // Clear existing
            slidesData.forEach(item => {
                const slide = document.createElement('div');
                slide.classList.add('slide');
                slide.innerHTML = `
                    <img src="${item.image}" class="slide-img" alt="${item.title}">
                    <div class="slide-overlay"></div>
                    <div class="slide-content">
                        <h3>${item.title}</h3>
                        <p>${item.desc}</p>
                    </div>
                `;
                track.appendChild(slide);
            });
            // updateSlider(); // This function was not defined. The transform is handled by moveSlide.
        }

        window.moveSlide = function (dir) {
            currentSlide += dir;
            if (currentSlide < 0) currentSlide = slidesData.length - 1;
            if (currentSlide >= slidesData.length) currentSlide = 0;
            track.style.transform = `translateX(-${currentSlide * 100}%)`;
        };
        // Dummy updateSlider if missing or adapt logic
        // updateSlider = function() { /* Placeholder if explicit function missing in original code, but assuming it exists or logic handles it */ }; 
        // Wait, looking at original code, updateSlider wasn't fully defined in snippets. Assuming simple moveSlide handles it via transforms.

        initSlider();
    }

    // 5. Modal Logic
    const modal = document.getElementById('quote-modal');
    if (modal) {
        const modalContainer = document.getElementById('modal-form-container');

        window.openModal = function () {
            modal.classList.add('active');
            // Clone quote form if exists for reuse
            const quoteForm = document.getElementById('quote-form');
            if (quoteForm && modalContainer && modalContainer.innerHTML === "") { // Lazy load
                const formClone = quoteForm.cloneNode(true);
                formClone.removeAttribute('id'); // Avoid ID dupes
                // Re-attach validation to clone? Or just use same handler
                formClone.onsubmit = window.handleFormSubmit;
                modalContainer.appendChild(formClone);
            }
        };

        window.closeModal = function () {
            modal.classList.remove('active');
        };

        modal.addEventListener('click', (e) => {
            if (e.target === modal) window.closeModal();
        });
    }

    // 6. Form Handling (Universal)
    window.handleFormSubmit = function (e) {
        e.preventDefault();
        const form = e.target;
        const btn = form.querySelector('button[type="submit"]');
        const originalText = btn.innerText;

        // Basic Validation
        let isValid = true;
        form.querySelectorAll('.error-message').forEach(el => el.style.display = 'none');

        // Name
        const nameInput = form.querySelector('input[type="text"]'); // rough selector
        if (nameInput && nameInput.value.length < 2) {
            isValid = false;
            // Find error msg sibling or parent's sibling
            const grp = nameInput.closest('.form-group');
            if (grp) grp.classList.add('error');
        }

        if (!isValid) return; // Stop if invalid

        // Loading
        btn.innerText = "Enviando...";
        btn.style.opacity = "0.7";
        btn.disabled = true;

        setTimeout(() => {
            btn.innerText = "¡Enviado con Éxito!";
            btn.style.background = "var(--success-color)";
            btn.style.color = "#000";

            if (window.createConfetti) window.createConfetti();

            setTimeout(() => {
                form.reset();
                btn.innerText = originalText;
                btn.style.background = "";
                btn.style.color = "";
                btn.style.opacity = "1";
                btn.disabled = false;
                if (window.closeModal) window.closeModal();

                // Redirect if on full page form
                if (form.id === 'quote-form' || form.id === 'full-quote-form') {
                    // window.location.href = 'index.html'; // Optional redirect
                    // alert("Solicitud enviada"); 
                }
            }, 2000);
        }, 1500);
    };

    // 7. Confetti
    window.createConfetti = function () {
        for (let i = 0; i < 50; i++) {
            const conf = document.createElement('div');
            conf.style.position = 'fixed';
            conf.style.left = Math.random() * 100 + 'vw';
            conf.style.top = '-10px';
            conf.style.width = '10px';
            conf.style.height = '10px';
            conf.style.background = 'var(--secondary)';
            conf.style.zIndex = '3000';
            conf.style.transition = 'top 1s linear, opacity 1s';
            document.body.appendChild(conf);

            setTimeout(() => {
                conf.style.top = '100vh';
                conf.style.opacity = '0';
            }, 100);

            setTimeout(() => conf.remove(), 1100);
        }
    };

    // 8. Language Switcher (Simple I18n)
    const translations = {
        en: {
            nav_quote: "Get Quote",
            hero_h1_1: "Robots that connect with",
            hero_h1_2: "Real Emotions",
            hero_p: "We transform physical spaces into unforgettable experiences. We create animatronic characters that see, hear, and converse with you thanks to Artificial Intelligence.",
            hero_btn_primary: "Start Project",
            hero_btn_secondary: "See How It Works",
            hero_stat_1: "Interaction vs. Traditional Museums",
            hero_stat_2: "Brand Customizable",

            tech_h2_1: "Our",
            tech_h2_2: "Technology",
            tech_p: "We design intelligent robots that are easy to operate and update, functioning as a unified system.",

            card_vision_tag: "Vision",
            card_vision_title: "Sees & Understands You",
            card_vision_desc: "Our robots detect who is in front of them, recognize emotions, and make eye contact, creating a real and empathetic connection.",

            card_audio_tag: "Voice",
            card_audio_title: "Speaks Naturally",
            card_audio_desc: "Voices indistinguishable from reality. They speak any language with perfect intonation, without sounding robotic.",

            card_core_tag: "AI Brain",
            card_core_title: "Infinite Conversation",
            card_core_desc: "Forget repeated phrases. Thanks to Generative AI, our characters can hold unique conversations, remember contexts, and tell fascinating stories without rigid scripts.",

            card_motor_tag: "Motion",
            card_motor_title: "Expressive Gestures",
            card_motor_desc: "Fluid and human-like movement. Perfect lip-sync and facial expressions that eliminate the 'uncanny valley' feeling.",

            card_evo_tag: "Future",
            card_evo_title: "Constant Evolution",
            card_evo_desc: "Your robot never ages. It receives remote AI updates to learn new topics, improve empathy, and become smarter every day.",

            why_h2_1: "Why Choose",
            why_p: "Global innovation made accessible for your business.",

            adv_1_title: "Fair & Accessible Price",
            adv_1_stat: "Save",
            adv_1_sub: "High Quality without Overpricing",
            adv_1_desc: "Get world-class technology at a fraction of the cost of foreign brands. No middlemen or surprise tariffs.",

            adv_2_title: "Easy to Maintain",
            adv_2_stat: "Simple",
            adv_2_sub: "Global Remote Support",
            adv_2_desc: "Designed to run forever. If something fails, our modules are easy to swap, and our team helps you remotely 24/7.",

            adv_3_title: "For Everyone",
            adv_3_sub: "No Language Barriers",
            adv_3_desc: "Our robots speak your language and understand your culture. Ideal for museums and retail in any country."
        }
    };

    // Store original Spanish texts for toggling back
    const originalTexts = {};
    document.querySelectorAll('[data-i18n]').forEach(el => {
        originalTexts[el.dataset.i18n] = el.innerText;
    });

    const langEsBtn = document.getElementById('lang-es');
    const langEnBtn = document.getElementById('lang-en');

    window.setLanguage = function (lang) {
        console.log("Setting language to:", lang);
        if (lang === 'en') {
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.dataset.i18n;
                if (translations.en[key]) el.innerText = translations.en[key];
            });
            if (langEnBtn) langEnBtn.classList.add('active');
            if (langEsBtn) langEsBtn.classList.remove('active');
        } else {
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.dataset.i18n;
                if (originalTexts[key]) el.innerText = originalTexts[key];
            });
            if (langEsBtn) langEsBtn.classList.add('active');
            if (langEnBtn) langEnBtn.classList.remove('active');
        }
    };

    if (langEsBtn && langEnBtn) {
        langEnBtn.onclick = (e) => { e.preventDefault(); setLanguage('en'); };
        langEsBtn.onclick = (e) => { e.preventDefault(); setLanguage('es'); };
        console.log("Language listeners attached.");
    } else {
        console.error("Language buttons failed to attach.");
    }
}

// Robust Initialization Logic
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp(); // Run immediately if already loaded
}
