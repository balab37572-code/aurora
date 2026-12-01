/* ============================================
   Aurora — Shared interactive behaviors
   ============================================ */

(function () {
    'use strict';

    const root = document.documentElement;

    /* ---------- Theme toggle ---------- */
    try {
        if (localStorage.getItem('aurora-theme') === 'light') {
            root.setAttribute('data-theme', 'light');
        }
    } catch (e) {
        /* Storage unavailable (e.g. restricted file:// context) — use default theme */
    }

    const themeToggle = document.createElement('button');
    themeToggle.type = 'button';
    themeToggle.className = 'theme-toggle';
    themeToggle.id = 'themeToggle';
    themeToggle.setAttribute('aria-label', 'Toggle color theme');
    themeToggle.textContent = root.getAttribute('data-theme') === 'light' ? '☀️' : '🌙';
    document.body.appendChild(themeToggle);

    themeToggle.addEventListener('click', function () {
        const isLight = root.getAttribute('data-theme') === 'light';
        if (isLight) {
            root.removeAttribute('data-theme');
            this.textContent = '🌙';
        } else {
            root.setAttribute('data-theme', 'light');
            this.textContent = '☀️';
        }
        try {
            localStorage.setItem('aurora-theme', isLight ? 'dark' : 'light');
        } catch (e) {
            /* Theme still toggles for this session */
        }
    });

    /* ---------- Validation helpers ---------- */
    function isValidEmail(value) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
    }

    function clearError(input) {
        if (!input) return;
        input.classList.remove('invalid');
        const wrapper = input.closest('.input-wrapper') || input;
        const next = wrapper.nextElementSibling;
        if (next && next.classList.contains('field-error')) next.remove();
    }

    function showError(input, message) {
        clearError(input);
        const error = document.createElement('span');
        error.className = 'field-error show';
        error.textContent = message;
        input.classList.add('invalid');
        const wrapper = input.closest('.input-wrapper') || input;
        wrapper.insertAdjacentElement('afterend', error);
    }

    document.querySelectorAll('input').forEach(function (input) {
        input.addEventListener('input', function () {
            clearError(input);
        });
    });

    const termsCheckbox = document.getElementById('terms');
    const termsErrorEl = document.getElementById('termsError');
    if (termsCheckbox && termsErrorEl) {
        termsCheckbox.addEventListener('change', function () {
            if (this.checked) {
                this.classList.remove('invalid');
                termsErrorEl.classList.remove('show');
            }
        });
    }

    /* ---------- Password visibility ---------- */
    document.querySelectorAll('.toggle-password').forEach(function (button) {
        button.addEventListener('click', function () {
            const targetId = this.getAttribute('data-target') || 'password';
            const input = document.getElementById(targetId);
            if (!input) return;

            const isPassword = input.getAttribute('type') === 'password';
            input.setAttribute('type', isPassword ? 'text' : 'password');
            this.textContent = isPassword ? '🙈' : '👁';
            this.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
        });
    });

    /* ---------- Password strength meter ---------- */
    const strengthMeter = document.getElementById('strengthMeter');
    const passwordForStrength = document.getElementById('password');

    if (strengthMeter && passwordForStrength) {
        const bars = strengthMeter.querySelectorAll('.strength-bar span');
        const label = document.getElementById('strengthLabel');
        const levels = [
            { name: '—', cls: '' },
            { name: 'Too short', cls: 'weak' },
            { name: 'Weak', cls: 'weak' },
            { name: 'Fair', cls: 'fair' },
            { name: 'Good', cls: 'good' },
            { name: 'Strong', cls: 'strong' }
        ];

        function updateStrength(value) {
            let score = 0;
            if (value.length >= 8) score++;
            if (value.length >= 12) score++;
            if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
            if (/\d/.test(value)) score++;
            if (/[^A-Za-z0-9]/.test(value)) score++;

            if (value.length > 0 && score === 0) score = 1;
            score = Math.min(score, 5);

            const level = levels[score];
            bars.forEach(function (bar, index) {
                bar.className = '';
                if (index < Math.min(score, 4)) {
                    bar.classList.add('active', level.cls);
                }
            });
            label.textContent = level.name;
            label.style.color = value ? '' : 'var(--text-muted)';
        }

        passwordForStrength.addEventListener('input', function () {
            updateStrength(this.value);
        });
        updateStrength(passwordForStrength.value);
    }

    /* ---------- Login form ---------- */
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const email = document.getElementById('email');
            const password = document.getElementById('password');
            let valid = true;

            if (!email.value.trim()) {
                showError(email, 'Please enter your email address.');
                valid = false;
            } else if (!isValidEmail(email.value)) {
                showError(email, 'Please enter a valid email address.');
                valid = false;
            }

            if (!password.value) {
                showError(password, 'Please enter your password.');
                valid = false;
            }

            if (!valid) return;

            const btn = this.querySelector('.submit-btn');
            btn.textContent = 'Signing in...';
            btn.style.opacity = '0.8';

            setTimeout(function () {
                const name = email.value.split('@')[0];
                window.location.href = 'dashboard.html?name=' + encodeURIComponent(name);
            }, 500);
        });
    }

    /* ---------- Signup form ---------- */
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const fullname = document.getElementById('fullname');
            const email = document.getElementById('email');
            const password = document.getElementById('password');
            const confirm = document.getElementById('confirmPassword');
            const terms = document.getElementById('terms');
            let valid = true;

            if (fullname.value.trim().length < 2) {
                showError(fullname, 'Please enter your full name.');
                valid = false;
            }

            if (!email.value.trim()) {
                showError(email, 'Please enter your email address.');
                valid = false;
            } else if (!isValidEmail(email.value)) {
                showError(email, 'Please enter a valid email address.');
                valid = false;
            }

            if (password.value.length < 8) {
                showError(password, 'Password must be at least 8 characters.');
                valid = false;
            }

            if (!confirm.value) {
                showError(confirm, 'Please confirm your password.');
                valid = false;
            } else if (password.value !== confirm.value) {
                showError(confirm, 'Passwords do not match.');
                valid = false;
            }

            const termsError = document.getElementById('termsError');
            if (!terms.checked) {
                terms.classList.add('invalid');
                termsError.classList.add('show');
                valid = false;
            } else {
                terms.classList.remove('invalid');
                termsError.classList.remove('show');
            }

            if (!valid) return;

            const name = fullname.value.trim().split(' ')[0];
            window.location.href = 'dashboard.html?name=' + encodeURIComponent(name);
        });
    }

    /* ---------- Reset password form ---------- */
    const resetForm = document.getElementById('resetForm');
    if (resetForm) {
        resetForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const email = document.getElementById('email');
            if (!email.value.trim()) {
                showError(email, 'Please enter your email address.');
                return;
            }
            if (!isValidEmail(email.value)) {
                showError(email, 'Please enter a valid email address.');
                return;
            }

            document.getElementById('sentEmail').textContent = email.value;
            document.getElementById('successMessage').classList.add('show');
            this.querySelector('.submit-btn').textContent = 'Link sent ✓';
        });
    }

    /* ---------- Demo social buttons ---------- */
    document.querySelectorAll('.social-btn').forEach(function (button) {
        button.addEventListener('click', function () {
            alert('Social sign-in is a demo in this template.');
        });
    });
})();
