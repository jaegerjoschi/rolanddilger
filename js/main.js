/* ================================================================
   ROLAND DILGER – KONFERENZDOLMETSCHER & ÜBERSETZER
   js/main.js – Navigation, Animationen, Tabs, Formular, Sprache
   ================================================================ */

(function () {
  'use strict';

  /* ── 1. STICKY HEADER ─────────────────────────────────────────
     Bei > 60px Scroll: Klasse .scrolled → Navy-Hintergrund + Shadow
  ──────────────────────────────────────────────────────────────── */
  var header = document.querySelector('.site-header');

  function handleHeaderScroll() {
    if (!header) return;
    if (window.scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  if (header) {
    window.addEventListener('scroll', handleHeaderScroll, { passive: true });
    handleHeaderScroll();
  }


  /* ── 2. SMOOTH SCROLL ─────────────────────────────────────────
     Alle internen Anker-Links mit 80px Offset für Fixed Header
  ──────────────────────────────────────────────────────────────── */
  var HEADER_OFFSET = 80;

  document.addEventListener('click', function (e) {
    var anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;

    var id = anchor.getAttribute('href');
    if (!id || id === '#') return;

    var target = document.querySelector(id);
    if (!target) return;

    e.preventDefault();
    var top = target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
    window.scrollTo({ top: top, behavior: 'smooth' });
  });


  /* ── 3. SCROLL-REVEAL via IntersectionObserver ────────────────
     Elemente mit .reveal* faden bei 15% Sichtbarkeit ein
  ──────────────────────────────────────────────────────────────── */
  var revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

  if (revealEls.length > 0 && 'IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px'
    });

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    // Fallback: alle sofort einblenden
    revealEls.forEach(function (el) {
      el.classList.add('visible');
    });
  }


  /* ── 4. HAMBURGER MENU (Mobile) ───────────────────────────────
     Toggle-Overlay, schließt bei Link-Klick und Escape-Taste
  ──────────────────────────────────────────────────────────────── */
  var hamburger = document.querySelector('.hamburger');
  var navOverlay = document.querySelector('.nav-overlay');

  function openMenu() {
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.setAttribute('aria-label', 'Menü schließen');
    navOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Menü öffnen');
    navOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  if (hamburger && navOverlay) {
    hamburger.addEventListener('click', function () {
      if (hamburger.classList.contains('open')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Links im Overlay schließen das Menü
    navOverlay.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    // Escape-Taste
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navOverlay.classList.contains('open')) {
        closeMenu();
        hamburger.focus();
      }
    });
  }


  /* ── 5. REFERENZ-TABS ─────────────────────────────────────────
     Filtert Referenz-Karten mit CSS-Transition, aktiver Tab = gold
  ──────────────────────────────────────────────────────────────── */
  var tabButtons = document.querySelectorAll('.ref-tab');
  var refCards = document.querySelectorAll('.ref-card');

  if (tabButtons.length > 0 && refCards.length > 0) {
    tabButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.dataset.filter;

        // Aktiven Tab setzen
        tabButtons.forEach(function (b) {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        // Karten filtern
        refCards.forEach(function (card) {
          var category = card.dataset.category;
          if (filter === 'all' || category === filter) {
            card.classList.remove('hidden');
          } else {
            card.classList.add('hidden');
          }
        });
      });
    });
  }


  /* ── 6. FORMULAR-VALIDIERUNG (clientseitig) ───────────────────
     Eigene Fehlermeldungen, aria-live für Screen Reader,
     Async-Submit über Formspree ohne Page-Reload
  ──────────────────────────────────────────────────────────────── */
  var form = document.querySelector('.inquiry-form form');
  var formWrapper = document.querySelector('.inquiry-form');
  var formSuccess = document.querySelector('.form-success');

  function showError(field, message) {
    field.classList.add('error');
    var errorEl = field.parentNode.querySelector('.field-error');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add('visible');
    }
  }

  function clearError(field) {
    field.classList.remove('error');
    var errorEl = field.parentNode.querySelector('.field-error');
    if (errorEl) errorEl.classList.remove('visible');
  }

  function validateField(field) {
    clearError(field);

    if (field.required && !field.value.trim()) {
      var msg = field.dataset.errorRequired;
      // Sprachfallback
      if (!msg) {
        var lang = document.documentElement.lang;
        if (lang === 'en') msg = 'This field is required.';
        else if (lang === 'ru') msg = 'Это поле обязательно.';
        else msg = 'Dieses Feld ist erforderlich.';
      }
      showError(field, msg);
      return false;
    }

    if (field.type === 'email' && field.value.trim()) {
      var emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailRx.test(field.value.trim())) {
        var lang2 = document.documentElement.lang;
        var emailMsg = lang2 === 'en'
          ? 'Please enter a valid email address.'
          : lang2 === 'ru'
            ? 'Пожалуйста, введите корректный адрес электронной почты.'
            : 'Bitte geben Sie eine gültige E-Mail-Adresse ein.';
        showError(field, emailMsg);
        return false;
      }
    }

    return true;
  }

  if (form && formSuccess) {
    var formFields = form.querySelectorAll('.form-input, .form-select, .form-textarea');

    // Live-Validierung beim Verlassen eines Feldes
    formFields.forEach(function (field) {
      field.addEventListener('blur', function () { validateField(field); });
      field.addEventListener('input', function () {
        if (field.classList.contains('error')) clearError(field);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var isValid = true;
      formFields.forEach(function (field) {
        if (!validateField(field)) isValid = false;
      });
      if (!isValid) return;

      var submitBtn = form.querySelector('[type="submit"]');
      var originalText = submitBtn.textContent;
      submitBtn.disabled = true;

      var lang = document.documentElement.lang;
      submitBtn.textContent = lang === 'en' ? 'Sending…' : lang === 'ru' ? 'Отправка…' : 'Wird gesendet…';

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      })
        .then(function (response) {
          if (response.ok) {
            form.style.display = 'none';
            formSuccess.classList.add('visible');
            formSuccess.focus();
          } else {
            throw new Error('Server error: ' + response.status);
          }
        })
        .catch(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
          var lang3 = document.documentElement.lang;
          var errMsg = lang3 === 'en'
            ? 'An error occurred. Please try again or contact us directly by email.'
            : lang3 === 'ru'
              ? 'Произошла ошибка. Пожалуйста, попробуйте ещё раз или свяжитесь с нами напрямую.'
              : 'Es ist ein Fehler aufgetreten. Bitte versuchen Sie es erneut oder kontaktieren Sie uns direkt per E-Mail.';
          alert(errMsg);
        });
    });
  }


  /* ── 7. SPRACH-SWITCHER ───────────────────────────────────────
     Speichert gewählte Sprache im localStorage.
     Beim nächsten Besuch wird automatisch weitergeleitet,
     sofern kein ?nolangredirect-Parameter gesetzt ist.
  ──────────────────────────────────────────────────────────────── */
  var langLinks = document.querySelectorAll('[data-lang]');
  var currentLang = document.documentElement.lang || 'de';

  // Sprache speichern beim Klick
  langLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      localStorage.setItem('rd_preferred_lang', link.dataset.lang);
    });
  });

  // Auto-Weiterleitung basierend auf gespeicherter Präferenz
  var savedLang = localStorage.getItem('rd_preferred_lang');
  var noRedirect = window.location.search.indexOf('nolangredirect') !== -1;

  if (savedLang && savedLang !== currentLang && !noRedirect) {
    var langPaths = { de: '/', en: '/en/', ru: '/ru/' };
    var targetPath = langPaths[savedLang];
    if (targetPath && window.location.pathname !== targetPath) {
      // Sanity-Check: nur wenn gespeicherte Sprache bekannt ist
      if (['de', 'en', 'ru'].indexOf(savedLang) !== -1) {
        window.location.pathname = targetPath;
      }
    }
  }

})();
