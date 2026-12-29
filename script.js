// Category filtering for Work section (All Categories shows Category Overview cards; specific tabs show projects)
const tabButtons = document.querySelectorAll('#work .tab-btn');
const workCards = document.querySelectorAll('#work .work-card:not(.overview-card):not(.featured-card)');
const featuredCards = document.querySelectorAll('#featured .featured-card');
const overviewCards = document.querySelectorAll('#work .overview-card');

const filterWork = (category) => {
  tabButtons.forEach((b) => {
    b.classList.toggle('active', b.dataset.category === category);
  });

  if (category === 'all') {
    overviewCards.forEach((c) => (c.style.display = 'block'));
    workCards.forEach((c) => (c.style.display = 'none'));
  } else {
    overviewCards.forEach((c) => (c.style.display = 'none'));
    workCards.forEach((card) => {
      card.style.display = card.dataset.category === category ? 'block' : 'none';
    });
  }
};

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => filterWork(btn.dataset.category));
});

overviewCards.forEach((card) => {
  card.addEventListener('click', () => {
    const targetCat = card.dataset.targetCategory;
    if (targetCat) filterWork(targetCat);
  });
});

// Initialize on "all"
filterWork('all');

// Category filtering for Video Editing & Generation section (All Videos shows Category Overview cards)
const videoTabButtons = document.querySelectorAll('#videoTabs .tab-btn');
const videoCards = document.querySelectorAll('#videoGrid .video-card');
const videoOverviewCards = document.querySelectorAll('#videoGrid .video-overview-card');

const filterVideos = (vcat) => {
  videoTabButtons.forEach((b) => b.classList.toggle('active', b.dataset.vcat === vcat));
  if (vcat === 'all') {
    videoOverviewCards.forEach((c) => (c.style.display = 'block'));
    videoCards.forEach((c) => (c.style.display = 'none'));
  } else {
    videoOverviewCards.forEach((c) => (c.style.display = 'none'));
    videoCards.forEach((card) => {
      card.style.display = card.dataset.vcat === vcat ? 'block' : 'none';
    });
  }
};

videoTabButtons.forEach((btn) => {
  btn.addEventListener('click', () => filterVideos(btn.dataset.vcat));
});

videoOverviewCards.forEach((card) => {
  card.addEventListener('click', () => {
    const targetVcat = card.dataset.targetVcat;
    if (targetVcat) filterVideos(targetVcat);
  });
});

// Initialize Video section on "all"
filterVideos('all');

// Attach video modal click to all video cards
videoCards.forEach((card) => {
  card.addEventListener('click', () => {
    const video = card.dataset.video;
    if (video && lightbox && lightboxContent) {
      lightboxContent.classList.remove('lightbox-grid', 'lightbox-natural', 'lightbox-cols-3');
      lightboxContent.innerHTML = `<video src="${video}" controls autoplay playsinline></video>`;
      lightbox.scrollTop = 0;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    }
  });
});

// 3D Interactive Tilt on ID Card
const idCard = document.getElementById('idCard');
const cardWrapper = document.getElementById('cardWrapper');

if (idCard && cardWrapper) {
  cardWrapper.addEventListener('mousemove', (e) => {
    const rect = idCard.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const rotateX = (-y / 14).toFixed(2);
    const rotateY = (x / 14).toFixed(2);
    idCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
  });

  cardWrapper.addEventListener('mouseleave', () => {
    idCard.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
  });
}

