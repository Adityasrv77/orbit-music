(() => {
  // 1. Floating Liquid Glass Navbar (scroll state + active section link)
  const nav = document.getElementById('nav');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));

  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.forEach((l) => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  // Mobile Liquid Glass Drawer Toggle
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!open));
      mobileMenu.hidden = open;
    });
    mobileMenu.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        mobileMenu.hidden = true;
      });
    });
  }

  // 1b. Interactive 3D Parallax & Depth Tilt on Hero Device Stage
  const heroBand = document.querySelector('.hero-band');
  const heroDesktop = document.querySelector('.hero-desktop-frame');
  const heroPhone = document.querySelector('.hero-phone-frame');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (heroBand && heroDesktop && heroPhone && !prefersReduced) {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let isHovering = false;
    let rafId = null;

    const animateParallax = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      const dTx = currentX * 8;
      const dTy = currentY * 5;
      const dRy = currentX * 2.2;
      const dRx = -currentY * 1.6;

      const pTx = currentX * 18;
      const pTy = currentY * 11;
      const pRy = currentX * 4.2;
      const pRx = -currentY * 2.8;

      heroDesktop.style.transform = `translate3d(${dTx.toFixed(2)}px, ${dTy.toFixed(2)}px, 0) rotateX(${dRx.toFixed(2)}deg) rotateY(${dRy.toFixed(2)}deg)`;
      heroPhone.style.transform = `translate3d(${pTx.toFixed(2)}px, ${pTy.toFixed(2)}px, 28px) rotateX(${pRx.toFixed(2)}deg) rotateY(${pRy.toFixed(2)}deg)`;

      if (isHovering || Math.abs(currentX) > 0.004 || Math.abs(currentY) > 0.004) {
        rafId = requestAnimationFrame(animateParallax);
      } else {
        heroDesktop.style.transform = '';
        heroPhone.style.transform = '';
        heroPhone.style.animationPlayState = '';
        rafId = null;
      }
    };

    heroBand.addEventListener('mouseenter', () => {
      isHovering = true;
      heroPhone.style.animationPlayState = 'paused';
      if (!rafId) rafId = requestAnimationFrame(animateParallax);
    });

    heroBand.addEventListener('mousemove', (e) => {
      const rect = heroBand.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    });

    heroBand.addEventListener('mouseleave', () => {
      isHovering = false;
      targetX = 0;
      targetY = 0;
      if (!rafId) rafId = requestAnimationFrame(animateParallax);
    });
  }

  // 2. Interactive Word-by-Word Karaoke Lyrics
  const karaokeStage = document.getElementById('karaokeStage');
  if (karaokeStage) {
    const lineEls = Array.from(karaokeStage.querySelectorAll('.k-line'));
    const wordsPerLine = lineEls.map((el) => {
      const words = el.textContent.trim().split(/\s+/);
      el.innerHTML = words.map((w) => `<span class="k-word">${w}</span>`).join(' ');
      return Array.from(el.querySelectorAll('.k-word'));
    });

    let activeLine = 0;
    let activeWord = 0;

    const updateKaraoke = () => {
      lineEls.forEach((el, li) => {
        el.classList.toggle('active', li === activeLine);
        wordsPerLine[li].forEach((wEl, wi) => {
          const isSung = li < activeLine || (li === activeLine && wi <= activeWord);
          wEl.classList.toggle('sung', isSung);
        });
      });
    };

    lineEls.forEach((el, idx) => {
      el.addEventListener('click', () => {
        activeLine = idx;
        activeWord = 0;
        updateKaraoke();
      });
    });

    updateKaraoke();
    setInterval(() => {
      activeWord += 1;
      if (activeWord >= wordsPerLine[activeLine].length) {
        activeWord = 0;
        activeLine = (activeLine + 1) % lineEls.length;
      }
      updateKaraoke();
    }, 420);
  }

  // 3. Interactive Player Styles Rail (13 Styles, Spotlight, Pills, Counter & Progress)
  const rail = document.getElementById('stylesRail');
  const railPrev = document.getElementById('railPrev');
  const railNext = document.getElementById('railNext');
  const stylesCounter = document.getElementById('stylesCounter');
  const stylesProgressFill = document.getElementById('stylesProgressFill');
  const stylePills = Array.from(document.querySelectorAll('#stylesPills .style-pill'));
  const styleItems = Array.from(document.querySelectorAll('#stylesRail .style-item'));

  if (rail && styleItems.length) {
    let activeIdx = 0;

    const setActiveStyle = (idx, shouldScroll = false) => {
      activeIdx = Math.max(0, Math.min(styleItems.length - 1, idx));
      styleItems.forEach((el, i) => el.classList.toggle('active', i === activeIdx));
      stylePills.forEach((pill, i) => {
        const isAct = i === activeIdx;
        pill.classList.toggle('active', isAct);
        if (isAct && shouldScroll) {
          pill.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
        }
      });
      if (stylesCounter) {
        const num = String(activeIdx + 1).padStart(2, '0');
        stylesCounter.textContent = `${num} / ${styleItems.length}`;
      }
      if (stylesProgressFill) {
        const pct = ((activeIdx + 1) / styleItems.length) * 100;
        stylesProgressFill.style.width = `${pct}%`;
      }
      if (shouldScroll) {
        const target = styleItems[activeIdx];
        const left = target.offsetLeft - (rail.clientWidth - target.clientWidth) / 2;
        rail.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
      }
    };

    if (railPrev) {
      railPrev.addEventListener('click', () => setActiveStyle(activeIdx - 1, true));
    }
    if (railNext) {
      railNext.addEventListener('click', () => setActiveStyle(activeIdx + 1, true));
    }

    stylePills.forEach((pill, idx) => {
      pill.addEventListener('click', () => setActiveStyle(idx, true));
    });

    styleItems.forEach((item, idx) => {
      item.addEventListener('click', () => setActiveStyle(idx, true));
    });

    // Update spotlight on manual scroll
    let scrollTimer = null;
    rail.addEventListener('scroll', () => {
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        const center = rail.scrollLeft + rail.clientWidth / 2;
        let closest = 0;
        let minDist = Infinity;
        styleItems.forEach((item, idx) => {
          const itemCenter = item.offsetLeft + item.clientWidth / 2;
          const dist = Math.abs(center - itemCenter);
          if (dist < minDist) {
            minDist = dist;
            closest = idx;
          }
        });
        setActiveStyle(closest, false);
      }, 80);
    }, { passive: true });

    // Drag to scroll
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    rail.addEventListener('mousedown', (e) => {
      isDown = true;
      startX = e.pageX - rail.offsetLeft;
      scrollLeft = rail.scrollLeft;
    });
    window.addEventListener('mouseup', () => {
      isDown = false;
    });
    rail.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - rail.offsetLeft;
      rail.scrollLeft = scrollLeft - (x - startX) * 1.35;
    });

    setActiveStyle(0, false);
  }
})();
