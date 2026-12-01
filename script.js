;(function() {
  'use strict';

  /* ═══════════════════════════════════════════════════════
     CART ENGINE — localStorage-driven
     ═══════════════════════════════════════════════════════ */
  function getCart() {
    try { return JSON.parse(localStorage.getItem('aperture_cart')) || []; }
    catch(e) { return []; }
  }

  function saveCart(cart) {
    localStorage.setItem('aperture_cart', JSON.stringify(cart));
  }

  function getCartCount() {
    return getCart().reduce(function(sum, item) { return sum + item.qty; }, 0);
  }

  function updateCartDisplay() {
    var count = getCartCount();
    var cartCountEl = document.getElementById('cartCount');
    var cartBtn = document.getElementById('cartBtn');
    if (cartCountEl) cartCountEl.textContent = count;
    if (cartBtn) {
      cartBtn.style.transform = 'scale(1.08)';
      setTimeout(function() { cartBtn.style.transform = ''; }, 200);
    }
    // Also update any cart count on the cart page itself
    var cartCountEls = document.querySelectorAll('.cart-count-dynamic');
    cartCountEls.forEach(function(el) { el.textContent = count; });
  }

  window.getCart = getCart;
  window.updateCartDisplay = updateCartDisplay;

  /* ─── TOAST ──────────────────────────────────────────── */
  var toastTimer;
  function showToast(msg) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function() {
      toast.classList.remove('show');
    }, 2200);
  }
  window.showToast = showToast;

  /* ─── ADD TO CART ────────────────────────────────────── */
  document.querySelectorAll('.add-btn').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();

      var card = btn.closest('.product-card');
      if (!card) return;

      var id   = card.getAttribute('data-id') || card.getAttribute('data-product');
      var name = card.getAttribute('data-product') || 'Item';
      var brand = card.querySelector('.product-brand') ? card.querySelector('.product-brand').textContent : '';
      var priceText = card.querySelector('.product-price') ? card.querySelector('.product-price').childNodes[card.querySelector('.product-price').childNodes.length - 1].textContent.trim() : '0';
      var price = parseFloat(priceText.replace(/[^0-9.]/g, ''));
      var img = card.querySelector('.product-img') ? card.querySelector('.product-img').getAttribute('src') : '';

      var cart = getCart();
      var existing = cart.find(function(item) { return item.id === id; });
      if (existing) {
        existing.qty++;
      } else {
        cart.push({ id: id, name: name, brand: brand, price: price, img: img, qty: 1 });
      }
      saveCart(cart);
      updateCartDisplay();

      // Button animation
      btn.classList.add('added');
      setTimeout(function() { btn.classList.remove('added'); }, 400);
      showToast('✓ ' + name + ' added to cart');
    });
  });

  /* ─── LIVE COUNTDOWN TIMER ───────────────────────────── */
  (function startCountdown() {
    var daysEl = document.getElementById('days');
    var hoursEl = document.getElementById('hours');
    var minsEl = document.getElementById('mins');
    var secsEl = document.getElementById('secs');

    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    var initialDays = parseInt(daysEl.textContent, 10) || 2;
    var initialHours = parseInt(hoursEl.textContent, 10) || 14;
    var initialMins = parseInt(minsEl.textContent, 10) || 38;
    var initialSecs = parseInt(secsEl.textContent, 10) || 52;

    var target = new Date();
    target.setDate(target.getDate() + initialDays);
    target.setHours(target.getHours() + initialHours);
    target.setMinutes(target.getMinutes() + initialMins);
    target.setSeconds(target.getSeconds() + initialSecs);

    function pad(n) { return n < 10 ? '0' + n : '' + n; }

    function tick() {
      var now = new Date();
      var diff = Math.max(0, Math.floor((target - now) / 1000));

      var d = Math.floor(diff / 86400);
      var h = Math.floor((diff % 86400) / 3600);
      var m = Math.floor((diff % 3600) / 60);
      var s = diff % 60;

      daysEl.textContent = pad(d);
      hoursEl.textContent = pad(h);
      minsEl.textContent = pad(m);
      secsEl.textContent = pad(s);

      secsEl.classList.add('flash');
      setTimeout(function() { secsEl.classList.remove('flash'); }, 200);

      if (diff <= 0) {
        target = new Date();
        target.setDate(target.getDate() + 7);
        daysEl.textContent = '07';
        hoursEl.textContent = '00';
        minsEl.textContent = '00';
        secsEl.textContent = '00';
      }
    }

    tick();
    setInterval(tick, 1000);
  })();

  /* ─── MOBILE MENU ───────────────────────────────────────
     Shared mobile navigation controller.
  ─────────────────────────────────────────────────────── */

  /* ─── NEWSLETTER SUBSCRIPTION ────────────────────────── */
  (function initMobileMenu() {
    var nav = document.getElementById('megaNav');
    var hamburger = document.getElementById('hamburger');
    if (!nav || !hamburger) return;

    var mobileBreakpoint = 1024;
    var overlay = document.querySelector('.nav-overlay');

    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'nav-overlay';
      document.body.appendChild(overlay);
    }

    nav.setAttribute('aria-hidden', 'true');
    hamburger.setAttribute('aria-controls', nav.id);
    hamburger.setAttribute('aria-expanded', 'false');
    overlay.setAttribute('aria-hidden', 'true');

    function isMobileNav() {
      return window.innerWidth <= mobileBreakpoint;
    }

    function closeDropdowns() {
      document.querySelectorAll('.dropdown-parent.dropdown-open').forEach(function(item) {
        item.classList.remove('dropdown-open');
        var toggle = item.querySelector('.dropdown-toggle');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
      });
    }

    function setMenuOpen(open) {
      nav.classList.toggle('open', open);
      hamburger.classList.toggle('active', open);
      overlay.classList.toggle('active', open);
      nav.setAttribute('aria-hidden', open ? 'false' : 'true');
      hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
      overlay.setAttribute('aria-hidden', open ? 'false' : 'true');
      document.body.style.overflow = open ? 'hidden' : '';

      if (!open) closeDropdowns();
    }

    hamburger.addEventListener('click', function() {
      setMenuOpen(!nav.classList.contains('open'));
    });

    overlay.addEventListener('click', function() {
      setMenuOpen(false);
    });

    document.querySelectorAll('.dropdown-toggle').forEach(function(toggle) {
      toggle.setAttribute('aria-expanded', 'false');

      toggle.addEventListener('click', function(e) {
        if (!isMobileNav()) return;

        e.preventDefault();
        var parent = toggle.closest('.dropdown-parent');
        if (!parent) return;

        var shouldOpen = !parent.classList.contains('dropdown-open');
        closeDropdowns();
        parent.classList.toggle('dropdown-open', shouldOpen);
        toggle.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
      });
    });

    nav.querySelectorAll('.mega-dropdown a, .nav-item:not(.dropdown-parent) .nav-link').forEach(function(link) {
      link.addEventListener('click', function() {
        if (isMobileNav()) setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        setMenuOpen(false);
      }
    });

    window.addEventListener('resize', function() {
      if (!isMobileNav()) setMenuOpen(false);
    });
  })();

  var newsletterForm = document.getElementById('newsletterForm');
  var newsletterInput = document.getElementById('newsletterInput');
  var newsletterMsg = document.getElementById('newsletterMsg');
  var newsletterBtn = document.getElementById('newsletterBtn');

  if (newsletterForm && newsletterInput) {
    newsletterForm.addEventListener('submit', function(e) {
      e.preventDefault();
      var email = newsletterInput.value.trim();

      if (!email) {
        newsletterMsg.textContent = 'Please enter your email address.';
        newsletterMsg.style.color = '#e74c3c';
        newsletterMsg.classList.add('show');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        newsletterMsg.textContent = 'Please enter a valid email address.';
        newsletterMsg.style.color = '#e74c3c';
        newsletterMsg.classList.add('show');
        return;
      }

      newsletterBtn.textContent = 'Subscribing...';
      newsletterBtn.disabled = true;

      setTimeout(function() {
        newsletterMsg.textContent = '✓ Thanks! You\'re now subscribed to our newsletter.';
        newsletterMsg.style.color = '#2ecc71';
        newsletterMsg.classList.add('show');
        newsletterInput.value = '';
        newsletterBtn.textContent = 'Subscribe';
        newsletterBtn.disabled = false;

        setTimeout(function() {
          newsletterMsg.classList.remove('show');
        }, 4000);
      }, 800);
    });
  }

  /* ─── SCROLL REVEAL (Intersection Observer) ──────────── */
  var revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function(el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function(el) { el.classList.add('visible'); });
  }

  /* ─── BACK TO TOP ────────────────────────────────────── */
  var backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', function() {
      if (window.scrollY > 500) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    });

    backToTop.addEventListener('click', function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ─── HEADER SCROLL SHADOW ───────────────────────────── */
  var header = document.querySelector('header');
  if (header) {
    window.addEventListener('scroll', function() {
      if (window.scrollY > 20) {
        header.style.boxShadow = '0 4px 24px rgba(0,0,0,0.5)';
      } else {
        header.style.boxShadow = '';
      }
    });
  }

  /* ─── PRODUCT CARD CLICK ─────────────────────────────── */
  document.querySelectorAll('.product-card').forEach(function(card) {
    card.addEventListener('click', function(e) {
      if (e.target.closest('.add-btn')) return;
      var name = card.getAttribute('data-product') || 'Product';
      showToast('Viewing ' + name + ' details...');
    });
  });

  /* ═══════════════════════════════════════════════════════
     CART PAGE SPECIFIC
     ═══════════════════════════════════════════════════════ */
  var cartItemsContainer = document.getElementById('cartItemsContainer');
  if (cartItemsContainer) { renderCartPage(); }

  function renderCartPage() {
    var cart = getCart();
    var container = document.getElementById('cartItemsContainer');
    var emptyEl = document.getElementById('cartEmpty');
    var summaryEl = document.getElementById('cartSummary');
    var subtotalEl = document.getElementById('cartSubtotal');
    var shippingEl = document.getElementById('cartShipping');
    var discountEl = document.getElementById('cartDiscount');
    var totalEl = document.getElementById('cartTotal');

    if (!container) return;

    if (cart.length === 0) {
      if (emptyEl) emptyEl.style.display = 'block';
      if (container) container.style.display = 'none';
      if (summaryEl) summaryEl.style.display = 'none';
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    if (container) container.style.display = 'flex';
    if (summaryEl) summaryEl.style.display = 'block';

    // Render cart items
    container.innerHTML = '';
    cart.forEach(function(item, index) {
      var itemEl = document.createElement('div');
      itemEl.className = 'cart-item reveal';
      itemEl.innerHTML =
        '<img class="cart-item-img" src="' + item.img + '" alt="' + item.name + '" onerror="this.src=\'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=200&q=60\'">' +
        '<div class="cart-item-info">' +
          '<p class="cart-item-brand">' + item.brand + '</p>' +
          '<h3 class="cart-item-name">' + item.name + '</h3>' +
          '<p class="cart-item-price">$' + item.price.toLocaleString() + '</p>' +
          '<div class="cart-item-qty" style="margin-top:8px;">' +
            '<button class="qty-minus" data-index="' + index + '">−</button>' +
            '<span>' + item.qty + '</span>' +
            '<button class="qty-plus" data-index="' + index + '">+</button>' +
          '</div>' +
        '</div>' +
        '<button class="cart-item-remove" data-index="' + index + '">Remove</button>';
      container.appendChild(itemEl);
    });

    // Bind quantity buttons
    container.querySelectorAll('.qty-minus').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var idx = parseInt(btn.getAttribute('data-index'));
        var cart = getCart();
        if (cart[idx].qty > 1) {
          cart[idx].qty--;
          saveCart(cart);
        } else {
          cart.splice(idx, 1);
          saveCart(cart);
        }
        updateCartDisplay();
        renderCartPage();
      });
    });

    container.querySelectorAll('.qty-plus').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var idx = parseInt(btn.getAttribute('data-index'));
        var cart = getCart();
        cart[idx].qty++;
        saveCart(cart);
        updateCartDisplay();
        renderCartPage();
      });
    });

    container.querySelectorAll('.cart-item-remove').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var idx = parseInt(btn.getAttribute('data-index'));
        var cart = getCart();
        var removed = cart[idx];
        cart.splice(idx, 1);
        saveCart(cart);
        updateCartDisplay();
        renderCartPage();
        showToast('Removed ' + removed.name + ' from cart');
      });
    });

    // Calculate totals
    var subtotal = cart.reduce(function(sum, item) { return sum + (item.price * item.qty); }, 0);
    var shipping = subtotal >= 299 ? 0 : 24.99;
    var discount = subtotal >= 500 ? subtotal * 0.1 : 0;
    var total = subtotal + shipping - discount;

    if (subtotalEl) subtotalEl.textContent = '$' + subtotal.toLocaleString(undefined, {minimumFractionDigits: 2});
    if (shippingEl) {
      shippingEl.textContent = shipping === 0 ? 'FREE' : '$' + shipping.toFixed(2);
      shippingEl.style.color = shipping === 0 ? '#2ecc71' : '';
    }
    if (discountEl) {
      if (discount > 0) {
        discountEl.parentElement.style.display = 'flex';
        discountEl.textContent = '-$' + discount.toFixed(2);
      } else {
        discountEl.parentElement.style.display = 'none';
      }
    }
    if (totalEl) totalEl.textContent = '$' + total.toLocaleString(undefined, {minimumFractionDigits: 2});

    // Trigger reveal animation for new items
    setTimeout(function() {
      container.querySelectorAll('.reveal').forEach(function(el) {
        el.classList.add('visible');
      });
    }, 50);
  }

  // Checkout button
  var checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', function() {
      var cart = getCart();
      if (cart.length === 0) {
        showToast('Your cart is empty!');
        return;
      }
      showToast('✓ Order placed! Thank you for shopping with us.');
      localStorage.removeItem('aperture_cart');
      updateCartDisplay();
      renderCartPage();
    });
  }

  /* ─── INIT ──────────────────────────────────────────── */
  updateCartDisplay();

})();

/* Promo strip close button — hides the banner for this page view only,
   so it shows again on every visit. */
(function() {
  var strip = document.getElementById('promoStrip');
  if (!strip) return;
  var btn = strip.querySelector('.promo-strip-close');
  if (!btn) return;
  btn.addEventListener('click', function() {
    strip.remove();
    // The mobile slide-out menu is offset to sit below the strip; realign it to the header.
    var nav = document.getElementById('megaNav');
    var header = document.querySelector('header');
    if (nav && header && getComputedStyle(nav).position === 'fixed') {
      nav.style.setProperty('top', header.offsetHeight + 'px', 'important');
    }
  });
})();
