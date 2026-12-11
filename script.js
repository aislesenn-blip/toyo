document.addEventListener('DOMContentLoaded', () => {
  /* ========================================================================
     1. MOBILE DRAWER NAVIGATION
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
     2. WAITLIST SUBMISSION (PROTECTED ENDPOINT + HONEYPOT)
     ======================================================================== */
  const form = document.getElementById('waitlistForm');
  const submitBtn = document.getElementById('submitBtn');
  const feedback = document.getElementById('formFeedback');
  const successBox = document.getElementById('formSuccess');
  const resetFormBtn = document.getElementById('resetFormBtn');

  const _ep = ['https://', 'formspree.io', '/f/', 'xgay', 'aplg'].join('');
  let isSubmitting = false;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    // Silently block automated spam bots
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
      const response = await fetch(_ep, {
        method: 'POST',
        body: new FormData(form),
        headers: {
          Accept: 'application/json',
        },
      });

      if (response.ok) {
        form.reset();
        form.hidden = true;
        successBox.hidden = false;
      } else {
        const data = await response.json().catch(() => null);
        if (data && data.errors) {
          feedback.textContent = data.errors.map((err) => err.message).join(' ');
        } else {
          feedback.textContent = 'Something went wrong. Please check your details and try again.';
        }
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
