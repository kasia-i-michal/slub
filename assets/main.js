// Odliczanie (data jest w index.html, atrybut data-date)
const box = document.getElementById('odliczanie');
const target = new Date(box.dataset.date);
const plural = new Intl.PluralRules('pl-PL');
const words = {
  d: { one: 'dzień', few: 'dni', many: 'dni' },
  h: { one: 'godzina', few: 'godziny', many: 'godzin' },
  m: { one: 'minuta', few: 'minuty', many: 'minut' },
  s: { one: 'sekunda', few: 'sekundy', many: 'sekund' },
};
function tick() {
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
const timer = setInterval(tick, 1000);
tick();

// Ryż na szczęście
const riceButton = document.getElementById('ryz');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  riceButton.hidden = false;
  riceButton.addEventListener('click', () => {
    const colors = ['#fff', '#f6e7a8', '#aebd9c', '#e8c9bd'];
    for (let i = 0; i < 90; i++) {
      const grain = document.createElement('i');
      grain.className = 'rice';
      grain.style.cssText = `left:${Math.random() * 100}vw;background:${colors[i % 4]};box-shadow:0 0 1px #43342a80;` +
        `animation-duration:${1.8 + Math.random() * 2}s;animation-delay:${Math.random() * .6}s;` +
        `--dx:${Math.random() * 120 - 60}px;--r:${Math.random() * 720}deg`;
      grain.addEventListener('animationend', () => grain.remove());
      document.body.append(grain);
    }
  });
}

// Zamknij menu mobilne po wybraniu pozycji
const menu = document.getElementById('menu-mobilne');
menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });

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
