document.addEventListener('DOMContentLoaded', function() {
  var sections = document.querySelectorAll('[data-knr-before-after]');
  if (!sections.length) return;

  sections.forEach(function(section) {
    var compare = section.querySelector('.knr-before-after__images');
    var handle = section.querySelector('[data-knr-handle]');
    if (!compare) return;

    var dragging = false;

    function setPosition(percent) {
      var clamped = Math.min(100, Math.max(0, percent));
      compare.style.setProperty('--pos', clamped + '%');
    }

    function percentFromClientX(clientX) {
      var rect = compare.getBoundingClientRect();
      var x = clientX - rect.left;
      return (x / rect.width) * 100;
    }

    function startDrag(e) {
      dragging = true;
      compare.classList.add('is-dragging');
      movePosition(e);
      if (e.cancelable) e.preventDefault();
    }

    function movePosition(e) {
      if (!dragging) return;
      var clientX = e.touches ? e.touches[0].clientX : e.clientX;
      setPosition(percentFromClientX(clientX));
    }

    function endDrag() {
      dragging = false;
      compare.classList.remove('is-dragging');
    }

    if (handle) {
      handle.addEventListener('mousedown', startDrag);
    }

    window.addEventListener('mousemove', movePosition);
    window.addEventListener('mouseup', endDrag);

    if (handle) {
      handle.addEventListener('touchstart', startDrag, { passive: false });
    }

    window.addEventListener('touchmove', movePosition, { passive: false });
    window.addEventListener('touchend', endDrag);

    compare.addEventListener('click', function(e) {
      if (handle && e.target === handle) return;
      setPosition(percentFromClientX(e.clientX));
    });

    if (handle) {
      handle.addEventListener('keydown', function(e) {
        var current = parseFloat(compare.style.getPropertyValue('--pos')) || 50;
        var step = 5;
        if (e.key === 'ArrowLeft') { setPosition(current - step); e.preventDefault(); }
        if (e.key === 'ArrowRight') { setPosition(current + step); e.preventDefault(); }
        if (e.key === 'Home') { setPosition(0); e.preventDefault(); }
        if (e.key === 'End') { setPosition(100); e.preventDefault(); }
      });
    }

    setPosition(50);

    if (section.hasAttribute('data-knr-animate') && 'IntersectionObserver' in window) {
      var header = section.querySelector('.knr-before-after__header');
      if (header) {
        header.style.opacity = '0';
        header.style.transform = 'translateY(20px)';
        header.style.transition = 'opacity 0.6s ease, transform 0.6s ease';

        var observer = new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            if (entry.isIntersecting) {
              header.style.opacity = '1';
              header.style.transform = 'translateY(0)';
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.15 });
        observer.observe(header);
      }
    }
  });
});

/* ============================================
   knr-faq - FAQ Accordion
   ============================================ */
(function() {
  function initFaq() {
    var faqSections = document.querySelectorAll('[data-knr-faq]');
    if (!faqSections.length) return;

    faqSections.forEach(function(section) {
      initFaqSection(section);
    });
  }

  function initFaqSection(section) {
    var items = section.querySelectorAll('[data-faq-item]');
    var singleOpen = section.getAttribute('data-single-open') === 'true';
    var duration = parseInt(section.style.getPropertyValue('--animation-duration')) || 300;

    items.forEach(function(item) {
      if (item.hasAttribute('data-faq-init')) return;
      item.setAttribute('data-faq-init', '');

      var toggle = item.querySelector('[data-faq-toggle]');
      var panel = item.querySelector('[data-faq-panel]');
      if (!toggle || !panel) return;

      function setHeight(height) {
        panel.style.maxHeight = height + 'px';
        panel.style.opacity = height > 0 ? '1' : '0';
      }

      function closePanel() {
        item.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        panel.style.overflow = 'hidden';
        setHeight(0);
      }

      function openPanel() {
        item.classList.add('is-open');
        toggle.setAttribute('aria-expanded', 'true');
        panel.style.overflow = 'hidden';
        var contentHeight = panel.querySelector('.knr-faq__answer-content').scrollHeight + 2;
        setHeight(contentHeight);
        setTimeout(function() {
          panel.style.overflow = '';
        }, duration);
      }

      function toggleItem() {
        var isOpen = item.classList.contains('is-open');

        if (singleOpen && !isOpen) {
          items.forEach(function(other) {
            if (other !== item) {
              other.classList.remove('is-open');
              var otherToggle = other.querySelector('[data-faq-toggle]');
              if (otherToggle) otherToggle.setAttribute('aria-expanded', 'false');
              var otherPanel = other.querySelector('[data-faq-panel]');
              if (otherPanel) {
                otherPanel.style.maxHeight = '0';
                otherPanel.style.opacity = '0';
              }
            }
          });
        }

        if (isOpen) {
          closePanel();
        } else {
          openPanel();
        }
      }

      toggle.addEventListener('click', toggleItem);

      toggle.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleItem();
        }
      });

      if (item.classList.contains('is-open')) {
        panel.style.overflow = 'hidden';
        var h = panel.querySelector('.knr-faq__answer-content').scrollHeight + 2;
        panel.style.maxHeight = h + 'px';
        panel.style.opacity = '1';
        setTimeout(function() {
          panel.style.overflow = '';
        }, duration);
      }
    });

    if (section.hasAttribute('data-knr-animate') && 'IntersectionObserver' in window) {
      var header = section.querySelector('.knr-faq__header');
      if (header) {
        header.style.opacity = '0';
        header.style.transform = 'translateY(20px)';
        header.style.transition = 'opacity 0.6s ease, transform 0.6s ease';

        var observer = new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            if (entry.isIntersecting) {
              header.style.opacity = '1';
              header.style.transform = 'translateY(0)';
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.15 });
        observer.observe(header);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFaq);
  } else {
    initFaq();
  }

  if (window.Shopify && Shopify.section && Shopify.section.API) {
    document.addEventListener('shopify:section:load', function(e) {
      initFaqSection(e.target);
    });
  }
})();

