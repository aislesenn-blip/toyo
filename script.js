document.addEventListener('DOMContentLoaded', () => {
  /* ========================================================================
     1. UBER-STYLE HEADER LOGO TYPING EFFECT ("TOYO")
     ======================================================================== */
  const headerBrandText = document.querySelector('.site-header .brand-logo span');
  if (headerBrandText) {
    const word = headerBrandText.textContent.trim();
    headerBrandText.textContent = '';

    const cursor = document.createElement('span');
    cursor.className = 'typing-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    headerBrandText.parentElement.appendChild(cursor);

    let index = 0;
    const typeNext = () => {
      if (index < word.length) {
        headerBrandText.textContent += word.charAt(index);
        index += 1;
        setTimeout(typeNext, 110);
      } else {
        setTimeout(() => {
          cursor.classList.add('is-done');
          setTimeout(() => cursor.remove(), 400);
        }, 700);
      }
    };

    setTimeout(typeNext, 220);
  }

  /* ========================================================================
     2. HAIRLINE SCROLL PROGRESS BAR
     ======================================================================== */
  const siteHeader = document.querySelector('.site-header');
  if (siteHeader) {
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.setAttribute('aria-hidden', 'true');
    siteHeader.appendChild(progressBar);

    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    };

    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  /* ========================================================================
     3. BIDIRECTIONAL FADE-IN & FADE-OUT ON SCROLL (DOWN & UP)
     ======================================================================== */
  const revealSelectors = [
    '.strip-item',
    '.section-header',
    '.usecase-card',
    '.step-card',
    '.app-preview-card',
    '.manifesto-quote',
    '.meta-block',
    '.waitlist-info',
    '.waitlist-form-wrap',
  ];

  const revealElements = document.querySelectorAll(revealSelectors.join(', '));

  revealElements.forEach((el) => {
    el.classList.add('reveal-item');

    const parent = el.parentElement;
    if (
      parent &&
      (parent.classList.contains('strip-grid') ||
        parent.classList.contains('usecase-grid') ||
        parent.classList.contains('steps-grid') ||
        parent.classList.contains('app-preview-grid') ||
        parent.classList.contains('manifesto-meta'))
    ) {
      const siblings = Array.from(parent.children);
      const pos = siblings.indexOf(el);
      el.style.transitionDelay = `${pos * 75}ms`;
    }
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          } else {
            entry.target.classList.remove('is-visible');
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  /* ========================================================================
     4. MOBILE DRAWER NAVIGATION
     ======================================================================== */
  const menuToggle = document.getElementById('menuToggle');
  const drawerClose = document.getElementById('drawerClose');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerLinks = mobileDrawer.querySelectorAll('a');

  function openDrawer() {
    mobileDrawer.classList.add('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  menuToggle.addEventListener('click', openDrawer);
  drawerClose.addEventListener('click', closeDrawer);

  drawerLinks.forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
      closeDrawer();
    }
  });

  /* ========================================================================
     5. WAITLIST SUBMISSION (DIRECT TO SUPABASE + HONEYPOT)
     ======================================================================== */
  const SUPABASE_URL = 'https://mbxdnakpqjfccqkrhtlt.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_oSz0fsWefm0BPSjPuUik0A_BJ1xD2BJ';

  const form = document.getElementById('waitlistForm');
  const submitBtn = document.getElementById('submitBtn');
  const feedback = document.getElementById('formFeedback');
  const successBox = document.getElementById('formSuccess');
  const resetFormBtn = document.getElementById('resetFormBtn');

  let isSubmitting = false;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const honeypot = form.querySelector('input[name="_gotcha"]');
    if (honeypot && honeypot.value.trim() !== '') {
      form.reset();
      form.hidden = true;
      successBox.hidden = false;
      return;
    }

    feedback.textContent = '';
    feedback.classList.remove('is-error');

    const fullName = form.full_name.value.trim();
    const phone = form.phone.value.trim();
    const email = form.email.value.trim() || null;
    const location = form.location.value.trim();
    const orderIntent = form.order_intent.value.trim();

    if (!fullName || !phone || !location || !orderIntent) {
      feedback.textContent = 'Please complete all required fields before submitting.';
      feedback.classList.add('is-error');
      return;
    }

    isSubmitting = true;
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/waitlist`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          full_name: fullName,
          phone: phone,
          email: email,
          location: location,
          order_intent: orderIntent,
        }),
      });

      if (response.ok) {
        form.reset();
        form.hidden = true;
        successBox.hidden = false;
      } else {
        feedback.textContent = 'Something went wrong. Please check your details and try again.';
        feedback.classList.add('is-error');
      }
    } catch (error) {
      feedback.textContent = 'Network error. Please check your connection and try again.';
      feedback.classList.add('is-error');
    } finally {
      isSubmitting = false;
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    }
  });

  resetFormBtn.addEventListener('click', () => {
    successBox.hidden = true;
    form.hidden = false;
    feedback.textContent = '';
  });
});