// 3D Venom "Let's Collab" Goo Button
(function () {
  const CONFIG = {
    label: "let’s collab",
    link: "https://wa.me/8801810307646",
    speedTest: false,
  };

  const frame = document.getElementById("venomFrame");
  const hit = document.getElementById("venomHit");
  if (!frame || !hit) return;

  hit.textContent = CONFIG.label;
  hit.href = CONFIG.link;
  if (/^https?:/.test(CONFIG.link)) {
    hit.target = "_blank";
    hit.rel = "noopener";
  }

  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let geo = null, ready = false, rect = null;

  const measure = () => { rect = frame.getBoundingClientRect(); };
  const place = () => {
    if (!geo || !ready) return;
    measure();
    Object.assign(hit.style, {
      left: `${rect.left + geo.cx - geo.hw}px`,
      top: `${rect.top + geo.cy - geo.hh}px`,
      width: `${geo.hw * 2}px`,
      height: `${geo.hh * 2}px`,
    });
  };

  const send = (t, e) => {
    if (!ready || !rect) return;
    frame.contentWindow.postMessage(
      { venom: "ptr", t, x: e ? e.clientX - rect.left : 0, y: e ? e.clientY - rect.top : 0, pt: e ? e.pointerType : "mouse" },
      "*"
    );
  };

  addEventListener("pointermove", (e) => send("move", e), { passive: true });
  addEventListener("pointerdown", (e) => send("down", e), { passive: true });
  addEventListener("pointerup", (e) => send("up", e), { passive: true });
  document.documentElement.addEventListener("pointerleave", () => send("leave"));
  addEventListener("blur", () => send("leave"));
  addEventListener("resize", () => { measure(); send("layout"); place(); });

  addEventListener("message", (m) => {
    if (!m.data || !m.data.venom) return;
    const d = m.data;
    if (d.venom === "layout") { geo = d; place(); }
    if (d.venom === "ready") {
      setTimeout(() => {
        ready = true;
        measure();
        document.documentElement.classList.add("goo-ready");
        place();
      }, 400);
    }
    if (d.venom === "engaged") {
      document.documentElement.classList.toggle("venom-engaged", !!d.on);
    }
  });

  if (finePointer && !reduceMotion) {
    frame.src = `venom.html?label=${encodeURIComponent(CONFIG.label)}`;
  } else {
    frame.remove();
  }
})();

// Lightbox Preview for Work Cards (Single Image or Full Behance-style Case Study)
const lightbox = document.getElementById('lightbox');
const lightboxContent = document.getElementById('lightboxContent');
const lightboxClose = document.getElementById('lightboxClose');
const zoomModal = document.getElementById('zoomModal');
const zoomModalImg = document.getElementById('zoomModalImg');

