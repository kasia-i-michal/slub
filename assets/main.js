// Bezpośrednie dodanie wydarzenia do kalendarza systemowego na iPhone/macOS.
const calendarLink = document.getElementById('dodaj-do-kalendarza');
if (calendarLink && /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent)) {
  const calendarUrl = new URL('assets/slub.ics', window.location.href);
  calendarLink.href = `webcal://${calendarUrl.host}${calendarUrl.pathname}${calendarUrl.search}`;
  calendarLink.removeAttribute('target');
  calendarLink.removeAttribute('rel');
}

// Odliczanie (data jest w index.html, atrybut data-date)
const box = document.getElementById('odliczanie');
const target = box ? new Date(box.dataset.date) : null;
const plural = new Intl.PluralRules('pl-PL');
const words = {
  d: { one: 'dzień', few: 'dni', many: 'dni' },
  h: { one: 'godzina', few: 'godziny', many: 'godzin' },
  m: { one: 'minuta', few: 'minuty', many: 'minut' },
  s: { one: 'sekunda', few: 'sekundy', many: 'sekund' },
};
function tick() {
  if (!box) return;
  const left = Math.max(0, Math.floor((target - Date.now()) / 1000));
  if (!left) {
    box.textContent = 'To już! Jesteśmy małżeństwem.';
    clearInterval(timer);
    return;
  }
  const values = { d: Math.floor(left / 86400), h: Math.floor(left / 3600) % 24, m: Math.floor(left / 60) % 60, s: left % 60 };
  for (const [unit, value] of Object.entries(values)) {
    const el = box.querySelector(`[data-unit="${unit}"]`);
    el.textContent = value;
    el.nextElementSibling.textContent = words[unit][plural.select(value)];
  }
}
const timer = box ? setInterval(tick, 1000) : null;
if (box) tick();

// Motyw jasny/ciemny
const themeToggle = document.querySelector('.theme-toggle');
const themeColor = document.querySelector('meta[name="theme-color"]');
function updateThemeControl(theme) {
  if (!themeToggle) return;
  const isDark = theme === 'dark';
  themeToggle.setAttribute('aria-label', isDark ? 'Przełącz na jasny motyw' : 'Przełącz na ciemny motyw');
  themeToggle.setAttribute('aria-pressed', String(isDark));
  if (themeColor) themeColor.setAttribute('content', isDark ? '#242823' : '#d8e5d7');
}
if (themeToggle) {
  updateThemeControl(document.documentElement.dataset.theme);
  themeToggle.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = nextTheme;
    try { localStorage.setItem('theme', nextTheme); } catch {}
    updateThemeControl(nextTheme);
  });
}