/* ============================================
   knr-how-to-use - Slider
   ============================================ */
document.addEventListener('DOMContentLoaded', function() {
  var sections = document.querySelectorAll('[data-knr-how-to-use]');
  if (!sections.length) return;

  sections.forEach(function(section) {
    var slider = section.querySelector('[data-slider]');
    var track = section.querySelector('[data-slider-track]');
    var originalSlides = Array.from(track.querySelectorAll('[data-slide]'));
    var dots = section.querySelectorAll('[data-dot]');
    if (!slider || !track || originalSlides.length < 2) return;

    var total = originalSlides.length;
    var currentIndex = 1;
    var isAnimating = false;
    var isDragging = false;
    var startX = 0;
    var startY = 0;
    var distX = 0;
    var startTranslate = 0;

    track.appendChild(originalSlides[0].cloneNode(true));
    track.insertBefore(originalSlides[total - 1].cloneNode(true), track.firstChild);

    track.style.transition = 'none';
    void track.offsetHeight;

    function getGap() {
      var g = window.getComputedStyle(track).gap;
      return g === 'normal' ? 0 : parseFloat(g) || 0;
    }

    function getStep() {
      return track.children[0].offsetWidth + getGap();
    }

    function setTransform(val, animate) {
      track.style.transition = animate ? 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)' : 'none';
      if (!animate) void track.offsetHeight;
      track.style.transform = 'translateX(' + val + 'px)';
    }

    function getRealIndex(index) {
      if (index <= 0) return total - 1;
      if (index >= total + 1) return 0;
      return index - 1;
    }

    function updateDots(realIndex) {
      dots.forEach(function(dot, i) {
        dot.classList.toggle('is-active', i === realIndex);
      });
    }

    function goToSlide(targetIndex, animate) {
      if (animate !== false && isAnimating) return;
      animate = animate !== false;
      if (animate) isAnimating = true;
      currentIndex = targetIndex;
      setTransform(-(currentIndex * getStep()), animate);
      updateDots(getRealIndex(currentIndex));
      if (!animate) isAnimating = false;
    }

    track.addEventListener('transitionend', function(e) {
      if (e.propertyName !== 'transform') return;
      isAnimating = false;
      if (currentIndex === 0) {
        goToSlide(total, false);
      } else if (currentIndex === total + 1) {
        goToSlide(1, false);
      }
    });

    slider.addEventListener('touchstart', function(e) {
      if (isAnimating) return;
      var t = e.touches[0];
      startX = t.clientX;
      startY = t.clientY;
      distX = 0;
      startTranslate = -(currentIndex * getStep());
      isDragging = true;
      setTransform(startTranslate, false);
    }, { passive: true });

    slider.addEventListener('touchmove', function(e) {
      if (!isDragging) return;
      var t = e.touches[0];
      var dx = t.clientX - startX;
      var dy = t.clientY - startY;
      if (Math.abs(dx) > Math.abs(dy)) e.preventDefault();
      distX = dx;
      var moveTo = startTranslate + dx;
      if ((currentIndex === 0 && dx > 0) || (currentIndex === total + 1 && dx < 0)) {
        moveTo = startTranslate + dx * 0.3;
      }
      track.style.transition = 'none';
      track.style.transform = 'translateX(' + moveTo + 'px)';
    }, { passive: false });

    slider.addEventListener('touchend', function() {
      if (!isDragging) return;
      isDragging = false;
      if (Math.abs(distX) > 50) {
        goToSlide(distX < 0 ? currentIndex + 1 : currentIndex - 1);
      } else {
        goToSlide(currentIndex);
      }
    }, { passive: true });

    slider.addEventListener('keydown', function(e) {
      if (e.key === 'ArrowLeft') { goToSlide(currentIndex - 1); e.preventDefault(); }
      if (e.key === 'ArrowRight') { goToSlide(currentIndex + 1); e.preventDefault(); }
    });

    dots.forEach(function(dot) {
      dot.addEventListener('click', function() {
        goToSlide(parseInt(this.getAttribute('data-index')) + 1);
      });
    });

    var resizeTimer;
    window.addEventListener('resize', function() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function() {
        goToSlide(currentIndex, false);
      }, 250);
    });

    goToSlide(1, false);

    if (section.hasAttribute('data-knr-animate') && 'IntersectionObserver' in window) {
      var header = section.querySelector('.knr-how-to-use__header');
      if (header) {
        header.style.opacity = '0';
        header.style.transform = 'translateY(20px)';
        header.style.transition = 'opacity 0.6s ease, transform 0.6s ease';

        var observer = new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            if (entry.isIntersecting) {
              header.style.opacity = '1';
              header.style.transform = 'translateY(0)';
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.15 });
        observer.observe(header);
      }
    }
  });
});