if (lightbox && lightboxContent) {
  [...workCards, ...featuredCards].forEach((card) => {
    card.addEventListener('click', () => {
      const video = card.dataset.video;
      const grid = card.dataset.grid;
      const gallery = card.dataset.gallery;
      const single = card.dataset.img;
      if (video) {
        lightboxContent.classList.remove('lightbox-grid', 'lightbox-natural', 'lightbox-cols-3');
        lightboxContent.innerHTML = `<video src="${video}" controls autoplay playsinline></video>`;
        lightbox.scrollTop = 0;
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        return;
      }
      if (single && !grid && !gallery && zoomModal && zoomModalImg) {
        zoomModalImg.src = single;
        zoomModal.classList.add('open');
        zoomModal.setAttribute('aria-hidden', 'false');
        return;
      }
      const sources = grid ? grid.split(',') : gallery ? gallery.split(',') : [];
      if (!sources.length) return;

      lightboxContent.classList.toggle('lightbox-grid', !!grid);
      lightboxContent.classList.toggle('lightbox-natural', !!grid && card.dataset.category !== 'social');
      lightboxContent.classList.toggle('lightbox-cols-3', !!grid && card.dataset.category === 'tshirt');
      const imagesHtml = sources
        .map((src) => `<img src="${src.trim()}" alt="Project Preview" loading="lazy" />`)
        .join('');
      const suggestHtml = `
        <div class="lightbox-suggest">
          <span>Explore More Works →</span>
          <div class="suggest-track">
            <button class="suggest-card" data-jump="branding">
              <img src="Behance_Selected/Given/Logo Construction Process Infographic.png" alt="Brand Identity" />
              <strong>Brand Identity</strong>
            </button>
            <button class="suggest-card" data-jump="social">
              <img src="Behance_Selected/Social_Media/AI_Human_Touch/thumbnail.jpg" alt="Social Media" />
              <strong>Social Media</strong>
            </button>
            <button class="suggest-card" data-jump="print">
              <img src="Behance_Selected/Print_Items/Catalog/thumbnail.jpg" alt="Print Items" />
              <strong>Print Items</strong>
            </button>
            <button class="suggest-card" data-jump="tshirt">
              <img src="Behance_Selected/TShirt_Design/thumbnail.jpg" alt="T-Shirt Design" />
              <strong>T-Shirt Design</strong>
            </button>
            <button class="suggest-card" data-jump="others">
              <img src="Behance_Selected/Others_Design/Billboard/thumbnail.jpg" alt="Others Design" />
              <strong>Others Design</strong>
            </button>
          </div>
        </div>`;
      lightboxContent.innerHTML = imagesHtml + suggestHtml;
      lightbox.scrollTop = 0;
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
    });
  });

  lightboxContent.addEventListener('click', (e) => {
    const jumpBtn = e.target.closest('.suggest-card');
    if (jumpBtn) {
      const targetCat = jumpBtn.dataset.jump;
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      lightboxContent.innerHTML = '';
      if (targetCat) {
        filterWork(targetCat);
        document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    if (lightboxContent.classList.contains('lightbox-grid') && e.target.tagName === 'IMG' && zoomModal && zoomModalImg) {
      zoomModalImg.src = e.target.src;
      zoomModal.classList.add('open');
      zoomModal.setAttribute('aria-hidden', 'false');
    }
  });

  if (zoomModal) {
    zoomModal.addEventListener('click', () => {
      zoomModal.classList.remove('open');
      zoomModal.setAttribute('aria-hidden', 'true');
    });
  }

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxContent.innerHTML = '';
  };

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
}

// Count-up number animation on scroll (re-triggers every time it enters view)
const countElements = document.querySelectorAll('.stat-num, .ai-metric-num, .count-inline');

if (countElements.length && 'IntersectionObserver' in window) {
  countElements.forEach((el) => {
    const raw = el.textContent.trim();
    const match = raw.match(/^(\d+)(.*)$/);
    if (match) {
      el.dataset.target = match[1];
      el.dataset.suffix = match[2] || '';
    }
  });

  const animateCount = (el) => {
    const target = parseInt(el.dataset.target, 10);
    if (isNaN(target)) return;
    const suffix = el.dataset.suffix || '';
    const duration = 1000;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${current}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  countElements.forEach((el) => observer.observe(el));
}

// CV Download Selection Modal
const openCvModal = document.getElementById('openCvModal');
const cvModal = document.getElementById('cvModal');
const cvClose = document.getElementById('cvClose');

if (openCvModal && cvModal) {
  openCvModal.addEventListener('click', () => {
    cvModal.classList.add('open');
    cvModal.setAttribute('aria-hidden', 'false');
  });
  const closeCv = () => {
    cvModal.classList.remove('open');
    cvModal.setAttribute('aria-hidden', 'true');
  };
  if (cvClose) cvClose.addEventListener('click', closeCv);
  cvModal.addEventListener('click', (e) => {
    if (e.target === cvModal) closeCv();
  });
}

// Contact form submission via Web3Forms
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    formStatus.textContent = 'Sending...';
    try {
      const res = await fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
      });
      const data = await res.json();
      if (data.success) {
        formStatus.textContent = 'Thank you! Your message has been sent.';
        contactForm.reset();
      } else {
        formStatus.textContent = 'Message received! (Add your Web3Forms key to activate live email.)';
      }
    } catch {
      formStatus.textContent = 'Network error. Please email kaziisteak540@gmail.com directly.';
    }
  });
}
