// ===========================================================
// YUVASRI A — OBSIDIAN ATELIER PORTFOLIO INTERACTIONS
// ===========================================================

document.addEventListener('DOMContentLoaded', () => {
  // ---------- Footer year ----------
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Scroll progress & navbar state ----------
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const navLinkEls = Array.from(document.querySelectorAll('.nav-link'));

  function updateScrollState() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      scrollProgress.style.width = pct + '%';
    }
    if (navbar) {
      navbar.classList.toggle('is-scrolled', scrollTop > 32);
    }

    // Determine active section cleanly across any viewport height
    const offset = scrollTop + window.innerHeight * 0.35;
    let currentId = sections[0] ? sections[0].id : 'home';
    for (const sec of sections) {
      if (offset >= sec.offsetTop) {
        currentId = sec.id;
      }
    }
    navLinkEls.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
    });
  }

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  // ---------- Mobile drawer ----------
  const menuBtn = document.getElementById('menuBtn');
  const drawer = document.getElementById('mobileDrawer');

  function setDrawerOpen(open) {
    if (!menuBtn || !drawer) return;
    menuBtn.classList.toggle('open', open);
    drawer.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const isOpen = drawer.classList.contains('open');
      setDrawerOpen(!isOpen);
    });
    drawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => setDrawerOpen(false));
    });
  }

  // ---------- Hero full-screen video & original audio controls ----------
  const heroVideo = document.getElementById('heroVideo');
  const videoHud = document.getElementById('videoHud');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const playPauseLabel = document.getElementById('playPauseLabel');
  const muteToggleBtn = document.getElementById('muteToggleBtn');
  const muteLabel = document.getElementById('muteLabel');
  const replayBtn = document.getElementById('replayBtn');
  const eqBars = document.getElementById('eqBars');
  const videoTime = document.getElementById('videoTime');
  const videoProgressWrap = document.getElementById('videoProgressWrap');
  const videoProgressFill = document.getElementById('videoProgressFill');
  const audioUnlockHint = document.getElementById('audioUnlockHint');

  let userExplicitlyMuted = false;

  function formatTime(secs) {
    if (!Number.isFinite(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function syncVideoUI() {
    if (!heroVideo || !videoHud) return;
    const isPaused = heroVideo.paused;
    const isMuted = heroVideo.muted || heroVideo.volume === 0;

    videoHud.classList.toggle('is-paused', isPaused);
    if (playPauseBtn && playPauseLabel) {
      playPauseLabel.textContent = isPaused ? 'Play' : 'Pause';
      playPauseBtn.setAttribute('aria-label', isPaused ? 'Play video' : 'Pause video');
    }

    if (muteToggleBtn && muteLabel) {
      muteToggleBtn.classList.toggle('is-muted', isMuted);
      muteToggleBtn.classList.toggle('is-unmuted', !isMuted);
      muteLabel.textContent = isMuted ? 'Unmute' : 'Sound On';
      muteToggleBtn.setAttribute('aria-label', isMuted ? 'Unmute original audio' : 'Mute audio');
    }

    if (eqBars) {
      eqBars.classList.toggle('is-active', !isPaused && !isMuted);
    }

    if (audioUnlockHint) {
      audioUnlockHint.classList.toggle('is-visible', isMuted && !userExplicitlyMuted);
    }

    if (videoTime) {
      const cur = formatTime(heroVideo.currentTime);
      const dur = formatTime(heroVideo.duration || 17);
      videoTime.textContent = `${cur} / ${dur}`;
    }

    if (videoProgressFill && heroVideo.duration) {
      const pct = Math.min(100, Math.max(0, (heroVideo.currentTime / heroVideo.duration) * 100));
      videoProgressFill.style.width = pct + '%';
      if (videoProgressWrap) {
        videoProgressWrap.setAttribute('aria-valuenow', String(Math.round(pct)));
      }
    }
  }

  async function initHeroVideoAudio() {
    if (!heroVideo) return;
    // Try unmuted autoplay first (keeps original voice/audio where browser permits)
    heroVideo.muted = false;
    heroVideo.volume = 1;
    try {
      await heroVideo.play();
      syncVideoUI();
    } catch (_err) {
      // Browser blocked unmuted autoplay: fall back to muted autoplay & show clear Unmute button
      heroVideo.muted = true;
      try {
        await heroVideo.play();
      } catch (_playErr) {
        // User can start playback via Play button
      }
      syncVideoUI();
    }
  }

  function unmuteAndPlay() {
    if (!heroVideo) return;
    userExplicitlyMuted = false;
    heroVideo.muted = false;
    heroVideo.volume = 1;
    if (heroVideo.paused) {
      heroVideo.play().catch(() => {});
    }
    syncVideoUI();
  }

  if (heroVideo) {
    initHeroVideoAudio();

    heroVideo.addEventListener('play', syncVideoUI);
    heroVideo.addEventListener('pause', syncVideoUI);
    heroVideo.addEventListener('volumechange', syncVideoUI);
    heroVideo.addEventListener('loadedmetadata', syncVideoUI);
    heroVideo.addEventListener('timeupdate', syncVideoUI);

    if (playPauseBtn) {
      playPauseBtn.addEventListener('click', () => {
        if (heroVideo.paused) {
          heroVideo.play().catch(() => {});
        } else {
          heroVideo.pause();
        }
        syncVideoUI();
      });
    }

    if (muteToggleBtn) {
      muteToggleBtn.addEventListener('click', () => {
        if (heroVideo.muted) {
          unmuteAndPlay();
        } else {
          userExplicitlyMuted = true;
          heroVideo.muted = true;
          syncVideoUI();
        }
      });
    }

    if (audioUnlockHint) {
      audioUnlockHint.addEventListener('click', unmuteAndPlay);
    }

    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        heroVideo.currentTime = 0;
        userExplicitlyMuted = false;
        heroVideo.muted = false;
        heroVideo.volume = 1;
        heroVideo.play().catch(() => {});
        syncVideoUI();
      });
    }

    if (videoProgressWrap) {
      videoProgressWrap.addEventListener('click', (e) => {
        if (!heroVideo.duration) return;
        const rect = videoProgressWrap.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        heroVideo.currentTime = ratio * heroVideo.duration;
        syncVideoUI();
      });

      videoProgressWrap.addEventListener('keydown', (e) => {
        if (!heroVideo.duration) return;
        if (e.key === 'ArrowRight') {
          heroVideo.currentTime = Math.min(heroVideo.duration, heroVideo.currentTime + 2);
        } else if (e.key === 'ArrowLeft') {
          heroVideo.currentTime = Math.max(0, heroVideo.currentTime - 2);
        }
      });
    }
  }

  // ---------- Rotating hero role text ----------
  const roleItems = document.querySelectorAll('.role-item');
  if (roleItems.length) {
    let activeIndex = 0;
    setInterval(() => {
      roleItems[activeIndex].classList.remove('is-active');
      activeIndex = (activeIndex + 1) % roleItems.length;
      roleItems[activeIndex].classList.add('is-active');
    }, 2600);
  }

  // ---------- Hero & Card Spotlight Glow ----------
  const hero = document.getElementById('home');
  const glow = document.getElementById('heroGlow');
  if (hero && glow) {
    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      glow.style.setProperty('--mx', x + '%');
      glow.style.setProperty('--my', y + '%');
    });
  }

  document.querySelectorAll('.surface-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', x + 'px');
      card.style.setProperty('--my', y + 'px');
    });
  });

  // ---------- Scroll reveal ----------
  const revealTargets = document.querySelectorAll('.reveal-el');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    revealTargets.forEach((el) => revealObserver.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('in-view'));
  }

  // ---------- Animated counters ----------
  const counters = document.querySelectorAll('.counter');
  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10) || 0;
    const duration = 1100;
    const startTime = performance.now();
    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target;
      }
    }
    requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  } else {
    counters.forEach((c) => {
      c.textContent = c.dataset.target || '0';
    });
  }

  // ---------- Project Details Modal ----------
  const PROJECTS = {
    blood: {
      category: 'Featured Project · Healthcare Platform',
      title: 'Smart Blood Donation Platform',
      desc: 'A modern blood donation and emergency donor matching platform that helps users quickly find compatible blood donors, request emergency blood, manage donor profiles, and promote safe blood donation through a user-friendly interface.',
      highlights: [
        'Fast compatible blood group discovery & emergency request flow',
        'Donor profile management backed by real-time Firebase updates',
        'Responsive interface designed for clarity during urgent requests'
      ],
      tags: ['React', 'JavaScript', 'Firebase', 'HTML', 'CSS'],
      github: 'https://github.com/yuvasri-deva'
    },
    resume: {
      category: 'Project 02 · AI Tooling',
      title: 'AI Resume Analyzer',
      desc: 'An AI-assisted tool that reviews resumes, scores them against job descriptions, and suggests targeted improvements for better ATS matching.',
      highlights: [
        'Automated job-description keyword comparison and match scoring',
        'Actionable section-by-section resume improvement feedback',
        'Node.js API integration powered by OpenAI'
      ],
      tags: ['React', 'Node.js', 'OpenAI API'],
      github: 'https://github.com/yuvasri-deva'
    },
    od: {
      category: 'Project 03 · Campus Workflow',
      title: 'Smart OD System',
      desc: 'Multi-role On-Duty request & approval platform for Mailam Engineering College, Firebase-backed end to end.',
      highlights: [
        'Role-based workflow connecting students, advisors, and department heads',
        'Real-time request status tracking with Firebase persistence',
        'Streamlined approval queue replacing paper-based OD forms'
      ],
      tags: ['React', 'Firebase'],
      github: 'https://github.com/yuvasri-deva'
    },
    timetable: {
      category: 'Project 04 · Optimization Engine',
      title: 'AI Timetable Optimization',
      desc: 'A scheduling engine that generates conflict-free academic timetables using optimization heuristics, balancing faculty load and room availability.',
      highlights: [
        'Constraint-aware heuristic solver preventing faculty & room clashes',
        'Balanced workload distribution across academic slots',
        'Built in Python for rapid schedule generation'
      ],
      tags: ['Python', 'Heuristics'],
      github: 'https://github.com/yuvasri-deva'
    }
  };

  const projectModal = document.getElementById('projectModal');
  const pmCategory = document.getElementById('pmCategory');
  const pmTitle = document.getElementById('pmTitle');
  const pmDesc = document.getElementById('pmDesc');
  const pmHighlights = document.getElementById('pmHighlights');
  const pmTags = document.getElementById('pmTags');
  const pmGithub = document.getElementById('pmGithub');
  const pmClose = document.getElementById('pmClose');
  const pmDoneBtn = document.getElementById('pmDoneBtn');

  function openProjectModal(key) {
    const data = PROJECTS[key];
    if (!data || !projectModal) return;
    pmCategory.textContent = data.category;
    pmTitle.textContent = data.title;
    pmDesc.textContent = data.desc;
    pmHighlights.innerHTML = '<ul>' + data.highlights.map((h) => `<li>${h}</li>`).join('') + '</ul>';
    pmTags.innerHTML = data.tags.map((t) => `<span class="tag">${t}</span>`).join('');
    pmGithub.href = data.github;
    projectModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    if (!projectModal) return;
    projectModal.hidden = true;
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.view-details-btn').forEach((btn) => {
    btn.addEventListener('click', () => openProjectModal(btn.dataset.project));
  });
  if (pmClose) pmClose.addEventListener('click', closeProjectModal);
  if (pmDoneBtn) pmDoneBtn.addEventListener('click', closeProjectModal);
  if (projectModal) {
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) closeProjectModal();
    });
  }

  // ---------- Resume Modal ----------
  const resumeBtn = document.getElementById('resumeBtn');
  const resumeModal = document.getElementById('resumeModal');
  const rmClose = document.getElementById('rmClose');
  const rmDoneBtn = document.getElementById('rmDoneBtn');
  const printResumeBtn = document.getElementById('printResumeBtn');

  function openResumeModal(e) {
    if (e) e.preventDefault();
    if (!resumeModal) return;
    resumeModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeResumeModal() {
    if (!resumeModal) return;
    resumeModal.hidden = true;
    document.body.style.overflow = '';
  }

  if (resumeBtn) resumeBtn.addEventListener('click', openResumeModal);
  if (rmClose) rmClose.addEventListener('click', closeResumeModal);
  if (rmDoneBtn) rmDoneBtn.addEventListener('click', closeResumeModal);
  if (printResumeBtn) printResumeBtn.addEventListener('click', () => window.print());
  if (resumeModal) {
    resumeModal.addEventListener('click', (e) => {
      if (e.target === resumeModal) closeResumeModal();
    });
  }

  // Global Escape handler for modals and drawer
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setDrawerOpen(false);
      closeProjectModal();
      closeResumeModal();
    }
  });

  // ---------- Contact form (client-side validation & feedback) ----------
  const form = document.getElementById('contactForm');
  const note = document.getElementById('formNote');
  let noteTimer = null;

  if (form && note) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameVal = document.getElementById('fname').value.trim();
      const emailVal = document.getElementById('femail').value.trim();
      const msgVal = document.getElementById('fmessage').value.trim();
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

      if (noteTimer) clearTimeout(noteTimer);

      if (!nameVal || !emailValid || !msgVal) {
        note.textContent = 'Please enter your name, a valid email address, and a message.';
        note.classList.add('is-error', 'show');
        noteTimer = setTimeout(() => note.classList.remove('show'), 4000);
        return;
      }

      note.classList.remove('is-error');
      note.textContent = "Message sent — thank you! I'll get back to you soon.";
      note.classList.add('show');
      form.reset();
      noteTimer = setTimeout(() => note.classList.remove('show'), 4500);
    });
  }
});
