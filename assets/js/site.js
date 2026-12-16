(() => {
    const find = selector => document.querySelector(selector);
    const all = selector => [...document.querySelectorAll(selector)];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const menu = find('.menu');
    const profile = find('.profile');
    const viewer = find('[data-cases]');
    const slides = all('[data-case]');
    const dots = all('[data-go]');
    const device = find('.device');
    const previous = find('[data-prev]');
    const next = find('[data-next]');
    const clock = find('#clock');
    const localTime = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Casablanca', hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
    const tick = () => { clock.textContent = localTime.format(new Date()); };
    tick();
    setInterval(tick, 1000);
    find('[data-year]').textContent = new Date().getFullYear();

    const mast = find('.mast');
    const locationLabel = find('.location');
    const destinations = all('#navigation a, .mast .talk').map(link => ({
        link, section: find(link.hash)
    }));
    // Follow the content in view even on manual scroll, deep links and history traversal.
    let currentLink, navFrame;
    function updateNavigation() {
        navFrame = 0;
        const marker = Math.max(mast.offsetHeight + 1, innerHeight * .36);
        let current = destinations[0];
        for (const destination of destinations) {
            if (destination.section.getBoundingClientRect().top <= marker) current = destination;
        }
        mast.classList.toggle('stuck', scrollY > 12);
        if (currentLink === current.link) return;
        currentLink = current.link;
        for (const {link} of destinations) {
            if (link === currentLink) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        }
        locationLabel.textContent = currentLink.matches('#navigation a:not([href="#top"])')
            ? currentLink.textContent : '';
    }
    function requestNavigationUpdate() {
        if (!navFrame) navFrame = requestAnimationFrame(updateNavigation);
    }
    window.addEventListener('scroll', requestNavigationUpdate, {passive: true});
    window.addEventListener('resize', requestNavigationUpdate);
    window.addEventListener('pageshow', requestNavigationUpdate);
    const layoutObserver = new ResizeObserver(requestNavigationUpdate);
    destinations.forEach(({section}) => layoutObserver.observe(section));
    updateNavigation();

    function toggleMenu(open) {
        menu.setAttribute('aria-expanded', String(open));
        find('.hero').inert = open;
        find('main').inert = open;
        find('footer').inert = open;
        if (open) (find('#navigation a[aria-current]') || find('#navigation a')).focus({ preventScroll: true });
    }
    menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
    document.addEventListener('click', e => {
        if (!e.target.closest('.mast')) toggleMenu(false);
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
            toggleMenu(false);
            menu.focus();
        }
    });
    matchMedia('(max-width: 760px)').addEventListener('change', () => toggleMenu(false));
    find('.mast').addEventListener('focusout', e => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggleMenu(false);
    });

    find('[data-profile]').onclick = e => {
        e.preventDefault();
        profile.showModal();
    };
    find('.profile-close').onclick = () => profile.close();
    profile.onclick = e => {
        if (e.target === profile) profile.close();
    };

    let active = 0;
    let flight, frame = 0, progress = 0, closing = false;
    const serviceIcons = all('.svc img');
    dots.forEach((dot,i)=>{
        const icon = serviceIcons[i].cloneNode();
        icon.alt = '';
        dot.append(icon);
        dot.title = dot.getAttribute('aria-label');
    });
    function select(index) {
        const direction = Math.sign(index - active);
        active = index;
        slides.forEach((slide, i) => {
            slide.classList.toggle('is-active', i === index);
            slide.inert = i !== index;
            dots[i].setAttribute('aria-current', String(i === index));
        });
        slides[index].scrollTop = 0;
        if (viewer.open && direction && !reduced.matches) {
            for (const element of slides[index].children) {
                element.animate([
                    { opacity: .55, transform: 'translateX(' + direction * 20 + 'px)' },
                    { opacity: 1, transform: 'none' }
                ], { duration: 320, easing: 'cubic-bezier(.2,.7,.1,1)' });
            }
        }
        previous.setAttribute('aria-label', index ? 'Previous service' : 'Close preview');
        next.setAttribute('aria-label', index === slides.length - 1 ? 'Back to all services' : 'Next service');
        find('[data-count]').textContent = String(index + 1).padStart(2, '0');
        find('[data-live]').textContent = (index + 1) + ' of ' + slides.length + ', ' + slides[index].querySelector('h2').textContent;
    }

    // Drive the lens and desktop with one reversible timeline. Keep the native
    // dialog open until the camera reaches the hero so focus cannot jump early.
    function travel(destination) {
        cancelAnimationFrame(frame);
        const start = progress;
        const duration = reduced.matches ? 0 : (destination ? 1200 : 970)*Math.abs(destination-start);
        let began;
        function update(now) {
            began ??= now;
            const t = duration ? Math.min(1,(now-began)/duration) : 1;
            progress = start+(destination-start)*t;
            const lens = Math.min(1,progress/.87);
            const ui = Math.min(1,Math.max(0,(progress-.68)/.32));
            if (flight && (lens<1 || !viewer.classList.contains('landed'))) flight.seek(lens);
            viewer.classList.toggle('landed',lens>=1);
            viewer.style.setProperty('--reveal',ui*ui*(3-2*ui));
            document.body.style.setProperty('--studio-ink', Math.pow(1-Math.min(1,progress/.34),2));
            document.body.classList.toggle('is-cases',ui>0);
            if (t<1) frame=requestAnimationFrame(update);
            else if (!destination) closeNow();
        }
        frame=requestAnimationFrame(update);
    }
    function openPreview(index, fromHero) {
        if (viewer.open) return;
        closing = false;
        select(index);
        viewer.showModal();
        find('[data-close]').focus({preventScroll: true});
        if (fromHero && !reduced.matches && device.classList.contains('ready')) {
            flight=device.flight;
            viewer.classList.add('in-flight');
            document.body.classList.add('diving');
            flight.prepare();
            travel(1);
        } else {
            viewer.style.setProperty('--reveal',1);
            document.body.classList.add('is-cases');
        }
    }
    function closeNow() {
        cancelAnimationFrame(frame);
        flight?.finish();
        flight=null;
        progress=0;
        viewer.classList.remove('landed','in-flight');
        viewer.style.removeProperty('--reveal');
        document.body.style.removeProperty('--studio-ink');
        document.body.classList.remove('is-cases', 'diving');
        viewer.close();
    }
    function dismiss() {
        if (closing) return;
        closing=true;
        if (flight && !reduced.matches) travel(0);
        else closeNow();
    }
    viewer.oncancel=e=>{ e.preventDefault(); dismiss(); };
    device.querySelector('canvas').addEventListener('webglcontextlost',()=>{
        if (flight) closeNow();
    });
    find('[data-close]').onclick = dismiss;
    all('[data-dive]').forEach(el => el.onclick = e => {
        e.preventDefault();
        openPreview(0, true);
    });
    all('[data-open]').forEach((button, i) => {
        button.setAttribute('aria-label', 'Preview ' + slides[i].querySelector('h2').textContent);
        button.onclick = () => openPreview(i, false);
    });
    dots.forEach((button, i) => button.onclick = () => select(i));
    previous.onclick = () => active ? select(active - 1) : dismiss();
    next.onclick = () => active < slides.length - 1 ? select(active + 1) : find('[data-release]').click();
    viewer.onkeydown = e => {
        const slide = slides[active];
        if (['ArrowUp', 'ArrowDown'].includes(e.key) && slide.scrollHeight > slide.clientHeight) {
            e.preventDefault();
            slide.scrollBy({top: e.key === 'ArrowDown' ? 64 : -64});
            return;
        }
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            if (!e.repeat) (['ArrowLeft', 'ArrowUp'].includes(e.key) ? previous : next).click();
        }
    };
    let startX;
    viewer.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, {passive: true});
    viewer.addEventListener('touchend', e => {
        const delta = e.changedTouches[0].clientX - startX;
        if (Math.abs(delta) > 60) (delta < 0 ? next : previous).click();
    }, {passive: true});

    // The review stack stays readable as a list if scripting is unavailable.
    const quotes = all('.quote');
    const controls = find('.review-nav');
    const reviewStack = find('.quotes');
    let current = 0;
    function review(step) {
        current=(current+step+quotes.length)%quotes.length;
        quotes.forEach((quote,i)=>{
            const depth=(i-current+quotes.length)%quotes.length;
            quote.style.setProperty('--depth',depth);
            quote.style.zIndex=quotes.length-depth;
            quote.inert=depth!==0;
            quote.setAttribute('aria-hidden',String(depth!==0));
        });
        if(step && !reduced.matches){
            quotes[current].animate([
                {transform:'translate3d('+step*30+'px,16px,-80px) rotateY('+step*9+'deg)',opacity:.35},
                {transform:'none',opacity:1}
            ], {duration:450,easing:'cubic-bezier(.18,.8,.22,1)'});
        }
        controls.querySelector('span').textContent = (current+1)+' / '+quotes.length;
    }
    reviewStack.classList.add('stacked');
    controls.hidden=false;
    controls.firstElementChild.onclick=()=>review(-1);
    controls.lastElementChild.onclick=()=>review(1);
    review(0);
    let reviewX;
    reviewStack.addEventListener('touchstart',e=>{reviewX=e.touches[0].clientX},{passive:true});
    reviewStack.addEventListener('touchend',e=>{
        const dx=e.changedTouches[0].clientX-reviewX;
        if(Math.abs(dx)>55) review(dx<0?1:-1);
    },{passive:true});

    const medals = all('.pass');
    // Release each lanyard from its clip once the top of the pass is visible.
    // Rearm it only when scrolling back past the entire card.
    const clips = new IntersectionObserver(entries => {
        for (const {target,intersectionRatio,boundingClientRect} of entries) {
            if (intersectionRatio >= .14) target.classList.add('released');
            else if (boundingClientRect.top >= innerHeight) target.classList.remove('released');
        }
    },{threshold:[0,.14]});
    medals.forEach((pass,i)=>{
        pass.style.setProperty('--swing',[-5,3,-3,5][i]+'deg');
        pass.style.setProperty('--delay',i*65+'ms');
        clips.observe(pass);
        const seal=document.createElement('span');
        seal.className='seal';
        seal.setAttribute('aria-hidden','true');
        seal.append(pass.querySelector('img').cloneNode());
        pass.insertBefore(seal,pass.querySelector('.pass-code'));
        pass.addEventListener('pointermove',e=>{
            if(reduced.matches || e.pointerType!=='mouse') return;
            const r=pass.getBoundingClientRect();
            const u=(e.clientX-r.left)/r.width;
            pass.style.setProperty('--turn',(u-.5)*24+'deg');
            pass.style.setProperty('--shine',100*u+'%');
        });
        pass.addEventListener('pointerleave',()=>{
            pass.style.removeProperty('--turn');
            pass.style.removeProperty('--shine');
        });
    });

    // Only the decorative, aria-hidden wordmark is split into individual letters.
    const signature=find('.footer-word');
    const letters=Array.from(signature.firstChild.textContent,letter=>{
        const glyph=document.createElement('i');
        glyph.textContent=letter;
        return glyph;
    });
    signature.firstChild.replaceWith(...letters);
    [...signature.children].forEach((glyph,i)=>glyph.style.setProperty('--start',i*4+'%'));

    // Keep page scrolling native, including on trackpads and touchscreens.
    all('a[href^="#"]:not([data-dive]):not([data-profile])').forEach(link => {
        link.addEventListener('click', () => {
            toggleMenu(false);
            if (profile.open) profile.close();
            if (viewer.open) closeNow();
        });
    });
})();