/* ============================================
   knr-promo: AJAX add-to-cart + parallax
   ============================================ */
document.addEventListener('DOMContentLoaded', function() {
  var promoSections = document.querySelectorAll('[data-knr-promo]');
  promoSections.forEach(function(section) {
    var variantsWrap = section.querySelector('[data-promo-variants]');
    var variantInput = section.querySelector('[data-promo-variant-input]');
    var priceEl = section.querySelector('.knr-promo__card-price');

    if (variantsWrap && variantInput) {
      variantsWrap.addEventListener('click', function(e) {
        var btn = e.target.closest('[data-promo-variant-id]');
        if (!btn) return;

        variantsWrap.querySelectorAll('[data-promo-variant-id]').forEach(function(b) {
          b.classList.remove('is-selected');
        });
        btn.classList.add('is-selected');
        variantInput.value = btn.getAttribute('data-promo-variant-id');

        if (priceEl) {
          priceEl.textContent = btn.getAttribute('data-promo-variant-price');
        }
      });
    }

    var forms = section.querySelectorAll('.knr-promo__card-form');
    forms.forEach(function(form) {
      form.addEventListener('submit', function(e) {
        e.preventDefault();
        var submitBtn = form.querySelector('.knr-promo__card-button');
        var originalText = submitBtn.textContent;
        submitBtn.textContent = 'Adding...';
        submitBtn.disabled = true;

        var formData = new FormData(form);
        fetch('/cart/add.js', {
          method: 'POST',
          body: formData,
          credentials: 'same-origin'
        })
        .then(function(response) {
          if (!response.ok) return response.json().then(function(err) { throw err; });
          return response.json();
        })
        .then(function() {
          submitBtn.textContent = 'Added!';
          setTimeout(function() {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
          }, 2000);

          if (typeof dispatchCartUpdate === 'function') {
            dispatchCartUpdate();
          } else {
            fetch('/cart.js')
              .then(function(r) { return r.json(); })
              .then(function(cart) {
                document.dispatchEvent(new CustomEvent('cart:updated', { detail: cart }));
              })
              .catch(function() {});
          }
        })
        .catch(function(err) {
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
          if (err && err.description) alert(err.description);
        });
      });
    });

    var bg = section.querySelector('.knr-promo__background');
    if (bg && section.hasAttribute('data-knr-animate')) {
      window.addEventListener('scroll', function() {
        var rect = section.getBoundingClientRect();
        var scrollProgress = 1 - (rect.top / window.innerHeight);
        if (scrollProgress < 0) scrollProgress = 0;
        if (scrollProgress > 1) scrollProgress = 1;
        var translateY = scrollProgress * 40;
        bg.style.transform = 'translateY(' + translateY + 'px)';
      }, { passive: true });
    }
  });
});

/* ============================================
   knr-latest-news - Slider
   ============================================ */
