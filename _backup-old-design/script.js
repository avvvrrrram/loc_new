'use strict';

/* -----------------------------
   initCustomCursor - fixed
   ----------------------------- */

function initCustomCursor() {
    const cursor = document.querySelector('.custom-cursor');
    if (!cursor) return;

    const isMobile = window.innerWidth <= 768;
    if (isMobile) {
        cursor.style.display = 'none';
        return;
    }

    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursor.classList.add('active');
    });

    document.addEventListener('mouseleave', () => {
        cursor.classList.remove('active');
    });

    function animateCursor() {
        const speed = 0.2;
        cursorX += (mouseX - cursorX) * speed;
        cursorY += (mouseY - cursorY) * speed;
        cursor.style.left = cursorX + 'px';
        cursor.style.top = cursorY + 'px';
        requestAnimationFrame(animateCursor);
    }

    const interactiveElements = document.querySelectorAll('a, button, .ripple-card, .nav-link, .social-link');
    interactiveElements.forEach(element => {
        element.addEventListener('mouseenter', () => cursor.classList.add('cursor-hover'));
        element.addEventListener('mouseleave', () => cursor.classList.remove('cursor-hover'));
    });

    animateCursor();
}



/* -----------------------------
   Loading Screen
   ----------------------------- */
function initLoadingScreen() {
    const loadingScreen = document.getElementById('loadingScreen');
    const body = document.body;
    if (!loadingScreen) return;

    window.addEventListener('load', () => {
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            body.style.overflow = 'visible';
            setTimeout(() => {
                if (loadingScreen && loadingScreen.parentNode) loadingScreen.remove();
            }, 500);
        }, 800);
    });
    body.style.overflow = 'hidden';
}

/* -----------------------------
   Welcome popup
   ----------------------------- */
function initWelcomePopup() {
    const popup = document.getElementById('welcomePopup');
    if (!popup) return;
    const closeBtn = popup.querySelector('.popup-close');

    setTimeout(() => {
        popup.classList.remove('hidden');
        popup.style.animation = 'slideInRight 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
    }, 4000);

    setTimeout(hidePopup, 12000);

    if (closeBtn) closeBtn.addEventListener('click', hidePopup);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !popup.classList.contains('hidden')) hidePopup(); });

    function hidePopup() {
        popup.style.animation = 'slideOutRight 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
        setTimeout(() => popup.classList.add('hidden'), 400);
    }

    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight { from {opacity:0; transform:translateX(100%);} to {opacity:1;transform:translateX(0);} }
        @keyframes slideOutRight { from {opacity:1; transform:translateX(0);} to {opacity:0;transform:translateX(100%);} }
    `;
    document.head.appendChild(style);
}

/* -----------------------------
   Ripple effects
   ----------------------------- */
function initRippleEffects() {
    const rippleCards = document.querySelectorAll('.ripple-card');
    rippleCards.forEach(card => card.addEventListener('click', function(e){ createRipple(e, this); }));

    function createRipple(event, element) {
        const rect = element.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position:absolute; left:${x}px; top:${y}px;
            width:0;height:0;border-radius:50%;background:rgba(86,39,151,0.3);
            transform:translate(-50%,-50%);pointer-events:none;animation:rippleAnimation 0.6s ease-out; z-index:1;
        `;
        element.style.position = 'relative';
        element.appendChild(ripple);
        setTimeout(()=>ripple.remove(), 600);
    }

    const style = document.createElement('style');
    style.textContent = `@keyframes rippleAnimation { to { width:200px; height:200px; opacity:0; } }`;
    document.head.appendChild(style);
}

/* -----------------------------
   Enhanced buttons
   ----------------------------- */
