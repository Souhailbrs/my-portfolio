(() => {
    'use strict';

    const d = document;
    const body = d.body;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');

    const hero = d.querySelector('.hero');
    const world = d.querySelector('[data-world]');
    const screen = d.querySelector('[data-screen]');
    const casesEl = d.querySelector('[data-cases]');
    const cases = [...d.querySelectorAll('[data-case]')];
    const count = d.querySelector('[data-count]');
    const live = d.querySelector('[data-live]');
    const prevBtn = d.querySelector('[data-prev]');
    const nextBtn = d.querySelector('[data-next]');
    const dots = [...d.querySelectorAll('[data-go]')];
    const exitLabel = d.querySelector('[data-exit-label]');
    const studioTag = d.querySelector('.tag-studio');
    const N = cases.length;

    let mode = 'hero';          // hero | diving | cases | leaving
    let idx = 0;
    let lockUntil = 0;
    let diveAnim = null;

    const now = () => performance.now();
    const atTop = () => window.scrollY <= 4;
    const locked = () => now() < lockUntil;
    const lock = (ms) => { lockUntil = Math.max(lockUntil, now() + ms); };

    /* ---------- Mode ---------- */
    function setMode(m) {
        mode = m;
        body.classList.toggle('is-hero', m === 'hero');
        body.classList.toggle('is-diving', m === 'diving' || m === 'leaving');
        body.classList.toggle('is-cases', m === 'cases');
        casesEl.inert = m !== 'cases';
        hero.inert = m === 'cases';
        if (studioTag) studioTag.setAttribute('aria-current', m === 'hero' ? 'true' : 'false');
    }

    /* ---------- Cases ---------- */
    function apply(i) {
        cases.forEach((c, k) => {
            const on = k === i;
            c.classList.toggle('is-active', on);
            c.inert = !on;
            c.setAttribute('aria-hidden', on ? 'false' : 'true');
        });
        idx = i;
        count.textContent = String(i + 1).padStart(2, '0');
        dots.forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'));
        const last = i === N - 1;
        body.classList.toggle('is-last', last);
        exitLabel.textContent = last ? 'scroll on to the rest of the site' : 'scroll for the next service';
        nextBtn.setAttribute('aria-label', last ? 'Continue to the rest of the site' : 'Next service');
        prevBtn.setAttribute('aria-label', i === 0 ? 'Back to the photo' : 'Previous service');
        if (mode === 'cases') live.textContent = `${i + 1} of ${N}: ${cases[i].querySelector('.ticket-title').textContent}`;
    }

    /* Case switch: the old case slides out while the new one slides in from
       the side you are heading to (copy, window, ticket in a short stagger). */
    const EASE_OUT = 'cubic-bezier(.2,.7,.1,1)';
    const EASE_IN = 'cubic-bezier(.4,0,1,1)';
    let running = [];
    const parts = (c) => [c.querySelector('.case-copy'), c.querySelector('.win'), c.querySelector('.ticket')].filter(Boolean);

    function settle() {
        running.forEach((a) => a.finish());
        running = [];
        cases.forEach((c) => c.classList.remove('is-leaving'));
    }

    function enter(c, dir) {
        parts(c).forEach((el, k) => {
            const tilt = el.classList.contains('ticket') ? ` rotate(${dir * 3}deg)` : '';
            running.push(el.animate([
                { opacity: 0, transform: `translateX(${dir * 70}px)${tilt}` },
                { opacity: 1, transform: 'none' },
            ], { duration: 760, delay: 210 + k * 70, easing: EASE_OUT, fill: 'backwards' }));
        });
    }

    function show(i, fx = true) {
        i = Math.max(0, Math.min(N - 1, i));
        if (i === idx && cases[i].classList.contains('is-active')) return;
        if (!fx || reduce.matches || mode !== 'cases') { settle(); apply(i); return; }
        settle();
        const dir = i > idx ? 1 : -1;
        const from = cases[idx];
        from.classList.add('is-leaving');
        const outs = parts(from).map((el, k) => el.animate([
            { opacity: 1, transform: 'none' },
            { opacity: 0, transform: `translateX(${dir * -48}px)` },
        ], { duration: 260, delay: k * 30, easing: EASE_IN, fill: 'forwards' }));
        running.push(...outs);
        Promise.all(outs.map((a) => a.finished)).then(() => {
            from.classList.remove('is-leaving');
            outs.forEach((a) => a.cancel());
            running = running.filter((a) => !outs.includes(a));
        }).catch(() => {});
        apply(i);
        enter(cases[i], dir);
    }

    const next = () => (idx < N - 1 ? show(idx + 1) : goToSite());
    const prev = () => (idx > 0 ? show(idx - 1) : exit());

    function goToSite() {
        d.getElementById('services').scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' });
    }

    /* ---------- Camera dive into the laptop screen ---------- */
    function dive(target = 0, focus = false) {
        if (mode === 'cases') { show(target); return; }
        if (mode !== 'hero') return;
        apply(target);

        if (reduce.matches) {
            setMode('cases');
            apply(target);
            if (focus) nextBtn.focus({ preventScroll: true });
            return;
        }

        const r = screen.getBoundingClientRect();
        if (r.width < 4) {                    // laptop hidden on very short screens: fade straight to the cases
            setMode('cases');
            apply(target);
            if (focus) nextBtn.focus({ preventScroll: true });
            return;
        }
        setMode('diving');
        const w = world.getBoundingClientRect();
        const cx = r.left + r.width / 2 - w.left;
        const cy = r.top + r.height / 2 - w.top;
        const s = Math.max(w.width / r.width, w.height / r.height) * 1.06;
        const tx = w.width / 2 - cx;
        const ty = w.height / 2 - cy;

        // Exponential zoom so the camera speed feels constant
        const frames = [];
        for (let k = 0; k <= 12; k++) {
            const t = k / 12;
            const sc = Math.pow(s, t);
            const f = (sc - 1) / (s - 1);
            frames.push({
                transform: `translate(${(tx * f).toFixed(2)}px, ${(ty * f).toFixed(2)}px) scale(${sc.toFixed(4)})`,
                filter: `blur(${(t > .72 ? (t - .72) * 4 : 0).toFixed(2)}px)`,
                offset: t,
            });
        }
        world.style.transformOrigin = `${cx}px ${cy}px`;
        world.style.visibility = '';
        diveAnim = world.animate(frames, { duration: 1500, easing: 'cubic-bezier(.65,0,.3,1)', fill: 'forwards' });

        setTimeout(() => { setMode('cases'); apply(idx); enter(cases[idx], 1); }, 880);
        diveAnim.finished.then(() => {
            if (mode === 'cases') world.style.visibility = 'hidden';
            if (focus) nextBtn.focus({ preventScroll: true });
        }).catch(() => {});
    }

    function exit() {
        if (mode !== 'cases') return;
        if (reduce.matches || !diveAnim) {
            lock(600);
            if (diveAnim) { diveAnim.cancel(); diveAnim = null; }
            world.style.visibility = '';
            setMode('hero');
            return;
        }
        lock(1500);
        world.style.visibility = '';
        setMode('leaving');
        diveAnim.reverse();
        diveAnim.finished.then(() => {
            diveAnim.cancel();
            diveAnim = null;
            setMode('hero');
        }).catch(() => {});
    }

    /* ---------- Scroll capture: wheel, touch, keys ---------- */
    let lastY = window.scrollY;
    const nav = d.querySelector('.tags-nav');
    addEventListener('scroll', () => {
        const y = window.scrollY;
        if (Math.abs(y - lastY) > 3) nav.classList.toggle('is-tucked', y > lastY && y > innerHeight * .9);
        if (y <= 4 && lastY > 4) lock(450);        // arriving back at the stage: swallow leftover momentum
        lastY = y;
    }, { passive: true });

    addEventListener('wheel', (e) => {
        if (!atTop() || e.ctrlKey) return;
        const dy = e.deltaY;
        if (Math.abs(dy) < 1) return;

        if (mode === 'diving' || mode === 'leaving') { e.preventDefault(); lock(320); return; }
        if (locked()) {
            // One gesture (including trackpad inertia) moves one step
            if (!(mode === 'cases' && idx === N - 1 && dy > 0 && now() > lockUntil - 60)) {
                e.preventDefault();
                lock(320);
                return;
            }
        }
        if (mode === 'hero') {
            if (dy > 0) { e.preventDefault(); lock(1900); dive(0); }
            return;
        }
        if (mode === 'cases') {
            if (dy > 0) {
                if (idx < N - 1) { e.preventDefault(); lock(820); show(idx + 1); }
                // on the last case the page scrolls on natively
            } else {
                e.preventDefault();
                lock(820);
                prev();
            }
        }
    }, { passive: false });

    let ty0 = null;
    let fired = false;
    addEventListener('touchstart', (e) => { ty0 = e.touches[0].clientY; fired = false; }, { passive: true });
    addEventListener('touchmove', (e) => {
        if (ty0 === null || !atTop()) return;
        const dy = ty0 - e.touches[0].clientY;      // > 0: finger moves up, page would scroll down
        if (mode === 'diving' || mode === 'leaving') { e.preventDefault(); return; }
        if (mode === 'hero') {
            if (dy > 0) {
                e.preventDefault();
                if (!fired && dy > 30) { fired = true; dive(0); }
            }
            return;
        }
        if (mode === 'cases') {
            if (dy > 0 && idx === N - 1 && !fired) return;
            e.preventDefault();
            if (!fired && Math.abs(dy) > 40) {
                fired = true;
                if (dy > 0) show(idx + 1); else prev();
            }
        }
    }, { passive: false });
    addEventListener('touchend', () => { ty0 = null; }, { passive: true });

    addEventListener('keydown', (e) => {
        if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
        const t = e.target;
        if (t.closest && t.closest('input, textarea, select, [contenteditable]')) return;
        if (!atTop()) return;
        const k = e.key;
        if (mode === 'cases' && (k === 'ArrowRight' || k === 'ArrowLeft')) {
            e.preventDefault();
            if (k === 'ArrowRight') next(); else prev();
            return;
        }
        const isSpace = k === ' ';
        if (isSpace && t.closest && t.closest('button, a')) return;
        const down = k === 'ArrowDown' || k === 'PageDown' || (isSpace && !e.shiftKey);
        const up = k === 'ArrowUp' || k === 'PageUp' || (isSpace && e.shiftKey);
        if (!down && !up) return;
        if (mode === 'diving' || mode === 'leaving') { e.preventDefault(); return; }
        if (mode === 'hero') {
            if (down) { e.preventDefault(); dive(0, true); }
            return;
        }
        if (mode === 'cases') {
            if (down && idx === N - 1) return;
            e.preventDefault();
            if (down) next(); else prev();
        }
    });

    /* ---------- Buttons and links ---------- */
    function whenAtTop(fn) {
        if (atTop()) { fn(); return; }
        window.scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' });
        const t0 = now();
        (function wait() {
            if (atTop() || now() - t0 > 1600) { lock(300); fn(); } else requestAnimationFrame(wait);
        })();
    }

    d.querySelectorAll('[data-dive]').forEach((el) => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            whenAtTop(() => dive(0, e.detail === 0));
        });
    });
    d.querySelectorAll('[data-open]').forEach((el) => {
        el.addEventListener('click', (e) => {
            const i = Number(el.dataset.open);
            whenAtTop(() => (mode === 'cases' ? show(i) : dive(i, e.detail === 0)));
        });
    });
    d.querySelectorAll('[data-studio]').forEach((el) => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            whenAtTop(() => { if (mode === 'cases') exit(); });
            if (history.replaceState) history.replaceState(null, '', location.pathname);
        });
    });
    prevBtn.addEventListener('click', prev);
    nextBtn.addEventListener('click', next);
    dots.forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.go))));
    d.querySelector('[data-release]').addEventListener('click', (e) => {
        if (idx < N - 1) { e.preventDefault(); next(); }
    });

    /* ---------- Badge: hover / tap swing ---------- */
    const badge = d.querySelector('[data-badge]');
    if (badge) {
        let lastX = null;
        const swing = (dir) => {
            if (reduce.matches) return;
            badge.style.setProperty('--sw-a', `${dir * 9}deg`);
            badge.classList.remove('is-swinging');
            void badge.offsetWidth;
            badge.classList.add('is-swinging');
        };
        badge.addEventListener('pointerenter', (e) => {
            const r = badge.getBoundingClientRect();
            const dir = lastX !== null ? Math.sign(e.clientX - lastX) || 1 : (e.clientX < r.left + r.width / 2 ? -1 : 1);
            swing(-dir);
        });
        addEventListener('pointermove', (e) => { lastX = e.clientX; }, { passive: true });
        badge.addEventListener('click', (e) => { if (!e.target.closest('a')) swing(Math.random() > .5 ? 1 : -1); });
        badge.addEventListener('animationend', () => badge.classList.remove('is-swinging'));
    }

    // Smooth in-page links (kept out of CSS so keyboard focus never waits on a scroll)
    d.querySelectorAll('a[href^="#"]:not([data-studio]):not([data-dive])').forEach((a) => {
        a.addEventListener('click', (e) => {
            const id = a.getAttribute('href').slice(1);
            const el = id && d.getElementById(id);
            if (!el || a.matches('[data-release]') && idx < N - 1) return;
            e.preventDefault();
            el.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' });
            if (id === 'main') el.focus({ preventScroll: true });
            history.replaceState(null, '', '#' + id);
        });
    });

    /* ---------- Below the stage: reveals, counters, pointer light ---------- */
    const motion = !reduce.matches && 'IntersectionObserver' in window;
    if (motion) {
        d.documentElement.classList.add('fx');

        // Headings rise word by word, the footer word letter by letter
        d.querySelectorAll('main .h2').forEach((h) => {
            const words = h.textContent.trim().split(/\s+/);
            h.setAttribute('aria-label', h.textContent.trim().replace(/\s+/g, ' '));
            h.innerHTML = words.map((w, k) => `<span class="w" aria-hidden="true" style="--wi:${k}"><span>${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span></span>`).join(' ');
        });
        const fw = d.querySelector('.footer-word');
        if (fw) {
            const t = fw.textContent.trim();
            fw.setAttribute('aria-label', t);
            fw.innerHTML = [...t].map((ch, k) => `<span class="ch" aria-hidden="true" style="--ci:${k}">${ch}</span>`).join('');
        }

        const groups = '.sec-head, .svc-list, .stats, .roles, .tools, .passes, .quotes, .logos, .contact-copy';
        const singles = '.exp-main > .eyebrow, .toolkit > .h3, .clients-h, .form-ticket, .footer-row';
        d.querySelectorAll(groups).forEach((g) => {
            g.setAttribute('data-reveal', '');
            [...g.children].forEach((el, k) => el.style.setProperty('--i', k));
        });
        d.querySelectorAll(singles).forEach((el) => el.classList.add('rv'));

        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (!e.isIntersecting) return;
                e.target.classList.add('in');
                io.unobserve(e.target);
                if (e.target.matches('.stats')) countUp(e.target);
            });
        }, { rootMargin: '0px 0px -6% 0px', threshold: .08 });
        const pending = d.querySelectorAll('[data-reveal], .rv, main .h2, .footer-word');
        pending.forEach((el) => io.observe(el));
        // At the very bottom nothing can scroll further into view: show what is left
        addEventListener('scroll', () => {
            if (innerHeight + scrollY < d.documentElement.scrollHeight - 4) return;
            pending.forEach((el) => { if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); });
        }, { passive: true });

        // Passes: once hung, they swing when the pointer brushes them
        d.querySelectorAll('.pass').forEach((p) => {
            p.addEventListener('animationend', (e) => {
                if (e.animationName === 'hang') p.classList.add('hung');
                if (e.animationName === 'passSwing') p.classList.remove('is-swinging');
            });
            p.addEventListener('pointerenter', (e) => {
                if (!p.classList.contains('hung')) return;
                const r = p.getBoundingClientRect();
                p.style.setProperty('--sw-a', `${e.clientX < r.left + r.width / 2 ? -4 : 4}deg`);
                p.classList.remove('is-swinging');
                void p.offsetWidth;
                p.classList.add('is-swinging');
            });
        });

        // Pointer light on dark sections and cards
        let raf = 0;
        let last = null;
        const spot = () => {
            raf = 0;
            const { x, y, el } = last;
            const r = el.getBoundingClientRect();
            el.style.setProperty('--mx', `${x - r.left}px`);
            el.style.setProperty('--my', `${y - r.top}px`);
        };
        d.querySelectorAll('.sec-services, .sec-exp, .sec-quotes, .sec-contact, .toolkit, .quote').forEach((el) => {
            el.addEventListener('pointermove', (e) => {
                if (e.pointerType !== 'mouse') return;
                last = { x: e.clientX, y: e.clientY, el };
                spot();
            }, { passive: true });
        });
    }

    function countUp(dl) {
        dl.querySelectorAll('dd').forEach((dd, k) => {
            const node = [...dd.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
            if (!node) return;
            const m = node.textContent.trim().match(/^([\d.]+)(.*)$/);
            if (!m) return;
            const end = parseFloat(m[1]);
            const dec = (m[1].split('.')[1] || '').length;
            const t0 = performance.now() + 250 + k * 120;
            const tick = (t) => {
                const p = Math.min(1, Math.max(0, (t - t0) / 1500));
                const v = end * (1 - Math.pow(1 - p, 3));
                node.textContent = v.toFixed(dec) + m[2];
                if (p < 1) requestAnimationFrame(tick);
            };
            node.textContent = (0).toFixed(dec) + m[2];
            requestAnimationFrame(tick);
        });
    }

    /* ---------- Misc ---------- */
    d.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

    apply(0);
    setMode('hero');
})();