document.addEventListener('DOMContentLoaded', function() {
  var sections = document.querySelectorAll('[data-knr-latest-news]');
  if (!sections.length) return;

  sections.forEach(function(section) {
    var slider = section.querySelector('[data-knr-slider]');
    var track = section.querySelector('[data-knr-slider-track]');
    var originalSlides = Array.from(track.querySelectorAll('[data-knr-slide]'));
    var dots = section.querySelectorAll('[data-knr-dot]');
    if (!slider || !track || originalSlides.length < 2) return;

    var total = originalSlides.length;
    var currentIndex = 1;
    var isAnimating = false;
    var isDragging = false;
    var startX = 0;
    var startY = 0;
    var distX = 0;
    var startTranslate = 0;
    var autoplayTimer = null;
    var isPaused = false;
    var enableAutoplay = section.hasAttribute('data-knr-autoplay');

    function getAutoplaySpeed() {
      return parseInt(section.getAttribute('data-autoplay-speed')) || 4000;
    }

    track.appendChild(originalSlides[0].cloneNode(true));
    track.insertBefore(originalSlides[total - 1].cloneNode(true), track.firstChild);

    track.style.transition = 'none';
    void track.offsetHeight;

    function getGap() {
      var g = window.getComputedStyle(track).gap;
      return g === 'normal' ? 0 : parseFloat(g) || 0;
    }

    function getStep() {
      return track.children[0].offsetWidth + getGap();
    }

    function setTransform(val, animate) {
      track.style.transition = animate ? 'transform 0.4s ease' : 'none';
      if (!animate) void track.offsetHeight;
      track.style.transform = 'translateX(' + val + 'px)';
    }

    function getRealIndex(index) {
      if (index <= 0) return total - 1;
      if (index >= total + 1) return 0;
      return index - 1;
    }

    function updateDots(realIndex) {
      dots.forEach(function(dot, i) {
        var active = i === realIndex;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    function goToSlide(targetIndex, animate) {
      if (animate !== false && isAnimating) return;
      animate = animate !== false;
      if (animate) isAnimating = true;
      currentIndex = targetIndex;
      setTransform(-(currentIndex * getStep()), animate);
      updateDots(getRealIndex(currentIndex));
      if (!animate) isAnimating = false;
    }

    track.addEventListener('transitionend', function(e) {
      if (e.propertyName !== 'transform') return;
      isAnimating = false;
      if (currentIndex === 0) {
        goToSlide(total, false);
      } else if (currentIndex === total + 1) {
        goToSlide(1, false);
      }
    });

    slider.addEventListener('touchstart', function(e) {
      if (isAnimating) return;
      var t = e.touches[0];
      startX = t.clientX;
      startY = t.clientY;
      distX = 0;
      startTranslate = -(currentIndex * getStep());
      isDragging = true;
      if (enableAutoplay) stopAutoplay();
      setTransform(startTranslate, false);
    }, { passive: true });

    slider.addEventListener('touchmove', function(e) {
      if (!isDragging) return;
      var t = e.touches[0];
      var dx = t.clientX - startX;
      var dy = t.clientY - startY;
      if (Math.abs(dx) > Math.abs(dy)) e.preventDefault();
      distX = dx;
      var moveTo = startTranslate + dx;
      if ((currentIndex === 0 && dx > 0) || (currentIndex === total + 1 && dx < 0)) {
        moveTo = startTranslate + dx * 0.3;
      }
      track.style.transition = 'none';
      track.style.transform = 'translateX(' + moveTo + 'px)';
    }, { passive: false });

    slider.addEventListener('touchend', function() {
      if (!isDragging) return;
      isDragging = false;
      if (Math.abs(distX) > 50) {
        goToSlide(distX < 0 ? currentIndex + 1 : currentIndex - 1);
      } else {
        goToSlide(currentIndex);
      }
      if (enableAutoplay) startAutoplay();
    }, { passive: true });

    slider.addEventListener('keydown', function(e) {
      if (e.key === 'ArrowLeft') { goToSlide(currentIndex - 1); e.preventDefault(); }
      if (e.key === 'ArrowRight') { goToSlide(currentIndex + 1); e.preventDefault(); }
    });

    dots.forEach(function(dot) {
      dot.addEventListener('click', function() {
        var target = parseInt(this.getAttribute('data-index'));
        if (enableAutoplay) stopAutoplay();
        goToSlide(target + 1);
        if (enableAutoplay) startAutoplay();
      });
    });

    var resizeTimer;
    window.addEventListener('resize', function() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function() {
        goToSlide(currentIndex, false);
      }, 250);
    });

    function startAutoplay() {
      if (!enableAutoplay || isPaused) return;
      stopAutoplay();
      autoplayTimer = setInterval(function() {
        goToSlide(currentIndex + 1);
      }, getAutoplaySpeed());
    }

    function stopAutoplay() {
      if (autoplayTimer) {
        clearInterval(autoplayTimer);
        autoplayTimer = null;
      }
    }

    if (enableAutoplay) {
      if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            isPaused = !entry.isIntersecting;
            if (entry.isIntersecting) {
              startAutoplay();
            } else {
              stopAutoplay();
            }
          });
        }, { threshold: 0.3 });
        observer.observe(slider);
      } else {
        startAutoplay();
      }
    }

    goToSlide(1, false);

    if (section.hasAttribute('data-knr-animate') && 'IntersectionObserver' in window) {
      var header = section.querySelector('.knr-latest-news__header');
      if (header) {
        header.style.opacity = '0';
        header.style.transform = 'translateY(20px)';
        header.style.transition = 'opacity 0.6s ease, transform 0.6s ease';

        var animObserver = new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            if (entry.isIntersecting) {
              header.style.opacity = '1';
              header.style.transform = 'translateY(0)';
              animObserver.unobserve(entry.target);
            }
          });
        }, { threshold: 0.15 });
        animObserver.observe(header);
      }
    }
  });
});

/*
 *  Component: knr-product-sidebar
 *  Tabs, variants, add-to-cart, slider
 */
