/* ============================================
   NovaPay — script.js
   ============================================ */

/* ─── Nav Scroll ─────────────────────────────── */
const nav = document.getElementById('mainNav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
});

/* ─── Mobile Nav ─────────────────────────────── */
const hamburger = document.getElementById('navHamburger');
const mobileNav = document.getElementById('mobileNav');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileNav.classList.toggle('open');
  document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
});
function closeMobileNav() {
  hamburger.classList.remove('open');
  mobileNav.classList.remove('open');
  document.body.style.overflow = '';
}

/* ─── Page Router ────────────────────────────── */
function showPage(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById('page-' + pageId);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  closeMobileNav();
  // Re-init observers for newly shown page
  setTimeout(() => { initScrollAnimations(); initCounters(); }, 100);
}

/* ─── Scroll Animations ──────────────────────── */
function initScrollAnimations() {
  const els = document.querySelectorAll(
    '.feature-card:not(.animated), .tcard:not(.animated), .stat:not(.animated), ' +
    '.service-card:not(.animated), .pricing-card:not(.animated), ' +
    '.loan-type-card:not(.animated), .how-step:not(.animated), .faq-item:not(.animated)'
  );
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.style.transitionDelay = (i * 0.07) + 's';
        el.classList.add('animated');
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  els.forEach(el => {
    if (!el.classList.contains('animated')) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(24px)';
      el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      obs.observe(el);
    }
  });
}

/* Add .animated behavior via injected style */
const animStyle = document.createElement('style');
animStyle.textContent = `.animated { opacity: 1 !important; transform: translateY(0) !important; }`;
document.head.appendChild(animStyle);

/* ─── Stat Counters ──────────────────────────── */
let countersInited = false;
function initCounters() {
  const statsBar = document.querySelector('#page-home .stats-bar');
  if (!statsBar || countersInited) return;
  const obs = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    countersInited = true;
    obs.disconnect();
    const counters = [
      { el: document.querySelector('.stat:nth-child(1) .stat-num'), prefix: '', val: 4.8, suffix: 'M+', dec: 1 },
      { el: document.querySelector('.stat:nth-child(2) .stat-num'), prefix: '₹', val: 12,  suffix: 'B',  dec: 0 },
      { el: document.querySelector('.stat:nth-child(3) .stat-num'), prefix: '', val: 140, suffix: '+',  dec: 0 },
      { el: document.querySelector('.stat:nth-child(4) .stat-num'), prefix: '', val: 99.9,suffix: '%',  dec: 1 },
      { el: document.querySelector('.stat:nth-child(5) .stat-num'), prefix: '', val: 4.9, suffix: '★',  dec: 1 },
    ];
    counters.forEach(c => { if (c.el) animateCounter(c.el, c.val, c.suffix, c.prefix, c.dec); });
  }, { threshold: 0.5 });
  obs.observe(statsBar);
}
function animateCounter(el, target, suffix, prefix, decimals) {
  const duration = 1800, start = performance.now();
  (function update(now) {
    const p = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - p, 3);
    el.textContent = (prefix || '') + (target * ease).toFixed(decimals || 0) + (suffix || '');
    if (p < 1) requestAnimationFrame(update);
  })(start);
}

/* ─── Hero Card Tilt ─────────────────────────── */
function initCardTilt() {
  const card   = document.querySelector('.card-3d');
  const visual = document.querySelector('.hero-visual');
  if (!card || !visual) return;
  visual.addEventListener('mousemove', (e) => {
    const r = visual.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width  / 2) / r.width;
    const y = (e.clientY - r.top  - r.height / 2) / r.height;
    card.style.transition = 'transform 0.1s ease';
    card.style.transform  = `perspective(800px) rotateY(${x * 14}deg) rotateX(${-y * 10}deg)`;
  });
  visual.addEventListener('mouseleave', () => {
    card.style.transition = 'transform 0.5s ease';
    card.style.transform  = 'perspective(800px) rotateY(0deg) rotateX(0deg)';
  });
}

/* ─── Password Toggle ────────────────────────── */
function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.type = input.type === 'password' ? 'text' : 'password';
  btn.textContent = input.type === 'password' ? '👁' : '🙈';
}

