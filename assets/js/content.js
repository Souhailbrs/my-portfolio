// Observe the content itself, independently of the canvases and their render loop.
(() => {
    if (!('IntersectionObserver' in window)) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const titles = document.querySelectorAll('main .h2');
    for (const title of titles) {
        // Keep real spaces so the title still wraps and copies as ordinary text.
        const words = title.textContent.trim().split(' ');
        title.replaceChildren();
        words.forEach((word, index) => {
            const part = document.createElement('span');
            part.textContent = word;
            part.style.setProperty('--beat', index * 60 + 'ms');
            if (index) title.append(' ');
            title.append(part);
        });
        title.classList.add('typeset');
    }

    // The final number is the only accessible text. The earlier readings
    // are visual frames on a single moving strip, never live text updates.
    document.querySelectorAll('[data-count-up]').forEach((stat, index) => {
        const text = stat.firstChild;
        const value = text.textContent;
        const number = parseFloat(value);
        const counter = document.createElement('span');
        counter.className = 'counter';
        const strip = document.createElement('span');
        const frames = document.createElement('span');
        frames.setAttribute('aria-hidden', 'true');
        frames.dataset.frames = Array.from({length: 6}, (_, step) =>
            Math.round(number * step / 6) + (value.endsWith('+') ? '+' : '')
        ).join('\n');
        strip.append(frames, value);
        counter.append(strip);
        stat.style.setProperty('--beat', index * 90 + 'ms');
        text.replaceWith(counter);
    });

    const elements = document.querySelectorAll(
        'main .h2, main .lede, .svc, .stats, .roles li, .reviews, .clients-h, .logos li, ' +
        '.contact-copy .mail, .where, .socials, .form-ticket .ticket-no, .field, .form-ticket button'
    );
    const observer = new IntersectionObserver(entries => {
        // Group only siblings that entered on this frame. One-at-a-time
        // scrolling starts immediately, even on the last item of a long list.
        const beats = new Map();
        for (const {target, isIntersecting} of entries) {
            if (!isIntersecting) {
                target.classList.remove('arrived');
                continue;
            }
            const group = target.parentElement;
            const index = beats.get(group) || 0;
            target.style.setProperty('--delay', Math.min(index, 5) * 55 + 'ms');
            beats.set(group, index + 1);
            target.classList.add('arrived');
        }
    });
    function sync() {
        observer.disconnect();
        for (const element of elements) {
            element.classList.remove('arrived');
            if (!reduced.matches) observer.observe(element);
        }
    }
    reduced.addEventListener('change', sync);
    sync();
})();
