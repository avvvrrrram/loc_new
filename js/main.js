'use strict';

/* Ліга змін — скрипт нового дизайну */

document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initMenu();
    initMembersCarousel();
});

/* Тінь шапки при прокручуванні */
function initHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    const update = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
}

/* Мобільне меню та випадаючі підменю (клік — для сенсорних екранів і клавіатури) */
function initMenu() {
    const toggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.site-nav');

    if (toggle && nav) {
        toggle.addEventListener('click', () => {
            const open = toggle.getAttribute('aria-expanded') === 'true';
            toggle.setAttribute('aria-expanded', String(!open));
            nav.classList.toggle('is-open', !open);
            document.body.style.overflow = open ? '' : 'hidden';
        });

        // Закриваємо мобільне меню після переходу за якорем
        nav.querySelectorAll('a[href*="#"]').forEach(link => {
            link.addEventListener('click', () => {
                toggle.setAttribute('aria-expanded', 'false');
                nav.classList.remove('is-open');
                document.body.style.overflow = '';
            });
        });
    }

    document.querySelectorAll('[data-submenu-toggle]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const item = btn.parentElement;
            const open = !item.classList.contains('is-open');
            // закриваємо сусідні підменю
            item.parentElement.querySelectorAll(':scope > .is-open').forEach(el => {
                if (el !== item) {
                    el.classList.remove('is-open');
                    const b = el.querySelector('[data-submenu-toggle]');
                    if (b) b.setAttribute('aria-expanded', 'false');
                }
            });
            item.classList.toggle('is-open', open);
            btn.setAttribute('aria-expanded', String(open));
        });
    });

    // Клік поза меню або Esc — закрити підменю
    const closeAll = () => {
        document.querySelectorAll('.site-nav .is-open').forEach(el => el.classList.remove('is-open'));
        document.querySelectorAll('[data-submenu-toggle]').forEach(b => b.setAttribute('aria-expanded', 'false'));
    };
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.site-nav')) closeAll();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeAll();
    });
}

/* Карусель «Члени організації» — по колу:
   після останньої людини знову йде перша (і навпаки).
   Для цього список дублюється зліва і справа, а коли прокрутка
   заходить у копію, непомітно переносимо її на таке саме місце в оригіналі. */
function initMembersCarousel() {
    document.querySelectorAll('.members').forEach(root => {
        const track = root.querySelector('.members__track');
        if (!track) return;
        const originals = Array.from(track.querySelectorAll('.member'));
        if (originals.length < 2) return;

        const makeClone = (el) => {
            const c = el.cloneNode(true);
            c.setAttribute('aria-hidden', 'true');
            c.classList.add('member--clone');
            return c;
        };
        originals.forEach(el => track.appendChild(makeClone(el)));
        originals.slice().reverse().forEach(el => track.insertBefore(makeClone(el), track.firstChild));

        // ширина одного повного набору карток (разом із проміжками)
        let setWidth = 0;
        const measure = () => {
            const firstClone = track.querySelectorAll('.member--clone')[originals.length]; // перша копія справа
            setWidth = firstClone.offsetLeft - originals[0].offsetLeft;
        };

        const jump = (left) => {
            track.style.scrollBehavior = 'auto';
            track.scrollLeft = left;
            track.style.scrollBehavior = '';
        };

        const normalize = () => {
            if (!setWidth) return;
            const x = track.scrollLeft;
            if (x < setWidth * 0.5) jump(x + setWidth);
            else if (x >= setWidth * 1.5) jump(x - setWidth);
        };

        measure();
        jump(setWidth); // стартуємо з першої людини оригінального списку

        // переносимо, коли прокрутка зупинилась (scrollend є не в усіх браузерах — тому ще й пауза)
        let t;
        track.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(normalize, 150); }, { passive: true });
        track.addEventListener('scrollend', () => { clearTimeout(t); normalize(); });

        window.addEventListener('resize', () => {
            const ratio = setWidth ? track.scrollLeft / setWidth : 1;
            measure();
            jump(ratio * setWidth);
        });

        const step = () => originals[0].getBoundingClientRect().width + 18;
        const prev = root.querySelector('.members__arrow--prev');
        const next = root.querySelector('.members__arrow--next');
        if (prev) prev.addEventListener('click', () => { normalize(); track.scrollBy({ left: -step(), behavior: 'smooth' }); });
        if (next) next.addEventListener('click', () => { normalize(); track.scrollBy({ left: step(), behavior: 'smooth' }); });
    });
}
