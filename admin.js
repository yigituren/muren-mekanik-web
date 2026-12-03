/**
 * MÜREN MEKANİK — Yönetici Profili & İçerik Yönetim Paneli
 */
(function () {
  'use strict';

  const Store = window.MurenStore;
  let siteData = Store.getData();

  const TAB_TITLES = {
    overview: 'Genel Bakış',
    company: 'Şirket & Adres Bilgileri',
    about: 'Hakkımızda & Ana Sayfa Metinleri',
    projects: 'Projeler (Yaptığımız İşler)',
    services: 'Hizmet Kartları',
    inquiries: 'Gelen Keşif & Teklif Talepleri',
    seo: 'Google SEO Ayarları',
    profile: 'Yönetici Profili & Yedekleme'
  };

  function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg || 'Değişiklikler kaydedildi!';
    toast.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.hidden = true;
    }, 3000);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function compressImageFile(file, maxWidth, quality) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = function (ev) {
        const img = new Image();
        img.onload = function () {
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = reject;
        img.src = ev.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function switchTab(tabName) {
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === 'tab-' + tabName);
    });
    document.getElementById('panel-title').textContent = TAB_TITLES[tabName] || 'Yönetim Paneli';
  }

  function renderProfileChip() {
    const prof = Store.getAdminProfile();
    document.getElementById('sidebar-owner-name').textContent = prof.fullName;
    document.getElementById('sidebar-owner-role').textContent = prof.roleTitle;
    document.getElementById('sidebar-avatar').textContent = (prof.fullName || 'M').charAt(0).toUpperCase();

    document.getElementById('prof-fullname').value = prof.fullName || '';
    document.getElementById('prof-role').value = prof.roleTitle || '';
    document.getElementById('prof-username').value = prof.username || '';
    document.getElementById('prof-password').value = prof.password || '';
  }

  function populateForms() {
    siteData = Store.getData();
    const { company, hero, about, seo } = siteData;

    document.getElementById('c-name').value = company.name || '';
    document.getElementById('c-subtitle').value = company.subtitle || '';
    document.getElementById('c-phone').value = company.phone || '';
    document.getElementById('c-gsm').value = company.gsm || '';
    document.getElementById('c-whatsapp').value = company.whatsapp || '';
    document.getElementById('c-email').value = company.email || '';
    document.getElementById('c-address').value = company.address || '';
    document.getElementById('c-hours').value = company.workingHours || '';
    document.getElementById('c-map').value = company.mapQuery || '';
    document.getElementById('c-areas').value = company.serviceAreas || '';
    document.getElementById('c-auth').value = company.authorizationText || '';

    document.getElementById('h-badge').value = hero.badge || '';
    document.getElementById('h-title').value = hero.title || '';
    document.getElementById('h-subtitle').value = hero.subtitle || '';

    document.getElementById('a-title').value = about.title || '';
    document.getElementById('a-lead').value = about.lead || '';
    document.getElementById('a-body').value = about.body || '';

    document.getElementById('s-title').value = seo.metaTitle || '';
    document.getElementById('s-desc').value = seo.metaDescription || '';
    document.getElementById('s-keywords').value = seo.keywords || '';

    renderStats();
    renderProjectsList();
    renderServicesEditor();
    renderInquiriesList();
    renderProfileChip();
  }

  function renderStats() {
    const inquiries = Store.getInquiries();
    document.getElementById('stat-projects').textContent = String(siteData.projects.length);
    document.getElementById('stat-services').textContent = String(siteData.services.length);
    document.getElementById('stat-inquiries').textContent = String(inquiries.length);
    document.getElementById('inq-badge').textContent = String(inquiries.length);
    document.getElementById('proj-list-count').textContent = String(siteData.projects.length);
  }

  function renderProjectsList() {
    const container = document.getElementById('admin-projects-list');
    if (!siteData.projects.length) {
      container.innerHTML = '<p class="muted">Henüz proje eklenmemiş.</p>';
      return;
    }
    container.innerHTML = siteData.projects
      .map(
        (p) =>
          '<div class="admin-list-item">' +
          '  <div class="admin-list-left">' +
          '    <img class="admin-thumb" src="' + escapeHtml(p.image || 'assets/hero-mechanical.svg') + '" alt="" />' +
          '    <div>' +
          '      <strong>' + escapeHtml(p.title) + '</strong><br />' +
          '      <small class="muted">' + escapeHtml(p.category) + ' • ' + escapeHtml(p.location) + ' • ' + escapeHtml(p.year) + '</small>' +
          '    </div>' +
          '  </div>' +
          '  <div class="admin-list-actions">' +
          '    <button type="button" class="btn btn-secondary btn-sm" data-edit-proj="' + escapeHtml(p.id) + '">Düzenle</button>' +
          '    <button type="button" class="btn btn-danger-outline btn-sm" data-del-proj="' + escapeHtml(p.id) + '">Sil</button>' +
          '  </div>' +
          '</div>'
      )
      .join('');
  }

  function renderServicesEditor() {
    const container = document.getElementById('admin-services-list');
    container.innerHTML = siteData.services
      .map(
        (s, idx) =>
          '<div class="service-edit-box admin-form">' +
          '  <div class="form-group"><label>Hizmet Başlığı</label><input type="text" data-srv-title="' + idx + '" value="' + escapeHtml(s.title) + '" /></div>' +
          '  <div class="form-group"><label>Rozet</label><input type="text" data-srv-badge="' + idx + '" value="' + escapeHtml(s.badge) + '" /></div>' +
          '  <div class="form-group"><label>Kısa Açıklama</label><textarea rows="2" data-srv-desc="' + idx + '">' + escapeHtml(s.shortDesc) + '</textarea></div>' +
          '  <button type="button" class="btn btn-primary btn-sm" data-save-srv="' + idx + '">Hizmeti Güncelle</button>' +
          '</div>'
      )
      .join('');
  }

  function renderInquiriesList() {
    const list = Store.getInquiries();
    const container = document.getElementById('admin-inquiries-list');
    if (!list.length) {
      container.innerHTML = '<p class="muted">Henüz web sitesinden gelen bir keşif veya teklif talebi yok.</p>';
      return;
    }
    container.innerHTML = list
      .map((item) => {
        const dateStr = new Date(item.createdAt).toLocaleString('tr-TR');
        return (
          '<div class="admin-list-item">' +
          '  <div>' +
          '    <strong>' + escapeHtml(item.name) + '</strong> (' + escapeHtml(item.phone) + ')<br />' +
          '    <small class="muted">' + escapeHtml(item.type) + ' • ' + escapeHtml(item.service) + ' • ' + escapeHtml(item.location || 'Aydın') + ' • ' + dateStr + '</small>' +
          '    <p style="margin:8px 0 0;font-size:0.88rem;">' + escapeHtml(item.message) + '</p>' +
          '  </div>' +
          '  <div class="admin-list-actions">' +
          '    <select data-inq-status="' + escapeHtml(item.id) + '" style="padding:6px;border-radius:6px;">' +
          '      <option ' + (item.status === 'Yeni' ? 'selected' : '') + '>Yeni</option>' +
          '      <option ' + (item.status === 'Görüşüldü' ? 'selected' : '') + '>Görüşüldü</option>' +
          '      <option ' + (item.status === 'Teklif Verildi' ? 'selected' : '') + '>Teklif Verildi</option>' +
          '    </select>' +
          '    <button type="button" class="btn btn-danger-outline btn-sm" data-del-inq="' + escapeHtml(item.id) + '">Sil</button>' +
          '  </div>' +
          '</div>'
        );
      })
      .join('');
  }

  function resetProjectForm() {
    document.getElementById('form-project').reset();
    document.getElementById('p-id').value = '';
    document.getElementById('p-year').value = '2026';
    document.getElementById('proj-form-heading').textContent = 'Yeni Proje / Yaptığımız İş Ekle';
    document.getElementById('p-submit-btn').textContent = 'Projeyi Kaydet';
    document.getElementById('p-cancel-btn').hidden = true;
  }

  function setupEvents() {
    // Login
    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const user = document.getElementById('login-user').value;
      const pass = document.getElementById('login-pass').value;
      if (Store.login(user, pass)) {
        document.getElementById('login-error').hidden = true;
        showDashboard();
      } else {
        document.getElementById('login-error').hidden = false;
      }
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
      Store.logout();
      document.getElementById('dashboard-view').hidden = true;
      document.getElementById('login-view').hidden = false;
    });

    // Sidebar tabs & quick jumps
    document.getElementById('sidebar-nav').addEventListener('click', (e) => {
      const btn = e.target.closest('.nav-item');
      if (btn) switchTab(btn.getAttribute('data-tab'));
    });

    document.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-jump')));
    });

    // Company Form
    document.getElementById('form-company').addEventListener('submit', (e) => {
      e.preventDefault();
      siteData.company.name = document.getElementById('c-name').value.trim();
      siteData.company.subtitle = document.getElementById('c-subtitle').value.trim();
      siteData.company.phone = document.getElementById('c-phone').value.trim();
      siteData.company.gsm = document.getElementById('c-gsm').value.trim();
      siteData.company.whatsapp = document.getElementById('c-whatsapp').value.trim();
      siteData.company.email = document.getElementById('c-email').value.trim();
      siteData.company.address = document.getElementById('c-address').value.trim();
      siteData.company.workingHours = document.getElementById('c-hours').value.trim();
      siteData.company.mapQuery = document.getElementById('c-map').value.trim();
      siteData.company.serviceAreas = document.getElementById('c-areas').value.trim();
      siteData.company.authorizationText = document.getElementById('c-auth').value.trim();
      Store.saveData(siteData);
      showToast('Şirket ve adres bilgileri güncellendi!');
    });

    // About & Hero Form
    document.getElementById('form-about').addEventListener('submit', (e) => {
      e.preventDefault();
      siteData.hero.badge = document.getElementById('h-badge').value.trim();
      siteData.hero.title = document.getElementById('h-title').value.trim();
      siteData.hero.subtitle = document.getElementById('h-subtitle').value.trim();
      siteData.about.title = document.getElementById('a-title').value.trim();
      siteData.about.lead = document.getElementById('a-lead').value.trim();
      siteData.about.body = document.getElementById('a-body').value.trim();
      Store.saveData(siteData);
      showToast('Hakkımızda ve ana sayfa metinleri kaydedildi!');
    });

    // Project Form (with image upload compression)
    document.getElementById('form-project').addEventListener('submit', async (e) => {
      e.preventDefault();
      const editId = document.getElementById('p-id').value;
      const fileInput = document.getElementById('p-file');
      let imageVal = document.getElementById('p-image').value.trim() || 'assets/hero-mechanical.svg';

      if (fileInput.files && fileInput.files[0]) {
        try {
          imageVal = await compressImageFile(fileInput.files[0], 1000, 0.82);
        } catch (err) {
          alert('Görsel işlenirken bir hata oluştu.');
          return;
        }
      }

      const payload = {
        id: editId || 'proj-' + Date.now(),
        title: document.getElementById('p-title').value.trim(),
        category: document.getElementById('p-category').value,
        location: document.getElementById('p-location').value.trim(),
        year: document.getElementById('p-year').value.trim() || '2026',
        client: document.getElementById('p-client').value.trim(),
        scope: document.getElementById('p-scope').value.trim(),
        description: document.getElementById('p-desc').value.trim(),
        image: imageVal
      };

      if (editId) {
        siteData.projects = siteData.projects.map((p) => (p.id === editId ? payload : p));
      } else {
        siteData.projects.unshift(payload);
      }
      Store.saveData(siteData);
      resetProjectForm();
      renderProjectsList();
      renderStats();
      showToast(editId ? 'Proje güncellendi!' : 'Yeni proje siteye eklendi!');
    });

    document.getElementById('p-cancel-btn').addEventListener('click', resetProjectForm);

    document.getElementById('admin-projects-list').addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-proj]');
      const delBtn = e.target.closest('[data-del-proj]');
      if (editBtn) {
        const proj = siteData.projects.find((p) => p.id === editBtn.getAttribute('data-edit-proj'));
        if (!proj) return;
        document.getElementById('p-id').value = proj.id;
        document.getElementById('p-title').value = proj.title;
        document.getElementById('p-category').value = proj.category;
        document.getElementById('p-location').value = proj.location;
        document.getElementById('p-year').value = proj.year;
        document.getElementById('p-client').value = proj.client || '';
        document.getElementById('p-scope').value = proj.scope || '';
        document.getElementById('p-desc').value = proj.description || '';
        document.getElementById('p-image').value = proj.image || '';
        document.getElementById('proj-form-heading').textContent = 'Projeyi Düzenle';
        document.getElementById('p-submit-btn').textContent = 'Değişiklikleri Kaydet';
        document.getElementById('p-cancel-btn').hidden = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      if (delBtn) {
        if (!confirm('Bu projeyi silmek istediğinize emin misiniz?')) return;
        const id = delBtn.getAttribute('data-del-proj');
        siteData.projects = siteData.projects.filter((p) => p.id !== id);
        Store.saveData(siteData);
        renderProjectsList();
        renderStats();
        showToast('Proje silindi.');
      }
    });

    // Services Editor
    document.getElementById('admin-services-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-save-srv]');
      if (!btn) return;
      const idx = Number(btn.getAttribute('data-save-srv'));
      siteData.services[idx].title = document.querySelector('[data-srv-title="' + idx + '"]').value.trim();
      siteData.services[idx].badge = document.querySelector('[data-srv-badge="' + idx + '"]').value.trim();
      siteData.services[idx].shortDesc = document.querySelector('[data-srv-desc="' + idx + '"]').value.trim();
      Store.saveData(siteData);
      showToast('Hizmet kartı güncellendi!');
    });

    // Inquiries
    const inqList = document.getElementById('admin-inquiries-list');
    inqList.addEventListener('change', (e) => {
      const sel = e.target.closest('[data-inq-status]');
      if (!sel) return;
      Store.updateInquiryStatus(sel.getAttribute('data-inq-status'), sel.value);
      showToast('Talep durumu güncellendi.');
    });
    inqList.addEventListener('click', (e) => {
      const del = e.target.closest('[data-del-inq]');
      if (!del) return;
      Store.deleteInquiry(del.getAttribute('data-del-inq'));
      renderInquiriesList();
      renderStats();
      showToast('Talep silindi.');
    });

    // SEO
    document.getElementById('form-seo').addEventListener('submit', (e) => {
      e.preventDefault();
      siteData.seo.metaTitle = document.getElementById('s-title').value.trim();
      siteData.seo.metaDescription = document.getElementById('s-desc').value.trim();
      siteData.seo.keywords = document.getElementById('s-keywords').value.trim();
      Store.saveData(siteData);
      showToast('Google SEO ayarları kaydedildi!');
    });

    // Admin Profile
    document.getElementById('form-profile').addEventListener('submit', (e) => {
      e.preventDefault();
      Store.saveAdminProfile({
        fullName: document.getElementById('prof-fullname').value.trim(),
        roleTitle: document.getElementById('prof-role').value.trim(),
        username: document.getElementById('prof-username').value.trim(),
        password: document.getElementById('prof-password').value
      });
      renderProfileChip();
      showToast('Yönetici profili ve şifre güncellendi!');
    });

    // JSON Export / Import / Reset
    document.getElementById('export-json-btn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(Store.getData(), null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'muren-mekanik-yedek.json';
      a.click();
    });

    document.getElementById('import-json-input').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          Store.saveData(parsed);
          populateForms();
          showToast('Yedek başarıyla geri yüklendi!');
        } catch (err) {
          alert('Geçersiz JSON yedek dosyası.');
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('reset-defaults-btn').addEventListener('click', () => {
      if (!confirm('Tüm içerikler varsayılan fabrika ayarlarına döndürülecek. Onaylıyor musunuz?')) return;
      Store.resetData();
      populateForms();
      showToast('Varsayılan site içeriği geri yüklendi.');
    });
  }

  function showDashboard() {
    document.getElementById('login-view').hidden = true;
    document.getElementById('dashboard-view').hidden = false;
    populateForms();
  }

  function init() {
    setupEvents();
    if (Store.isAuthenticated()) {
      showDashboard();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