(function() {
  'use strict';

  const SIDEBAR_SEL = '.knr-product-sidebar';

  function init(sidebar) {
    if (sidebar.hasAttribute('data-knr-initialized')) return;
    sidebar.setAttribute('data-knr-initialized', '');
    initAccordion(sidebar);
    initVariants(sidebar);
    initAddToCart(sidebar);
    initUpsell(sidebar);
    initUpsellScroll(sidebar);
  }

  /* ---------- Accordion Tabs ---------- */
  function initAccordion(sidebar) {
    var accordion = sidebar.querySelector('[data-accordion]');
    if (!accordion) return;
    var btns = accordion.querySelectorAll('[data-accordion-btn]');
    btns.forEach(function(btn) {
      btn.addEventListener('click', function() {
        var isOpen = this.getAttribute('aria-expanded') === 'true';
        var content = this.nextElementSibling;
        if (isOpen) {
          this.setAttribute('aria-expanded', 'false');
          if (content) content.hidden = true;
        } else {
          btns.forEach(function(other) {
            if (other !== btn) {
              other.setAttribute('aria-expanded', 'false');
              var otherContent = other.nextElementSibling;
              if (otherContent) otherContent.hidden = true;
            }
          });
          this.setAttribute('aria-expanded', 'true');
          if (content) content.hidden = false;
        }
      });
    });
  }

  /* ---------- VARIANTS ---------- */
  function switchGalleryImage(imageUrl, imageIndex) {
    var featuredImg = document.querySelector('.knr-product-gallery__featured-image');
    if (featuredImg && imageUrl && imageUrl !== '') {
      featuredImg.src = imageUrl;
    }
    var lightboxTrigger = document.querySelector('.gallery__featured[data-knr-lightbox-trigger]');
    if (lightboxTrigger && imageIndex !== undefined) {
      lightboxTrigger.setAttribute('data-index', imageIndex);
    }
    var slides = document.querySelectorAll('[data-knr-gallery-slide]');
    if (slides.length && imageIndex !== undefined) {
      var track = document.querySelector('[data-knr-gallery-track]');
      if (track && window.innerWidth < 768) {
        track.style.transition = 'transform 0.4s ease';
        track.style.transform = 'translateX(' + (-imageIndex * 100) + '%)';
        var progressBar = document.querySelector('[data-knr-gallery-progress-bar]');
        if (progressBar) {
          var pct = ((parseInt(imageIndex) + 1) / slides.length) * 100;
          progressBar.style.width = pct + '%';
        }
        var prevBtn = document.querySelector('[data-knr-gallery-prev]');
        if (prevBtn) {
          prevBtn.classList.toggle('is-visible', parseInt(imageIndex) > 0);
        }
      }
    }
  }

  function initVariants(sidebar) {
    var btns = sidebar.querySelectorAll('.knr-sidebar__variant-btn');
    var priceEls = sidebar.querySelectorAll('[data-sidebar-price]');
    var compareEls = sidebar.querySelectorAll('[data-sidebar-compare]');
    var input = sidebar.querySelector('[data-variant-input]');
    if (!btns.length) return;

    btns.forEach(function(btn) {
      btn.addEventListener('click', function() {
        btns.forEach(function(b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        this.classList.add('is-active');
        this.setAttribute('aria-pressed', 'true');
        if (input) input.value = this.getAttribute('data-variant-id');
        priceEls.forEach(function(el) {
          var p = btn.getAttribute('data-price');
          if (p) el.textContent = p;
        });
        compareEls.forEach(function(el) {
          var cp = btn.getAttribute('data-compare-price');
          if (cp) {
            el.textContent = cp;
            el.style.display = 'inline';
          } else {
            el.style.display = 'none';
          }
        });
        var img = this.getAttribute('data-image');
        var idx = this.getAttribute('data-image-index');
        if (img) {
          switchGalleryImage(img, idx);
        }
      });
    });
  }

  /* ---------- ADD TO CART ---------- */
  function fetchCart() {
    return fetch('/cart.js').then(function(r) { if (!r.ok) throw new Error(); return r.json(); });
  }

  function dispatchCartUpdate() {
    fetchCart().then(function(cart) {
      document.dispatchEvent(new CustomEvent('cart:updated', { detail: cart }));
      var count = document.querySelector('[data-knr-cart-count] span');
      if (count) count.textContent = cart.item_count;
    }).catch(function() {});
  }

  function showCartToast(title) {
    var existing = document.querySelector('.knr-cart-toast');
    if (existing) existing.remove();

    var toast = document.createElement('div');
    toast.className = 'knr-cart-toast';
    toast.innerHTML =
      '<div class="knr-cart-toast__inner">' +
        '<span class="knr-cart-toast__msg">Ajout\u00e9 au panier</span>' +
        '<span class="knr-cart-toast__title">' + title + '</span>' +
        '<div class="knr-cart-toast__actions">' +
          '<a href="/cart" class="knr-cart-toast__view-cart">Voir le panier</a>' +
        '</div>' +
      '</div>';
    document.body.appendChild(toast);

    requestAnimationFrame(function() { toast.classList.add('is-visible'); });

    setTimeout(function() {
      toast.classList.remove('is-visible');
      setTimeout(function() { toast.remove(); }, 300);
    }, 4000);
  }

  function initAddToCart(sidebar) {
    var form = sidebar.querySelector('[data-sidebar-form]');
    if (!form) return;

    form.addEventListener('submit', function(e) {
      e.preventDefault();
      var btn = this.querySelector('[data-add-to-cart]');
      if (!btn) return;
      var orig = btn.textContent;
      btn.textContent = 'Ajout...';
      btn.disabled = true;
      var data = new FormData(this);

      fetch('/cart/add.js', { method: 'POST', body: data })
        .then(function(r) { if (!r.ok) throw new Error(); return r.json(); })
        .then(function(added) {
          btn.textContent = '\u2713 Ajout\u00e9';
          dispatchCartUpdate();
          showCartToast(added.title);
          setTimeout(function() { btn.textContent = orig; btn.disabled = false; }, 2500);
        })
        .catch(function() {
          btn.textContent = 'Erreur';
          setTimeout(function() { btn.textContent = orig; btn.disabled = false; }, 2000);
        });
    });
  }

  /* ---------- Upsell Add to Cart ---------- */
  function initUpsell(sidebar) {
    var plusBtns = sidebar.querySelectorAll('[data-upsell-id]');
    plusBtns.forEach(function(btn) {
      btn.addEventListener('click', function() {
        var id = this.getAttribute('data-upsell-id');
        if (!id) return;
        this.disabled = true;
        var orig = this.innerHTML;
        this.innerHTML = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M10 3L4 9L2 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

        var data = new FormData();
        data.append('id', id);
        data.append('quantity', 1);

        fetch('/cart/add.js', { method: 'POST', body: data })
          .then(function(r) { if (!r.ok) throw new Error(); return r.json(); })
          .then(function(added) {
            dispatchCartUpdate();
            showCartToast(added.title);
            setTimeout(function() { btn.innerHTML = orig; btn.disabled = false; }, 2000);
          })
          .catch(function() {
            btn.innerHTML = '!';
            setTimeout(function() { btn.innerHTML = orig; btn.disabled = false; }, 2000);
          });
      });
    });
  }

  /* ---------- Upsell Scroll ---------- */
  function initUpsellScroll(sidebar) {
    var grid = sidebar.querySelector('[data-upsell-grid]');
    var nextBtn = sidebar.querySelector('[data-upsell-arrow-next]');
    var prevBtn = sidebar.querySelector('[data-upsell-arrow-prev]');
    if (!grid || !nextBtn || !prevBtn) return;

    function getScrollAmount() {
      var item = grid.querySelector('.knr-sidebar__upsell-item');
      if (!item) return 300;
      return item.offsetWidth + 8;
    }

    function updateArrows() {
      var atStart = grid.scrollLeft <= 1;
      var atEnd = grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 1;
      prevBtn.classList.toggle('is-visible', !atStart);
      nextBtn.classList.toggle('active', !atEnd);
    }

    nextBtn.addEventListener('click', function() {
      grid.scrollBy({ left: getScrollAmount(), behavior: 'smooth' });
    });

    prevBtn.addEventListener('click', function() {
      grid.scrollBy({ left: -getScrollAmount(), behavior: 'smooth' });
    });

    grid.addEventListener('scroll', updateArrows);
    updateArrows();
  }

  var els = document.querySelectorAll(SIDEBAR_SEL);
  els.forEach(init);

  if (window.Shopify && Shopify.section && Shopify.section.API) {
    document.addEventListener('shopify:section:load', function(e) {
      var loaded = e.target.querySelectorAll(SIDEBAR_SEL);
      loaded.forEach(init);
    });
  }
})();

/* ============================================
   knr-product-gallery - Mobile Slider
   ============================================ */
function initGallerySlider(root) {
  var galleries = (root || document).querySelectorAll('[data-knr-gallery]');
  if (!galleries.length) return;

  galleries.forEach(function(slider) {
    if (slider.hasAttribute('data-knr-gallery-initialized')) return;
    slider.setAttribute('data-knr-gallery-initialized', '');

    var track = slider.querySelector('[data-knr-gallery-track]');
    var slides = slider.querySelectorAll('[data-knr-gallery-slide]');
    var progressBar = slider.querySelector('[data-knr-gallery-progress-bar]');
    if (!track || !slides.length || !progressBar) return;

    var currentIndex = 0;
    var totalSlides = slides.length;
    var isAnimating = false;
    var touchStartX = 0;
    var touchEndX = 0;
    var isDragging = false;
    var prevBtn = slider.querySelector('[data-knr-gallery-prev]');
    var nextBtn = slider.querySelector('[data-knr-gallery-next]');

    function isMobile() {
      return window.innerWidth < 768;
    }

    function updateProgress() {
      var pct = ((currentIndex + 1) / totalSlides) * 100;
      progressBar.style.width = pct + '%';
    }

    function updateArrows() {
      if (prevBtn) {
        prevBtn.classList.toggle('is-visible', currentIndex > 0);
      }
    }

    function goToSlide(index) {
      if (isAnimating) return;
      if (index < 0) index = totalSlides - 1;
      if (index >= totalSlides) index = 0;

      isAnimating = true;
      currentIndex = index;
      track.style.transform = 'translateX(' + (-currentIndex * 100) + '%)';
      updateProgress();
      updateArrows();

      setTimeout(function() {
        isAnimating = false;
      }, 400);
    }

    function handleTouchStart(e) {
      if (!isMobile()) return;
      touchStartX = e.changedTouches[0].screenX;
      isDragging = true;
    }

    function handleTouchEnd(e) {
      if (!isMobile() || !isDragging) return;
      touchEndX = e.changedTouches[0].screenX;
      var threshold = 50;
      var diff = touchStartX - touchEndX;
      if (Math.abs(diff) > threshold) {
        goToSlide(diff > 0 ? currentIndex + 1 : currentIndex - 1);
      }
      isDragging = false;
    }

    slider.addEventListener('touchstart', handleTouchStart, { passive: true });
    slider.addEventListener('touchend', handleTouchEnd, { passive: true });

    if (prevBtn) {
      prevBtn.addEventListener('click', function() { goToSlide(currentIndex - 1); });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function() { goToSlide(currentIndex + 1); });
    }

    updateArrows();
    goToSlide(0);
  });
}

document.addEventListener('DOMContentLoaded', function() {
  initGallerySlider();

  var resizeTimer;
  window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
      initGallerySlider();
    }, 300);
  });
});