/* ─── Password Strength ──────────────────────── */
function checkPasswordStrength(val) {
  const fill  = document.getElementById('pw-fill');
  const label = document.getElementById('pw-label');
  if (!fill || !label) return;
  let score = 0;
  if (val.length >= 8)  score++;
  if (/[A-Z]/.test(val)) score++;
  if (/[0-9]/.test(val)) score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;
  const levels = [
    { pct: '0%',   color: '#ff4444', text: 'Too weak' },
    { pct: '25%',  color: '#ff8800', text: 'Weak' },
    { pct: '50%',  color: '#ffcc00', text: 'Fair' },
    { pct: '75%',  color: '#88cc00', text: 'Good' },
    { pct: '100%', color: '#00d4aa', text: 'Strong 💪' },
  ];
  const level = levels[Math.max(0, val.length === 0 ? 0 : score)];
  fill.style.width      = level.pct;
  fill.style.background = level.color;
  label.textContent     = val.length === 0 ? 'Enter a password' : level.text;
  label.style.color     = level.color;
}

/* ─── Register Multi-Step ────────────────────── */
function nextRegStep(stepNum) {
  // Validate current step (basic)
  if (stepNum === 2) {
    const fname = document.getElementById('reg-fname');
    const email = document.getElementById('reg-email');
    if (fname && !fname.value.trim()) { shakeField(fname); return; }
    if (email && !email.value.includes('@')) { shakeField(email); return; }
  }
  if (stepNum === 3) {
    const pw  = document.getElementById('reg-password');
    const cpw = document.getElementById('reg-confirm');
    if (pw && pw.value.length < 8) { shakeField(pw); return; }
    if (cpw && cpw.value !== pw.value) { shakeField(cpw); return; }
  }

  for (let i = 1; i <= 3; i++) {
    const el = document.getElementById('reg-step-' + i);
    if (el) el.classList.toggle('hidden', i !== stepNum);
    const dot = document.getElementById('step-dot-' + i);
    if (dot) {
      dot.classList.toggle('active', i === stepNum);
      dot.classList.toggle('done', i < stepNum);
    }
  }
  // Update step lines
  document.querySelectorAll('#page-register .step-line').forEach((line, idx) => {
    line.classList.toggle('done', idx + 1 < stepNum);
  });
}

/* ─── Register Submit ────────────────────────── */
function handleRegister() {
  const terms = document.getElementById('reg-terms');
  if (!terms || !terms.checked) { shakeField(terms); return; }
  showPage('home');
}

/* ─── Login Submit ───────────────────────────── */
function handleLogin() {
  const email = document.querySelector('#page-login input[type="email"]');
  const pw    = document.getElementById('loginPassword');
  if (email && !email.value.includes('@')) { shakeField(email); return; }
  if (pw && pw.value.length < 4) { shakeField(pw); return; }

  const btn = document.querySelector('#page-login .form-btn');
  if (btn) { btn.textContent = 'Signing in…'; btn.style.opacity = '0.7'; }
  setTimeout(() => {
    showPage('home');
  }, 900);
}

