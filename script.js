
// ===== HEADER SEARCH =====
const headerSearch = document.getElementById('header-search');
const searchDropdown = document.getElementById('search-dropdown');
const searchSubmit = document.querySelector('.search-submit');
const serviceCards = document.querySelectorAll('.service-card');

function showDropdown() {
    if (searchDropdown) searchDropdown.classList.add('active');
}

function hideDropdown() {
    if (searchDropdown) searchDropdown.classList.remove('active');
}

if (headerSearch) {
    headerSearch.addEventListener('focus', showDropdown);
    
    headerSearch.addEventListener('blur', function() {
        setTimeout(hideDropdown, 150);
    });
    
    headerSearch.addEventListener('input', function() {
        const searchText = this.value.toLowerCase().trim();
        serviceCards.forEach(function(card) {
            const name = card.querySelector('h3').textContent.toLowerCase();
            card.style.display = (searchText === '' || name.includes(searchText)) ? 'block' : 'none';
        });
    });
}

if (searchSubmit && headerSearch) {
    searchSubmit.addEventListener('click', function() {
        const searchText = headerSearch.value.toLowerCase().trim();
        let firstMatch = null;
        serviceCards.forEach(function(card) {
            const name = card.querySelector('h3').textContent.toLowerCase();
            if (name.includes(searchText)) {
                card.style.display = 'block';
                if (!firstMatch) firstMatch = card;
            } else {
                card.style.display = 'none';
            }
        });
        if (firstMatch) {
            firstMatch.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        hideDropdown();
        headerSearch.blur();
    });
}

if (headerSearch) {
    headerSearch.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            if (searchSubmit) searchSubmit.click();
        }
    });
}

if (searchDropdown) {
    searchDropdown.addEventListener('mousedown', function(e) {
        e.preventDefault();
    });
}

// ===== ANIMATED STAT COUNTERS (about.html) =====
const statNumbers = document.querySelectorAll('.stat-card h2[data-target]');
if (statNumbers.length) {
    const statObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                animateCount(entry.target);
                statObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    statNumbers.forEach(stat => statObserver.observe(stat));
}

function animateCount(el) {
    const target = parseInt(el.getAttribute('data-target'));
    let count = 0;
    const increment = target / 60;
    const timer = setInterval(function() {
        count += increment;
        if (count >= target) {
            el.textContent = target.toLocaleString() + '+';
            clearInterval(timer);
        } else {
            el.textContent = Math.floor(count).toLocaleString() + '+';
        }
    }, 16);
}

// ===== APPOINTMENT FORM DOCTOR CONTEXT =====
const selectedDoctorEl = document.getElementById('selected-doctor');
const selectedDoctorLabel = document.getElementById('selected-doctor-label');
const appointmentDepartment = document.getElementById('appointment-department');

function getUrlParams() {
    const params = new URLSearchParams(window.location.search);
    return {
        doctor: params.get('doctor'),
        specialty: params.get('specialty')
    };
}

if (selectedDoctorEl && selectedDoctorLabel) {
    const params = getUrlParams();
    if (params.doctor || params.specialty) {
        const parts = [];
        if (params.doctor) parts.push(params.doctor);
        if (params.specialty) parts.push(params.specialty);
        selectedDoctorLabel.textContent = 'Booking: ' + parts.join(' — ');
        selectedDoctorEl.style.display = 'block';
    }
}

if (appointmentDepartment) {
    const params = getUrlParams();
    if (params.specialty) {
        const normalized = params.specialty.toLowerCase();
        for (let i = 0; i < appointmentDepartment.options.length; i++) {
            if (appointmentDepartment.options[i].text.toLowerCase() === normalized) {
                appointmentDepartment.selectedIndex = i;
                break;
            }
        }
    }
}

// ===== APPOINTMENT FORM VALIDATION (appointment.html) =====
const submitBtn = document.querySelector('.submit-btn');
const appointmentForm = document.querySelector('.appointment-form');

function clearErrors() {
    document.querySelectorAll('.form-error').forEach(function(el) {
        el.textContent = '';
    });
    document.querySelectorAll('.form-group').forEach(function(el) {
        el.classList.remove('has-error');
    });
}

function showFieldError(field, message) {
    const formGroup = field.closest('.form-group');
    const errorEl = formGroup ? formGroup.querySelector('.form-error') : null;
    if (errorEl) errorEl.textContent = message;
    if (formGroup) formGroup.classList.add('has-error');
}

