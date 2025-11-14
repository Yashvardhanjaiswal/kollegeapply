const PIPEDREAM_URL = "https://eowgnbc2nfvkcc9.m.pipedream.net";
document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    initScrollReveal();
    initFeesModal();
    initForm();
    loadCourses();
    initNavbarScroll();
});

// Navigation Scroll Effect
function initNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    const hero = document.querySelector('.hero');
    const heroHeight = hero.offsetHeight;

    window.addEventListener('scroll', function() {
        const scrollPosition = window.scrollY;
        
        if (scrollPosition > heroHeight - 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// Navigation
function initNavigation() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (navToggle) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
        });
    });
}

function initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    const revealElements = document.querySelectorAll('.section-title');
    revealElements.forEach(el => observer.observe(el));
}

// Fees Modal
function initFeesModal() {
    const modal = document.getElementById('feesModal');
    const modalBtns = document.querySelectorAll('#feesModalBtn, #feesModalBtn2');
    const closeBtn = document.querySelector('.modal-close');
    const feesContent = document.getElementById('feesContent');
    const feesLoading = document.getElementById('feesLoading');
    const feesError = document.getElementById('feesError');

    function openModal() {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        loadFeesData();
    }

    function closeModal() {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    modalBtns.forEach(btn => {
        btn.addEventListener('click', openModal);
    });

    closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeModal();
        }
    });

    async function loadFeesData() {
        feesLoading.style.display = 'block';
        feesContent.style.display = 'none';
        feesError.textContent = '';

        try {
            const response = await fetch('data.json');
            if (!response.ok) throw new Error('Failed to load fee data');
            
            const data = await response.json();
            displayFees(data.courses);
        } catch (error) {
            feesError.textContent = 'Unable to load fee structure. Please try again later.';
            console.error('Error loading fees:', error);
        } finally {
            feesLoading.style.display = 'none';
        }
    }

    function displayFees(courses) {
        feesContent.innerHTML = '';
        
        if (!courses || courses.length === 0) {
            feesError.textContent = 'No fee data available.';
            return;
        }

        courses.forEach(course => {
            const feeItem = document.createElement('div');
            feeItem.className = 'fee-item-modal';
            feeItem.innerHTML = `
                <div class="fee-course">
                    <strong>${escapeHtml(course.name)}</strong>
                    <div class="duration">${escapeHtml(course.duration)}</div>
                </div>
                <div class="fee-range">${escapeHtml(course.fee_range.min)} - ${escapeHtml(course.fee_range.max)}</div>
            `;
            feesContent.appendChild(feeItem);
        });

        feesContent.style.display = 'block';
    }
}

// Load Courses from JSON
async function loadCourses() {
    const container = document.getElementById('coursesContainer');
    
    try {
        const response = await fetch('data.json');
        const data = await response.json();
        
        if (data.courses && Array.isArray(data.courses)) {
            displayCourses(data.courses.slice(0, 6)); // Show first 6 courses
        }
    } catch (error) {
        console.error('Error loading courses:', error);
        container.innerHTML = '<p>Unable to load courses at the moment.</p>';
    }
}

function displayCourses(courses) {
    const container = document.getElementById('coursesContainer');
    container.innerHTML = '';

    courses.forEach(course => {
        const courseCard = document.createElement('div');
        courseCard.className = 'course-card';
        courseCard.innerHTML = `
            <h3>${escapeHtml(course.name)}</h3>
            <div class="duration">${escapeHtml(course.duration)}</div>
            <div class="fee">${escapeHtml(course.fee_range.min)} - ${escapeHtml(course.fee_range.max)}</div>
        `;
        container.appendChild(courseCard);
    });
}

// Lead Form
function initForm() {
    const form = document.getElementById('leadForm');
    const phoneInput = document.getElementById('phone');

    phoneInput.addEventListener('input', function(e) {
        e.target.value = e.target.value.replace(/\D/g, '');
    });

    form.addEventListener('submit', handleFormSubmit);
}

async function handleFormSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const data = {
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        state: formData.get('state'),
        course: formData.get('course'),
        intake: formData.get('intake'),
        consent: formData.get('consent') === 'on',
        source: 'LP1_Amity',
        timestamp: new Date().toISOString()
    };

    // Validate form
    if (!validateForm(data)) {
        return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    try {
        submitBtn.textContent = 'Submitting...';
        submitBtn.disabled = true;

        const response = await fetch(PIPEDREAM_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            showMessage('formMessage', 'Thank you! Your application has been submitted successfully.', 'success');
            form.reset();
        } else {
            throw new Error('Server responded with error');
        }
    } catch (error) {
        console.error('Error submitting form:', error);
        showMessage('formMessage', 'Sorry, there was an error submitting your application. Please try again.', 'error');
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

function validateForm(data) {
    let isValid = true;
    const errors = {};
    clearErrors();

    if (!data.name.trim()) {
        errors.name = 'Full name is required';
        isValid = false;
    }

    if (!data.email.trim()) {
        errors.email = 'Email is required';
        isValid = false;
    } else if (!isValidEmail(data.email)) {
        errors.email = 'Please enter a valid email address';
        isValid = false;
    }

    if (!data.phone.trim()) {
        errors.phone = 'Phone number is required';
        isValid = false;
    } else if (data.phone.length !== 10) {
        errors.phone = 'Phone number must be 10 digits';
        isValid = false;
    }

    if (!data.state.trim()) {
        errors.state = 'State is required';
        isValid = false;
    }

    if (!data.course) {
        errors.course = 'Please select a course';
        isValid = false;
    }

    if (!data.intake) {
        errors.intake = 'Please select intake year';
        isValid = false;
    }

    if (!data.consent) {
        errors.consent = 'You must agree to receive information';
        isValid = false;
    }

    Object.keys(errors).forEach(field => {
        const errorElement = document.getElementById(field + 'Error');
        if (errorElement) {
            errorElement.textContent = errors[field];
        }
    });

    return isValid;
}

function clearErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(el => {
        el.textContent = '';
    });
    showMessage('formMessage', '', '');
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showMessage(containerId, message, type) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.textContent = message;
    container.className = `form-message ${type}`;
    container.style.display = message ? 'block' : 'none';
}

function escapeHtml(unsafe) {
    if (typeof unsafe !== 'string') return unsafe;
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function scrollToForm() {
    document.getElementById('contact').scrollIntoView({ 
        behavior: 'smooth' 
    });
}