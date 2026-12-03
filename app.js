/**
 * MÜREN MEKANİK — Ana Sayfa Etkileşim & Dinamik İçerik Motoru
 */
(function () {
  'use strict';

  const ICONS = {
    flame: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>',
    droplet: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
    shield: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    wind: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/></svg>',
    zap: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    thermometer: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>'
  };

  let activeFilter = 'Tümü';
  let currentData = window.MurenStore.getData();

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && value !== undefined) el.textContent = value;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function applySeoAndCompany(data) {
    const { company, seo } = data;
    document.title = seo.metaTitle || company.name;
    const descEl = document.getElementById('seo-desc');
    if (descEl) descEl.setAttribute('content', seo.metaDescription || '');
    const keyEl = document.getElementById('seo-keywords');
    if (keyEl) keyEl.setAttribute('content', seo.keywords || '');

    setText('brand-name', company.name);
    setText('brand-sub', company.subtitle);
    setText('footer-brand-name', company.name);
    setText('footer-copy-name', company.name);
    setText('footer-tagline', company.tagline);
    setText('company-auth-text', company.authorizationText);
    setText('topbar-hours', company.workingHours);
    setText('contact-hours', company.workingHours);
    setText('contact-address', company.address);
    setText('footer-address', company.address);
    setText('about-areas', company.serviceAreas);

    const telHref = 'tel:' + String(company.phone || '').replace(/[^+\d]/g, '');
    const gsmHref = 'tel:' + String(company.gsm || '').replace(/[^+\d]/g, '');
    const mailHref = 'mailto:' + (company.email || '');

    const topPhone = document.getElementById('topbar-phone');
    if (topPhone) topPhone.href = telHref;
    setText('topbar-phone-text', company.phone);

    const contactPhone = document.getElementById('contact-phone-link');
    if (contactPhone) {
      contactPhone.href = telHref;
      contactPhone.textContent = company.phone;
    }

    const contactGsm = document.getElementById('contact-gsm-link');
    if (contactGsm) {
      contactGsm.href = gsmHref;
      contactGsm.textContent = company.gsm;
    }

    const ctaCall = document.getElementById('cta-call-btn');
    if (ctaCall) ctaCall.href = telHref;

    const footerPhone = document.getElementById('footer-phone');
    if (footerPhone) {
      footerPhone.href = telHref;
      footerPhone.textContent = company.phone;
    }

    const contactEmail = document.getElementById('contact-email-link');
    if (contactEmail) {
      contactEmail.href = mailHref;
      contactEmail.textContent = company.email;
    }

    const footerEmail = document.getElementById('footer-email');
    if (footerEmail) {
      footerEmail.href = mailHref;
      footerEmail.textContent = company.email;
    }

    const waNumber = String(company.whatsapp || '').replace(/\D/g, '');
    const waText = encodeURIComponent('Merhaba ' + company.name + ', keşif ve fiyat teklifi hakkında bilgi almak istiyorum.');
    const waUrl = 'https://wa.me/' + waNumber + '?text=' + waText;
    const waFloat = document.getElementById('floating-whatsapp');
    if (waFloat) waFloat.href = waUrl;
    const aboutWa = document.getElementById('about-whatsapp-btn');
    if (aboutWa) aboutWa.href = waUrl;

    const mapFrame = document.getElementById('google-map-frame');
    if (mapFrame && company.mapQuery) {
      mapFrame.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(company.mapQuery) + '&t=&z=13&ie=UTF8&iwloc=&output=embed';
    }
  }

  function renderHero(data) {
    const { hero } = data;
    setText('hero-badge', hero.badge);
    setText('hero-title', hero.title);
    setText('hero-subtitle', hero.subtitle);
    const statsEl = document.getElementById('hero-stats');
    if (statsEl && Array.isArray(hero.stats)) {
      statsEl.innerHTML = hero.stats
        .map(
          (s) =>
            '<div class="hero-stat-item">' +
            '<div class="hero-stat-value">' + escapeHtml(s.value) + '</div>' +
            '<div class="hero-stat-label">' + escapeHtml(s.label) + '</div>' +
            '</div>'
        )
        .join('');
    }
  }

  function renderServices(data) {
    const grid = document.getElementById('services-grid');
    if (!grid) return;
    grid.innerHTML = data.services
      .map((srv) => {
        const iconSvg = ICONS[srv.icon] || ICONS.flame;
        const bullets = (srv.bullets || [])
          .map((b) => '<li>' + escapeHtml(b) + '</li>')
          .join('');
        return (
          '<article class="service-card">' +
          '  <div class="service-card-top">' +
          '    <div class="service-icon">' + iconSvg + '</div>' +
          '    <span class="service-badge">' + escapeHtml(srv.badge) + '</span>' +
          '  </div>' +
          '  <h3>' + escapeHtml(srv.title) + '</h3>' +
          '  <p>' + escapeHtml(srv.shortDesc) + '</p>' +
          '  <ul class="service-bullets">' + bullets + '</ul>' +
          '</article>'
        );
      })
      .join('');
  }

  function renderProjects(data) {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;
    const list =
      activeFilter === 'Tümü'
        ? data.projects
        : data.projects.filter((p) => p.category === activeFilter);

    if (!list.length) {
      grid.innerHTML =
        '<div style="grid-column:1/-1;padding:36px;text-align:center;border:1px dashed #CBD5E1;border-radius:12px;color:#64748B;">' +
        'Bu kategoride henüz proje eklenmemiş. Yönetici panelinden yeni proje ekleyebilirsiniz.' +
        '</div>';
      return;
    }

    grid.innerHTML = list
      .map(
        (proj) =>
          '<article class="project-card">' +
          '  <div class="project-img-wrap">' +
          '    <img src="' + escapeHtml(proj.image || 'assets/hero-mechanical.svg') + '" alt="' + escapeHtml(proj.title) + '" loading="lazy" />' +
          '    <span class="project-badge">' + escapeHtml(proj.category) + '</span>' +
          '  </div>' +
          '  <div class="project-body">' +
          '    <div class="project-meta">' +
          '      <span>' + escapeHtml(proj.location) + '</span>' +
          '      <span>•</span>' +
          '      <span>' + escapeHtml(proj.year) + '</span>' +
          '    </div>' +
          '    <h3>' + escapeHtml(proj.title) + '</h3>' +
          '    <p>' + escapeHtml(proj.description) + '</p>' +
          '    <div class="project-footer">' +
          '      <span class="project-scope-tag">' + escapeHtml(proj.scope) + '</span>' +
          '      <button type="button" class="btn-link" data-project-id="' + escapeHtml(proj.id) + '">Detayları Gör →</button>' +
          '    </div>' +
          '  </div>' +
          '</article>'
      )
      .join('');
  }

  function renderAbout(data) {
    const { about } = data;
    setText('about-badge', about.badge);
    setText('about-title', about.title);
    setText('about-lead', about.lead);
    setText('about-body', about.body);
    const container = document.getElementById('about-highlights');
    if (container && Array.isArray(about.highlights)) {
      container.innerHTML = about.highlights
        .map(
          (item) =>
            '<div class="highlight-item">' +
            '  <h4>' + escapeHtml(item.title) + '</h4>' +
            '  <p>' + escapeHtml(item.desc) + '</p>' +
            '</div>'
        )
        .join('');
    }
  }

  function openProjectModal(projectId) {
    const proj = currentData.projects.find((p) => p.id === projectId);
    if (!proj) return;
    const modal = document.getElementById('project-modal');
    document.getElementById('modal-proj-img').src = proj.image || 'assets/hero-mechanical.svg';
    document.getElementById('modal-proj-img').alt = proj.title;
    setText('modal-proj-cat', proj.category);
    setText('modal-proj-title', proj.title);
    setText('modal-proj-meta', proj.location + ' • ' + proj.year + ' • ' + (proj.client || ''));
    setText('modal-proj-desc', proj.description);
    setText('modal-proj-scope', proj.scope);
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeProjectModal() {
    const modal = document.getElementById('project-modal');
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function setupInteractions() {
    // Mobil menü
    const toggle = document.getElementById('mobile-toggle');
    const navLinks = document.getElementById('nav-links');
    if (toggle && navLinks) {
      toggle.addEventListener('click', () => navLinks.classList.toggle('open'));
      navLinks.querySelectorAll('a').forEach((a) =>
        a.addEventListener('click', () => navLinks.classList.remove('open'))
      );
    }

    // Proje filtreleri
    const filters = document.getElementById('project-filters');
    if (filters) {
      filters.addEventListener('click', (e) => {
        const btn = e.target.closest('.filter-btn');
        if (!btn) return;
        filters.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.getAttribute('data-filter') || 'Tümü';
        renderProjects(currentData);
      });
    }

    // Proje detay modalı
    const projGrid = document.getElementById('projects-grid');
    if (projGrid) {
      projGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-project-id]');
        if (btn) openProjectModal(btn.getAttribute('data-project-id'));
      });
    }

    const modalClose = document.getElementById('modal-close');
    const modal = document.getElementById('project-modal');
    const modalQuoteBtn = document.getElementById('modal-quote-btn');
    if (modalClose) modalClose.addEventListener('click', closeProjectModal);
    if (modalQuoteBtn) modalQuoteBtn.addEventListener('click', closeProjectModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeProjectModal();
      });
    }

    // Keşif & Teklif Formu
    const form = document.getElementById('quote-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const entry = {
          name: document.getElementById('q-name').value.trim(),
          phone: document.getElementById('q-phone').value.trim(),
          type: document.getElementById('q-type').value,
          service: document.getElementById('q-service').value,
          location: document.getElementById('q-location').value.trim(),
          message: document.getElementById('q-message').value.trim()
        };
        window.MurenStore.addInquiry(entry);
        const fb = document.getElementById('quote-feedback');
        if (fb) {
          fb.className = 'form-feedback success';
          fb.textContent =
            'Keşif ve teklif talebiniz başarıyla kaydedildi! Mühendislik ekibimiz en kısa sürede ' +
            entry.phone +
            ' numarasından size dönüş yapacaktır.';
        }
        form.reset();
      });
    }
  }

  function init() {
    currentData = window.MurenStore.getData();
    applySeoAndCompany(currentData);
    renderHero(currentData);
    renderServices(currentData);
    renderProjects(currentData);
    renderAbout(currentData);
    setupInteractions();
    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  document.addEventListener('DOMContentLoaded', init);
})();
