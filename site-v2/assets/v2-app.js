/* ==========================================================================
   СТУДИЯ «ТРОФЕЙ» — Версия 2 (Интерактивные переключатели, фильтры, лайтбокс)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Переключатель сцены в Hero ("The swatch changes the picture")
  document.querySelectorAll('[data-stage-root]').forEach((root) => {
    const tabs = root.querySelectorAll('[data-stage-tab]');
    const slides = root.querySelectorAll('[data-stage-slide]');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.stageTab;
        tabs.forEach((t) => {
          const active = t.dataset.stageTab === target;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        slides.forEach((s) => {
          s.classList.toggle('is-active', s.dataset.stageSlide === target);
        });
      });
    });
  });

  // 2. Фильтрация каталога и галереи
  document.querySelectorAll('[data-v2-filter-root]').forEach((root) => {
    const buttons = root.querySelectorAll('[data-v2-filter]');
    const items = root.querySelectorAll('[data-v2-cat]');
    const countEl = root.querySelector('[data-v2-count]');

    const applyFilter = (val) => {
      buttons.forEach((b) => b.classList.toggle('is-active', b.dataset.v2Filter === val));
      let count = 0;
      items.forEach((item) => {
        const cats = (item.dataset.v2Cat || '').split(/\s+/);
        const show = val === 'all' || cats.includes(val);
        item.style.display = show ? '' : 'none';
        if (show) count++;
      });
      if (countEl) {
        countEl.textContent = `Показано: ${count}`;
      }
    };

    buttons.forEach((b) => {
      b.addEventListener('click', () => applyFilter(b.dataset.v2Filter));
    });

    const urlCat = new URLSearchParams(window.location.search).get('cat');
    if (urlCat && Array.from(buttons).some((b) => b.dataset.v2Filter === urlCat)) {
      applyFilter(urlCat);
    }
  });

  // 3. Лайтбокс просмотра работ
  const lb = document.getElementById('v2-lightbox');
  if (lb) {
    const imgEl = lb.querySelector('[data-lb-img]');
    const catEl = lb.querySelector('[data-lb-cat]');
    const titleEl = lb.querySelector('[data-lb-title]');
    const descEl = lb.querySelector('[data-lb-desc]');
    const countEl = lb.querySelector('[data-lb-count]');
    const orderBtn = lb.querySelector('[data-lb-order]');
    const closeBtn = lb.querySelector('[data-lb-close]');
    const prevBtn = lb.querySelector('[data-lb-prev]');
    const nextBtn = lb.querySelector('[data-lb-next]');

    let visibleCards = [];
    let idx = 0;

    const showSlide = (newIdx) => {
      if (!visibleCards.length) return;
      idx = (newIdx + visibleCards.length) % visibleCards.length;
      const card = visibleCards[idx];
      const img = card.querySelector('img');
      const title = card.dataset.title || card.querySelector('.v2-card__title')?.textContent || '';
      const cat = card.dataset.badge || card.querySelector('.v2-card__meta span')?.textContent || 'Студия «Трофей»';
      const desc = card.dataset.desc || card.querySelector('.v2-card__desc')?.textContent || '';

      if (imgEl && img) {
        imgEl.src = img.getAttribute('src');
        imgEl.alt = title;
      }
      if (catEl) catEl.textContent = cat;
      if (titleEl) titleEl.textContent = title;
      if (descEl) descEl.textContent = desc;
      if (countEl) countEl.textContent = `${idx + 1} из ${visibleCards.length}`;
      if (orderBtn) orderBtn.dataset.subject = `${cat}: ${title}`;
    };

    const openLb = (card) => {
      visibleCards = Array.from(document.querySelectorAll('[data-v2-card]')).filter(
        (el) => el.offsetParent !== null
      );
      const found = visibleCards.indexOf(card);
      showSlide(found >= 0 ? found : 0);
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };

    const closeLb = () => {
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    document.querySelectorAll('[data-v2-card]').forEach((card) => {
      card.addEventListener('click', () => openLb(card));
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLb);
    if (prevBtn) prevBtn.addEventListener('click', () => showSlide(idx - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showSlide(idx + 1));

    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLb();
    });

    if (orderBtn) {
      orderBtn.addEventListener('click', () => {
        const subject = orderBtn.dataset.subject || '';
        closeLb();
        const formSec = document.getElementById('order');
        const msgInput = document.querySelector('textarea[name="message"]');
        if (formSec) {
          formSec.scrollIntoView({ behavior: 'smooth' });
          if (msgInput && subject) {
            msgInput.value = `Здравствуйте! Интересует расчёт изделия: «${subject}».`;
            msgInput.focus();
          }
        } else {
          window.location.href = `contacts.html?subject=${encodeURIComponent(subject)}`;
        }
      });
    }

    window.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') showSlide(idx - 1);
      if (e.key === 'ArrowRight') showSlide(idx + 1);
    });
  }

  // 4. Форма заказа
  document.querySelectorAll('[data-v2-form]').forEach((form) => {
    const statusEl = form.querySelector('[data-v2-status]');
    const params = new URLSearchParams(window.location.search);
    const subj = params.get('subject');
    const msg = form.querySelector('textarea[name="message"]');
    if (subj && msg && !msg.value) {
      msg.value = `Здравствуйте! Интересует расчёт изделия: «${subj}».`;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const name = String(fd.get('name') || '').trim();
      const phone = String(fd.get('phone') || '').trim();
      if (!name || !phone) return;
      if (statusEl) {
        statusEl.hidden = false;
        statusEl.textContent = `Спасибо, ${name}! Заявка принята — Владимир свяжется с вами по номеру ${phone}.`;
      }
      form.reset();
    });
  });
});