function initEnhancedButtons() {
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        if (button.classList.contains('btn--bounce')) {
            button.addEventListener('mouseenter', function(){ this.style.animation='buttonBounce 0.3s cubic-bezier(0.68,-0.55,0.265,1.55)'; });
            button.addEventListener('animationend', function(){ this.style.animation=''; });
        }

        if (button.getAttribute('href') && button.getAttribute('href').startsWith('mailto:') && !button.classList.contains('support-btn')) {
            button.addEventListener('click', function(e){ e.preventDefault(); showLoadingState(this); setTimeout(()=>{ window.location.href = this.getAttribute('href'); hideLoadingState(this); }, 1000); });
        }
    });

    function showLoadingState(button) {
        const loadingSpinner = button.querySelector('.btn-loading');
        const buttonText = button.querySelector('.btn-text');
        if (loadingSpinner && buttonText) {
            loadingSpinner.classList.remove('hidden');
            buttonText.textContent = document.documentElement.lang === 'en' ? 'Processing...' : 'Обробка...';
            button.disabled = true;
            button.style.cursor = 'not-allowed';
        }
    }
    function hideLoadingState(button) {
        const loadingSpinner = button.querySelector('.btn-loading');
        const buttonText = button.querySelector('.btn-text');
        if (loadingSpinner && buttonText) {
            loadingSpinner.classList.add('hidden');
            // preserve original labels if possible (fallback)
            if (button.dataset.origText) buttonText.textContent = button.dataset.origText;
            button.disabled = false;
            button.style.cursor = 'pointer';
        }
    }

    const style = document.createElement('style');
    style.textContent = `
        @keyframes buttonBounce { 0%{transform:translateY(0) scale(1);}50%{transform:translateY(-3px) scale(1.05);}100%{transform:translateY(0) scale(1);} }
    `;
    document.head.appendChild(style);
}

/* -----------------------------
   Scroll reveal & animations
   ----------------------------- */
function initScrollReveal() {
    const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry, idx) => {
            if (entry.isIntersecting) {
                setTimeout(()=> entry.target.classList.add('revealed'), idx * 50);
                obs.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const els = document.querySelectorAll('.value-card, .project-card, .result-card, .support-card, .team-member--lime-enhanced, .report-card, .media-card');
    els.forEach(el => { el.classList.add('scroll-reveal'); observer.observe(el); });
}

function initScrollAnimations() {
    const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, idx) => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
                entry.target.classList.add('animate-in');
            }
        });
    }, observerOptions);

    const elements = document.querySelectorAll('.value-card, .project-card, .team-member, .support-card, .partner-item, .report-card, .media-card');
    elements.forEach((el, i) => {
        el.style.opacity='0'; el.style.transform='translateY(40px)'; el.style.transition = `all 0.8s cubic-bezier(0.16,1,0.3,1) ${i*0.05}s`;
        observer.observe(el);
    });

    const style = document.createElement('style');
    style.textContent = `.animate-in { opacity:1 !important; transform:translateY(0) !important; }`;
    document.head.appendChild(style);
}

/* -----------------------------
   Number counters
   ----------------------------- */
function initNumberCounters() {
    const counterElements = document.querySelectorAll('.result-number[data-target]');
    const counterObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const finalNumber = parseInt(target.getAttribute('data-target')) || 0;
                if (!target.hasAttribute('data-animated')) {
                    animateCounter(target, finalNumber);
                    target.setAttribute('data-animated', 'true');
                }
                obs.unobserve(target);
            }
        });
    }, { threshold: 0.5 });

    counterElements.forEach(el => counterObserver.observe(el));
}

function animateCounter(element, target) {
    let current = 0;
    const frames = 60;
    const increment = target / frames;
    const duration = 2000;
    const stepTime = duration / frames;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
            element.style.animation = 'counterCelebrate 0.5s ease-out';
        }
        element.textContent = Math.floor(current);
    }, stepTime);

    element.style.animation = 'countUp 0.8s cubic-bezier(0.16,1,0.3,1)';

    const style = document.createElement('style');
    style.textContent = `
        @keyframes counterCelebrate { 0%{transform:scale(1);}50%{transform:scale(1.1);}100%{transform:scale(1);} }
    `;
    document.head.appendChild(style);
}

/* -----------------------------
   Partners carousel (streamlined)
   ----------------------------- */
