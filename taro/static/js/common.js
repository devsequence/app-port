    // ===== inline SVG replace =====
    document.querySelectorAll("img.svg-convert").forEach(function(img) {
    const imgID = img.getAttribute("id");
    const imgClass = img.getAttribute("class");
    const imgURL = img.getAttribute("src");

    fetch(imgURL)
    .then(response => response.text())
    .then(data => {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(data, "image/svg+xml");
    let svg = xmlDoc.querySelector("svg");
    if (!svg) return;

    if (imgID)    svg.setAttribute("id", imgID);
    if (imgClass) svg.setAttribute("class", imgClass + " replaced-svg");
    svg.removeAttribute("xmlns:a");

    if (!svg.getAttribute("viewBox") && svg.getAttribute("height") && svg.getAttribute("width")) {
    const w = svg.getAttribute("width");
    const h = svg.getAttribute("height");
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
}

    img.parentNode.replaceChild(svg, img);
});
});

    // =========================================================
    // ГОЛОВНИЙ БЛОК (Welcome, Card select, Registration, Home)
    // =========================================================
    document.addEventListener('DOMContentLoaded', () => {
        function getScrollParent(el){
            let node = el;
            while (node && node !== document.body){
                const cs = getComputedStyle(node);
                const oy = cs.overflowY;
                const scrollable = /(auto|scroll|overlay)/.test(oy);
                if (scrollable && node.scrollHeight > node.clientHeight) return node;
                node = node.parentElement;
            }
            return document.scrollingElement || document.documentElement;
        }

// реальний top всередині конкретного скрол-контейнера
        function offsetTopWithin(el, container){
            let y = 0, node = el;
            while (node && node !== container){
                y += node.offsetTop;
                node = node.offsetParent;
            }
            return y;
        }

// розумний скрол з урахуванням фіксованого .header
        function smartScrollTo(target){
            if (!target) return;
            const header = document.querySelector('.header');
            const headerIsFixed = header && ['fixed','sticky'].includes(getComputedStyle(header).position);
            const headerH = headerIsFixed ? header.offsetHeight : 0;
            const pad = 12;

            const sc = getScrollParent(target);
            if (sc === document.scrollingElement || sc === document.documentElement){
                const y = target.getBoundingClientRect().top + window.scrollY - (headerH + pad);
                window.scrollTo({ top: y, behavior: 'smooth' });
            } else {
                const y = offsetTopWithin(target, sc) - (headerH + pad);
                sc.scrollTo({ top: y, behavior: 'smooth' });
            }
        }
        (function initNextCardAndHome(){
            const $  = (sel, ctx = document) => (ctx && ctx.querySelector) ? ctx.querySelector(sel) : null;
            const $$ = (sel, ctx = document) => (ctx && ctx.querySelectorAll) ? Array.from(ctx.querySelectorAll(sel)) : [];

            // застосувати стани для cart-result (активна + сусіди зліва/справа, інші — off)
            function applyCartState(res, idx){
                const items = $$('.cart-result__item', res);
                const N = items.length;
                if (!N) return;

                const L = (idx - 1 + N) % N;
                const R = (idx + 1) % N;

                items.forEach(it => it.classList.remove('active','_left','_right','_off'));

                items.forEach((it,i)=>{
                    if (i === idx) it.classList.add('active');
                    else if (i === L) it.classList.add('_left');
                    else if (i === R) it.classList.add('_right');
                    else it.classList.add('_off');     // опційно ховаємо далекі картки
                });

                res.dataset.idx = String(idx);
                requestAnimationFrame(()=> smartScrollTo(res));


            }

            // ініт усіх cart-result при завантаженні (нормалізуємо класи)
            function bootAllResults(){
                $$('.cart-result').forEach(res=>{
                    const items = $$('.cart-result__item', res);
                    if (!items.length) return;
                    let idx = items.findIndex(i => i.classList.contains('active'));
                    if (idx < 0) idx = 0;
                    applyCartState(res, idx);
                });
            }
            bootAllResults();

            // плавний скрол точно до верху блоку cart-result
            function scrollToCart(res){
                const top = res.getBoundingClientRect().top + window.scrollY - 12;
                window.scrollTo({ top, behavior: 'smooth' });
            }

            // делегування кліків
            document.addEventListener('click', (e)=>{
                // 1) наступна карта (по колу)
                const nextBtn = e.target.closest('[data-step="next-card"]');
                if (nextBtn){
                    const res = nextBtn.closest('.information-item')?.querySelector('.cart-result');
                    if (!res) return;
                    const items = $$('.cart-result__item', res);
                    if (!items.length) return;

                    let curIdx = parseInt(res.dataset.idx ?? '-1', 10);
                    if (isNaN(curIdx) || curIdx < 0){
                        const found = items.findIndex(i => i.classList.contains('active'));
                        curIdx = found > -1 ? found : 0;
                    }

                    const nextIdx = (curIdx + 1) % items.length; // ⬅️ по колу
                    applyCartState(res, nextIdx);
                    scrollToCart(res);
                    return;
                }

                // 2) повернення "Сделать новый" → Home
                const homeBtn = e.target.closest('[data-step="home"]');
                if (homeBtn){
                    const home = document.querySelector('.home[data-step="step-4"]');
                    const info = document.querySelector('.information');
                    if (home && info){
                        info.classList.remove('active');
                        home.classList.add('active');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                    return;
                }
            });
        })();
    // helpers
    const $  = (sel, ctx = document) => (ctx && ctx.querySelector) ? ctx.querySelector(sel) : null;
    const $$ = (sel, ctx = document) => (ctx && ctx.querySelectorAll) ? Array.from(ctx.querySelectorAll(sel)) : [];

    // верхній рівень секцій
    const sections = $$('.page-content > [data-step]');
    const showSectionByKey = (key) => {
    if (!sections.length) return;
    sections.forEach(s => s.classList.toggle('active', s.dataset.step === key));
};
    if (sections.length && !sections.some(s => s.classList.contains('active'))) {
    sections[0].classList.add('active');
}

    // STEP 1 — Welcome
    (function initWelcome(){
    const wrap = $('.welcome-wrap[data-step="step-1"]');
    if (!wrap) return;
    const items = $$('.welcome-item', wrap);
    const prev  = $('.welcome-nav.top-nav .prev', wrap);
    const skip  = $('.welcome-nav.top-nav .skip', wrap);

    const aIdx = () => items.findIndex(el => el.classList.contains('active'));
    const setA = (i) => items.forEach((el,ii)=> el.classList.toggle('active', ii===i));
    if (aIdx() === -1 && items.length) setA(0);

    const next = () => { const i=aIdx(); if (i < items.length - 1) setA(i+1); else showSectionByKey('step-2'); };
    const prevFn = () => { const i=aIdx(); if (i>0) setA(i-1); };

    items.forEach(item => {
    const btn = $('.button .btn-primary', item);
    if (btn) btn.addEventListener('click', next);
});
    if (prev) prev.addEventListener('click', prevFn);
    if (skip) skip.addEventListener('click', () => showSectionByKey('step-2'));
})();

    // STEP 2 — Вибір колоди
    (function initCardSelect(){
    const card = $('.card[data-step="step-2"]');
    if (!card) return;
    $$('.card-item', card).forEach(ci=> ci.addEventListener('click', ()=> showSectionByKey('step-3')));
})();

    // STEP 3 — Реєстрація
    (function initRegistration(){
    const reg = $('.registration[data-step="step-3"]') || $('.registration[data-step="step-1"]');
    if (!reg) return;

    const items = $$('.registration-item', reg);
    const prev  = $('.registration-nav.top-nav .prev', reg);
    const save  = $('.registration-dots .btn-primary', reg);
    const dots  = $$('.registration-dots li', reg);

    const aIdx = () => items.findIndex(el => el.classList.contains('active'));
    const setA = (i) => items.forEach((el,ii)=> el.classList.toggle('active', ii===i));
    const setDots = (i) => dots.forEach((d,ii)=> d.classList.toggle('active', ii===i));

    if (aIdx() === -1 && items.length) setA(0);
    setDots(Math.max(0, aIdx()));

    const next = () => {
    const i = aIdx();
    if (i < items.length - 1) { setA(i+1); setDots(i+1); }
    else if ($('.home[data-step="step-4"]')) showSectionByKey('step-4');
};
    const prevFn = () => {
    const i = aIdx();
    if (i > 0) { setA(i-1); setDots(i-1); }
    else if ($('.card[data-step="step-2"]')) showSectionByKey('step-2');
};

    if (save) save.addEventListener('click', next);
    if (prev) prev.addEventListener('click', prevFn);
    $$('.input', reg).forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); next(); } }));
})();

    // STEP 4 — Home (верхній слайдер + сервіс-флоу)
    (function initHome(){
    const home = $('.home[data-step="step-4"]');
    if (!home) return;

    // Верхній слайдер
    (function initTopSlider(){
    const root = $('.slider', home);
    if (!root) return;
    const track = $('.slider-list', root);
    const slides = $$('.slide', track);
    const dotsUl = $('.slider-pagination', root);
    if (!track || !slides.length || !dotsUl) return;

    dotsUl.innerHTML = '';
    slides.forEach((_,i)=>{
    const li = document.createElement('li');
    if (i===0) li.classList.add('active');
    li.setAttribute('role','button');
    li.setAttribute('aria-label', `Go to slide ${i+1}`);
    dotsUl.appendChild(li);
});
    const dots = Array.from(dotsUl.children);

    track.style.display='flex';
    track.style.transition='transform .45s ease';
    track.style.willChange='transform';
    slides.forEach(s=>{ s.style.flex='0 0 100%'; s.style.width='100%'; });

    let idx=0;
    const go = (i)=>{ idx=(i+slides.length)%slides.length; track.style.transform=`translateX(${-idx*100}%)`; dots.forEach((d,di)=>d.classList.toggle('active', di===idx)); };
    const next = ()=>go(idx+1);
    const prev = ()=>go(idx-1);

    dots.forEach((d,di)=> d.addEventListener('click', ()=> go(di)));
    root.setAttribute('tabindex','0');
    root.addEventListener('keydown', e=>{ if(e.key==='ArrowRight') next(); if(e.key==='ArrowLeft') prev(); });

    let sx=0,dx=0,touching=false;
    root.addEventListener('touchstart', e=>{ if(!e.touches.length) return; touching=true; sx=e.touches[0].clientX; dx=0; }, {passive:true});
    root.addEventListener('touchmove',  e=>{ if(!touching||!e.touches.length) return; dx=e.touches[0].clientX-sx; }, {passive:true});
    root.addEventListener('touchend',   ()=>{ if(!touching) return; touching=false; if(Math.abs(dx)>50){ if(dx<0) next(); else prev(); } dx=0; }, {passive:true});
    go(0);
})();

    // CLICK по сервісах → .information
    const info = document.querySelector('.information');
    const serviceItems = $$('.service .service-item', home);
    if (serviceItems.length && info) {
    const wraps = $$('.information-wrap', info);

    const showWrapForService = (serviceKey) => {
    info.classList.add('active');
    home.classList.remove('active');
    wraps.forEach(w => w.classList.remove('active'));
    const target = wraps.find(w => w.dataset.stepInformation === serviceKey);
    if (target) {
    target.classList.add('active');
    const items = $$('.information-item', target);
    items.forEach((it,i)=> it.classList.toggle('active', i===0));
    if (serviceKey === 'service-1') initService1Carousel(target);
}
    const top = info.getBoundingClientRect().top + window.scrollY - 12;
    window.scrollTo({ top, behavior: 'smooth' });
};

    serviceItems.forEach(si=>{
    si.addEventListener('click', ()=>{
    const key = si.dataset.stepService;
    if (!key) return;
    serviceItems.forEach(s => s.classList.toggle('active', s === si));
    showWrapForService(key);
});
});

    // делегування кнопок "Следующий шаг"
    info.addEventListener('click', (e)=>{
    const btn = e.target.closest('.button .btn-primary');
    if (!btn) return;

    const currentItem = e.target.closest('.information-item');
    const activeWrap  = e.target.closest('.information-wrap');
    if (!currentItem || !activeWrap) return;

    const stepKey = currentItem.dataset.stepInformation || '';
    if (stepKey === 'service-1-3') return;

    const items = Array.from(activeWrap.querySelectorAll('.information-item'));
    const idx   = items.indexOf(currentItem);
    if (idx > -1 && idx < items.length - 1) {
    items.forEach((it,i)=> it.classList.toggle('active', i===idx+1));
    const nextItem = items[idx+1];
    if (nextItem && nextItem.dataset.stepInformation === 'service-1-3') {
    initService1Carousel(activeWrap);
}
} else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
});
}
})();

    // =========================================================
    // SERVICE-1 — логіка (кількість → питання → карусель)
    // =========================================================
    function initService1Carousel(wrapRoot){
    const info = $('.information');
    if (!info) return;

    const wrap = wrapRoot || $('.information-wrap[data-step-information="service-1"]', info);
    if (!wrap) return;

    // 1) кількість карт
    const step1 = $('[data-step-information="service-1-1"]', wrap);
    if (step1) {
    const nextBtn = $('.btn-primary', step1);
    if (nextBtn && !nextBtn._boundService1_1){
    nextBtn._boundService1_1 = true;
    nextBtn.addEventListener('click', ()=>{
    const group  = wrap.querySelector('[data-cards-count]');
    const radios = group ? Array.from(group.querySelectorAll('input[type="radio"]')) : [];
    const checked = radios.find(r=>r.checked);
    const desired = checked ? parseInt(checked.value,10) : 3;

    wrap.dataset.desired    = String(desired);
    wrap.dataset.picked     = '0';
    wrap.dataset.pickedKeys = '[]';
    goNextItem(wrap, step1);
});
}
}

    // 2) питання → до вибору карт
    const step2 = $('[data-step-information="service-1-2"]', wrap);
    if (step2) {
    const nextBtn = $('.btn-primary', step2);
    if (nextBtn && !nextBtn._boundService1_2){
    nextBtn._boundService1_2 = true;
    nextBtn.addEventListener('click', ()=>{
    wrap.dataset.picked = '0';
    wrap.dataset.pickedKeys = '[]';
    const s3 = $('[data-step-information="service-1-3"]', wrap);
    if (s3){
    s3.dataset.start = 'center';
    const counter  = $('.info-cart__title span', s3);
    const chosenUl = $('.info-cart__list', s3);
    const desired  = parseInt(wrap.dataset.desired || '3', 10);
    if (counter) counter.textContent = `0/${desired}`;
    if (chosenUl) chosenUl.innerHTML = '';
    $$('.slider-card-item', s3).forEach(el => el.classList.remove('picked','active'));
    setupCarouselS3(s3, wrap);
}
    goNextItem(wrap, step2);
});
}
}

    // 3) якщо вже на кроці 1-3 — ініціалізуємо карусель
    const step3 = $('[data-step-information="service-1-3"]', wrap);
    if (step3) setupCarouselS3(step3, wrap);

    function goNextItem(localWrap, currentItem){
    const items = $$('.information-item', localWrap);
    const idx = items.indexOf(currentItem);
    if (idx > -1 && idx < items.length-1){
    items.forEach((el,i)=> el.classList.toggle('active', i===idx+1));
    const top = localWrap.getBoundingClientRect().top + window.scrollY - 12;
    window.scrollTo({ top, behavior: 'smooth' });
}
}
}

    // ===== Карусель у service-1-3 =====
    function setupCarouselS3(step3El, wrap){
    let track = step3El.querySelector('.slider-card-list');
    let viewport = step3El.querySelector('.slider-card');
    let items = Array.from(step3El.querySelectorAll('.slider-card-item'));
    const counter = step3El.querySelector('.info-cart__title span');
    const chosenUl = step3El.querySelector('.info-cart__list');
    if (!track || !items.length || !counter || !chosenUl) return;
    if (!viewport) viewport = track.parentElement;

    // --- лічильники/стан (без раннього return)
    const desired = parseInt(wrap.dataset.desired || '3', 10);
    let picked    = parseInt(wrap.dataset.picked  || '0', 10);
    counter.textContent = `${picked}/${desired}`;

    // помічники
    const N = items.length;
    const norm = (i)=> ((i % N) + N) % N;

    // стартовий індекс
    const wantCenter = (step3El.dataset.start === 'center') || (wrap.dataset.start === 'center');
    const preActive = items.findIndex(el => el.classList.contains('active'));
    let idx;
    if (preActive >= 0) {
    idx = norm(preActive);
} else if (wantCenter) {
    idx = Math.floor(N / 2);
} else {
    const startFrom1 = parseInt(wrap.dataset.start || '1', 10);
    idx = norm((startFrom1|0) - 1);
}

    // layout
    track.style.display = 'flex';
    track.style.willChange = 'transform';
    track.style.transition = 'none'; // перший точний рендер — без анімації
    track.style.pointerEvents = 'auto';
    viewport.style.pointerEvents = 'auto';

    const itemWidth = ()=>{
    const a = items[0];
    if (!a) return 100;
    const r1 = a.getBoundingClientRect();
    if (items[1]){
    const r2 = items[1].getBoundingClientRect();
    return (r2.left - r1.left) || r1.width;
}
    return r1.width;
};

    const render = (noAnim=false)=>{
    const w = itemWidth();
    const half = (viewport.clientWidth || w)/2 - w/2;
    if (noAnim) track.style.transition = 'none';
    track.style.transform = `translateX(${half - idx*w}px)`;
    items.forEach((el,i)=> el.classList.toggle('active', i === idx));
    track.dataset.idx = String(idx);
    if (noAnim){
    requestAnimationFrame(()=> { track.style.transition = 'transform .32s ease'; });
}
};

    const go = (i, {noAnim=false}={})=>{ idx = norm(i); render(noAnim); };

    // стартовий точний рендер
    const waitImages = (root)=>{
    const imgs = Array.from(root.querySelectorAll('img'));
    if (!imgs.length) return Promise.resolve();
    return Promise.all(imgs.map(img => img.complete ? Promise.resolve() :
    new Promise(res => img.addEventListener('load', res, {once:true}))));
};
    const startExact = ()=>{
    counter.textContent = `${picked}/${desired}`;
    requestAnimationFrame(()=> requestAnimationFrame(()=> { go(idx, {noAnim:true}); }));
};
    waitImages(step3El).then(startExact); startExact();

    // ---- ensure rebind (зняти попередні слухачі, якщо були)
    if (viewport.__s3_unbind) { viewport.__s3_unbind(); viewport.__s3_unbind = null; }

    // ---- Swipe / Drag handlers (іменовані, щоб мати змогу зняти)
    let dragging=false, sx=0, sy=0, dx=0, dy=0, moved=false;
    const THRESH_X = 40;

    const startDrag = (x,y)=>{ dragging = true; sx=x; sy=y; dx=0; dy=0; moved=false; track.style.transition='none'; };
    const moveDrag  = (x,y, rawEvent)=>{
    if (!dragging) return;
    dx = x - sx; dy = y - sy;
    if (Math.abs(dx) > 3) moved = true;
    if (rawEvent && rawEvent.cancelable && Math.abs(dx) > Math.abs(dy)) rawEvent.preventDefault();
    const w = itemWidth();
    const half = (viewport.clientWidth || w)/2 - w/2;
    track.style.transform = `translateX(${half - idx*w + dx}px)`;
};
    const endDrag = ()=>{
    if (!dragging) return;
    dragging=false;
    track.style.transition='transform .32s ease';
    if (Math.abs(dx) > THRESH_X){
    const dir = dx < 0 ? 1 : -1;
    const atEdge = (idx === 0 && dir === -1) || (idx === N-1 && dir === 1);
    go(idx + dir, {noAnim: atEdge});
} else {
    render();
}
    dx=dy=0;
};

    // pointer
    const onPD = (e)=>{ startDrag(e.clientX, e.clientY); };
    const onPM = (e)=>{ if (dragging) moveDrag(e.clientX, e.clientY, e); };
    const onPU = ()=> endDrag();

    // touch
    const onTS = (e)=>{ if (!e.touches.length) return; viewport.style.touchAction='pan-y'; startDrag(e.touches[0].clientX, e.touches[0].clientY); };
    const onTM = (e)=>{ if (!e.touches.length) return; moveDrag(e.touches[0].clientX, e.touches[0].clientY, e); };
    const onTE = ()=> endDrag();

    // mouse
    const onMD = (e)=>{ startDrag(e.clientX, e.clientY); e.preventDefault(); };
    const onMM = (e)=>{ if (dragging) moveDrag(e.clientX, e.clientY); };
    const onMU = ()=> endDrag();

    const hasPE = 'onpointerdown' in window;
    if (hasPE){
    viewport.style.touchAction = 'pan-y';
    viewport.addEventListener('pointerdown', onPD);
    window.addEventListener('pointermove', onPM);
    window.addEventListener('pointerup', onPU);
    window.addEventListener('pointercancel', onPU);
} else {
    viewport.addEventListener('touchstart', onTS, {passive:true});
    viewport.addEventListener('touchmove', onTM, {passive:false});
    viewport.addEventListener('touchend', onTE, {passive:true});
    viewport.addEventListener('mousedown', onMD);
    window.addEventListener('mousemove', onMM);
    window.addEventListener('mouseup', onMU);
}

    // click (вибір центральної карти)
    track.addEventListener('click', (e)=>{
    if (dragging || moved) return;
    const card = e.target.closest('.slider-card-item');
    if (!card) return;
    const clicked = items.indexOf(card);

    if (clicked !== idx){
    const delta = clicked - idx;
    const alt = delta > 0 ? delta - N : delta + N;
    const step = Math.abs(delta) <= Math.abs(alt) ? delta : alt;
    go(idx + step);
    return;
}

    // логіка pick (як у тебе)
    let pickedKeys = [];
    try { pickedKeys = JSON.parse(wrap.dataset.pickedKeys || '[]'); } catch(_){}
    const isPickedKey = k => pickedKeys.includes(k);

    const key = card.dataset.cardFront;
    if (!key || isPickedKey(key) || picked >= desired) return;

    card.classList.add('picked');
    picked += 1;
    pickedKeys.push(key);
    wrap.dataset.picked     = String(picked);
    wrap.dataset.pickedKeys = JSON.stringify(pickedKeys);
    counter.textContent     = `${picked}/${desired}`;

    const img = document.createElement('img');
    img.src = `../static/images/${key}.png`;
    img.alt = key;
    chosenUl.appendChild(img);

    if (picked < desired){
    let step = 1, tries = 0;
    while (tries < N){
    const candidate = norm(idx + step);
    const k = items[candidate].dataset.cardFront;
    if (!isPickedKey(k)){ go(candidate); break; }
    step += 1; tries += 1;
}
} else {
    const allItems = Array.from(wrap.querySelectorAll('.information-item'));
    const curIdx = allItems.indexOf(step3El);
    if (curIdx > -1 && curIdx < allItems.length-1){
    allItems.forEach((it,i)=> it.classList.toggle('active', i === curIdx+1));
    const top = wrap.getBoundingClientRect().top + window.scrollY - 12;
    window.scrollTo({ top, behavior: 'smooth' });
}
}
});

    // збереження unbind щоб при ре-ініті знімати слухачі
    viewport.__s3_unbind = () => {
    if ('onpointerdown' in window) {
    viewport.removeEventListener('pointerdown', onPD);
    window.removeEventListener('pointermove', onPM);
    window.removeEventListener('pointerup', onPU);
    window.removeEventListener('pointercancel', onPU);
} else {
    viewport.removeEventListener('touchstart', onTS);
    viewport.removeEventListener('touchmove', onTM);
    viewport.removeEventListener('touchend', onTE);
    viewport.removeEventListener('mousedown', onMD);
    window.removeEventListener('mousemove', onMM);
    window.removeEventListener('mouseup', onMU);
}
};

    // guard на випадок обнулення стилів
    if (!track.dataset.guard) {
    track.dataset.guard = '1';
    const guard = new MutationObserver(() => {
    if (!track.style.display)    track.style.display    = 'flex';
    if (!track.style.willChange) track.style.willChange = 'transform';
    if (!track.style.transition) track.style.transition = 'transform .32s ease';
    if (!track.style.transform)  render(true);
});
    guard.observe(track, { attributes: true, attributeFilter: ['style'] });
}

    // адаптації
    const ro = new ResizeObserver(()=> render(true));
    ro.observe(viewport);
    window.addEventListener('resize', ()=> render(true));
}

    // === export to global for external callers (shuffle re-init etc.) ===
    window.__lustrai = Object.assign(window.__lustrai || {}, {
    setupCarouselS3,
    initService1Carousel,
    goToCenter(step3El, wrap){
    if (!step3El) step3El = document.querySelector('[data-step-information="service-1-3"]');
    const w = wrap || step3El.closest('.information-wrap');
    if (step3El && w) {
    step3El.dataset.start = 'center';
    const track = step3El.querySelector('.slider-card-list');
    if (track) track.dataset.inited = '0';
    setupCarouselS3(step3El, w);
}
}
});

    // =========================================================
    // ПРОФІЛЬ / ПАНЕЛІ НАЛАШТУВАНЬ
    // =========================================================
    (function initProfilePanels(){
    const profile    = $('.profile');
    const headerPrev = $('.header .prev');
    const panels     = $$('[data-setting]');

    const anyPanelActive = () => panels.some(p => p.classList.contains('active'));

    function openPanel(key){
    panels.forEach(p => p.classList.remove('active'));
    const target = panels.find(p => p.dataset.setting === key);
    if (!target) return;
    target.classList.add('active');
    if (profile) profile.classList.remove('active');
    const top = target.getBoundingClientRect().top + window.scrollY - 12;
    window.scrollTo({ top, behavior: 'smooth' });
}

    function backToProfile(){
    panels.forEach(p => p.classList.remove('active'));
    if (profile) profile.classList.add('active');
    const top = profile ? (profile.getBoundingClientRect().top + window.scrollY - 12) : 0;
    window.scrollTo({ top, behavior: 'smooth' });
}

    if (profile){
    profile.addEventListener('click', (e) => {
    const li = e.target.closest('li[data-profile]');
    if (!li) return;
    const key = li.dataset.profile;
    if (key) openPanel(key);
});
}

    panels.forEach(panel => {
    const saveBtn = $('.btn-primary[type="button"], .btn-primary', panel);
    if (saveBtn){
    saveBtn.addEventListener('click', () => { backToProfile(); });
}
});

    if (headerPrev){
    headerPrev.addEventListener('click', (e) => {
    if (anyPanelActive()){
    e.preventDefault();
    backToProfile();
}
});
}

    document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && anyPanelActive()){
    backToProfile();
}
});
})();

}); // end DOMContentLoaded (головний блок)

    // =========================================================
    // СВІЧКИ (активація полум’я при .information-item.active)
    // =========================================================
    const randomizeFlame = (flame) => {
    flame.style.animationDuration = (0.9 + Math.random()*0.7).toFixed(2) + 's';
    flame.style.animationDelay    = (-Math.random()*1.2).toFixed(2) + 's';
};
    const activateCandles = (root) => {
    root.querySelectorAll('#candle .flame').forEach(f => { f.classList.add('active'); randomizeFlame(f); });
};
    const deactivateCandles = (root) => {
    root.querySelectorAll('#candle .flame').forEach(f => {
        f.classList.remove('active');
        f.style.animationDuration = '';
        f.style.animationDelay    = '';
    });
};
    // початково
    document.querySelectorAll('.information-item').forEach(item => {
    if (item.classList.contains('active')) activateCandles(item);
});
    // слідкуємо за класами
    const obs = new MutationObserver(muts => {
    muts.forEach(m => {
        if (m.type === 'attributes' && m.attributeName === 'class') {
            const el = m.target;
            if (el.classList.contains('information-item')) {
                if (el.classList.contains('active')) activateCandles(el);
                else deactivateCandles(el);
            }
        }
    });
});
    document.querySelectorAll('.information-item').forEach(item => {
    obs.observe(item, { attributes: true, attributeFilter: ['class'] });
});

    // =========================================================
    // КІЛЬКІСТЬ КАРТ (радіо) — унікальні name/id + синхронізація desired
    // =========================================================
    (function fixCardsCountGroups(){
    const groups = Array.from(document.querySelectorAll('.information-wrap[data-step-information="service-1"] [data-cards-count]'));
    groups.forEach((group, gi) => {
    const uid = `g${gi}-${Date.now().toString(36)}`;
    const radios = Array.from(group.querySelectorAll('input[type="radio"]'));
    radios.forEach(r => r.setAttribute('name', `cards-count-${uid}`));
    radios.forEach((r, ri) => {
    const oldId = r.id || `card-${ri+1}`;
    const newId = `${oldId}-${uid}`;
    r.id = newId;
    const lbl = group.querySelector(`label[for="${oldId}"]`);
    if (lbl) lbl.setAttribute('for', newId);
});
});
})();
    (function initCardsCount(){
    const wraps = Array.from(document.querySelectorAll('.information-wrap[data-step-information="service-1"]'));
    wraps.forEach(wrap => {
    const group  = wrap.querySelector('[data-cards-count]');
    if (!group) return;
    const radios = Array.from(group.querySelectorAll('input[type="radio"]'));

    const apply = () => {
    const checked = radios.find(r => r.checked) || radios[1] || radios[0];
    if (!checked) return;
    wrap.dataset.desired = checked.value || '3';
};
    const paint = () => {
    const checked = radios.find(r => r.checked);
    group.querySelectorAll('label[for]').forEach(l => l.setAttribute('aria-checked','false'));
    if (checked){
    const lab = group.querySelector(`label[for="${checked.id}"]`);
    if (lab) lab.setAttribute('aria-checked','true');
}
};

    if (!radios.some(r=>r.checked) && radios[1]) radios[1].checked = true;
    apply(); paint();

    group.addEventListener('change', (e)=>{ if (e.target && e.target.type === 'radio') { apply(); paint(); } });
});
})();

    // =========================================================
    // Карусель: re-init helpers
    // =========================================================
    function refreshCarouselS3(step3, wrap){
    const track = step3.querySelector('.slider-card-list');
    if (track) track.dataset.inited = '0';
    const fn = (window.__lustrai && window.__lustrai.setupCarouselS3) || window.setupCarouselS3;
    if (typeof fn === 'function') fn(step3, wrap);
}
    function hardReinitCarousel(step3, wrap){
    const track = step3.querySelector('.slider-card-list');
    if (!track) return;
    track.dataset.inited = '0';
    void track.offsetWidth;
    requestAnimationFrame(() => {
    requestAnimationFrame(() => {
    const fn = (window.__lustrai && window.__lustrai.setupCarouselS3) || window.setupCarouselS3;
    if (typeof fn === 'function') {
    fn(step3, wrap);
    void track.getBoundingClientRect();
}
});
});
}

    // =========================================================
    // Тасування карт: стопка в центрі → анімація → новий трек → ре-ініт
    // =========================================================
    (function initShuffle(){
    let lock = false;

    function mountCenteredDeck(step3, viewport, track){
    const cards = Array.from(track.querySelectorAll('.slider-card-item'));
    const deck  = document.createElement('div');
    deck.className = 'deck-center';

    cards.forEach(card => {
    card.classList.remove('active');
    card.style.removeProperty('transform');
    card.style.removeProperty('opacity');
    card.classList.add('deck-card');
    const spread = 14;
    const dx = (Math.random()*spread*2 - spread).toFixed(1);
    const dy = (Math.random()*spread*2 - spread).toFixed(1);
    const rot = (Math.random()*10 - 5).toFixed(1);
    card.style.setProperty('--dur', '.0001s');
    card.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${rot}deg)`;
    deck.appendChild(card);
});

    track.remove();

    const vpRect = viewport.getBoundingClientRect();
    viewport.style.setProperty('--stack-h', vpRect.height + 'px');
    viewport.classList.add('is-stack-mode');
    viewport.style.minHeight = `var(--stack-h)`;
    viewport.appendChild(deck);
    return { deck, cards };
}

    function rebuildTrackFromDeck(step3, viewport, deck, cards){
    const shuffled = cards.map(v => ({v, r: Math.random()})).sort((a,b)=> a.r - b.r).map(x => x.v);

    shuffled.forEach(card => {
    card.classList.remove('deck-card');
    card.style.removeProperty('--dur');
    card.style.removeProperty('transform');
    card.style.removeProperty('opacity');
});

    const newTrack = document.createElement('div');
    newTrack.className = 'slider-card-list';
    shuffled.forEach(card => newTrack.appendChild(card));

    deck.remove();
    viewport.classList.remove('is-stack-mode');
    viewport.style.removeProperty('--stack-h');

    viewport.appendChild(newTrack);
    return newTrack;
}

    document.addEventListener('click', (e)=>{
    const btn = e.target.closest('[data-shuffle]');
    if (!btn || lock) return;

    const activeWrap = document.querySelector('.information-wrap[data-step-information="service-1"].active');
    if (!activeWrap) return;

    const step3    = activeWrap.querySelector('[data-step-information="service-1-3"]');
    const viewport = step3?.querySelector('.slider-card');
    const track    = step3?.querySelector('.slider-card-list');
    if (!viewport || !track) return;

    lock = true;
    btn.classList.add('is-busy');
    btn.disabled = true;

    // 1) зібрати стопку в центрі
    const { deck, cards } = mountCenteredDeck(step3, viewport, track);

    // 2) анімація "тасування"
    requestAnimationFrame(()=>{
    cards.forEach((card, i) => {
    card.style.setProperty('--dur', '.45s');
    const dx  = (Math.random()*80 - 40).toFixed(1);
    const dy  = (Math.random()*60 - 30).toFixed(1);
    const rot = (Math.random()*50 - 25).toFixed(1);
    const delay = (i * 0.02).toFixed(2);
    card.style.transitionDelay = `${delay}s`;
    card.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${rot}deg)`;
});

    const total = 700 + cards.length*20;
    setTimeout(()=>{
    cards.forEach(c => c.style.transitionDelay = '0s');
    const newTrack = rebuildTrackFromDeck(step3, viewport, deck, cards);

    // 3) ре-ініт на новому треку, старт з центру
    step3.dataset.start = 'center';
    newTrack.dataset.inited = '0';

    if (typeof hardReinitCarousel === 'function'){
    hardReinitCarousel(step3, activeWrap);
} else if (window.__lustrai && typeof window.__lustrai.setupCarouselS3 === 'function'){
    window.__lustrai.setupCarouselS3(step3, activeWrap);
} else if (typeof setupCarouselS3 === 'function'){
    setupCarouselS3(step3, activeWrap);
}

    btn.classList.remove('is-busy');
    btn.disabled = false;
    lock = false;
}, total);
});
});
})();

    (function initBtnLike(){
        document.addEventListener('click', (e)=>{
            const btn = e.target.closest('.btn-like');
            if (!btn) return;
            btn.classList.toggle('active');
        });
    })();
    (function initBottomNav(){
        const $  = (sel, ctx = document) => (ctx && ctx.querySelector) ? ctx.querySelector(sel) : null;
        const $$ = (sel, ctx = document) => (ctx && ctx.querySelectorAll) ? Array.from(ctx.querySelectorAll(sel)) : [];

        // зберемо усі секції з атрибутом data-step або data-nav
        const allSections = $$('[data-step], [data-nav-section]');
        const showSection = (key) => {
            if (!key) return;
            allSections.forEach(s => s.classList.toggle('active',
                s.dataset.step === key || s.dataset.navSection === key
            ));
        };

        document.addEventListener('click', (e)=>{
            const link = e.target.closest('a[data-nav], a[href]');
            if (!link) return;

            const navKey = link.dataset.nav;
            if (navKey){
                e.preventDefault();
                document.querySelectorAll('ul li a').forEach(a => a.classList.remove('active'));
                link.classList.add('active');
                showSection(navKey);
            } else {
                const href = link.getAttribute('href');
                if (href && href !== '#'){
                    window.location.href = href;
                }
            }
        });
    })();