function hideFieldError(field) {
    const formGroup = field.closest('.form-group');
    const errorEl = formGroup ? formGroup.querySelector('.form-error') : null;
    if (errorEl) errorEl.textContent = '';
    if (formGroup) formGroup.classList.remove('has-error');
}

if (submitBtn && appointmentForm) {
    submitBtn.addEventListener('click', function(e) {
        e.preventDefault();
        clearErrors();

        const inputs = appointmentForm.querySelectorAll('input[type="text"], input[type="email"], input[type="date"]');
        const select = appointmentForm.querySelector('select');
        const textarea = appointmentForm.querySelector('textarea');

        const nameInput = inputs[0];
        const phoneInput = inputs[1];
        const emailInput = inputs[2];
        const dateInput = inputs[3];

        let hasError = false;

        if (!nameInput || !nameInput.value.trim()) {
            showFieldError(nameInput, 'Please enter your full name.');
            hasError = true;
        }

        if (!phoneInput || !phoneInput.value.trim()) {
            showFieldError(phoneInput, 'Please enter your phone number.');
            hasError = true;
        }

        if (!emailInput || !emailInput.value.trim()) {
            showFieldError(emailInput, 'Please enter your email address.');
            hasError = true;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())) {
            showFieldError(emailInput, 'Please enter a valid email address.');
            hasError = true;
        }

        if (!dateInput || !dateInput.value) {
            showFieldError(dateInput, 'Please select a preferred date.');
            hasError = true;
        }

        if (select && select.value === 'Select Department') {
            showFieldError(select, 'Please select a department.');
            hasError = true;
        }

        if (hasError) return;

        const name = nameInput.value.trim();
        const phone = phoneInput.value.trim();
        const email = emailInput.value.trim();
        const date = dateInput.value;
        const department = select ? select.value : '';

        const successEl = document.createElement('div');
        successEl.className = 'form-success';
        successEl.innerHTML = '<span class="form-success-icon" aria-hidden="true">&#10003;</span> Thank you ' + name + '! Your appointment for ' + department + ' on ' + date + ' has been requested. We\'ll contact you shortly.';
        appointmentForm.insertBefore(successEl, appointmentForm.firstChild);

        inputs.forEach(function(input) {
            if (input.type !== 'date') input.value = '';
        });
        if (dateInput) dateInput.value = '';
        if (select) select.selectedIndex = 0;
        if (textarea) textarea.value = '';

        setTimeout(function() {
            successEl.remove();
        }, 5000);
    });
}

// ===== MOBILE MENU TOGGLE =====
const mobileToggle = document.querySelector('.mobile-toggle');
const nav = document.querySelector('nav');

if (mobileToggle && nav) {
    mobileToggle.addEventListener('click', function() {
        nav.classList.toggle('open');
        this.classList.toggle('active');
    });
}

// Close mobile menu when clicking a link
document.querySelectorAll('nav ul li a').forEach(function(link) {
    link.addEventListener('click', function() {
        if (nav) nav.classList.remove('open');
        if (mobileToggle) mobileToggle.classList.remove('active');
    });
});

// ===== DOCTORS PAGE: search and filter =====
const doctorSearch = document.getElementById('doctor-search');
const doctorCards = document.querySelectorAll('.doctors-grid .doctor-card');
const filterBtns = document.querySelectorAll('.filter-btn');

function filterDoctors(searchText, specialty) {
    doctorCards.forEach(function(card) {
        const name = card.querySelector('h3').textContent.toLowerCase();
        const specialtyText = card.getAttribute('data-specialty') || '';
        const matchesSearch = name.includes(searchText.toLowerCase());
        const matchesSpecialty = specialty === 'all' || specialtyText === specialty;
        
        if (matchesSearch && matchesSpecialty) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });
}

if (doctorSearch) {
    doctorSearch.addEventListener('input', function() {
        const activeFilter = document.querySelector('.filter-btn.active');
        const specialty = activeFilter ? activeFilter.getAttribute('data-filter') : 'all';
        filterDoctors(this.value, specialty);
    });
}

filterBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
        filterBtns.forEach(function(b) { b.classList.remove('active'); });
        this.classList.add('active');
        const specialty = this.getAttribute('data-filter');
        const searchText = doctorSearch ? doctorSearch.value : '';
        filterDoctors(searchText, specialty);
    });
});

// ===== SCROLL REVEAL ANIMATION (all pages) =====
const revealTargets = document.querySelectorAll('.service-card, .offer-card, .doctor-card, .dept-card, .action-card');
const revealObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.15 });
revealTargets.forEach(el => revealObserver.observe(el));