function initPartnersCarousel() {
    const carousel = document.querySelector('.partners-carousel');
    const track = document.querySelector('.partners-track');
    if (!carousel || !track) return;

    let isPaused = false;
    carousel.addEventListener('mouseenter', ()=>{ isPaused = true; track.style.animationPlayState='paused'; });
    carousel.addEventListener('mouseleave', ()=>{ isPaused = false; track.style.animationPlayState='running'; });

    // touch support
    let startX = 0, currentX = 0, isDragging = false, dragThreshold = 50;
    carousel.addEventListener('touchstart', (e)=>{ startX = e.touches[0].clientX; isDragging = true; track.style.animationPlayState='paused'; }, { passive:true });
    carousel.addEventListener('touchmove', (e)=>{ if(!isDragging) return; currentX = e.touches[0].clientX; const deltaX = currentX - startX; track.style.transform = `translateX(${deltaX*0.3}px)`; }, { passive:true });
    carousel.addEventListener('touchend', ()=>{ if(!isDragging) return; isDragging=false; const deltaX = currentX - startX; track.style.transform=''; if(Math.abs(deltaX)>dragThreshold){ const cur = parseFloat(getComputedStyle(track).animationDuration) || 10; track.style.animationDuration = `${deltaX>0?cur*1.2:cur*0.8}s`; setTimeout(()=>track.style.animationDuration='',3000);} if(!isPaused) track.style.animationPlayState='running'; });

    document.addEventListener('visibilitychange', ()=>{ if(document.hidden) track.style.animationPlayState='paused'; else if(!isPaused) track.style.animationPlayState='running'; });

    const obs = new IntersectionObserver((entries)=>{ entries.forEach(entry=>{ if(entry.isIntersecting){ if(!isPaused) track.style.animationPlayState='running'; } else { track.style.animationPlayState='paused'; } }); }, { threshold:0.1 });
    obs.observe(carousel);
}

/* -----------------------------
   Particles (streamlined)
   ----------------------------- */
function initParticles() {
    const container = document.querySelector('.particles-container');
    if (!container) return;
    const particleCount = window.innerWidth > 768 ? 60 : 30;
    const particles = [];
    for(let i=0;i<particleCount;i++){
        const p = document.createElement('div');
        const type = Math.random()<0.7?'dot':'ring';
        p.className = `particle particle--${type}`;
        p.style.position='absolute';
        if(type==='dot'){ p.style.width=`${Math.random()*3+1}px`; p.style.height=p.style.width; p.style.background=`rgba(193,225,45,${Math.random()*0.6+0.3})`; p.style.borderRadius='50%'; }
        else { p.style.width=`${Math.random()*8+4}px`; p.style.height=p.style.width; p.style.border=`1px solid rgba(86,39,151,${Math.random()*0.4+0.2})`; p.style.borderRadius='50%'; }
        p.style.left=`${Math.random()*100}%`; p.style.top=`${Math.random()*100}%`;
        container.appendChild(p);
        particles.push({ element:p, x:Math.random()*window.innerWidth, y:Math.random()*container.offsetHeight, vx:(Math.random()-0.5)*0.8, vy:(Math.random()-0.5)*0.8, opacity:Math.random()*0.5+0.3, dir: Math.random()<0.5?1:-1 });
    }

    let animationFrame;
    function animateParticles(){
        particles.forEach(pt=>{
            pt.x += pt.vx; pt.y += pt.vy;
            if(pt.x<0) pt.x = window.innerWidth; if(pt.x>window.innerWidth) pt.x = 0;
            if(pt.y<0) pt.y = container.offsetHeight; if(pt.y>container.offsetHeight) pt.y = 0;
            pt.element.style.left = pt.x + 'px'; pt.element.style.top = pt.y + 'px';
            pt.opacity += pt.dir*0.005; if(pt.opacity>=0.8) pt.dir=-1; if(pt.opacity<=0.1) pt.dir=1;
            pt.element.style.opacity = pt.opacity;
        });
        animationFrame = requestAnimationFrame(animateParticles);
    }

    const resultsSection = document.querySelector('.results');
    if(!resultsSection) return;
    const obs = new IntersectionObserver((entries)=>{ entries.forEach(e=>{ if(e.isIntersecting) animateParticles(); else cancelAnimationFrame(animationFrame); }); }, { threshold: 0.1 });
    obs.observe(resultsSection);
}