// Customowe menu wyboru; natywny select pozostaje fallbackiem bez JavaScriptu.
const menuSelect = document.getElementById('menu-native');
const menuPicker = document.querySelector('.menu-picker');
if (menuSelect && menuPicker) {
  const trigger = menuPicker.querySelector('.menu-picker-trigger');
  const selectedLabel = menuPicker.querySelector('#menu-picker-selected');
  const optionsMenu = menuPicker.querySelector('.menu-picker-options');
  const options = [...menuPicker.querySelectorAll('.menu-picker-option')];
  let menuCloseTimer = null;
  let menuOpenFrame = null;

  function syncMenuPicker() {
    const selected = [...menuSelect.options].find((option) => option.value === menuSelect.value);
    if (selected) selectedLabel.textContent = selected.textContent;
    options.forEach((option) => {
      option.setAttribute('aria-checked', String(option.dataset.value === menuSelect.value));
    });
  }

  function setMenuOpen(open, focusOption = false, returnFocus = false) {
    clearTimeout(menuCloseTimer);
    if (menuOpenFrame !== null) {
      cancelAnimationFrame(menuOpenFrame);
      menuOpenFrame = null;
    }
    if (open) {
      optionsMenu.hidden = false;
      optionsMenu.inert = false;
      const pickerRect = menuPicker.getBoundingClientRect();
      const spaceAbove = pickerRect.top - 8;
      const spaceBelow = window.innerHeight - pickerRect.bottom - 8;
      const openUp = optionsMenu.scrollHeight > spaceBelow && spaceAbove > spaceBelow;
      menuPicker.classList.toggle('is-open-up', openUp);
      optionsMenu.style.maxHeight = `${Math.max(100, Math.min(256, openUp ? spaceAbove : spaceBelow))}px`;
      optionsMenu.classList.remove('is-visible');
      menuOpenFrame = requestAnimationFrame(() => {
        menuOpenFrame = null;
        if (trigger.getAttribute('aria-expanded') === 'true') optionsMenu.classList.add('is-visible');
      });
    } else {
      optionsMenu.classList.remove('is-visible');
      optionsMenu.inert = true;
      if (!optionsMenu.hidden) {
        const finishClosing = () => {
          optionsMenu.hidden = true;
          optionsMenu.style.maxHeight = '';
          menuPicker.classList.remove('is-open-up');
        };
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
          finishClosing();
        } else {
          menuCloseTimer = setTimeout(finishClosing, 240);
        }
      }
    }
    trigger.setAttribute('aria-expanded', String(open));
    if (focusOption) {
      const selected = options.find((option) => option.dataset.value === menuSelect.value) || options[0];
      selected.focus();
    } else if (returnFocus) {
      trigger.focus();
    }
  }

  function chooseMenuOption(option) {
    menuSelect.value = option.dataset.value;
    syncMenuPicker();
    menuSelect.dispatchEvent(new Event('change', { bubbles: true }));
    setMenuOpen(false, false, true);
  }

  menuPicker.classList.add('is-enhanced');
  menuSelect.classList.add('is-enhanced');
  menuSelect.tabIndex = -1;
  menuSelect.setAttribute('aria-hidden', 'true');
  syncMenuPicker();
  menuSelect.addEventListener('change', syncMenuPicker);
  menuSelect.form.addEventListener('reset', () => {
    setMenuOpen(false);
    setTimeout(syncMenuPicker, 0);
  });

  trigger.addEventListener('click', () => {
    const opening = trigger.getAttribute('aria-expanded') !== 'true';
    setMenuOpen(opening, opening);
  });
  trigger.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setMenuOpen(true, true);
    }
  });

  options.forEach((option, index) => {
    option.addEventListener('click', () => chooseMenuOption(option));
    option.addEventListener('keydown', (event) => {
      let nextIndex = index;
      if (event.key === 'ArrowDown') nextIndex = (index + 1) % options.length;
      else if (event.key === 'ArrowUp') nextIndex = (index - 1 + options.length) % options.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = options.length - 1;
      else if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false, false, true);
        return;
      } else if (event.key === 'Tab') {
        setMenuOpen(false, false, true);
        return;
      } else {
        return;
      }
      event.preventDefault();
      options[nextIndex].focus();
    });
  });

  document.addEventListener('pointerdown', (event) => {
    if (!menuPicker.contains(event.target)) setMenuOpen(false);
  });
}

// Mobilne menu z płynnym zamykaniem i zamknięciem poza panelem.
const mobileMenu = document.getElementById('menu-mobilne');
if (mobileMenu) {
  const mobileMenuSummary = mobileMenu.querySelector('summary');
  let mobileMenuCloseTimer = null;
  let mobileMenuOpenFrame = null;

  function setMobileMenuOpen(open) {
    clearTimeout(mobileMenuCloseTimer);
    if (mobileMenuOpenFrame !== null) {
      cancelAnimationFrame(mobileMenuOpenFrame);
      mobileMenuOpenFrame = null;
    }

    if (open) {
      mobileMenu.open = true;
      mobileMenu.classList.remove('is-closing');
      mobileMenuOpenFrame = requestAnimationFrame(() => {
        mobileMenuOpenFrame = null;
        if (mobileMenuSummary.getAttribute('aria-expanded') === 'true') {
          mobileMenu.classList.add('is-expanded');
        }
      });
    } else if (mobileMenu.open && !mobileMenu.classList.contains('is-closing')) {
      mobileMenu.classList.remove('is-expanded');
      mobileMenu.classList.add('is-closing');
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        mobileMenu.open = false;
        mobileMenu.classList.remove('is-closing');
      } else {
        mobileMenuCloseTimer = setTimeout(() => {
          mobileMenu.open = false;
          mobileMenu.classList.remove('is-closing');
        }, 380);
      }
    }

    mobileMenuSummary.setAttribute('aria-expanded', String(open));
  }

  mobileMenuSummary.setAttribute('aria-expanded', 'false');
  mobileMenuSummary.addEventListener('click', (event) => {
    event.preventDefault();
    setMobileMenuOpen(mobileMenuSummary.getAttribute('aria-expanded') !== 'true');
  });
  mobileMenuSummary.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileMenu.open) {
      event.preventDefault();
      setMobileMenuOpen(false);
    }
  });
  mobileMenu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMobileMenuOpen(false);
  });
  document.addEventListener('pointerdown', (event) => {
    if (mobileMenu.open && !mobileMenu.contains(event.target)) setMobileMenuOpen(false);
  });
  window.addEventListener('scroll', () => {
    if (mobileMenu.open && !mobileMenu.classList.contains('is-closing')) setMobileMenuOpen(false);
  }, { passive: true });
}

