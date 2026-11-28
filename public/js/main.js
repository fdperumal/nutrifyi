(function () {
  // Mobile menu toggle
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('open');
      mobileBtn.setAttribute('aria-expanded', String(open));
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Demo Login modal
  const loginModal = document.getElementById('loginModal');
  const loginModalClose = document.getElementById('loginModalClose');
  const demoLoginForm = document.getElementById('demoLoginForm');
  const demoLoginEmail = document.getElementById('demoLoginEmail');
  const demoLoginError = document.getElementById('demoLoginError');
  const demoLoginSubmit = document.getElementById('demoLoginSubmit');
  const demoQuickBtn = document.getElementById('demoQuickBtn');
  const loginModalContactLink = document.getElementById('loginModalContactLink');

  if (loginModal) {
    let lastFocusedTrigger = null;

    const getDashboardUrl = () =>
      window.location.protocol === 'file:' ? 'dashboard/index.html' : '/dashboard/';

    const openLoginModal = (trigger) => {
      const activePromo = document.getElementById('promoModal');
      if (activePromo && activePromo.classList.contains('open')) {
        activePromo.classList.remove('open');
        activePromo.setAttribute('aria-hidden', 'true');
      }
      lastFocusedTrigger = trigger || document.activeElement;
      if (mobileMenu && mobileMenu.classList.contains('open')) {
        mobileMenu.classList.remove('open');
        if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');
      }
      if (demoLoginError) demoLoginError.textContent = '';
      if (demoLoginSubmit) {
        demoLoginSubmit.disabled = false;
        demoLoginSubmit.textContent = 'Sign in to dashboard →';
      }
      loginModal.classList.add('open');
      loginModal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      if (demoLoginEmail) {
        demoLoginEmail.focus();
        demoLoginEmail.select();
      }
    };

    const closeLoginModal = (restoreFocus = true) => {
      if (!loginModal.classList.contains('open')) return;
      loginModal.classList.remove('open');
      loginModal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      if (restoreFocus && lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
        lastFocusedTrigger.focus();
      }
    };

    const enterDemoDashboard = (email) => {
      try {
        window.sessionStorage.setItem('nutrifyi_demo_email', email);
      } catch (err) {
        // Ignore storage errors in restricted browsing modes
      }
      if (demoLoginSubmit) {
        demoLoginSubmit.disabled = true;
        demoLoginSubmit.textContent = 'Opening dashboard…';
      }
      window.location.href = getDashboardUrl();
    };

    document.querySelectorAll('[data-open-login]').forEach((trigger) => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        openLoginModal(trigger);
      });
    });

    if (loginModalClose) {
      loginModalClose.addEventListener('click', () => closeLoginModal(true));
    }

    loginModal.addEventListener('click', (e) => {
      if (e.target === loginModal) closeLoginModal(true);
    });

    if (loginModalContactLink) {
      loginModalContactLink.addEventListener('click', () => closeLoginModal(false));
    }

    document.addEventListener('keydown', (e) => {
      if (!loginModal.classList.contains('open')) return;
      if (e.key === 'Escape') {
        closeLoginModal(true);
        return;
      }
      if (e.key === 'Tab') {
        const focusable = loginModal.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    if (demoLoginForm && demoLoginEmail) {
      demoLoginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const value = demoLoginEmail.value.trim();
        if (!value || !demoLoginEmail.checkValidity()) {
          if (demoLoginError) {
            demoLoginError.textContent = 'Please enter a valid email address, or use the one-click demo below.';
          }
          demoLoginEmail.focus();
          return;
        }
        if (demoLoginError) demoLoginError.textContent = '';
        enterDemoDashboard(value);
      });
    }

    if (demoQuickBtn) {
      demoQuickBtn.addEventListener('click', () => {
        if (demoLoginEmail) demoLoginEmail.value = 'sarah.miller@nutrifyi.co.za';
        enterDemoDashboard('sarah.miller@nutrifyi.co.za');
      });
    }
  }

  // 2027 New Year Promotional Popup (appears after 6 seconds, once per session)
  const promoModal = document.getElementById('promoModal');
  const promoModalCard = document.getElementById('promoModalCard');
  const promoModalClose = document.getElementById('promoModalClose');
  const promoModalDismiss = document.getElementById('promoModalDismiss');
  const promoModalCta = document.getElementById('promoModalCta');

  if (promoModal) {
    const PROMO_DELAY_MS = 6000;
    const PROMO_SESSION_KEY = 'nutrifyi_promo_2027_dismissed';
    let promoLastFocused = null;
    let promoTimerId = null;

    const isPromoDismissed = () => {
      try {
        return window.sessionStorage.getItem(PROMO_SESSION_KEY) === '1';
      } catch (err) {
        return false;
      }
    };

    const markPromoDismissed = () => {
      try {
        window.sessionStorage.setItem(PROMO_SESSION_KEY, '1');
      } catch (err) {
        // Ignore storage errors in restricted browsing modes
      }
    };

    const isLoginModalOpen = () =>
      Boolean(loginModal && loginModal.classList.contains('open'));

    const openPromoModal = () => {
      if (isPromoDismissed() || isLoginModalOpen() || promoModal.classList.contains('open')) {
        return;
      }
      promoLastFocused = document.activeElement;
      promoModal.classList.add('open');
      promoModal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      if (promoModalCard && typeof promoModalCard.focus === 'function') {
        promoModalCard.focus();
      }
    };

    const closePromoModal = (restoreFocus = true) => {
      markPromoDismissed();
      if (promoTimerId) {
        window.clearTimeout(promoTimerId);
        promoTimerId = null;
      }
      if (!promoModal.classList.contains('open')) return;
      promoModal.classList.remove('open');
      promoModal.setAttribute('aria-hidden', 'true');
      if (!isLoginModalOpen()) {
        document.body.classList.remove('modal-open');
      }
      if (restoreFocus && promoLastFocused && typeof promoLastFocused.focus === 'function') {
        promoLastFocused.focus();
      }
    };

    if (!isPromoDismissed()) {
      promoTimerId = window.setTimeout(openPromoModal, PROMO_DELAY_MS);
    }

    if (promoModalClose) {
      promoModalClose.addEventListener('click', () => closePromoModal(true));
    }
    if (promoModalDismiss) {
      promoModalDismiss.addEventListener('click', () => closePromoModal(true));
    }
    if (promoModalCta) {
      promoModalCta.addEventListener('click', () => closePromoModal(false));
    }

    promoModal.addEventListener('click', (e) => {
      if (e.target === promoModal) closePromoModal(true);
    });

    document.addEventListener('keydown', (e) => {
      if (!promoModal.classList.contains('open')) return;
      if (e.key === 'Escape') {
        closePromoModal(true);
        return;
      }
      if (e.key === 'Tab') {
        const focusable = promoModal.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  // Interactive "How it works" programme selector
  const programmes = {
    coaching: {
      img: 'assets/food-balanced-lunch.jpg',
      alt: 'Balanced whole-food lunch plate',
      tag: 'Personal support',
      badge: '',
      title: '1-on-1 Coaching Programme',
      sub: 'Personal support, tailored to you.',
      desc: 'Work towards your health goals with individual guidance shaped around your needs, routines and real life. Build understanding, confidence and habits you can maintain.',
      bullets: [
        'Personal goals and guidance',
        'Support and accountability',
        'Practical, sustainable habits'
      ],
      cta: 'Ask about 1-on-1 coaching →',
      value: '1-on-1 Coaching Programme'
    },
    workplace: {
      img: 'assets/workplace-wellness.jpg',
      alt: 'Workplace team enjoying a NutriFYI wellbeing session',
      tag: 'For organisations',
      badge: '',
      title: 'Employee Wellness Programme',
      sub: 'Healthier habits at work and beyond.',
      desc: 'Give your people practical, science-informed nutrition and wellbeing support that fits around working life and helps make healthier choices feel more achievable.',
      bullets: [
        'Employee wellbeing and awareness',
        'Healthier everyday routines',
        'Practical behaviour change'
      ],
      cta: 'Explore workplace support →',
      value: 'Employee Wellness Programme'
    },
    membership: {
      img: 'assets/food-meal-prep.jpg',
      alt: 'Fresh weekly whole-food meal prep containers',
      tag: 'Self-guided',
      badge: '',
      title: 'NutriFYI Membership',
      comingSoon: true,
      sub: 'Learn at your own pace. Build a lifestyle that works for you.',
      desc: 'For people who want to feel better in everyday life, not just eat better. Explore nutrition, movement, stress, energy and mindset in your own time, with practical guidance you can return to whenever you need it.',
      bullets: [
        'Learn at your own pace',
        'Nutrition, movement and mindset',
        'Small steps that fit your life'
      ],
      cta: 'Ask about membership →',
      value: 'NutriFYI Membership'
    }
  };

  const fitResult = document.getElementById('fitResult');
  const programmeSelect = document.getElementById('programme');

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-programme]');
    if (trigger && programmeSelect) {
      programmeSelect.value = trigger.dataset.programme;
    }
  });

  function renderProgrammeCard(d) {
    const img = document.createElement('img');
    img.className = 'finder-photo';
    img.src = d.img;
    img.alt = d.alt;

    const body = document.createElement('div');
    body.className = 'finder-result-body';

    const tag = document.createElement('span');
    tag.className = 'pill-tag pill-tag-compact';
    tag.textContent = d.tag;
    body.appendChild(tag);

    const badge = document.createElement('span');
    badge.className = 'pill-tag pill-honey pill-tag-compact pill-tag-inline';
    badge.textContent = 'Coming soon';
    if (!d.comingSoon) badge.classList.add('hidden');
    body.appendChild(badge);

    const heading = document.createElement('h3');
    heading.textContent = d.title;
    body.appendChild(heading);

    const sub = document.createElement('div');
    sub.className = 'sub';
    sub.textContent = d.sub;
    body.appendChild(sub);

    const desc = document.createElement('p');
    desc.className = 'finder-result-desc';
    desc.textContent = d.desc;
    body.appendChild(desc);

    const ul = document.createElement('ul');
    d.bullets.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      ul.appendChild(li);
    });
    body.appendChild(ul);

    const cta = document.createElement('a');
    cta.href = '#contact';
    cta.className = 'btn btn-primary';
    cta.dataset.programme = d.value;
    cta.textContent = d.cta;
    body.appendChild(cta);

    fitResult.replaceChildren(img, body);
  }

  document.querySelectorAll('.finder-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.key;
      const d = programmes[key];
      if (!d || !fitResult) return;

      document.querySelectorAll('.finder-opt').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderProgrammeCard(d);
    });
  });

  // Netlify Forms AJAX submission (with graceful mailto fallback when tested locally)
  const form = document.getElementById('contactForm');
  const statusEl = document.getElementById('formStatus');
  if (form && statusEl) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
      }

      const body = new URLSearchParams(new FormData(form)).toString();
      const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.protocol === 'file:';

      if (isLocal) {
        form.classList.add('hidden');
        statusEl.className = 'form-status success';
        statusEl.innerHTML = '<strong>Thank you.</strong> We’ll reply within one working day. <br><small>(Local preview mode — live Netlify Forms submission activates automatically once deployed to Netlify.)</small>';
        return;
      }

      try {
        const res = await fetch('/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body
        });
        if (res.ok) {
          form.classList.add('hidden');
          statusEl.className = 'form-status success';
          statusEl.innerHTML = '<strong>Thank you.</strong> We’ll reply within one working day.';
        } else {
          throw new Error('Submission failed');
        }
      } catch (err) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Get in touch';
        }
        statusEl.className = 'form-status error';
        statusEl.innerHTML = 'Something went wrong sending your message. Please email <a href="mailto:hello@nutrifyi.co.za" class="form-status-link">hello@nutrifyi.co.za</a> directly.';
      }
    });
  }
})();