/* -----------------------------
   Mobile menu
   ----------------------------- */
function initMobileMenu() {
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    if(!mobileMenuBtn || !navLinks) return;
    let isMenuOpen = false;

    mobileMenuBtn.addEventListener('click', ()=>{
        isMenuOpen = !isMenuOpen;
        if(isMenuOpen) openMobileMenu(); else closeMobileMenu();
    });

    function openMobileMenu(){
        navLinks.style.display='flex'; navLinks.style.flexDirection='column';
        navLinks.style.position='absolute'; navLinks.style.top='70px'; navLinks.style.left='0'; navLinks.style.right='0';
        navLinks.style.background='rgba(255,255,255,0.98)'; navLinks.style.backdropFilter='blur(15px)'; navLinks.style.padding='24px';
        navLinks.style.borderTop='1px solid rgba(86,39,151,0.1)'; navLinks.style.boxShadow='0 10px 25px rgba(86,39,151,0.1)';
        navLinks.style.animation='mobileMenuSlideIn 0.3s cubic-bezier(0.16,1,0.3,1)';
        const spans = mobileMenuBtn.querySelectorAll('span'); if(spans[0]) spans[0].style.transform='rotate(45deg) translate(6px,6px)'; if(spans[1]) { spans[1].style.opacity='0'; spans[1].style.transform='scale(0)'; } if(spans[2]) spans[2].style.transform='rotate(-45deg) translate(6px,-6px)';
        const backdrop = document.createElement('div'); backdrop.className = 'mobile-menu-backdrop'; backdrop.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.3);z-index:998;animation:fadeIn 0.3s ease-out;'; backdrop.addEventListener('click', closeMobileMenu); document.body.appendChild(backdrop);
        document.body.style.overflow = 'hidden';
    }
    function closeMobileMenu(){
        navLinks.style.animation='mobileMenuSlideOut 0.3s cubic-bezier(0.16,1,0.3,1)';
        setTimeout(()=>{ navLinks.style.display='none'; }, 300);
        const spans = mobileMenuBtn.querySelectorAll('span'); if(spans[0]) spans[0].style.transform='none'; if(spans[1]) { spans[1].style.opacity='1'; spans[1].style.transform='scale(1)'; } if(spans[2]) spans[2].style.transform='none';
        const backdrop = document.querySelector('.mobile-menu-backdrop'); if(backdrop) { backdrop.style.animation='fadeOut 0.3s ease-out'; setTimeout(()=>backdrop.remove(),300); }
        document.body.style.overflow='';
    }

    navLinks.addEventListener('click', (e)=>{ if(e.target.classList.contains('nav-link')) closeMobileMenu(); });
    document.addEventListener('keydown', (e)=>{ if(e.key==='Escape' && isMenuOpen) closeMobileMenu(); });

    const style = document.createElement('style');
    style.textContent = `
        @keyframes mobileMenuSlideIn { from { opacity:0; transform:translateY(-20px);} to { opacity:1; transform:translateY(0);} }
        @keyframes mobileMenuSlideOut { from { opacity:1; transform:translateY(0);} to { opacity:0; transform:translateY(-20px);} }
        @keyframes fadeIn { from {opacity:0;} to {opacity:1;} }
        @keyframes fadeOut { from {opacity:1;} to {opacity:0;} }
    `;
    document.head.appendChild(style);
}

/* -----------------------------
   Smooth scroll for anchor links
   ----------------------------- */