// Płynne rozwijanie i zwijanie odpowiedzi FAQ
const faqAnimations = new WeakMap();
const faqItems = document.querySelectorAll('.faq');
function finishFaqTransition(item, answer, opening) {
  answer.style.height = opening ? 'auto' : '';
  answer.style.opacity = '';
  if (!opening) {
    item.open = false;
    item.classList.remove('is-closing');
  }
}
function animateFaq(item, opening) {
  const answer = item.querySelector('.faq-answer');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    item.open = opening;
    item.classList.remove('is-closing');
    if (answer) {
      answer.style.height = opening ? 'auto' : '';
      answer.style.opacity = '';
    }
    return;
  }
  if (!answer) {
    item.open = opening;
    item.classList.remove('is-closing');
    return;
  }

  const wasClosing = item.classList.contains('is-closing');
  const currentHeight = wasClosing ? answer.getBoundingClientRect().height : 0;
  const previousAnimation = faqAnimations.get(item);
  if (previousAnimation) previousAnimation.cancel();

  if (opening) {
    item.open = true;
    item.classList.remove('is-closing');
    answer.style.height = `${currentHeight}px`;
    answer.style.opacity = '0';
    requestAnimationFrame(() => {
      answer.style.height = `${answer.scrollHeight}px`;
      answer.style.opacity = '1';
    });
  } else {
    item.classList.add('is-closing');
    answer.style.height = `${answer.getBoundingClientRect().height}px`;
    answer.style.opacity = '1';
    void answer.offsetHeight;
    requestAnimationFrame(() => {
      answer.style.height = '0px';
      answer.style.opacity = '0';
    });
  }

  const onEnd = (event) => {
    if (event.target !== answer || event.propertyName !== 'height') return;
    animation.cancel();
    finishFaqTransition(item, answer, opening);
  };
  answer.addEventListener('transitionend', onEnd);
  const timeout = setTimeout(() => {
    animation.cancel();
    finishFaqTransition(item, answer, opening);
  }, 450);
  const animation = {
    cancel() {
      answer.removeEventListener('transitionend', onEnd);
      clearTimeout(timeout);
      if (faqAnimations.get(item) === animation) faqAnimations.delete(item);
    },
  };
  faqAnimations.set(item, animation);
}
faqItems.forEach((item) => {
  const summary = item.querySelector('summary');
  summary.addEventListener('click', (event) => {
    event.preventDefault();
    const opening = !item.open || item.classList.contains('is-closing');
    if (opening) {
      faqItems.forEach((other) => {
        if (other !== item && other.open) animateFaq(other, false);
      });
    }
    animateFaq(item, opening);
  });
});

// Delikatne wejścia przy przewijaniu
const revealTargets = document.querySelectorAll('.arch, .card, .timeline li, .faq, .info');
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12, rootMargin: '0px 0px -40px' });
  revealTargets.forEach((target) => revealObserver.observe(target));
} else {
  revealTargets.forEach((target) => target.classList.add('is-visible'));
}

// Ryż na szczęście
const coinButton = document.getElementById('grosz');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  coinButton.hidden = false;
  coinButton.addEventListener('click', () => {
    const colors = ['#fffef9', '#b39a72', '#a3b5a4', '#d8e5d7'];
    for (let i = 0; i < 90; i++) {
      const coin = document.createElement('i');
      coin.className = 'coin';
      coin.style.cssText = `left:${Math.random() * 100}vw;background:${colors[i % 4]};box-shadow:0 0 1px #43342a80;` +
        `animation-duration:${1.8 + Math.random() * 2}s;animation-delay:${Math.random() * .6}s;` +
        `--dx:${Math.random() * 120 - 60}px;--r:${Math.random() * 720}deg`;
      coin.addEventListener('animationend', () => coin.remove());
      document.body.append(coin);
    }
  });
}

// Wysyłka formularza bez opuszczania strony
const form = document.getElementById('formularz');
const status = document.getElementById('status');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (form.action.includes('TWOJ_ID')) {
    status.textContent = 'Formularz nie jest jeszcze podłączony. Zadzwoń do nas, proszę.';
    return;
  }
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  status.textContent = 'Wysyłamy…';
  try {
    const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    status.textContent = 'Odpowiedź wysłana. Dziękujemy!';
  } catch {
    status.textContent = 'Nie udało się wysłać. Spróbuj ponownie lub zadzwoń do nas.';
  } finally {
    button.disabled = false;
  }
});
