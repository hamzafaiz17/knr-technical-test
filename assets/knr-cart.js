/**
 * KNR Cart Drawer — Maison Douceur
 * Vanilla JS, no dependencies.
 */
(function () {
  'use strict';

  /* ---------- DOM References ---------- */
  let drawer, overlay, panel, closeBtn, scrollEl, itemsEl, emptyEl, ctaEl, totalEl, loadingEl;
  let progressEl, progressMsg;
  let samplesEl, samplesCta, slotsEl, samplesSubtitle;
  let sampleDrawer, sampleGrid, sampleBack, sampleConfirm, sampleCounter, confirmCounter;
  let freeVariantId, giftThreshold;
  let maxSamples, thresholdSamples, sampleCollection;
  let starFilledColor, starEmptyColor;
  let sampleProducts = [];
  let selectedSamples = [];
  let reviewMap = {};
  let isDrawerOpen = false;
  let isSampleDrawerOpen = false;
  let samplesSynced = false;
  let isMutatingSamples = false;

  /* ---------- Utilities ---------- */
  function money(cents) {
    return (cents / 100).toFixed(2) + ' \u20AC';
  }

  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return (ctx || document).querySelectorAll(sel); }

  /* ---------- Init ---------- */
  function init() {
    drawer = qs('[data-knr-cart-drawer]');
    if (!drawer) return;

    overlay = qs('[data-knr-cart-overlay]', drawer);
    panel = qs('.knr-cart-drawer__panel', drawer);
    closeBtn = qs('[data-knr-cart-close]', drawer);
    scrollEl = qs('[data-knr-cart-scroll]', drawer);
    itemsEl = qs('[data-knr-cart-items]', drawer);
    emptyEl = qs('[data-knr-cart-empty]', drawer);
    ctaEl = qs('[data-knr-cart-cta]', drawer);
    totalEl = qs('[data-knr-cart-total]', drawer);

    loadingEl = qs('[data-knr-cart-loading]', drawer);

    progressEl = qs('[data-knr-progress]', drawer);
    progressMsg = qs('[data-knr-progress-msg]', drawer);

    samplesEl = qs('[data-knr-samples]', drawer);
    samplesCta = qs('[data-knr-samples-cta]', drawer);
    slotsEl = qs('[data-knr-slots]', drawer);
    samplesSubtitle = qs('[data-knr-samples-subtitle]', drawer);

    sampleDrawer = qs('[data-knr-sample-drawer]', drawer);
    sampleGrid = qs('[data-knr-sample-grid]', drawer);
    sampleBack = qs('[data-knr-sample-back]', drawer);
    sampleConfirm = qs('[data-knr-sample-confirm]', drawer);
    sampleCounter = qs('[data-knr-sample-counter]', drawer);
    confirmCounter = qs('[data-knr-confirm-counter]', drawer);

    freeVariantId = parseInt(drawer.dataset.freeVariantId) || 0;
    giftThreshold = parseInt(drawer.dataset.giftThreshold) || 0;
    maxSamples = parseInt(drawer.dataset.maxSamples) || 3;
    thresholdSamples = parseInt(drawer.dataset.thresholdSamples) || 0;
    sampleCollection = drawer.dataset.sampleCollection || '';
    starFilledColor = drawer.dataset.starFilled || '#000000';
    starEmptyColor = drawer.dataset.starEmpty || '#CCCCCC';

    // Load sample products from JSON
    var jsonEl = qs('[data-knr-sample-products]', drawer);
    if (jsonEl) {
      try { sampleProducts = JSON.parse(jsonEl.textContent); } catch (e) { sampleProducts = []; }
    }

    // Load review map from JSON
    var reviewMapEl = qs('[data-knr-review-map]', drawer);
    if (reviewMapEl) {
      try { reviewMap = JSON.parse(reviewMapEl.textContent); } catch (e) { reviewMap = {}; }
    }

    bindEvents();
    dispatchCartUpdate();
  }

  /* ---------- Event Binding ---------- */
  function bindEvents() {
    // Cart trigger — delegated to handle buttons added after init
    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-knr-cart-trigger]');
      if (trigger) {
        e.preventDefault();
        e.stopPropagation();
        openDrawer();
      }
    });

    // Close
    if (overlay) overlay.addEventListener('click', closeDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

    // Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (isSampleDrawerOpen) { closeSampleDrawer(); return; }
        if (isDrawerOpen) closeDrawer();
      }
    });

    // Swipe to close
    var touchStartX = 0;
    if (panel) {
      panel.addEventListener('touchstart', function (e) {
        touchStartX = e.touches[0].clientX;
      }, { passive: true });
      panel.addEventListener('touchend', function (e) {
        var dx = e.changedTouches[0].clientX - touchStartX;
        if (dx >= 80) closeDrawer();
      }, { passive: true });
    }

    // Cart item delegation
    if (itemsEl) {
      itemsEl.addEventListener('click', function (e) {
        var minus = e.target.closest('[data-knr-qty-minus]');
        var plus = e.target.closest('[data-knr-qty-plus]');
        var remove = e.target.closest('[data-knr-remove]');
        if (minus) changeQty(minus.dataset.lineIndex, -1);
        else if (plus) changeQty(plus.dataset.lineIndex, 1);
        else if (remove) removeItem(remove.dataset.lineIndex);
      });
    }

    // Samples CTA
    if (samplesCta) samplesCta.addEventListener('click', openSampleDrawer);

    // Sample slots — open drawer on click
    if (slotsEl) {
      slotsEl.addEventListener('click', function (e) {
        var slot = e.target.closest('.knr-samples__slot');
        if (slot) openSampleDrawer();
      });
    }

    // Sample sub-drawer
    if (sampleBack) sampleBack.addEventListener('click', closeSampleDrawer);
    if (sampleConfirm) sampleConfirm.addEventListener('click', confirmSamples);

    // Sample grid delegation — entire card is clickable
    if (sampleGrid) {
      sampleGrid.addEventListener('click', function (e) {
        var card = e.target.closest('.knr-sample-card');
        if (!card || card.classList.contains('is-disabled')) return;
        var vid = parseInt(card.dataset.variantId);
        var isSelected = selectedSamples.some(function (s) { return s.id === vid; });
        if (isSelected) removeSample(vid, card);
        else addSample(vid, card);
      });
    }

    // Focus trap for drawer
    if (drawer) {
      drawer.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab') return;
        var focusable = drawer.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (!focusable.length) return;
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      });
    }

    // Section reload
    document.addEventListener('shopify:section:load', function () {
      init();
    });
  }

  /* ---------- Drawer Open / Close ---------- */
  function openDrawer(skipFetch) {
    if (!drawer) return;
    isDrawerOpen = true;
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('knr-cart-open');
    if (!skipFetch) dispatchCartUpdate();
    setTimeout(function () {
      if (closeBtn) closeBtn.focus();
    }, 100);
  }

  function closeDrawer() {
    if (!drawer) return;
    isDrawerOpen = false;
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('knr-cart-open');
    closeSampleDrawer();
    var trigger = qs('[data-knr-cart-trigger]');
    if (trigger) trigger.focus();
  }

  /* ---------- Sample Drawer ---------- */
  function openSampleDrawer() {
    if (!sampleDrawer) return;
    isSampleDrawerOpen = true;
    sampleDrawer.classList.add('is-open');
    sampleDrawer.setAttribute('aria-hidden', 'false');
    renderSampleGrid();
  }

  function closeSampleDrawer() {
    if (!sampleDrawer) return;
    isSampleDrawerOpen = false;
    sampleDrawer.classList.remove('is-open');
    sampleDrawer.setAttribute('aria-hidden', 'true');
  }

  function renderSampleGrid() {
    if (!sampleGrid) return;
    var html = '';
    sampleProducts.forEach(function (p) {
      var isSelected = selectedSamples.some(function (s) { return s.id === p.id; });
      var isDisabled = !isSelected && selectedSamples.length >= maxSamples;
      var actionClass = 'knr-sample-card__action';
      var actionText = 'Ajouter';
      if (isSelected) { actionClass += ' is-added'; actionText = 'Retirer'; }
      else if (isDisabled) { actionClass += ' is-disabled'; }

      var imgSrc = p.image || '';
      html += '<div class="knr-sample-card' + (isSelected ? ' is-selected' : '') + (isDisabled ? ' is-disabled' : '') + '" data-variant-id="' + p.id + '">';
      html += '<div class="knr-sample-card__image">' + (imgSrc ? '<img src="' + imgSrc + '" alt="' + (p.product_title || '') + '" loading="lazy">' : '<div style="width:100%;height:100%;background:#F6F8F4;display:flex;align-items:center;justify-content:center;font-size:11px;color:#7A7A7A;">Image</div>') + '</div>';
      html += '<p class="knr-sample-card__name">' + (p.product_title || '') + '</p>';
      html += '<p class="knr-sample-card__volume">' + (p.title || '') + '</p>';
      html += '<button class="' + actionClass + '" data-knr-sample-action data-variant-id="' + p.id + '" data-action="' + (isSelected ? 'remove' : 'add') + '">' + actionText + '</button>';
      html += '</div>';
    });
    sampleGrid.innerHTML = html;

    // Mark last column and last row for border styling
    var cards = sampleGrid.querySelectorAll('.knr-sample-card');
    var total = cards.length;
    var cols = 3;
    var lastRowCount = total % cols;
    cards.forEach(function (card, i) {
      if ((i + 1) % cols === 0) card.classList.add('is-last-col');
      if (lastRowCount === 0) {
        if (i >= total - cols) card.classList.add('is-last-row');
      } else {
        if (i >= total - lastRowCount) card.classList.add('is-last-row');
      }
    });

    updateSampleCounter();
  }

  function addSample(vid, btn) {
    if (selectedSamples.length >= maxSamples) return;
    var product = sampleProducts.find(function (p) { return p.id === vid; });
    if (!product) return;
    if (selectedSamples.some(function (s) { return s.id === vid; })) return;

    isMutatingSamples = true;
    selectedSamples.push(product);
    renderSampleGrid();
    updateSlots();
    updateSampleCounter();

    fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: vid, quantity: 1 })
    }).then(function () {
      return dispatchCartUpdate();
    }).then(function () { isMutatingSamples = false; });
  }

  function removeSample(vid, btn) {
    isMutatingSamples = true;
    selectedSamples = selectedSamples.filter(function (s) { return s.id !== vid; });
    renderSampleGrid();
    updateSlots();
    updateSampleCounter();

    fetch('/cart.js')
      .then(function (r) { return r.json(); })
      .then(function (cart) {
        var lineIndex = -1;
        cart.items.forEach(function (item, i) {
          if (item.variant_id === vid) lineIndex = i + 1;
        });
        if (lineIndex > 0) {
          return fetch('/cart/change.js', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ line: lineIndex, quantity: 0 })
          });
        }
      })
      .then(function () { return dispatchCartUpdate(); })
      .then(function () { isMutatingSamples = false; });
  }

  function confirmSamples() {
    closeSampleDrawer();
    updateSlots();
    dispatchCartUpdate();
  }

  function updateSampleCounter() {
    if (sampleCounter) sampleCounter.textContent = selectedSamples.length + '/' + maxSamples;
    if (confirmCounter) confirmCounter.textContent = selectedSamples.length + '/' + maxSamples;
  }

  function updateSlots() {
    if (!slotsEl) return;
    var slotEls = qsa('.knr-samples__slot', slotsEl);
    slotEls.forEach(function (slot, i) {
      if (selectedSamples[i]) {
        slot.classList.add('is-filled');
        slot.innerHTML = '<img src="' + (selectedSamples[i].image || '') + '" alt="">';
      } else {
        slot.classList.remove('is-filled');
        slot.innerHTML = '';
      }
    });
    if (samplesCta) {
      samplesCta.textContent = selectedSamples.length > 0 ? 'Modifier' : 'Choisir';
    }
    if (samplesSubtitle) {
      samplesSubtitle.textContent = (maxSamples - selectedSamples.length) + ' échantillons restants.';
    }
  }

  /* ---------- Loading ---------- */
  function showLoading() { if (loadingEl) loadingEl.classList.add('is-active'); }
  function hideLoading() { if (loadingEl) loadingEl.classList.remove('is-active'); }

  /* ---------- AJAX Cart Operations ---------- */
  function changeQty(lineIndex, delta) {
    var el = qs('[data-line-index="' + lineIndex + '"] [data-knr-qty-value]');
    if (!el) return;
    var currentQty = parseInt(el.textContent) || 1;
    var newQty = currentQty + delta;
    if (newQty < 1) { removeItem(lineIndex); return; }

    showLoading();
    fetch('/cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ line: parseInt(lineIndex), quantity: newQty })
    }).then(function () {
      return dispatchCartUpdate();
    }).then(function () { hideLoading(); });
  }

  function removeItem(lineIndex) {
    showLoading();
    fetch('/cart/change.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ line: parseInt(lineIndex), quantity: 0 })
    }).then(function () {
      return dispatchCartUpdate();
    }).then(function () { hideLoading(); });
  }

  /* ---------- Cart Update Pipeline ---------- */
  function dispatchCartUpdate() {
    return fetch('/cart.js')
      .then(function (r) { return r.json(); })
      .then(function (cart) {
        document.dispatchEvent(new CustomEvent('cart:updated', { detail: { cart: cart } }));
        return cart;
      });
  }

  function handleCartEvent(cart) {
    if (!cart) return;
    handleFreeProduct(cart);
    updateProgressBar(cart);
    updateSampleModule(cart);
    renderCartItems(cart);
    updateCartTotal(cart);
    updateCartBadge(cart);
  }

  document.addEventListener('cart:updated', function (e) {
    handleCartEvent(e.detail.cart);
  });

  // Listen for theme's native cart events (Shopify StandardEvents)
  document.addEventListener('cart-lines-update', function (e) {
    // Auto-open drawer on add-to-cart
    if (!isDrawerOpen) openDrawer(true);
    var cart = e.detail && e.detail.cart;
    if (cart) {
      handleCartEvent(cart);
      // Badge: theme's dispatchCartUpdate in knr-script.js sets badge to
      // cart.item_count (including samples) AFTER this handler returns.
      // Microtask runs after theme's sync code, so we override with correct count.
      Promise.resolve().then(function () { updateCartBadge(cart); });
    } else {
      dispatchCartUpdate();
    }
  });

  document.addEventListener('shopify:cart:change', function () {
    dispatchCartUpdate();
  });

  /* ---------- Feature 2: Progress Bar ---------- */
  function updateProgressBar(cart) {
    if (!progressEl) return;

    var t1 = parseInt(drawer.dataset.t1) || 5000;
    var t2 = parseInt(drawer.dataset.t2) || 7500;
    var t3 = parseInt(drawer.dataset.t3) || 10000;
    var msg1 = drawer.dataset.msg1 || '';
    var msg2 = drawer.dataset.msg2 || '';
    var msg3 = drawer.dataset.msg3 || '';
    var msg4 = drawer.dataset.msg4 || '';

    var total = cart.total_price || 0;

    // Fill each segment independently
    var fill1 = qs('[data-knr-fill-1]', progressEl);
    var fill2 = qs('[data-knr-fill-2]', progressEl);
    var fill3 = qs('[data-knr-fill-3]', progressEl);
    var fill4 = qs('[data-knr-fill-4]', progressEl);

    // Segment 1: 0 → t1
    var s1 = Math.min(total / t1, 1) * 100;
    // Segment 2: t1 → t2
    var s2 = total <= t1 ? 0 : Math.min((total - t1) / (t2 - t1), 1) * 100;
    // Segment 3: t2 → t3
    var s3 = total <= t2 ? 0 : Math.min((total - t2) / (t3 - t2), 1) * 100;
    // Segment 4: after t3 — full when total >= t3
    var s4 = total >= t3 ? 100 : 0;

    if (fill1) fill1.style.width = s1 + '%';
    if (fill2) fill2.style.width = s2 + '%';
    if (fill3) fill3.style.width = s3 + '%';
    if (fill4) fill4.style.width = s4 + '%';

    // Milestones
    var m1 = qs('[data-milestone="1"]', progressEl);
    var m2 = qs('[data-milestone="2"]', progressEl);
    var m3 = qs('[data-milestone="3"]', progressEl);
    if (m1) m1.classList.toggle('is-active', total >= t1);
    if (m2) m2.classList.toggle('is-active', total >= t2);
    if (m3) m3.classList.toggle('is-active', total >= t3);

    // Message
    var msg = '';
    var amount = 0;
    if (total >= t3) {
      msg = msg4;
    } else if (total >= t2) {
      amount = ((t3 - total) / 100).toFixed(2);
      msg = msg3.replace('{amount}', amount);
    } else if (total >= t1) {
      amount = ((t2 - total) / 100).toFixed(2);
      msg = msg2.replace('{amount}', amount);
    } else {
      amount = ((t1 - total) / 100).toFixed(2);
      msg = msg1.replace('{amount}', amount);
    }
    if (progressMsg) progressMsg.innerHTML = msg;
  }

  /* ---------- Feature 4: Sample Module ---------- */
  function updateSampleModule(cart) {
    if (!samplesEl) return;
    var threshold = parseInt(samplesEl.dataset.threshold) || thresholdSamples;
    var sampleIds = sampleProducts.map(function (p) { return p.id; });
    var cartSampleIds = cart.items.map(function (i) { return i.variant_id; });

    if (cart.total_price >= threshold) {
      samplesEl.style.display = '';
      if (!samplesSynced) {
        samplesSynced = true;
        syncSamplesFromCart(cart);
        renderSampleGrid();
        updateSlots();
      } else if (!isMutatingSamples) {
        var changed = false;
        selectedSamples = selectedSamples.filter(function (s) {
          if (cartSampleIds.indexOf(s.id) === -1) { changed = true; return false; }
          return true;
        });
        if (changed) {
          renderSampleGrid();
          updateSlots();
          updateSampleCounter();
        }
      }
    } else {
      samplesEl.style.display = 'none';
      var sampleLineKeys = [];
      cart.items.forEach(function (item) {
        if (sampleIds.indexOf(item.variant_id) !== -1) {
          sampleLineKeys.push(item.key);
        }
      });
      if (sampleLineKeys.length) {
        var updates = {};
        sampleLineKeys.forEach(function (key) { updates[key] = 0; });
        fetch('/cart/update.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ updates: updates })
        });
      }
      selectedSamples = [];
      updateSlots();
    }
  }

  function syncSamplesFromCart(cart) {
    var sampleIds = sampleProducts.map(function (p) { return p.id; });
    selectedSamples = [];
    cart.items.forEach(function (item) {
      if (sampleIds.indexOf(item.variant_id) !== -1) {
        var product = sampleProducts.find(function (p) { return p.id === item.variant_id; });
        if (product) selectedSamples.push(product);
      }
    });
    updateSlots();
    if (isSampleDrawerOpen) renderSampleGrid();
  }

  /* ---------- Feature 5: Free Product ---------- */
  function handleFreeProduct(cart) {
    if (!freeVariantId) return;

    var alreadyInCart = cart.items.some(function (i) { return i.variant_id === freeVariantId; });
    var qualifies = cart.total_price >= giftThreshold;

    if (qualifies && !alreadyInCart) {
      showLoading();
      fetch('/cart/add.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: freeVariantId,
          quantity: 1,
          properties: { _is_free_gift: 'true' }
        })
      }).then(function () { dispatchCartUpdate(); }).finally(function () { hideLoading(); });
    } else if (!qualifies && alreadyInCart) {
      var lineIndex = -1;
      cart.items.forEach(function (item, i) {
        if (item.variant_id === freeVariantId) lineIndex = i + 1;
      });
      if (lineIndex > 0) {
        showLoading();
        fetch('/cart/change.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ line: lineIndex, quantity: 0 })
        }).then(function () { dispatchCartUpdate(); }).finally(function () { hideLoading(); });
      }
    }
  }

  /* ---------- Feature 3: Cart Items Render ---------- */
  function renderCartItems(cart) {
    if (!itemsEl) return;

    var sampleIds = sampleProducts.map(function (p) { return p.id; });
    var visibleItems = (cart.items || []).filter(function (item) {
      return sampleIds.indexOf(item.variant_id) === -1;
    });

    if (visibleItems.length === 0) {
      itemsEl.innerHTML = '';
      if (emptyEl) {
        emptyEl.style.display = '';
        itemsEl.appendChild(emptyEl);
      }
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';

    var html = '';
    visibleItems.forEach(function (item, i) {
      var origIndex = -1;
      cart.items.forEach(function (ci, ciIdx) {
        if (ci.variant_id === item.variant_id) origIndex = ciIdx + 1;
      });
      var isFree = (freeVariantId && item.variant_id === freeVariantId);
      var freeClass = isFree ? ' knr-cart-item--free' : '';

      html += '<div class="knr-cart-item' + freeClass + '" data-knr-cart-item data-variant-id="' + item.variant_id + '" data-line-index="' + origIndex + '">';
      html += '<div class="knr-cart-item__image">';
      html += '<img src="' + (item.image || '') + '" alt="' + (item.product_title || '') + '" width="72" height="72" ' + (i > 0 ? 'loading="lazy"' : 'loading="eager"') + '>';
      html += '</div>';
      html += '<div class="knr-cart-item__info">';
      html += '<div class="knr-cart-item__top">';
      html += '<div class="knr-cart-item__details">';
      html += '<p class="knr-cart-item__product-title">' + (item.product_title || '') + '</p>';
      var pid = item.product_id;
      var rd = reviewMap[pid] || { r: 0, c: 0 };
      var avgR = rd.r || 0;
      var rCount = rd.c || 0;
      var filledStars = Math.round(avgR);
      html += '<div class="knr-cart-item__reviews">';
      html += '<div class="knr-cart-item__stars">';
      for (var s = 1; s <= 5; s++) {
        if (s <= filledStars) {
          html += '<svg class="knr-cart-item__star knr-cart-item__star--filled" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M6 0L7.35 4.05L11.5 4.25L8.2 7.15L9.4 11.5L6 9.2L2.6 11.5L3.8 7.15L0.5 4.25L4.65 4.05L6 0Z" fill="' + starFilledColor + '"/></svg>';
        } else {
          html += '<svg class="knr-cart-item__star" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M6 0L7.35 4.05L11.5 4.25L8.2 7.15L9.4 11.5L6 9.2L2.6 11.5L3.8 7.15L0.5 4.25L4.65 4.05L6 0Z" fill="' + starEmptyColor + '"/></svg>';
        }
      }
      html += '</div>';
      html += '<span class="knr-cart-item__review-count">' + rCount + ' AVIS</span>';
      html += '</div>';
      if (item.variant_title) {
        html += '<p class="knr-cart-item__variant-title">' + item.variant_title + '</p>';
      }
      var isDiscountFree = (!isFree && item.final_line_price === 0 && item.line_level_discount_allocations && item.line_level_discount_allocations.length > 0);
      if (isDiscountFree) {
        for (var d = 0; d < item.line_level_discount_allocations.length; d++) {
          var discTitle = item.line_level_discount_allocations[d].discount_application && item.line_level_discount_allocations[d].discount_application.title;
          if (discTitle) {
            html += '<p class="knr-cart-item__discount">' + discTitle + '</p>';
          }
        }
      }
      html += '</div>';
      html += '<div class="knr-cart-item__price">';
      if (isFree) {
        html += '<span class="knr-cart-item__offert">OFFERT</span>';
      } else {
        html += '<span class="knr-cart-item__price-amount">' + money(item.final_line_price) + '</span>';
      }
      html += '</div>';
      html += '</div>';
      html += '<div class="knr-cart-item__bottom">';
      if (!isFree) {
        html += '<div class="knr-cart-item__qty-stepper">';
        html += '<button class="knr-cart-item__qty-btn" data-knr-qty-minus data-line-index="' + origIndex + '" aria-label="Diminuer la quantité">';
        html += '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 8H12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
        html += '</button>';
        html += '<span class="knr-cart-item__qty-value" data-knr-qty-value>' + item.quantity + '</span>';
        html += '<button class="knr-cart-item__qty-btn" data-knr-qty-plus data-line-index="' + origIndex + '" aria-label="Augmenter la quantité">';
        html += '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 4V12M4 8H12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
        html += '</button>';
        html += '</div>';
      }
      html += '<button class="knr-cart-item__remove" data-knr-remove data-line-index="' + origIndex + '" aria-label="Supprimer ' + (item.product_title || '') + '">Supprimer</button>';
      html += '</div>';
      html += '</div>';
      html += '</div>';
    });

    itemsEl.innerHTML = html;
  }

  /* ---------- Cart Total & Badge ---------- */
  function updateCartTotal(cart) {
    if (totalEl) totalEl.textContent = money(cart.total_price);
  }

  function updateCartBadge(cart) {
    var sampleIds = sampleProducts.map(function (p) { return p.id; });
    var sampleCount = 0;
    (cart.items || []).forEach(function (item) {
      if (sampleIds.indexOf(item.variant_id) !== -1) sampleCount += item.quantity;
    });
    var displayCount = (cart.item_count || 0) - sampleCount;
    var badges = qsa('[data-knr-cart-count]');
    badges.forEach(function (b) {
      var inner = b.querySelector('span');
      if (inner) {
        inner.textContent = displayCount;
      } else {
        b.textContent = displayCount;
      }
    });
    var drawerBadge = qs('[data-knr-drawer-cart-count]');
    if (drawerBadge) drawerBadge.textContent = displayCount;
  }

  /* ---------- Expose ---------- */
  window.KnrCart = { init: init };

  /* Auto-init */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