function initSmoothScroll() {
    const navLinks = document.querySelectorAll('a[href^="#"]');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (!href || href === '#') return;
            e.preventDefault();
            const targetId = href.substring(1);
            let targetSection = document.getElementById(targetId) || document.querySelector(`[id="${targetId}"]`);
            if (targetSection) {
                const navbarHeight = 70;
                const offsetTop = targetSection.offsetTop - navbarHeight;
                smoothScrollTo(Math.max(0, offsetTop), 1000);
                if (history.pushState) history.pushState(null, null, `#${targetId}`);
                targetSection.style.animation = 'sectionHighlight 1s ease-out';
            }
        });
    });

    function smoothScrollTo(target, duration) {
        const start = window.pageYOffset;
        const distance = target - start;
        let startTime = null;
        function animation(currentTime) {
            if (startTime === null) startTime = currentTime;
            const timeElapsed = currentTime - startTime;
            const progress = Math.min(timeElapsed / duration, 1);
            const ease = progress * (2 - progress);
            window.scrollTo(0, start + distance * ease);
            if (progress < 1) requestAnimationFrame(animation);
        }
        requestAnimationFrame(animation);
    }

    const style = document.createElement('style');
    style.textContent = `@keyframes sectionHighlight { 0% { background-color: rgba(193,225,45,0.1);} 100% { background-color: transparent; } }`;
    document.head.appendChild(style);
}

/* -----------------------------
   Navbar scroll effects
   ----------------------------- */
function initNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    let lastScrollY = window.scrollY;
    let ticking = false;

    function updateNavbar() {
        const scrollTop = window.pageYOffset;
        if (scrollTop > 50) {
            navbar.style.background = 'rgba(255,255,255,0.95)';
            navbar.style.backdropFilter = 'blur(20px)';
            navbar.style.boxShadow = '0 4px 20px rgba(86,39,151,0.15)';
            navbar.style.borderBottom = '1px solid rgba(86,39,151,0.2)';
        } else {
            navbar.style.background = 'rgba(255,255,255,0.9)';
            navbar.style.backdropFilter = 'blur(10px)';
            navbar.style.boxShadow = 'none';
            navbar.style.borderBottom = '1px solid rgba(86,39,151,0.1)';
        }

        if (window.innerWidth > 768 && Math.abs(scrollTop - lastScrollY) > 10) {
            if (scrollTop > lastScrollY && scrollTop > 200) navbar.style.transform = 'translateY(-100%)';
            else navbar.style.transform = 'translateY(0)';
            lastScrollY = scrollTop;
        }
        ticking = false;
    }

    function requestTick(){ if(!ticking){ requestAnimationFrame(updateNavbar); ticking=true; } }
    window.addEventListener('scroll', requestTick, { passive:true });
}

/* -----------------------------
   Team interactions
   ----------------------------- */