/* ─── Loan Type Selection ────────────────────── */
function selectLoanType(el, type) {
  document.querySelectorAll('.loan-type-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  const sel = document.getElementById('lf-type');
  if (sel) sel.value = type;
  document.getElementById('loan-apply').scrollIntoView({ behavior: 'smooth' });
}

/* ─── Loan Multi-Step ────────────────────────── */
function nextLoanStep(stepNum) {
  if (stepNum === 2) {
    const amt = document.getElementById('lf-amount');
    if (amt && !amt.value) { shakeField(amt); return; }
  }
  if (stepNum === 3) {
    const fn = document.getElementById('lf-fname');
    const em = document.getElementById('lf-email');
    if (fn && !fn.value.trim()) { shakeField(fn); return; }
    if (em && !em.value.includes('@')) { shakeField(em); return; }
  }
  if (stepNum === 4) {
    buildLoanReview();
  }

  for (let i = 1; i <= 4; i++) {
    const el = document.getElementById('loan-step-' + i);
    if (el) el.classList.toggle('hidden', i !== stepNum);
    const dot = document.getElementById('loan-dot-' + i);
    if (dot) {
      dot.classList.toggle('active', i === stepNum);
      dot.classList.toggle('done', i < stepNum);
    }
  }
  document.querySelectorAll('#page-loan .step-line').forEach((line, idx) => {
    line.classList.toggle('done', idx + 1 < stepNum);
  });
}

function buildLoanReview() {
  const box = document.getElementById('loan-review-box');
  if (!box) return;
  const get = id => { const el = document.getElementById(id); return el ? el.value : ''; };
  box.innerHTML = `
    <div class="loan-review-section">Loan Details</div>
    <div class="loan-review-row"><span>Loan Type</span><span>${get('lf-type')}</span></div>
    <div class="loan-review-row"><span>Amount</span><span>${get('lf-currency')} ${Number(get('lf-amount')).toLocaleString() || '—'}</span></div>
    <div class="loan-review-row"><span>Purpose</span><span>${get('lf-purpose') || '—'}</span></div>
    <div class="loan-review-row"><span>Term</span><span>${get('lf-term')}</span></div>
    <div class="loan-review-section" style="margin-top:6px;">Personal Information</div>
    <div class="loan-review-row"><span>Full Name</span><span>${get('lf-fname')} ${get('lf-lname')}</span></div>
    <div class="loan-review-row"><span>Email</span><span>${get('lf-email') || '—'}</span></div>
    <div class="loan-review-row"><span>Phone</span><span>${get('lf-phone') || '—'}</span></div>
    <div class="loan-review-section" style="margin-top:6px;">Financial Details</div>
    <div class="loan-review-row"><span>Employment</span><span>${get('lf-employ')}</span></div>
    <div class="loan-review-row"><span>Annual Income</span><span>₹${Number(get('lf-income')).toLocaleString() || '—'}</span></div>
    <div class="loan-review-row"><span>Credit Score</span><span>${get('lf-credit')}</span></div>
  `;
}

/* ─── Loan Submit ────────────────────────────── */
function submitLoanApplication() {
  const consent = document.getElementById('lf-consent');
  if (!consent || !consent.checked) { shakeField(consent); return; }

  const btn = document.querySelector('#loan-step-4 .form-btn');
  if (btn) { btn.textContent = 'Submitting…'; btn.style.opacity = '0.7'; }

  setTimeout(() => {
    // Hide all steps, show success
    for (let i = 1; i <= 4; i++) {
      const s = document.getElementById('loan-step-' + i);
      if (s) s.classList.add('hidden');
    }
    const success = document.getElementById('loan-success');
    if (success) success.classList.remove('hidden');
    // Random ref number
    const ref = 'NP-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
    const refEl = document.getElementById('loan-ref-num');
    if (refEl) refEl.textContent = ref;
    // Update dots
    for (let i = 1; i <= 4; i++) {
      const dot = document.getElementById('loan-dot-' + i);
      if (dot) { dot.classList.remove('active'); dot.classList.add('done'); }
    }
  }, 1200);
}

/* ─── Reset Loan Form ────────────────────────── */
function resetLoanForm() {
  // Show step 1, hide rest and success
  for (let i = 1; i <= 4; i++) {
    const s = document.getElementById('loan-step-' + i);
    if (s) s.classList.toggle('hidden', i !== 1);
    const d = document.getElementById('loan-dot-' + i);
    if (d) { d.classList.toggle('active', i === 1); d.classList.remove('done'); }
  }
  const success = document.getElementById('loan-success');
  if (success) success.classList.add('hidden');
  document.querySelectorAll('#page-loan .step-line').forEach(l => l.classList.remove('done'));
  // Clear fields
  document.querySelectorAll('#loan-step-1 input, #loan-step-2 input, #loan-step-3 input').forEach(i => i.value = '');
}

/* ─── Loan Calculator ────────────────────────── */
function updateCalc() {
  const principal = parseFloat(document.getElementById('calc-amount').value) || 10000;
  const months    = parseInt(document.getElementById('calc-term').value) || 24;
  const annualRate = parseFloat(document.getElementById('calc-rate').value) || 5.9;

  // Update display labels
  document.getElementById('calc-amount-val').textContent = '₹' + principal.toLocaleString();
  document.getElementById('calc-term-val').textContent   = months + ' months';
  document.getElementById('calc-rate-val').textContent   = annualRate.toFixed(1) + '%';

  // Monthly payment calculation
  const r = annualRate / 100 / 12;
  let monthly;
  if (r === 0) {
    monthly = principal / months;
  } else {
    monthly = principal * (r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  }
  const totalRepayment = monthly * months;
  const totalInterest  = totalRepayment - principal;

  document.getElementById('calc-monthly').textContent   = '₹' + monthly.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  document.getElementById('calc-principal').textContent = '₹' + principal.toLocaleString();
  document.getElementById('calc-interest').textContent  = '₹' + totalInterest.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  document.getElementById('calc-total').textContent     = '₹' + totalRepayment.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  // Donut chart
  const circ = 2 * Math.PI * 50; // ≈ 314
  const principalFraction = principal / totalRepayment;
  const interestFraction  = totalInterest / totalRepayment;
  const pDash = circ * principalFraction;
  const iDash = circ * interestFraction;
  const iOffset = -(pDash); // interest starts after principal

  const dp = document.getElementById('donut-principal');
  const di = document.getElementById('donut-interest');
  if (dp) dp.setAttribute('stroke-dasharray', `${pDash} ${circ}`);
  if (di) {
    di.setAttribute('stroke-dasharray', `${iDash} ${circ}`);
    di.setAttribute('stroke-dashoffset', iOffset);
  }
}

/* ─── FAQ Toggle ─────────────────────────────── */
function toggleFaq(btn) {
  const answer = btn.nextElementSibling;
  const isOpen = answer.classList.contains('open');
  // Close all
  document.querySelectorAll('.faq-a').forEach(a => a.classList.remove('open'));
  document.querySelectorAll('.faq-q').forEach(q => q.classList.remove('open'));
  // Open clicked (if it was closed)
  if (!isOpen) {
    answer.classList.add('open');
    btn.classList.add('open');
  }
}

/* ─── Field Shake (validation) ───────────────── */
function shakeField(el) {
  if (!el) return;
  el.style.borderColor = '#ff4444';
  el.style.boxShadow   = '0 0 0 3px rgba(255,68,68,0.2)';
  el.style.animation   = 'shake 0.4s ease';
  setTimeout(() => {
    el.style.borderColor = '';
    el.style.boxShadow   = '';
    el.style.animation   = '';
  }, 1500);
}
// Inject shake keyframe
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
@keyframes shake {
  0%,100% { transform: translateX(0); }
  20%     { transform: translateX(-6px); }
  40%     { transform: translateX(6px); }
  60%     { transform: translateX(-4px); }
  80%     { transform: translateX(4px); }
}`;
document.head.appendChild(shakeStyle);

/* ─── Form button loading feedback ──────────── */
function initFormButtons() {
  document.querySelectorAll('.form-btn').forEach(btn => {
    // Only add listener to non-critical buttons (not ones with onclick handlers)
    if (!btn.getAttribute('onclick')) {
      btn.addEventListener('click', function() {
        const orig = this.textContent;
        this.style.opacity = '0.7';
        this.textContent = 'Please wait…';
        setTimeout(() => { this.textContent = orig; this.style.opacity = ''; }, 1400);
      });
    }
  });
}

/* ─── Smooth anchor scroll ───────────────────── */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href').slice(1);
  if (!id) return;
  const el = document.getElementById(id);
  if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
});

/* ─── Init ───────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initScrollAnimations();
  initCounters();
  initCardTilt();
  initFormButtons();
  updateCalc(); // Init calculator with defaults
});
/* =========================================================
   FEEDBACK PAGE JS
   ========================================================= */
let feedbackRating = 0;
let feedbackRecommend = '';

const ratingLabels = ['', 'Poor 😞', 'Fair 😐', 'Good 🙂', 'Great 😄', 'Excellent 🤩'];

function setRating(val) {
  feedbackRating = val;
  const stars = document.querySelectorAll('.fstar');
  stars.forEach((s, i) => {
    s.classList.toggle('active', i < val);
  });
  const label = document.getElementById('feedbackRatingLabel');
  if (label) label.textContent = ratingLabels[val] || '';
}

function setRecommend(val) {
  feedbackRecommend = val;
  ['yes', 'maybe', 'no'].forEach(id => {
    const btn = document.getElementById('fb-' + id);
    if (btn) btn.classList.toggle('selected', id === val);
  });
}

function submitFeedback() {
  const category = document.getElementById('fb-category')?.value;
  const message = document.getElementById('fb-message')?.value.trim();

  if (!feedbackRating) { alert('Please select a star rating.'); return; }
  if (!category) { alert('Please select a feedback category.'); return; }
  if (!message) { alert('Please enter your message.'); return; }

  // Hide form, show success
  const form = document.querySelector('#page-feedback .auth-form-wrap');
  const formChildren = form.querySelectorAll(':scope > *:not(#feedback-success)');
  formChildren.forEach(el => el.style.display = 'none');
  document.getElementById('feedback-success').style.display = 'block';
}

function resetFeedback() {
  feedbackRating = 0;
  feedbackRecommend = '';
  document.querySelectorAll('.fstar').forEach(s => s.classList.remove('active'));
  const label = document.getElementById('feedbackRatingLabel');
  if (label) label.textContent = '';
  ['fb-category','fb-name','fb-email','fb-subject','fb-message'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  ['yes','maybe','no'].forEach(id => {
    const btn = document.getElementById('fb-' + id);
    if (btn) btn.classList.remove('selected');
  });
  // Show form again, hide success
  const form = document.querySelector('#page-feedback .auth-form-wrap');
  const formChildren = form.querySelectorAll(':scope > *:not(#feedback-success)');
  formChildren.forEach(el => el.style.display = '');
  document.getElementById('feedback-success').style.display = 'none';
}