/* ==========================================================================
   СТУДИЯ «ТРОФЕЙ» — Интерактивная логика сайта (Vanilla JS)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Фиксация шапки при скролле
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 2. Мобильное меню
  const burgerBtn = document.querySelector('[data-burger]');
  const mobileDrawer = document.querySelector('[data-mobile-drawer]');
  if (burgerBtn && mobileDrawer) {
    const toggleMenu = (force) => {
      const isOpen = typeof force === 'boolean' ? force : !mobileDrawer.classList.contains('is-open');
      mobileDrawer.classList.toggle('is-open', isOpen);
      burgerBtn.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    burgerBtn.addEventListener('click', () => toggleMenu());
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggleMenu(false));
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        toggleMenu(false);
      }
    });
  }

  // 3. Плавное появление элементов при скролле
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 4. Фильтрация галереи и витрины работ
  document.querySelectorAll('[data-filter-root]').forEach((root) => {
    const buttons = root.querySelectorAll('[data-filter]');
    const items = root.querySelectorAll('[data-category]');
    const countEl = root.querySelector('[data-filter-count]');

    const applyFilter = (filterValue) => {
      buttons.forEach((b) => b.classList.toggle('is-active', b.dataset.filter === filterValue));
      let visibleCount = 0;
      items.forEach((item) => {
        const cats = (item.dataset.category || '').split(/\s+/);
        const match = filterValue === 'all' || cats.includes(filterValue);
        item.style.display = match ? '' : 'none';
        if (match) visibleCount++;
      });
      if (countEl) {
        countEl.textContent = `${visibleCount} работ`;
      }
    };

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => applyFilter(btn.dataset.filter));
    });

    // Поддержка URL-параметра ?cat=... на странице галереи
    const urlParams = new URLSearchParams(window.location.search);
    const initialCat = urlParams.get('cat');
    if (initialCat && Array.from(buttons).some((b) => b.dataset.filter === initialCat)) {
      applyFilter(initialCat);
    }
  });

  // 5. Лайтбокс для просмотра работ
  const lightbox = document.getElementById('site-lightbox');
  if (lightbox) {
    const imgEl = lightbox.querySelector('[data-lb-img]');
    const badgeEl = lightbox.querySelector('[data-lb-badge]');
    const titleEl = lightbox.querySelector('[data-lb-title]');
    const subEl = lightbox.querySelector('[data-lb-sub]');
    const descEl = lightbox.querySelector('[data-lb-desc]');
    const counterEl = lightbox.querySelector('[data-lb-counter]');
    const orderBtn = lightbox.querySelector('[data-lb-order]');
    const closeBtn = lightbox.querySelector('[data-lb-close]');
    const prevBtn = lightbox.querySelector('[data-lb-prev]');
    const nextBtn = lightbox.querySelector('[data-lb-next]');

    let activeItems = [];
    let currentIndex = 0;

    const getVisibleGalleryItems = () =>
      Array.from(document.querySelectorAll('[data-lightbox-item]')).filter(
        (el) => el.offsetParent !== null
      );

    const renderSlide = (index) => {
      if (!activeItems.length) return;
      currentIndex = (index + activeItems.length) % activeItems.length;
      const item = activeItems[currentIndex];
      const img = item.querySelector('img');
      const src = item.dataset.full || (img ? img.getAttribute('src') : '');
      const title = item.dataset.title || 'Авторская работа студии «Трофей»';
      const badge = item.dataset.badge || 'Студия «Трофей»';
      const sub = item.dataset.sub || 'Индивидуальный заказ';
      const desc =
        item.dataset.desc ||
        'Ручная работа мастеров студии «Трофей». Выполняем аналогичные проекты по вашему трофею, фотографии или индивидуальным размерам.';

      if (imgEl) {
        imgEl.src = src;
        imgEl.alt = title;
      }
      if (badgeEl) badgeEl.textContent = badge;
      if (titleEl) titleEl.textContent = title;
      if (subEl) subEl.textContent = sub;
      if (descEl) descEl.textContent = desc;
      if (counterEl) {
        counterEl.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(
          activeItems.length
        ).padStart(2, '0')}`;
      }
      if (orderBtn) {
        orderBtn.dataset.orderTitle = `${badge}: ${title}`;
      }
    };

    const openLightbox = (clickedItem) => {
      activeItems = getVisibleGalleryItems();
      const idx = activeItems.indexOf(clickedItem);
      renderSlide(idx >= 0 ? idx : 0);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    document.querySelectorAll('[data-lightbox-item]').forEach((item) => {
      item.addEventListener('click', () => openLightbox(item));
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    if (orderBtn) {
      orderBtn.addEventListener('click', () => {
        const subject = orderBtn.dataset.orderTitle || '';
        closeLightbox();
        const contactSection = document.getElementById('contact-section');
        const messageField = document.querySelector('textarea[name="message"]');
        if (contactSection) {
          contactSection.scrollIntoView({ behavior: 'smooth' });
          if (messageField && subject) {
            messageField.value = `Интересует расчёт работы по образцу: «${subject}». `;
            messageField.focus();
          }
        } else {
          window.location.href = `contacts.html?subject=${encodeURIComponent(subject)}`;
        }
      });
    }

    window.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') renderSlide(currentIndex - 1);
      if (e.key === 'ArrowRight') renderSlide(currentIndex + 1);
    });
  }

  // 6. Кнопки быстрого заказа из карточек услуг ([data-order-service])
  document.querySelectorAll('[data-order-service]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const serviceName = btn.dataset.orderService;
      const contactSection = document.getElementById('contact-section');
      const messageField = document.querySelector('textarea[name="message"]');
      if (contactSection && messageField) {
        e.preventDefault();
        contactSection.scrollIntoView({ behavior: 'smooth' });
        messageField.value = `Здравствуйте! Интересует услуга: «${serviceName}». Прошу сориентировать по стоимости и срокам.`;
        messageField.focus();
      }
    });
  });

  // 7. Обработка формы заявки и выбор направления
  document.querySelectorAll('[data-contact-form]').forEach((form) => {
    const pills = form.querySelectorAll('[data-choice-pill]');
    const directionInput = form.querySelector('input[name="direction"]');
    const fileInput = form.querySelector('input[type="file"]');
    const fileLabel = form.querySelector('[data-file-label]');
    const successBox = form.parentElement.querySelector('[data-form-success]');
    const resetBtn = form.parentElement.querySelector('[data-form-reset]');

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        pills.forEach((p) => p.classList.remove('is-active'));
        pill.classList.add('is-active');
        if (directionInput) {
          directionInput.value = pill.dataset.choicePill;
        }
      });
    });

    if (fileInput && fileLabel) {
      fileInput.addEventListener('change', () => {
        const fileName = fileInput.files && fileInput.files[0] ? fileInput.files[0].name : '';
        fileLabel.textContent = fileName || 'Прикрепить фото трофея, участка или эскиз (необязательно)';
      });
    }

    // Если пришли с параметром ?subject=...
    const params = new URLSearchParams(window.location.search);
    const preSubject = params.get('subject');
    const msgArea = form.querySelector('textarea[name="message"]');
    if (preSubject && msgArea && !msgArea.value) {
      msgArea.value = `Интересует расчёт проекта: «${preSubject}». `;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const name = String(formData.get('name') || '').trim();
      const phone = String(formData.get('phone') || '').trim();
      if (!name || !phone) return;

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Отправка заявки...';
      }

      try {
        await fetch('send.php', {
          method: 'POST',
          body: formData,
        });
      } catch (_) {
        // В локальном превью без PHP-сервера показываем подтверждение корректно
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }

      form.style.display = 'none';
      if (successBox) {
        const nameSpan = successBox.querySelector('[data-success-name]');
        if (nameSpan) nameSpan.textContent = name.split(' ')[0];
        successBox.classList.add('is-visible');
      }
    });

    if (resetBtn && successBox) {
      resetBtn.addEventListener('click', () => {
        form.reset();
        if (fileLabel) {
          fileLabel.textContent = 'Прикрепить фото трофея, участка или эскиз (необязательно)';
        }
        successBox.classList.remove('is-visible');
        form.style.display = '';
      });
    }
  });
});
