/**
 * Personal Portfolio — Advanced Interactions
 * Theme Toggle | Mobile Nav | Form Validation | Scroll Animations | Filters
 * WCAG 2.1 AA Compliant
 */

(function () {
  'use strict';

  /* ============================================
     1. THEME TOGGLE — Light / Dark Mode
     ============================================ */
  function initThemeToggle() {
    const toggleBtn = document.querySelector('.theme-toggle');
    if (!toggleBtn) return;

    // Check for saved preference or system preference
    const savedTheme = localStorage.getItem('portfolio-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');

    applyTheme(initialTheme);

    toggleBtn.addEventListener('click', function () {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem('portfolio-theme', next);

      // Announce to screen readers
      const liveRegion = document.getElementById('theme-live-region');
      if (liveRegion) {
        liveRegion.textContent = 'Switched to ' + next + ' mode.';
      }
    });

    // Listen for system preference changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      if (!localStorage.getItem('portfolio-theme')) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    });

    function applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      toggleBtn.setAttribute('aria-label',
        theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
  }

  /* ============================================
     2. MOBILE NAVIGATION
     ============================================ */
  function initMobileNav() {
    const toggleBtn = document.querySelector('.nav-toggle');
    const nav = document.querySelector('.main-nav');
    if (!toggleBtn || !nav) return;

    toggleBtn.addEventListener('click', function () {
      const isExpanded = this.getAttribute('aria-expanded') === 'true';
      this.setAttribute('aria-expanded', String(!isExpanded));
      nav.setAttribute('data-visible', String(!isExpanded));

      if (!isExpanded) {
        const firstLink = nav.querySelector('a');
        if (firstLink) firstLink.focus();
      }
    });

    // Escape to close
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.getAttribute('data-visible') === 'true') {
        toggleBtn.setAttribute('aria-expanded', 'false');
        nav.setAttribute('data-visible', 'false');
        toggleBtn.focus();
      }
    });

    // Click outside to close
    document.addEventListener('click', function (e) {
      if (
        nav.getAttribute('data-visible') === 'true' &&
        !nav.contains(e.target) &&
        !toggleBtn.contains(e.target)
      ) {
        toggleBtn.setAttribute('aria-expanded', 'false');
        nav.setAttribute('data-visible', 'false');
      }
    });
  }

  /* ============================================
     3. CONTACT FORM VALIDATION
     ============================================ */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const liveStatus = document.getElementById('form-live-status');
    const statusContainer = document.getElementById('form-status');
    const messageField = document.getElementById('message');
    const charCount = document.getElementById('message-count');
    const submitBtn = document.getElementById('submit-btn');

    // Character counter
    if (messageField && charCount) {
      messageField.addEventListener('input', function () {
        var len = this.value.length;
        charCount.textContent = len + ' / 2000 characters';
        if (len > 0 && len % 500 === 0) {
          announce(len + ' characters entered out of 2000.');
        }
      });
    }

    function announce(msg) {
      if (liveStatus) {
        liveStatus.textContent = '';
        setTimeout(function () { liveStatus.textContent = msg; }, 100);
      }
    }

    function validateField(field) {
      var errorId = null;
      var descIds = (field.getAttribute('aria-describedby') || '').split(' ');
      for (var i = 0; i < descIds.length; i++) {
        if (descIds[i].indexOf('-error') !== -1) { errorId = descIds[i]; break; }
      }
      var errorEl = errorId ? document.getElementById(errorId) : null;
      var isValid = true;

      if (field.hasAttribute('required') && !field.value.trim()) isValid = false;
      if (field.type === 'email' && field.value.trim()) {
        isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
      }
      if (field.tagName === 'TEXTAREA' && field.hasAttribute('minlength')) {
        var min = parseInt(field.getAttribute('minlength'), 10);
        if (field.value.trim().length > 0 && field.value.trim().length < min) isValid = false;
      }

      field.setAttribute('aria-invalid', String(!isValid));
      if (errorEl) errorEl.style.display = isValid ? 'none' : 'block';
      return isValid;
    }

    function validateRadioGroup() {
      var checked = form.querySelector('input[name="inquiryType"]:checked');
      var errorEl = document.getElementById('inquiry-error');
      var isValid = !!checked;
      if (errorEl) errorEl.style.display = isValid ? 'none' : 'block';
      return isValid;
    }

    function validateConsent() {
      var consent = document.getElementById('consent');
      var errorEl = document.getElementById('consent-error');
      if (!consent) return true;
      var isValid = consent.checked;
      if (errorEl) errorEl.style.display = isValid ? 'none' : 'block';
      return isValid;
    }

    // Blur validation
    var fields = form.querySelectorAll('input, textarea');
    fields.forEach(function (field) {
      field.addEventListener('blur', function () {
        if (this.name !== 'inquiryType' && this.id !== 'consent') validateField(this);
      });
      field.addEventListener('input', function () {
        if (this.getAttribute('aria-invalid') === 'true') validateField(this);
      });
    });

    // Submit
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var allValid = true;

      form.querySelectorAll('input[required]:not([type="radio"]):not([type="checkbox"]), textarea[required]').forEach(function (f) {
        if (!validateField(f)) allValid = false;
      });
      if (!validateRadioGroup()) allValid = false;
      if (!validateConsent()) allValid = false;

      if (!allValid) {
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        announce('Form has errors. Please review the highlighted fields.');
        if (statusContainer) {
          statusContainer.innerHTML = '<div class="form-status form-status--error" role="alert">Please correct the errors above and try again.</div>';
        }
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
        submitBtn.setAttribute('aria-busy', 'true');
      }

      setTimeout(function () {
        announce('Your message has been sent successfully!');
        if (statusContainer) {
          statusContainer.innerHTML = '<div class="form-status form-status--success" role="status">Thank you! Your message has been sent. I\'ll reply within 24 hours.</div>';
        }
        form.reset();
        if (charCount) charCount.textContent = '0 / 2000 characters';
        form.querySelectorAll('[aria-invalid]').forEach(function (el) { el.setAttribute('aria-invalid', 'false'); });
        form.querySelectorAll('.error-message').forEach(function (el) { el.style.display = 'none'; });
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg> Send Message';
          submitBtn.setAttribute('aria-busy', 'false');
        }
        if (statusContainer) statusContainer.focus();
      }, 1500);
    });

    // Reset
    var resetBtn = document.getElementById('reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        setTimeout(function () {
          form.querySelectorAll('[aria-invalid]').forEach(function (el) { el.setAttribute('aria-invalid', 'false'); });
          form.querySelectorAll('.error-message').forEach(function (el) { el.style.display = 'none'; });
          if (charCount) charCount.textContent = '0 / 2000 characters';
          if (statusContainer) statusContainer.innerHTML = '';
          announce('Form cleared.');
        }, 10);
      });
    }
  }

  /* ============================================
     4. PROJECT FILTER TABS
     ============================================ */
  function initProjectFilters() {
    var tabs = document.querySelectorAll('.filter-tab');
    if (!tabs.length) return;

    var projects = document.querySelectorAll('[data-category]');

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        activateFilter(this);
      });

      tab.addEventListener('keydown', function (e) {
        var index = Array.from(tabs).indexOf(this);
        var newIndex;
        switch (e.key) {
          case 'ArrowRight': case 'ArrowDown':
            e.preventDefault();
            newIndex = (index + 1) % tabs.length;
            activateFilter(tabs[newIndex]);
            break;
          case 'ArrowLeft': case 'ArrowUp':
            e.preventDefault();
            newIndex = (index - 1 + tabs.length) % tabs.length;
            activateFilter(tabs[newIndex]);
            break;
          case 'Home':
            e.preventDefault();
            activateFilter(tabs[0]);
            break;
          case 'End':
            e.preventDefault();
            activateFilter(tabs[tabs.length - 1]);
            break;
        }
      });
    });

    function activateFilter(selected) {
      tabs.forEach(function (t) {
        t.setAttribute('aria-selected', 'false');
        t.setAttribute('tabindex', '-1');
      });
      selected.setAttribute('aria-selected', 'true');
      selected.setAttribute('tabindex', '0');
      selected.focus();

      var category = selected.getAttribute('data-filter');
      var visibleCount = 0;

      projects.forEach(function (p) {
        if (category === 'all' || p.getAttribute('data-category') === category) {
          p.style.display = '';
          p.removeAttribute('hidden');
          visibleCount++;
        } else {
          p.style.display = 'none';
          p.setAttribute('hidden', '');
        }
      });

      // Announce
      var live = document.getElementById('filter-live-status');
      if (live) {
        live.textContent = 'Showing ' + visibleCount + ' project' + (visibleCount !== 1 ? 's' : '') + '.';
      }
    }
  }

  /* ============================================
     5. SCROLL ANIMATIONS (Intersection Observer)
     ============================================ */
  function initScrollAnimations() {
    if (!('IntersectionObserver' in window)) {
      // Fallback: show everything
      document.querySelectorAll('.animate-on-scroll').forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px'
    });

    document.querySelectorAll('.animate-on-scroll').forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ============================================
     6. HEADER SCROLL EFFECT
     ============================================ */
  function initHeaderScroll() {
    var header = document.querySelector('.site-header');
    if (!header) return;

    var lastScroll = 0;
    var scrollThreshold = 100;

    window.addEventListener('scroll', function () {
      var currentScroll = window.pageYOffset;

      if (currentScroll > scrollThreshold) {
        header.style.boxShadow = 'var(--shadow-md)';
      } else {
        header.style.boxShadow = 'none';
      }

      lastScroll = currentScroll;
    }, { passive: true });
  }

  /* ============================================
     7. REDUCED MOTION
     ============================================ */
  function initReducedMotion() {
    var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      document.documentElement.style.scrollBehavior = 'auto';
      document.querySelectorAll('.animate-on-scroll').forEach(function (el) {
        el.classList.add('is-visible');
      });
    }
    mq.addEventListener('change', function (e) {
      document.documentElement.style.scrollBehavior = e.matches ? 'auto' : 'smooth';
    });
  }

  /* ============================================
     INIT
     ============================================ */
  document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    initMobileNav();
    initContactForm();
    initProjectFilters();
    initScrollAnimations();
    initHeaderScroll();
    initReducedMotion();
  });

})();
