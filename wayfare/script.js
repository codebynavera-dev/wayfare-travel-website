/*!
 * Wayfare — Travel & Tourism Studio
 * Vanilla JS, modular, no dependencies.
 * Each feature is an isolated init function called once on DOMContentLoaded.
 */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ */
  /* Utilities                                                          */
  /* ------------------------------------------------------------------ */
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  function debounce(fn, wait) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  function showToast(message, duration = 3200) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('is-visible'), duration);
  }

  /* ------------------------------------------------------------------ */
  /* Loader                                                             */
  /* ------------------------------------------------------------------ */
  function initLoader() {
    const loader = $('#loader');
    if (!loader) return;
    const hide = () => loader.classList.add('is-hidden');
    if (document.readyState === 'complete') {
      setTimeout(hide, 300);
    } else {
      window.addEventListener('load', () => setTimeout(hide, 300));
    }
    // Safety net: never let the loader block the page for more than 3s.
    setTimeout(hide, 3000);
  }

  /* ------------------------------------------------------------------ */
  /* Scroll progress bar                                                */
  /* ------------------------------------------------------------------ */
  function initScrollProgress() {
    const bar = $('#progressBar');
    if (!bar) return;
    const update = () => {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop;
      const height = doc.scrollHeight - doc.clientHeight;
      const pct = height > 0 ? (scrollTop / height) * 100 : 0;
      bar.style.width = pct + '%';
    };
    document.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', debounce(update, 150));
    update();
  }

  /* ------------------------------------------------------------------ */
  /* Sticky header                                                      */
  /* ------------------------------------------------------------------ */
  function initHeader() {
    const header = $('#header');
    if (!header) return;
    const update = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    document.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------ */
  /* Mobile navigation                                                  */
  /* ------------------------------------------------------------------ */
  function initMobileNav() {
    const toggle = $('#navToggle');
    const menu = $('#mobileNav');
    if (!toggle || !menu) return;

    const close = () => {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      menu.classList.remove('is-open');
      menu.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('nav-open');
    };
    const open = () => {
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
      menu.classList.add('is-open');
      menu.setAttribute('aria-hidden', 'false');
      document.body.classList.add('nav-open');
    };

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      isOpen ? close() : open();
    });

    $$('#mobileNav a').forEach((link) => link.addEventListener('click', close));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Smooth anchor scrolling with header offset                         */
  /* ------------------------------------------------------------------ */
  function initSmoothAnchors() {
    const header = $('#header');
    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        const offset = (header ? header.offsetHeight : 0) + 12;
        const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Scroll reveal (IntersectionObserver based)                         */
  /* ------------------------------------------------------------------ */
  function initScrollReveal() {
    const items = $$('[data-reveal]');
    if (!items.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------ */
  /* Animated number counters                                           */
  /* ------------------------------------------------------------------ */
  function initCounters() {
    const counters = $$('[data-counter]');
    if (!counters.length) return;

    function animate(el) {
      const target = parseFloat(el.getAttribute('data-target'));
      const decimals = parseInt(el.getAttribute('data-decimal') || '0', 10);
      if (prefersReducedMotion) {
        el.textContent = target.toFixed(decimals);
        return;
      }
      const duration = 1600;
      const start = performance.now();
      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
        const value = target * eased;
        el.textContent = value.toFixed(decimals);
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target.toFixed(decimals);
      }
      requestAnimationFrame(tick);
    }

    if (!('IntersectionObserver' in window)) {
      counters.forEach(animate);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------ */
  /* Portfolio filtering                                                */
  /* ------------------------------------------------------------------ */
  function initPortfolioFilter() {
    const buttons = $$('.filter-btn');
    const cards = $$('.journey-card');
    const empty = $('#portfolioEmpty');
    if (!buttons.length || !cards.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');

        const filter = btn.getAttribute('data-filter');
        let visibleCount = 0;
        cards.forEach((card) => {
          const cats = (card.getAttribute('data-category') || '').split(' ');
          const match = filter === 'all' || cats.includes(filter);
          card.classList.toggle('is-filtered-out', !match);
          if (match) visibleCount++;
        });
        if (empty) empty.hidden = visibleCount !== 0;
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Testimonial slider                                                 */
  /* ------------------------------------------------------------------ */
  function initTestimonialSlider() {
    const track = $('#testimonialTrack');
    const dotsWrap = $('#testimonialDots');
    const prevBtn = $('#testimonialPrev');
    const nextBtn = $('#testimonialNext');
    if (!track || !dotsWrap) return;

    const slides = $$('.testimonial', track);
    let index = 0;
    let autoplayTimer;

    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
      if (i === 0) dot.classList.add('is-active');
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    });
    const dots = $$('button', dotsWrap);

    function goTo(i) {
      index = (i + slides.length) % slides.length;
      track.style.transform = `translateX(-${index * 100}%)`;
      dots.forEach((d, di) => d.classList.toggle('is-active', di === index));
      restartAutoplay();
    }

    function restartAutoplay() {
      clearInterval(autoplayTimer);
      if (prefersReducedMotion) return;
      autoplayTimer = setInterval(() => goTo(index + 1), 6000);
    }

    prevBtn && prevBtn.addEventListener('click', () => goTo(index - 1));
    nextBtn && nextBtn.addEventListener('click', () => goTo(index + 1));

    // basic swipe support
    let touchStartX = null;
    track.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', (e) => {
      if (touchStartX === null) return;
      const delta = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 40) goTo(index + (delta < 0 ? 1 : -1));
      touchStartX = null;
    }, { passive: true });

    goTo(0);
    restartAutoplay();
  }

  /* ------------------------------------------------------------------ */
  /* Accordion (FAQ)                                                    */
  /* ------------------------------------------------------------------ */
  function initAccordion() {
    const items = $$('.accordion__item');
    if (!items.length) return;

    items.forEach((item) => {
      const trigger = $('.accordion__trigger', item);
      if (!trigger) return;
      trigger.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');
        items.forEach((other) => {
          other.classList.remove('is-open');
          const t = $('.accordion__trigger', other);
          if (t) t.setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Contact form validation + fake submit                              */
  /* ------------------------------------------------------------------ */
  function initContactForm() {
    const form = $('#contactForm');
    if (!form) return;
    const success = $('#formSuccess');

    function setError(field, hasError) {
      const wrapper = field.closest('.form-field');
      if (wrapper) wrapper.classList.toggle('has-error', hasError);
    }

    function validate() {
      let valid = true;
      const name = $('#name', form);
      const email = $('#email', form);
      const message = $('#message', form);

      const nameOk = name.value.trim().length >= 2;
      setError(name, !nameOk);
      valid = valid && nameOk;

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
      setError(email, !emailOk);
      valid = valid && emailOk;

      const messageOk = message.value.trim().length >= 10;
      setError(message, !messageOk);
      valid = valid && messageOk;

      return valid;
    }

    ['input', 'blur'].forEach((evt) => {
      form.addEventListener(evt, (e) => {
        if (e.target.matches('#name, #email, #message')) validate();
      }, true);
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validate()) {
        showToast('Please check the highlighted fields.');
        return;
      }
      const submitBtn = $('.contact__submit', form);
      submitBtn.classList.add('is-loading');
      submitBtn.disabled = true;

      // Simulated network request — no backend in this static build.
      setTimeout(() => {
        submitBtn.classList.remove('is-loading');
        submitBtn.disabled = false;
        form.reset();
        if (success) success.hidden = false;
        showToast('Your enquiry is on its way to a trip designer.');
      }, 1100);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Newsletter form                                                    */
  /* ------------------------------------------------------------------ */
  function initNewsletter() {
    const form = $('#newsletterForm');
    if (!form) return;
    const note = $('#newsletterNote');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('#newsletterEmail', form);
      if (!input.checkValidity()) {
        showToast('That email address doesn\u2019t look right.');
        return;
      }
      if (note) note.hidden = false;
      showToast('Subscribed — first dispatch lands next month.');
      form.reset();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Back to top                                                        */
  /* ------------------------------------------------------------------ */
  function initBackToTop() {
    const btn = $('#backToTop');
    if (!btn) return;
    const update = () => btn.classList.toggle('is-visible', window.scrollY > 600);
    document.addEventListener('scroll', update, { passive: true });
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
    update();
  }

  /* ------------------------------------------------------------------ */
  /* Custom cursor (desktop / fine-pointer devices only)                */
  /* ------------------------------------------------------------------ */
  function initCustomCursor() {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer || prefersReducedMotion) return;

    const cursor = $('#cursor');
    const dot = $('.cursor__dot', cursor);
    const ring = $('.cursor__ring', cursor);
    if (!cursor || !dot || !ring) return;

    document.body.classList.add('has-custom-cursor');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
      document.body.classList.remove('cursor-hidden');
    });

    document.addEventListener('mouseleave', () => document.body.classList.add('cursor-hidden'));
    document.addEventListener('mouseenter', () => document.body.classList.remove('cursor-hidden'));

    function raf() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    const interactiveSelector = 'a, button, input, textarea, select, .journey-card, .feature-card, .price-card';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactiveSelector)) document.body.classList.add('cursor-interactive');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactiveSelector)) document.body.classList.remove('cursor-interactive');
    });
  }

  /* ------------------------------------------------------------------ */
  /* Footer year                                                        */
  /* ------------------------------------------------------------------ */
  function initFooterYear() {
    const el = $('#year');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                                */
  /* ------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initScrollProgress();
    initHeader();
    initMobileNav();
    initSmoothAnchors();
    initScrollReveal();
    initCounters();
    initPortfolioFilter();
    initTestimonialSlider();
    initAccordion();
    initContactForm();
    initNewsletter();
    initBackToTop();
    initCustomCursor();
    initFooterYear();
  });
})();