if (window.Shopify && Shopify.section && Shopify.section.API) {
  document.addEventListener('shopify:section:load', function(e) {
    initGallerySlider(e.target);
  });
}

/* ============================================
   knr-product-gallery - Lightbox
   ============================================ */
(function() {
  function initLightbox(root) {
    var container = (root || document).querySelector('[data-knr-lightbox]');
    if (!container) return;
    if (container.hasAttribute('data-knr-lightbox-initialized')) return;
    container.setAttribute('data-knr-lightbox-initialized', '');

    var triggers = (root || document).querySelectorAll('[data-knr-lightbox-trigger]');
    if (!triggers.length) return;

    var closeBtn = container.querySelector('[data-knr-lightbox-close]');
    var prevBtn = container.querySelector('[data-knr-lightbox-prev]');
    var nextBtn = container.querySelector('[data-knr-lightbox-next]');
    var imageEl = container.querySelector('[data-knr-lightbox-image]');
    var counterEl = container.querySelector('[data-knr-lightbox-counter]');

    var images;
    try {
      images = JSON.parse(container.getAttribute('data-images') || '[]');
    } catch(e) {
      images = [];
    }
    if (!images.length) return;

    var currentIndex = 0;
    var slideEl = container.querySelector('[data-knr-lightbox-slide]');
    var isDragging = false;
    var isAnimating = false;
    var dragStartX = 0;
    var dragOffset = 0;
    var DURATION = 300;
    var THRESHOLD = 80;

    function slideTo(index, direction) {
      if (isAnimating) return;
      if (index < 0) index = images.length - 1;
      if (index >= images.length) index = 0;
      if (index === currentIndex) return;
      isAnimating = true;

      var dir = direction || (index > currentIndex ? -1 : 1);
      var outX = dir * 100;
      var inX = dir * -100;

      imageEl.style.transition = 'transform ' + DURATION + 'ms ease';
      imageEl.style.transform = 'translateX(' + outX + '%)';

      var onEnd = function() {
        imageEl.removeEventListener('transitionend', onEnd);
        var img = images[index];
        currentIndex = index;
        imageEl.classList.remove('is-loaded');
        imageEl.src = img.src;
        imageEl.alt = img.alt;
        imageEl.onload = function() {
          imageEl.classList.add('is-loaded');
        };
        if (counterEl) {
          counterEl.textContent = (currentIndex + 1) + ' / ' + images.length;
        }

        imageEl.style.transition = 'none';
        imageEl.style.transform = 'translateX(' + inX + '%)';
        imageEl.offsetHeight;
        imageEl.style.transition = 'transform ' + DURATION + 'ms ease';
        imageEl.style.transform = 'translateX(0%)';

        var onIn = function() {
          imageEl.removeEventListener('transitionend', onIn);
          imageEl.style.transition = '';
          imageEl.style.transform = '';
          isAnimating = false;
        };
        imageEl.addEventListener('transitionend', onIn);
      };
      imageEl.addEventListener('transitionend', onEnd);
    }

    function showImage(index) {
      currentIndex = index;
      var img = images[index];
      imageEl.classList.remove('is-loaded');
      imageEl.src = img.src;
      imageEl.alt = img.alt;
      imageEl.onload = function() {
        imageEl.classList.add('is-loaded');
      };
      if (counterEl) {
        counterEl.textContent = (currentIndex + 1) + ' / ' + images.length;
      }
      imageEl.style.transition = '';
      imageEl.style.transform = '';
    }

    function open(index) {
      currentIndex = index;
      showImage(index);
      container.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }

    function close() {
      if (isAnimating) return;
      container.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    function prev() {
      slideTo(currentIndex - 1, 1);
    }

    function next() {
      slideTo(currentIndex + 1, -1);
    }

    function dragStart(clientX) {
      if (isAnimating) return;
      isDragging = true;
      dragStartX = clientX;
      dragOffset = 0;
      imageEl.style.transition = 'none';
    }

    function dragMove(clientX) {
      if (!isDragging) return;
      dragOffset = clientX - dragStartX;
      imageEl.style.transform = 'translateX(' + dragOffset + 'px)';
    }

    function dragEnd() {
      if (!isDragging) return;
      isDragging = false;
      imageEl.style.transition = '';
      if (Math.abs(dragOffset) > THRESHOLD) {
        var dir = dragOffset < 0 ? -1 : 1;
        var outX = dir * 100;
        var inX = dir * -100;
        imageEl.style.transition = 'transform ' + DURATION + 'ms ease';
        imageEl.style.transform = 'translateX(' + outX + '%)';

        var targetIndex = dragOffset < 0 ? currentIndex + 1 : currentIndex - 1;
        if (targetIndex < 0) targetIndex = images.length - 1;
        if (targetIndex >= images.length) targetIndex = 0;
        if (targetIndex === currentIndex) {
          imageEl.style.transition = '';
          imageEl.style.transform = '';
          return;
        }

        isAnimating = true;
        var onOut = function() {
          imageEl.removeEventListener('transitionend', onOut);
          var img = images[targetIndex];
          currentIndex = targetIndex;
          imageEl.classList.remove('is-loaded');
          imageEl.src = img.src;
          imageEl.alt = img.alt;
          imageEl.onload = function() {
            imageEl.classList.add('is-loaded');
          };
          if (counterEl) {
            counterEl.textContent = (currentIndex + 1) + ' / ' + images.length;
          }

          imageEl.style.transition = 'none';
          imageEl.style.transform = 'translateX(' + inX + '%)';
          imageEl.offsetHeight;
          imageEl.style.transition = 'transform ' + DURATION + 'ms ease';
          imageEl.style.transform = 'translateX(0%)';

          var onIn = function() {
            imageEl.removeEventListener('transitionend', onIn);
            imageEl.style.transition = '';
            imageEl.style.transform = '';
            isAnimating = false;
          };
          imageEl.addEventListener('transitionend', onIn);
        };
        imageEl.addEventListener('transitionend', onOut);
      } else {
        imageEl.style.transition = 'transform ' + DURATION + 'ms ease';
        imageEl.style.transform = 'translateX(0%)';
        var onSnap = function() {
          imageEl.removeEventListener('transitionend', onSnap);
          imageEl.style.transition = '';
          imageEl.style.transform = '';
        };
        imageEl.addEventListener('transitionend', onSnap);
      }
    }

    if (slideEl) {
      slideEl.addEventListener('mousedown', function(e) {
        if (e.target.closest('[data-knr-lightbox-close]') || e.target.closest('[data-knr-lightbox-arrow]')) return;
        dragStart(e.clientX);
        e.preventDefault();
      });

      document.addEventListener('mousemove', function(e) {
        dragMove(e.clientX);
      });

      document.addEventListener('mouseup', function() {
        dragEnd();
      });

      slideEl.addEventListener('touchstart', function(e) {
        if (e.target.closest('[data-knr-lightbox-close]') || e.target.closest('[data-knr-lightbox-arrow]')) return;
        dragStart(e.touches[0].clientX);
      }, { passive: true });

      document.addEventListener('touchmove', function(e) {
        dragMove(e.touches[0].clientX);
      }, { passive: true });

      document.addEventListener('touchend', function() {
        dragEnd();
      });
    }

    triggers.forEach(function(trigger) {
      trigger.addEventListener('click', function(e) {
        var index = parseInt(this.getAttribute('data-index'), 10) || 0;
        open(index);
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', close);
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', prev);
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', next);
    }

    container.addEventListener('click', function(e) {
      if (e.target === container) {
        close();
      }
    });

    document.addEventListener('keydown', function(e) {
      if (!container.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        close();
      } else if (e.key === 'ArrowLeft') {
        prev();
      } else if (e.key === 'ArrowRight') {
        next();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() { initLightbox(); });
  } else {
    initLightbox();
  }

  if (window.Shopify && Shopify.section && Shopify.section.API) {
    document.addEventListener('shopify:section:load', function(e) {
      initLightbox(e.target);
    });
  }
})();

/* ============================================
   knr-footer - Mobile Accordion
   ============================================ */
(function() {
  function initFooterAccordion(root) {
    var toggles = (root || document).querySelectorAll('[data-footer-accordion-toggle]');
    toggles.forEach(function(toggle) {
      if (toggle.hasAttribute('data-footer-accordion-init')) return;
      toggle.setAttribute('data-footer-accordion-init', '');

      var col = toggle.closest('[data-footer-accordion]');
      if (!col) return;
      var panel = col.querySelector('[data-footer-accordion-panel]');
      if (!panel) return;

      toggle.addEventListener('click', function() {
        panel.classList.toggle('is-open');
        this.classList.toggle('is-open');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() { initFooterAccordion(); });
  } else {
    initFooterAccordion();
  }

  if (window.Shopify && Shopify.section && Shopify.section.API) {
    document.addEventListener('shopify:section:load', function(e) {
      initFooterAccordion(e.target);
    });
  }
})();
