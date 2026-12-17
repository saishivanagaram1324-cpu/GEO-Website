/* ======================================================
   ORRION — Modern Interactive Features
   ====================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // Keep the site interactive if the optional smooth-scrolling library cannot load.
  if (typeof Lenis !== 'undefined') {
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);
  }

  // 1. Scroll indicator fade-out
  const scrollIndicator = document.getElementById('scrollIndicator');
  if (scrollIndicator) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 100) {
        scrollIndicator.style.opacity = '0';
        scrollIndicator.style.pointerEvents = 'none';
      } else {
        scrollIndicator.style.opacity = '1';
        scrollIndicator.style.pointerEvents = 'auto';
      }
    }, { passive: true });
  }

  // 2. Intersection Observer for fade-up animation (.reveal)
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });
    reveals.forEach(el => observer.observe(el));
  }

  // 3. Stats Count-Up Animation
  const statNumbers = document.querySelectorAll('.stat-number');
  if (statNumbers.length) {
    const countUp = (el) => {
      const target = parseInt(el.getAttribute('data-target'), 10);
      const prefix = el.getAttribute('data-prefix') || '';
      const suffix = el.getAttribute('data-suffix') || '';
      const duration = 3000; // 3 seconds
      const startTime = performance.now();

      const updateNumber = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Ease-out quad formula
        const easeProgress = progress * (2 - progress);
        
        const currentValue = Math.floor(easeProgress * target);
        
        // Format numbers (e.g. 165000 -> 165,000)
        if (target >= 1000) {
          el.textContent = prefix + currentValue.toLocaleString() + suffix;
        } else {
          el.textContent = prefix + currentValue + suffix;
        }

        if (progress < 1) {
          requestAnimationFrame(updateNumber);
        } else {
          el.textContent = prefix + target.toLocaleString() + suffix;
          // Add class to parent highlight-circle container if present
          const parentHighlight = el.closest('.highlight-circle');
          if (parentHighlight) {
            parentHighlight.classList.add('show-circle');
          }
        }
      };

      requestAnimationFrame(updateNumber);
    };

    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          countUp(entry.target);
          statsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    statNumbers.forEach(num => statsObserver.observe(num));
  }


  // 5. Section-Relative Parallax Scrolling
  const parallaxElements = document.querySelectorAll('.parallax-element');
  if (parallaxElements.length) {
    const updateParallax = () => {
      const vh = window.innerHeight;
      parallaxElements.forEach(el => {
        const parent = el.closest('section') || el.parentElement;
        const rect = parent.getBoundingClientRect();
        if (rect.top < vh && rect.bottom > 0) {
          const speed = parseFloat(el.getAttribute('data-speed')) || 0;
          const sectionCenter = rect.top + rect.height / 2;
          const viewportCenter = vh / 2;
          const offset = (sectionCenter - viewportCenter) * (speed - 1);
          
          if (el.classList.contains('hero-circles-fg')) {
            el.style.transform = `translateY(${offset}px) rotate(8deg)`;
          } else {
            el.style.transform = `translateY(${offset}px)`;
          }
        }
      });
    };

    window.addEventListener('scroll', updateParallax, { passive: true });
    window.addEventListener('resize', updateParallax);
    updateParallax();
  }

  // 6. Pain Section Search Animation
  const painSection = document.getElementById('the-shift');
  const searchAnimContainer = document.getElementById('painSearchAnim');
  const searchBar = document.getElementById('searchBar');
  const searchText = document.getElementById('searchText');
  const searchCursor = document.getElementById('searchCursor');

  if (painSection && searchAnimContainer && searchBar && searchText && searchCursor) {
    let hasAnimated = false;
    const wait = (ms) => new Promise(r => setTimeout(r, ms));

    const typeText = async (text, speed = 65, reverse = false) => {
      if (reverse) {
        for (let i = text.length; i >= 0; i--) {
          searchText.textContent = text.substring(0, i);
          await wait(speed);
        }
      } else {
        for (let i = 0; i <= text.length; i++) {
          searchText.textContent = text.substring(0, i);
          await wait(speed);
        }
      }
    };

    const runSearchAnimation = async () => {
      // 1. Fade in circle
      searchBar.classList.add('is-visible');
      await wait(300);

      // 2. Expand horizontally
      searchBar.classList.add('is-expanded');
      await wait(500);

      // 3. Show cursor, type text
      searchCursor.classList.add('is-blinking');
      const text1 = 'best options for my needs';
      await typeText(text1, 55);

      // 4. Cursor blinks twice (0.5s each blink = 1s total approx)
      await wait(1000);

      // 5. Text clears
      await typeText(text1, 28, true);

      // 6. Retypes
      const text2 = 'which business should I choose';
      await typeText(text2, 55);

      // 7. Cursor blinks once then stops — final state holds
      await wait(500);
      searchCursor.classList.remove('is-blinking');
      searchCursor.classList.add('is-solid');
    };

    const searchObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !hasAnimated) {
          hasAnimated = true;
          runSearchAnimation();
          searchObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    searchObserver.observe(painSection);
  }

  // 7. Cinematic Section 7 Text Animation Setup
  const setupCinematicText = () => {
    const wrapper = document.querySelector('.cinematic-wrapper');
    const phrase = document.querySelector('.cinematic-phrase');
    const section = document.getElementById('re-agitate');
    if (!wrapper || !phrase || !section) return;

    const sectionRect = section.getBoundingClientRect();
    const wrapperRect = wrapper.getBoundingClientRect();

    // Center of the section on horizontal axis:
    const sectionCenterX = sectionRect.width / 2;

    // Center of the wrapper relative to the section:
    const wrapperCenterX = wrapperRect.left - sectionRect.left + wrapperRect.width / 2;

    const translateX = sectionCenterX - wrapperCenterX;

    phrase.style.setProperty('--start-x', `${translateX}px`);
  };

  // 8. Search Data Lightbox Modal & Laser Scanner
  const modalTrigger = document.getElementById('queryPlaceholderTrigger');
  const modalOverlay = document.getElementById('searchDataModal');
  const modalCloseBtn = document.getElementById('dataModalCloseBtn');
  const laserScannerBox = document.getElementById('laserScannerBox');
  const laserScannerLine = document.getElementById('laserScannerLine');
  const laserScannerDot = document.getElementById('laserScannerDot');

  // Laser Tracker Logic on Search Data Table
  if (laserScannerBox && laserScannerLine && laserScannerDot) {
    laserScannerBox.addEventListener('mouseenter', () => {
      laserScannerLine.classList.add('active');
    });

    laserScannerBox.addEventListener('mouseleave', () => {
      laserScannerLine.classList.remove('active');
    });

    laserScannerBox.addEventListener('mousemove', (e) => {
      const rect = laserScannerBox.getBoundingClientRect();
      const y = e.clientY - rect.top;
      const x = e.clientX - rect.left;

      laserScannerLine.style.top = `${y}px`;
      laserScannerDot.style.left = `${x}px`;
    });
  }

  // 9. AI Screenshot Coverflow Carousel
  const coverflow = document.getElementById('aiCoverflow');
  if (coverflow) {
    const cards = Array.from(coverflow.querySelectorAll('.ai-coverflow-card'));
    const tabs = Array.from(coverflow.querySelectorAll('.ai-coverflow-tab'));
    const dots = Array.from(coverflow.querySelectorAll('.ai-coverflow-dot'));
    const prevBtn = document.getElementById('coverflowPrevBtn');
    const nextBtn = document.getElementById('coverflowNextBtn');
    let currentIndex = 0;
    const total = cards.length;

    function updateCoverflow(newIndex) {
      if (newIndex < 0) newIndex = total - 1;
      if (newIndex >= total) newIndex = 0;
      currentIndex = newIndex;

      cards.forEach((card, idx) => {
        card.classList.remove('active', 'prev', 'next');
        if (idx === currentIndex) {
          card.classList.add('active');
        } else if (idx === (currentIndex + 1) % total) {
          card.classList.add('next');
        } else if (idx === (currentIndex - 1 + total) % total) {
          card.classList.add('prev');
        }
      });

      tabs.forEach((tab, idx) => {
        tab.classList.toggle('active', idx === currentIndex);
      });

      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === currentIndex);
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => updateCoverflow(currentIndex - 1));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => updateCoverflow(currentIndex + 1));
    }

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const idx = parseInt(tab.getAttribute('data-index'), 10);
        if (!isNaN(idx)) updateCoverflow(idx);
      });
    });

    dots.forEach(dot => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.getAttribute('data-index'), 10);
        if (!isNaN(idx)) updateCoverflow(idx);
      });
    });

    // Clicking non-active cards brings them into focus
    cards.forEach(card => {
      card.addEventListener('click', (e) => {
        if (card.classList.contains('prev')) {
          e.stopPropagation();
          updateCoverflow(currentIndex - 1);
        } else if (card.classList.contains('next')) {
          e.stopPropagation();
          updateCoverflow(currentIndex + 1);
        }
      });
    });

    // Touch swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;
    const stage = coverflow.querySelector('.ai-coverflow-stage-wrap');
    if (stage) {
      stage.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });
      stage.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchEndX - touchStartX;
        if (Math.abs(diff) > 40) {
          if (diff < 0) {
            updateCoverflow(currentIndex + 1);
          } else {
            updateCoverflow(currentIndex - 1);
          }
        }
      }, { passive: true });
    }
  }

  // 10. Screenshot Lightbox Handler
  const screenshotWraps = document.querySelectorAll('.ai-capture-preview-wrap');
  const screenshotModal = document.getElementById('screenshotLightboxModal');
  const screenshotImg = document.getElementById('screenshotLightboxImg');
  const screenshotCaption = document.getElementById('screenshotLightboxCaption');
  const screenshotClose = document.getElementById('screenshotLightboxClose');

  if (screenshotWraps.length && screenshotModal && screenshotImg && screenshotCaption) {
    screenshotWraps.forEach(wrap => {
      wrap.addEventListener('click', (e) => {
        const card = wrap.closest('.ai-coverflow-card');
        if (card && !card.classList.contains('active')) {
          // If the card is not active (i.e. peeking), do not trigger modal
          return;
        }
        const src = wrap.getAttribute('data-img-src');
        const caption = wrap.getAttribute('data-caption') || '';
        screenshotImg.src = decodeURIComponent(src);
        screenshotCaption.innerHTML = caption;
        screenshotModal.classList.add('active');
        screenshotModal.setAttribute('aria-hidden', 'false');
      });
    });

    const closeScreenshotModal = () => {
      screenshotModal.classList.remove('active');
      screenshotModal.setAttribute('aria-hidden', 'true');
      screenshotImg.src = '';
    };

    if (screenshotClose) {
      screenshotClose.addEventListener('click', closeScreenshotModal);
    }

    screenshotModal.addEventListener('click', (e) => {
      if (e.target === screenshotModal) {
        closeScreenshotModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && screenshotModal.classList.contains('active')) {
        closeScreenshotModal();
      }
    });
  }
});

if (window.innerWidth <= 768) {
  document.querySelectorAll('.proof-card-new').forEach(card => {
    card.addEventListener('touchstart', function() {
      this.classList.add('touch-active');
      setTimeout(() => this.classList.remove('touch-active'), 600);
    }, { passive: true });
  });
}