function initTeamInteractions() {
    const teamMembers = document.querySelectorAll('.team-member--lime-enhanced');
    teamMembers.forEach((member, index) => {
        member.style.animationDelay = `${index * 0.05}s`;
        member.addEventListener('mousemove', function(e){
            if (window.innerWidth <= 768) return;
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left, y = e.clientY - rect.top;
            const centerX = rect.width / 2, centerY = rect.height / 2;
            const rotateX = (y - centerY)/15, rotateY = (centerX - x)/15;
            this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(20px) scale(1.05)`;
        });
        member.addEventListener('mouseleave', function(){ this.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0) scale(1)'; });
    });
}

/* -----------------------------
   Results tilt effect
   ----------------------------- */
function initResultsTiltEffect() {
    const resultCards = document.querySelectorAll('.tilt-card');
    resultCards.forEach(card => {
        card.addEventListener('mousemove', function(e){
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left, y = e.clientY - rect.top;
            const centerX = rect.width / 2, centerY = rect.height / 2;
            const rotateX = ((y - centerY)/centerY) * 8;
            const rotateY = ((x - centerX)/centerX) * -8;
            this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        card.addEventListener('mouseleave', function(){ this.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)'; });
    });
}

/* -----------------------------
   Projects hover enhancements
   ----------------------------- */
function initProjectsEnhancedHover() {
    const projectCards = document.querySelectorAll('.project-hover-enhanced');
    projectCards.forEach(card=>{
        const emoji = card.querySelector('.emoji'); if(emoji){ emoji.style.animation='none'; emoji.style.transform='none'; }
        card.addEventListener('mouseenter', function(){ this.style.transform='translateY(-8px)'; this.style.border='2px solid #562797'; this.style.boxShadow='0 15px 30px rgba(86,39,151,0.2)'; this.style.transition='all 0.1s ease'; });
        card.addEventListener('mouseleave', function(){ this.style.transform=''; this.style.border=''; this.style.boxShadow=''; });
    });
}

/* -----------------------------
   Team faster reveal
   ----------------------------- */
function initTeamFasterReveal() {
    const teamGrid = document.querySelector('.team-grid');
    const teamMembers = document.querySelectorAll('.team-member--lime-enhanced');
    if (!teamGrid) return;
    teamGrid.style.animation = 'teamRevealFaster 0.6s ease-out';
    teamMembers.forEach(member => {
        member.addEventListener('mouseenter', function(){
            this.style.transform='translateY(-12px) scale(1.05)'; this.style.border='2px solid #C1E12D'; this.style.boxShadow='0 25px 50px rgba(193,225,45,0.3)'; this.style.transition='all 0.2s ease';
            const avatar = this.querySelector('.member-avatar'); if(avatar){ avatar.style.transform='scale(1.1)'; avatar.style.boxShadow='0 8px 25px rgba(193,225,45,0.4)'; }
        });
        member.addEventListener('mouseleave', function(){ this.style.transform=''; this.style.border=''; this.style.boxShadow=''; const avatar = this.querySelector('.member-avatar'); if(avatar){ avatar.style.transform=''; avatar.style.boxShadow=''; } });
    });
}

/* -----------------------------
   Support hover + thank you popup
   ----------------------------- */
function initSupportEnhancedHover() {
    const supportCards = document.querySelectorAll('.support-hover-enhanced');
    const supportButtons = document.querySelectorAll('.support-btn');
    const thankYouPopup = document.getElementById('thankYouPopup');

    supportCards.forEach(card=>{
        card.addEventListener('mouseenter', function(){
            this.style.transform='translateY(-8px)'; this.style.border='2px solid var(--brand-primary)'; this.style.boxShadow='0 0 30px rgba(86,39,151,0.4)'; this.style.transition='all 0.1s ease';
            const button = this.querySelector('.support-btn'); if(button) button.style.animation='btnPulse 0.6s ease-in-out infinite';
        });
        card.addEventListener('mouseleave', function(){ this.style.transform=''; this.style.border=''; this.style.boxShadow=''; const button = this.querySelector('.support-btn'); if(button) button.style.animation=''; });
    });

    supportButtons.forEach(button => {
        button.addEventListener('click', function(e){
            e.preventDefault();
            const supportType = this.closest('.support-card')?.dataset?.supportType;
            showThankYouPopup(supportType);
            setTimeout(()=>{ window.location.href = this.getAttribute('href'); }, 2000);
        });
    });

    function showThankYouPopup(type){
        if(!thankYouPopup) return;
        const emoji = thankYouPopup.querySelector('.thank-you-emoji');
        const message = thankYouPopup.querySelector('.thank-you-message');
        const isEn = document.documentElement.lang === 'en';
        const msgs = isEn
            ? { volunteer: 'Thank you for wanting to join!', partnership: 'Thank you for your interest in partnership!', financial: 'Thank you for your support!' }
            : { volunteer: 'Дякуємо за бажання долучитися!', partnership: 'Дякуємо за інтерес до партнерства!', financial: 'Дякуємо за підтримку!' };
        switch(type){
            case 'volunteer': if(emoji) emoji.textContent='🙋‍♀️'; if(message) message.textContent=msgs.volunteer; break;
            case 'partnership': if(emoji) emoji.textContent='🤝'; if(message) message.textContent=msgs.partnership; break;
            default: if(emoji) emoji.textContent='💚'; if(message) message.textContent=msgs.financial; break;
        }
        thankYouPopup.classList.remove('hidden');
        setTimeout(()=> thankYouPopup.classList.add('hidden'), 2000);
    }
}

/* -----------------------------
   Parallax hero
   ----------------------------- */
function initParallaxScrolling() {
    const parallaxLayers = document.querySelectorAll('.parallax-layer');
    if(!parallaxLayers.length) return;
    let ticking = false;
    function updateParallax(){
        const scrollTop = window.pageYOffset;
        const windowHeight = window.innerHeight;
        if(scrollTop < windowHeight){
            parallaxLayers.forEach((layer, index)=>{ const speed = (index+1)*0.5; const yPos = scrollTop * speed; layer.style.transform = `translateY(${yPos}px)`; });
        }
        ticking = false;
    }
    function requestTick(){ if(!ticking){ requestAnimationFrame(updateParallax); ticking = true; } }
    window.addEventListener('scroll', requestTick, { passive:true });
}

/* -----------------------------
   Optimize performance for reduced-motion users
   ----------------------------- */
function optimizePerformance() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const style = document.createElement('style');
        style.textContent = `
            *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
            .partners-track { animation: none !important; }
            .btn--pulse { animation: none !important; }
            .parallax-back { animation: none !important; }
            .hero-floating-elements { display: none !important; }
            .animated-mission { opacity: 1 !important; transform: translateY(0) !important; animation: none !important; }
        `;
        document.head.appendChild(style);
    }
}

/* -----------------------------
   Initialize everything (single DOMContentLoaded)
   ----------------------------- */
document.addEventListener('DOMContentLoaded', function() {
    // Core immediate initializers
    optimizePerformance();
    initLoadingScreen();

    // Delay heavy inits to allow loading (preserve original behavior)
    setTimeout(() => {
        initParallaxScrolling();
        initScrollAnimations();
        initNumberCounters();
        initParticles();
        initMobileMenu();
        initSmoothScroll();
        initNavbarScroll();
        initPartnersCarousel();
        initWelcomePopup();
        initRippleEffects();
        initEnhancedButtons();
        initTeamInteractions();
        initScrollReveal();
        // initCustomCursor();
        initHeroFloatingElements();
        initStaticMission && typeof initStaticMission === 'function' && initStaticMission();
        initValuesHover && typeof initValuesHover === 'function' && initValuesHover();
        initResultsTiltEffect();
        initProjectsEnhancedHover();
        initTeamFasterReveal();
        initSupportEnhancedHover();
        initNavigationHighlighting && typeof initNavigationHighlighting === 'function' && initNavigationHighlighting();
    }, 1000);
});

/* -----------------------------
   Small optional helpers used earlier
   ----------------------------- */
function initStaticMission() {
    const missionSection = document.querySelector('.static-mission');
    const animatedMission = document.querySelector('.animated-mission');
    if (!missionSection || !animatedMission) return;
    setTimeout(()=>{ animatedMission.style.animation = 'missionFadeIn 1s ease-out forwards'; }, 500);
}

function initValuesHover() {
    const valueCards = document.querySelectorAll('.value-card');
    valueCards.forEach(card=>{
        const emoji = card.querySelector('.value-emoji');
        if (emoji) { emoji.style.animation='none'; emoji.style.transform='none'; }
        card.addEventListener('mouseenter', function(){ this.style.transform='translateY(-8px)'; this.style.border='2px solid var(--brand-primary)'; this.style.boxShadow='0 0 30px rgba(86,39,151,0.4)'; this.style.transition='all 0.1s ease'; });
        card.addEventListener('mouseleave', function(){ this.style.transform=''; this.style.border=''; this.style.boxShadow=''; });
    });
}

function initHeroFloatingElements() {
    const floatingElements = document.querySelectorAll('.floating-circle, .floating-logo');
    if (!floatingElements.length) return;
    if (window.innerWidth <= 768) { floatingElements.forEach(el=>el.style.display='none'); return; }
    document.addEventListener('mousemove', (e) => {
        const mouseX = e.clientX / window.innerWidth;
        const mouseY = e.clientY / window.innerHeight;
        floatingElements.forEach((element, index) => {
            const speed = (index + 1) * 0.5;
            const x = (mouseX - 0.5) * speed * 20;
            const y = (mouseY - 0.5) * speed * 20;
            element.style.transform = `translate(${x}px, ${y}px)`;
        });
    });
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const parallax = scrolled * 0.3;
        floatingElements.forEach((element, index) => {
            const speed = (index + 1) * 0.2;
            element.style.transform = `translateY(${parallax * speed}px)`;
        });
    }, { passive: true });
}

/* -----------------------------
   Placeholder: navigation highlighting if exists
   ----------------------------- */
function initNavigationHighlighting() { /* optional: depends on markup */ }

