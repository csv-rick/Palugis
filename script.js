document.documentElement.classList.add('js');

const ready = (callback) => {
  if (document.readyState !== 'loading') {
    callback();
  } else {
    document.addEventListener('DOMContentLoaded', callback);
  }
};

ready(() => {
  const yearSpan = document.getElementById('year');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  const navLinks = document.querySelectorAll('a[href^="#"]');
  const topBarHeight = document.querySelector('.top-bar')?.offsetHeight || 0;

  navLinks.forEach((link) => {
    const targetId = link.getAttribute('href');
    if (!targetId || targetId.length <= 1) return;

    link.addEventListener('click', (event) => {
      const target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();
      const offset = target.getBoundingClientRect().top + window.pageYOffset - topBarHeight + 1;
      window.scrollTo({ top: offset, behavior: 'smooth' });
    });
  });

  const animatedItems = document.querySelectorAll('.animate-on-scroll');
  if (animatedItems.length) {
    if ('IntersectionObserver' in window) {
      const intersectionObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.2, rootMargin: '0px 0px -80px 0px' }
      );

      animatedItems.forEach((item) => {
        if (item.classList.contains('is-visible')) return;
        intersectionObserver.observe(item);
      });
    } else {
      animatedItems.forEach((item) => item.classList.add('is-visible'));
    }
  }

  const counters = document.querySelectorAll('.stat .number[data-target]');
  if (counters.length) {
    const animateCounter = (element) => {
      const targetValue = Number(element.dataset.target || 0);
      const prefix = element.dataset.prefix || '';
      const suffix = element.dataset.suffix || '';
      const duration = Number(element.dataset.duration || 1500);
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const value = Math.floor(progress * targetValue);
        element.textContent = `${prefix}${value}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          element.textContent = `${prefix}${targetValue}${suffix}`;
        }
      };

      requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window) {
      const counterObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.6 }
      );

      counters.forEach((counter) => {
        const prefix = counter.dataset.prefix || '';
        const suffix = counter.dataset.suffix || '';
        counter.textContent = `${prefix}0${suffix}`;
        counterObserver.observe(counter);
      });
    } else {
      counters.forEach((counter) => {
        const prefix = counter.dataset.prefix || '';
        const suffix = counter.dataset.suffix || '';
        counter.textContent = `${prefix}0${suffix}`;
        animateCounter(counter);
      });
    }
  }

  const form = document.querySelector('.contact-form');
  if (form) {
    const status = form.querySelector('.form-status');
    const submitButton = form.querySelector('button[type="submit"]');

    const setStatus = (message, type) => {
      if (!status) return;
      status.textContent = message;
      status.classList.remove('is-success', 'is-error');
      if (type) {
        status.classList.add(type === 'success' ? 'is-success' : 'is-error');
      }
    };

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const name = String(formData.get('name') || '').trim();
      const email = String(formData.get('email') || '').trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!name || !email) {
        setStatus('Por favor completa tu nombre y correo electrónico.', 'error');
        return;
      }

      if (!emailPattern.test(email)) {
        setStatus('Ingresa un correo electrónico válido.', 'error');
        return;
      }

      setStatus('Enviando solicitud...', null);
      if (submitButton) {
        submitButton.disabled = true;
      }

      setTimeout(() => {
        setStatus('¡Gracias! Hemos recibido tu solicitud y te contactaremos muy pronto.', 'success');
        if (submitButton) {
          submitButton.disabled = false;
        }
        form.reset();
      }, 1000 + Math.random() * 800);
    });
  }

  const testimonialCards = Array.from(document.querySelectorAll('.testimonial-card'));
  const testimonialButtons = document.querySelectorAll('.testimonial-toggle');
  if (testimonialCards.length > 1 && testimonialButtons.length) {
    let activeIndex = testimonialCards.findIndex((card) => card.classList.contains('is-active'));
    if (activeIndex < 0) activeIndex = 0;

    const setActiveCard = (nextIndex) => {
      testimonialCards.forEach((card, index) => {
        if (index === nextIndex) {
          card.classList.add('is-active');
          card.setAttribute('aria-hidden', 'false');
        } else {
          card.classList.remove('is-active');
          card.setAttribute('aria-hidden', 'true');
        }
      });
      activeIndex = nextIndex;
    };

    setActiveCard(activeIndex);

    const changeCard = (direction) => {
      const lastIndex = testimonialCards.length - 1;
      if (direction === 'next') {
        const next = activeIndex === lastIndex ? 0 : activeIndex + 1;
        setActiveCard(next);
      } else {
        const prev = activeIndex === 0 ? lastIndex : activeIndex - 1;
        setActiveCard(prev);
      }
    };

    testimonialButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const direction = button.dataset.direction === 'prev' ? 'prev' : 'next';
        changeCard(direction);
      });
    });

    let autoRotate = setInterval(() => changeCard('next'), 7000);

    const pauseRotation = () => {
      if (autoRotate) {
        clearInterval(autoRotate);
        autoRotate = null;
      }
    };

    const resumeRotation = () => {
      if (!autoRotate) {
        autoRotate = setInterval(() => changeCard('next'), 7000);
      }
    };

    testimonialCards.forEach((card) => {
      card.addEventListener('mouseenter', pauseRotation);
      card.addEventListener('mouseleave', resumeRotation);
    });

    testimonialButtons.forEach((button) => {
      button.addEventListener('mouseenter', pauseRotation);
      button.addEventListener('mouseleave', resumeRotation);
      button.addEventListener('focus', pauseRotation);
      button.addEventListener('blur', resumeRotation);
    });
  }
});
