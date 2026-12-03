/**
 * MÜREN MEKANİK — Merkezi Veri & Depolama Katmanı
 * Ana sayfa (index.html) ve Yönetici Paneli (admin.html) arasında senkronize çalışır.
 * Tüm değişiklikler tarayıcı localStorage'ında saklanır ve JSON olarak dışa/içe aktarılabilir.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'muren_mekanik_site_data_v1';
  const INQUIRIES_KEY = 'muren_mekanik_inquiries_v1';
  const AUTH_KEY = 'muren_mekanik_admin_auth_v1';
  const SESSION_KEY = 'muren_mekanik_admin_session_v1';

  const DEFAULT_DATA = {
    company: {
      name: 'MÜREN MEKANİK',
      shortName: 'MÜREN',
      subtitle: 'MÜHENDİSLİK & TAAHHÜT',
      tagline: 'Aydın Bölgesi Yetkili Mekanik, Doğalgaz, Yangın ve Elektrik Tesisat Firması',
      phone: '+90 (256) 212 00 00',
      gsm: '+90 532 000 00 00',
      whatsapp: '905320000000',
      email: 'info@murenmekanik.com',
      address: 'Efeler Mah. Mühendislik Bulvarı No: 42/A, Efeler / AYDIN',
      workingHours: 'Pazartesi - Cumartesi: 08:30 - 18:30',
      serviceAreas: 'Aydın merkezli olarak Ege ve Marmara Bölgesi genelinde hizmet veriyoruz.',
      authorizationText: 'Aydın Merkezli | Ege & Marmara Bölgesi Yetkili Mühendislik & Kamu Taahhüt Firması',
      mapQuery: 'Efeler, Aydın'
    },
    hero: {
      badge: 'AYDIN MERKEZLİ • EGE & MARMARA BÖLGESİ YETKİLİ MÜHENDİSLİK FİRMASI',
      title: 'Yapılarınıza Güvenli, Yönetmeliğe Tam Uyumlu Mekanik & Elektrik Sistemler',
      subtitle:
        'Aydın merkezli yapımızla Ege ve Marmara Bölgesi genelinde; kamu ihaleleri, müteahhitlik projeleri ve bireysel konutlar için anahtar teslim mühendislik hizmeti.',
      ctaPrimary: 'Ücretsiz Keşif & Teklif Al',
      ctaSecondary: 'Yaptığımız İşleri İncele',
      stats: [
        { value: 'Yetkili', label: 'Resmi Yetki & Proje Onayı' },
        { value: 'Kamu & Özel', label: 'Devlet İşleri & Müteahhitlik' },
        { value: '6 Disiplin', label: 'Mekanik, Doğalgaz & Elektrik' },
        { value: 'Ege & Marmara', label: 'Ege & Marmara Aktif Saha Tecrübesi' }
      ]
    },
    about: {
      badge: 'KURUMSAL KİMLİK',
      title: 'Ege ve Marmara Bölgesinde Kamu Standartlarında Disiplin ve Güven',
      lead:
        'MÜREN MEKANİK, Aydın merkezli olarak Ege ve Marmara Bölgesi genelinde mekanik tesisat, doğalgaz, yangın, havalandırma, elektrik ve ısı pompası alanlarında faaliyet gösteren yetkili mühendislik firmasıdır.',
      body:
        'Ege ve Marmara bölgelerindeki devlet kurumlarına ait okul, hastane, hizmet binası ve kamu projelerinin yanı sıra, inşaat sektörünün önde gelen müteahhit firmaları için toplu konut, ticari plaza ve villa projelerinde çözüm ortağı olarak görev alıyoruz. Bireysel müşterilerimiz için ise kombi, daire içi doğalgaz dönüşümü ve yüksek verimli ısı pompası sistemlerini projelendirip resmi onay süreçlerini eksiksiz tamamlıyoruz.',
      highlights: [
        {
          title: 'Resmi Yetki & Mühendislik Onayı',
          desc: 'Dağıtım şirketi ve ilgili idarelerce onaylı, TSE ve yönetmeliklere %100 uygun projelendirme.'
        },
        {
          title: 'Devlet İşleri & Hakediş Tecrübesi',
          desc: 'Kamu ihale mevzuatına, şartnamelere ve teknik kontrollük süreçlerine tam hakimiyet.'
        },
        {
          title: 'Müteahhitlere Özel Zamanında Teslim',
          desc: 'Kaba ve ince inşaat takviminize birebir uyumlu, şantiye koordinasyonu güçlü ekipler.'
        },
        {
          title: 'Tek Elden 6 Ana Disiplin',
          desc: 'Doğalgaz, su, yangın, havalandırma, elektrik ve ısı pompasında tek muhatap.'
        }
      ]
    },
    services: [
      {
        id: 'dogalgaz',
        title: 'Doğalgaz Tesisatı',
        badge: 'Yetkili Firma',
        icon: 'flame',
        shortDesc:
          'Kamu binaları, ticari işletmeler ve bireysel konutlar için yetkili proje çizimi, tesisat uygulaması ve gaz açım hizmeti.',
        bullets: [
          'Kazan dairesi & kaskad sistemler',
          'Bireysel daire & villa doğalgaz tesisatı',
          'Resmi proje onayı ve gaz açım takibi'
        ]
      },
      {
        id: 'su-tesisati',
        title: 'Su & Sıhhi Tesisat',
        badge: 'Altyapı & Üstyapı',
        icon: 'droplet',
        shortDesc:
          'Temiz su, pis su, hidrofor, su deposu, boyler ve merkezi sıcak su sistemlerinde uzun ömürlü mühendislik.',
        bullets: [
          'PPRC, paslanmaz ve Pex-A tesisatlar',
          'Hidrofor ve pompa istasyonu kurulumu',
          'Basınç testi ve devreye alma'
        ]
      },
      {
        id: 'yangin',
        title: 'Yangın Tesisatı',
        badge: 'Yönetmelik %100',
        icon: 'shield',
        shortDesc:
          'Binaların Yangından Korunması Hakkında Yönetmelik uyumlu sprinkler, yangın dolabı ve hidrant sistemleri.',
        bullets: [
          'Otomatik sprinkler & ıslak/kuru boru hatları',
          'Dizel/elektrikli yangın pompa grupları',
          'İtfaiye onayına hazır test ve teslim'
        ]
      },
      {
        id: 'havalandirma',
        title: 'Havalandırma & İklimlendirme',
        badge: 'HVAC Sistemleri',
        icon: 'wind',
        shortDesc:
          'Okul, hastane, AVM, fabrika ve otoparklar için taze hava, egzoz, duman tahliye ve VRF iklimlendirme.',
        bullets: [
          'Galvaniz & paslanmaz hava kanalı montajı',
          'Klima santrali ve ısı geri kazanım',
          'Otopark jet-fan & duman tahliye'
        ]
      },
      {
        id: 'elektrik',
        title: 'Elektrik Tesisatı',
        badge: 'Kuvvetli & Zayıf Akım',
        icon: 'zap',
        shortDesc:
          'Mekanik sistemlerle tam entegre kuvvetli akım, otomasyon panoları, aydınlatma ve topraklama tesisatları.',
        bullets: [
          'Ana dağıtım ve mekanik MCC panoları',
          'Kablo tavası, aydınlatma ve priz hatları',
          'Yangın algılama & zayıf akım entegrasyonu'
        ]
      },
      {
        id: 'isi-pompasi',
        title: 'Isı Pompası Sistemleri',
        badge: 'Enerji Tasarrufu',
        icon: 'thermometer',
        shortDesc:
          'Doğalgaz olmayan bölgeler ve müstakil evler/villalar için yüksek verimli hava kaynaklı ısı pompası çözümleri.',
        bullets: [
          'Yerden ısıtma & fan-coil entegrasyonu',
          'Isı kaybı hesabı ve doğru kapasite seçimi',
          'Düşük elektrik tüketimiyle 4 mevsim konfor'
        ]
      }
    ],
    projects: [
      {
        id: 'proj-1',
        title: 'Aydın Kamu Hizmet Binası Mekanik & HVAC Tesisatı',
        category: 'Kamu / Devlet',
        location: 'Efeler, Aydın',
        year: '2026',
        client: 'Kamu İhale / Devlet Projesi',
        scope: 'Havalandırma, Yangın Sprinkler, Sıhhi Tesisat & Elektrik',
        description:
          'Toplam 12.500 m² kapalı alana sahip kamu binasının tüm galvaniz havalandırma kanalları, klima santralleri, yangın sprinkler hatları ve mekanik otomasyon elektrik panoları şartnameye uygun şekilde tamamlanarak teslim edildi.',
        image: 'assets/project-public-hvac.svg'
      },
      {
        id: 'proj-2',
        title: 'Merkez Yangın Pompa İstasyonu & Hidrant Hattı',
        category: 'Yangın & Havalandırma',
        location: 'Söke OSB, Aydın',
        year: '2025',
        client: 'Endüstriyel Tesis & Müteahhitlik',
        scope: 'Yangın Pompa Grubu, Kollektör, Sprinkler & Hidrant',
        description:
          'Yüksek debili elektrikli ve dizel yedekli yangın pompa dairesi, kollektör bağlantıları, basınç dengeleme ve çevre hidrant hattı imalatı gerçekleştirildi; itfaiye kabul testlerinden tek seferde geçildi.',
        image: 'assets/project-fire-system.svg'
      },
      {
        id: 'proj-3',
        title: 'Müstakil Villa Isı Pompası & Yerden Isıtma Uygulaması',
        category: 'Doğalgaz & Isı Pompası',
        location: 'Kuşadası, Aydın',
        year: '2026',
        client: 'Bireysel Konut',
        scope: 'Isı Pompası, Boyler, Yerden Isıtma & Elektrik Bağlantısı',
        description:
          'Isı kaybı mühendislik hesabı yapılarak 16 kW inverter ısı pompası, hijyenik sıcak su boyleri ve tüm katlara yerden ısıtma sistemi kuruldu. Sessiz çalışma ve maksimum enerji tasarrufu sağlandı.',
        image: 'assets/project-heatpump.svg'
      },
      {
        id: 'proj-4',
        title: '64 Daireli Konut Projesi Merkezi Kazan & Doğalgaz',
        category: 'Müteahhit / Konut',
        location: 'Nazilli, Aydın',
        year: '2025',
        client: 'Özel İnşaat Müteahhidi',
        scope: 'Doğalgaz, Kazan Dairesi, Su Tesisatı & Yangın Dolapları',
        description:
          'Müteahhit firma iş birliğiyle 4 blokluk konut projesinin merkezi kaskad kazan dairesi, tüm daire doğalgaz kolon hatları, hidrofor odası ve kat yangın dolapları zamanında teslim edildi.',
        image: 'assets/hero-mechanical.svg'
      }
    ],
    seo: {
      metaTitle: 'MÜREN MEKANİK | Aydın, Ege & Marmara Yetkili Mekanik, Doğalgaz & Elektrik Tesisatı',
      metaDescription:
        'Aydın merkezli MÜREN MEKANİK; İzmir, Muğla, Manisa, Balıkesir, Çanakkale ve Edirne illerinde devlet işleri, müteahhit projeleri, doğalgaz, su, yangın, havalandırma, elektrik ve ısı pompası sistemleri.',
      keywords:
        'Aydın mekanik tesisat, İzmir mekanik tesisat, Muğla mekanik tesisat, Manisa mekanik tesisat, Balıkesir mekanik tesisat, Çanakkale mekanik tesisat, Edirne mekanik tesisat, Ege Marmara yetkili doğalgaz firması, devlet işleri mekanik taahhüt, ısı pompası'
    }
  };

  const DEFAULT_ADMIN_PROFILE = {
    username: 'admin',
    password: 'muren2026',
    fullName: 'Müren Mekanik Yönetici',
    roleTitle: 'Kurucu & Yetkili Mühendis'
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getData() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_DATA);
      const parsed = JSON.parse(raw);
      return {
        company: Object.assign({}, DEFAULT_DATA.company, parsed.company || {}),
        hero: Object.assign({}, DEFAULT_DATA.hero, parsed.hero || {}),
        about: Object.assign({}, DEFAULT_DATA.about, parsed.about || {}),
        services: Array.isArray(parsed.services) && parsed.services.length ? parsed.services : clone(DEFAULT_DATA.services),
        projects: Array.isArray(parsed.projects) ? parsed.projects : clone(DEFAULT_DATA.projects),
        seo: Object.assign({}, DEFAULT_DATA.seo, parsed.seo || {})
      };
    } catch (e) {
      return clone(DEFAULT_DATA);
    }
  }

  function saveData(data) {
    global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function resetData() {
    const fresh = clone(DEFAULT_DATA);
    saveData(fresh);
    return fresh;
  }

  function getInquiries() {
    try {
      const raw = global.localStorage.getItem(INQUIRIES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function addInquiry(inquiry) {
    const list = getInquiries();
    const entry = Object.assign(
      {
        id: 'inq-' + Date.now(),
        createdAt: new Date().toISOString(),
        status: 'Yeni'
      },
      inquiry
    );
    list.unshift(entry);
    global.localStorage.setItem(INQUIRIES_KEY, JSON.stringify(list));
    return entry;
  }

  function updateInquiryStatus(id, status) {
    const list = getInquiries().map((item) => (item.id === id ? Object.assign({}, item, { status }) : item));
    global.localStorage.setItem(INQUIRIES_KEY, JSON.stringify(list));
    return list;
  }

  function deleteInquiry(id) {
    const list = getInquiries().filter((item) => item.id !== id);
    global.localStorage.setItem(INQUIRIES_KEY, JSON.stringify(list));
    return list;
  }

  function getAdminProfile() {
    try {
      const raw = global.localStorage.getItem(AUTH_KEY);
      if (!raw) return clone(DEFAULT_ADMIN_PROFILE);
      return Object.assign({}, DEFAULT_ADMIN_PROFILE, JSON.parse(raw));
    } catch (e) {
      return clone(DEFAULT_ADMIN_PROFILE);
    }
  }

  function saveAdminProfile(profile) {
    const current = getAdminProfile();
    const updated = Object.assign({}, current, profile);
    global.localStorage.setItem(AUTH_KEY, JSON.stringify(updated));
    return updated;
  }

  function isAuthenticated() {
    return global.sessionStorage.getItem(SESSION_KEY) === 'authenticated';
  }

  function login(username, password) {
    const profile = getAdminProfile();
    if (username.trim() === profile.username && password === profile.password) {
      global.sessionStorage.setItem(SESSION_KEY, 'authenticated');
      return true;
    }
    return false;
  }

  function logout() {
    global.sessionStorage.removeItem(SESSION_KEY);
  }

  global.MurenStore = {
    DEFAULT_DATA: DEFAULT_DATA,
    getData: getData,
    saveData: saveData,
    resetData: resetData,
    getInquiries: getInquiries,
    addInquiry: addInquiry,
    updateInquiryStatus: updateInquiryStatus,
    deleteInquiry: deleteInquiry,
    getAdminProfile: getAdminProfile,
    saveAdminProfile: saveAdminProfile,
    isAuthenticated: isAuthenticated,
    login: login,
    logout: logout
  };
})(window);
