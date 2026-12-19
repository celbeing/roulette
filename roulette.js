(() => {
  'use strict';

  /* =========================================================
   * 데이터
   * ======================================================= */
  const BIRTHDAYS = {
    1: ['손다희', '우리엘'],
    2: [],
    3: [],
    4: ['황성우 선생님', '최윤서'],
    5: ['차온유 선생님', '강태준', '이지율', '서유림', '박지혜 선생님'],
    6: ['이성재', '이주원 선생님', '김여울', '박하경', '김희경 선생님'],
    7: ['김은진', '박하윤'],
    8: [],
    9: ['김명서 선생님', '최혜빈', '김다영 선생님', '최은채'],
    10: ['심하람'],
    11: ['박하준'],
    12: ['김시훈', '이광민 강도사님'],
  };

  // angle = 룰렛에서 차지하는 각도(합계 360) → 당첨 확률
  const PRIZES = [
    { label: '다이소 1만원',        angle: 41, emoji: '🛍️', color: '#ff6b6b' },
    { label: '올리브영 1만원',      angle: 41, emoji: '💄', color: '#ffa94d' },
    { label: '프랭크 버거 세트',    angle: 41, emoji: '🍔', color: '#ffd43b' },
    { label: '싸이버거 세트',       angle: 41, emoji: '🍗', color: '#8ce99a' },
    { label: 'GS25 1만원',          angle: 41, emoji: '🏪', color: '#3bc9db' },
    { label: '메가커피 1만원',      angle: 41, emoji: '☕', color: '#74c0fc' },
    { label: '베라 1만원',          angle: 41, emoji: '🍦', color: '#b197fc' },
    { label: '카톡 선물하기 1만원', angle: 41, emoji: '🎁', color: '#f783ac' },
    { label: '카톡 선물하기 2만원', angle: 32, emoji: '💝', color: '#ff8787' },
  ];

  const THEMES = {
    1:  { emoji: '❄️', bg: ['#a1c4fd', '#c2e9fb'], ink: '#23305e', accent: '#3a5bd9', palette: ['#ff5e8a', '#3a86ff', '#8338ec', '#06d6a0', '#ffbe0b', '#fb5607'], decor: ['❄️', '⛄', '✨'], fall: true },
    2:  { emoji: '💝', bg: ['#fbc2eb', '#a6c1ee'], ink: '#3d1f4e', accent: '#d6336c', palette: ['#ff006e', '#8338ec', '#3a86ff', '#ff7b00', '#06d6a0'], decor: ['💝', '✨', '🍫'], fall: true },
    3:  { emoji: '🌱', bg: ['#d4fc79', '#96e6a1'], ink: '#1f3d2b', accent: '#2b8a3e', palette: ['#ef476f', '#118ab2', '#9b5de5', '#ff9f1c', '#06d6a0'], decor: ['🌱', '🐣', '🌼'], fall: false },
    4:  { emoji: '🌸', bg: ['#ffdde1', '#ee9ca7'], ink: '#4a1f33', accent: '#e64980', palette: ['#ff4d8d', '#00bbf9', '#9b5de5', '#57cc99', '#ff9f1c', '#f15bb5'], decor: ['🌸', '🌷', '💮'], fall: true },
    5:  { emoji: '🌷', bg: ['#f6d365', '#fda085'], ink: '#4a2511', accent: '#e8590c', palette: ['#ff006e', '#3a86ff', '#8338ec', '#06d6a0', '#fb5607', '#00b4d8'], decor: ['🌷', '🌼', '🦋', '🍀'], fall: false },
    6:  { emoji: '🍓', bg: ['#a8edea', '#fed6e3'], ink: '#2d1b4e', accent: '#f03e3e', palette: ['#ef476f', '#118ab2', '#06d6a0', '#ff9f1c', '#9b5de5', '#f15bb5'], decor: ['🍓', '🌿', '☀️'], fall: false },
    7:  { emoji: '🍉', bg: ['#43e97b', '#38f9d7'], ink: '#0b3d2e', accent: '#e8590c', palette: ['#ff006e', '#3a86ff', '#fb5607', '#8338ec', '#ffbe0b'], decor: ['🍉', '🌊', '🏖️', '🐚'], fall: false },
    8:  { emoji: '🌻', bg: ['#fa709a', '#fee140'], ink: '#4a1f1f', accent: '#c2255c', palette: ['#3a86ff', '#8338ec', '#06d6a0', '#ff006e', '#fb5607'], decor: ['🌻', '☀️', '🍧'], fall: false },
    9:  { emoji: '🍁', bg: ['#ffecd2', '#fcb69f'], ink: '#4a2511', accent: '#d9480f', palette: ['#e63946', '#f4a261', '#2a9d8f', '#8338ec', '#3a86ff', '#e76f51'], decor: ['🍁', '🌾', '🌕', '🍂'], fall: true },
    10: { emoji: '🎃', bg: ['#ff9a44', '#fc6076'], ink: '#3a0f1e', accent: '#7048e8', palette: ['#7b2cbf', '#06d6a0', '#3a86ff', '#ffbe0b', '#ef476f'], decor: ['🎃', '🍂', '🍁', '🌰'], fall: true },
    11: { emoji: '🍂', bg: ['#e0c3fc', '#8ec5fc'], ink: '#2d1b4e', accent: '#d9480f', palette: ['#e76f51', '#2a9d8f', '#e9c46a', '#8338ec', '#ef476f'], decor: ['🍂', '🌰', '☕', '🍁'], fall: true },
    12: { emoji: '🎄', bg: ['#134e5e', '#71b280'], ink: '#ffffff', accent: '#e03131', palette: ['#e63946', '#ffbe0b', '#3a86ff', '#06d6a0', '#ff006e', '#8338ec'], decor: ['❄️', '⭐', '🎄', '❄️', '🎅'], fall: true },
  };

  /* =========================================================
   * 상태
   * ======================================================= */
  const params = new URLSearchParams(location.search);
  const today = new Date();
  let month = today.getMonth() + 1;
  const forced = parseInt(params.get('month'), 10);
  if (forced >= 1 && forced <= 12) month = forced;

  const theme = THEMES[month];
  const people = BIRTHDAYS[month];
  const STORE_KEY = `birthday-roulette:${today.getFullYear()}-${month}`;

  let results = loadResults();
  let currentName = null;
  let state = 'idle'; // idle | ready | charging | launching | spinning | done
  let wheelAngle = 0;
  let busy = false;

  const $ = (id) => document.getElementById(id);
  const el = {
    balloonScreen: $('balloonScreen'),
    spinScreen: $('spinScreen'),
    balloonField: $('balloonField'),
    balloonMessage: $('balloonMessage'),
    homeHistoryBtn: $('homeHistoryBtn'),
    monthEmoji: $('monthEmoji'),
    monthLabel: $('monthLabel'),
    heroTitle: $('heroTitle'),
    heroSub: $('heroSub'),
    spinName: $('spinName'),
    stage: $('stage'),
    wheelWrap: $('wheelWrap'),
    wheel: $('wheel'),
    bulbs: $('bulbs'),
    pointer: $('pointer'),
    controls: $('controls'),
    gauge: $('gauge'),
    gaugeText: $('gaugeText'),
    spinBtn: $('spinBtn'),
    autoBtn: $('autoBtn'),
    vignette: $('vignette'),
    resultOverlay: $('resultOverlay'),
    resultName: $('resultName'),
    resultEmoji: $('resultEmoji'),
    resultPrize: $('resultPrize'),
    resultDone: $('resultDone'),
    nextBtn: $('nextBtn'),
    homeBtn: $('homeBtn'),
    historyBtn: $('historyBtn'),
    historyOverlay: $('historyOverlay'),
    historyTitle: $('historyTitle'),
    historyList: $('historyList'),
    historyEmpty: $('historyEmpty'),
    historyClose: $('historyClose'),
    historyReset: $('historyReset'),
    flash: $('flash'),
    fx: $('fx'),
  };

  function loadResults() {
    try {
      const r = JSON.parse(localStorage.getItem(STORE_KEY));
      return Array.isArray(r) ? r.filter((x) => people.includes(x.name)) : [];
    } catch (e) {
      return [];
    }
  }
  function saveResults() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(results)); } catch (e) { /* 저장 불가 환경 */ }
  }
  const remainingPeople = () => people.filter((n) => !results.some((r) => r.name === n));
  const colorOf = (name) => theme.palette[Math.max(0, people.indexOf(name)) % theme.palette.length];

  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // '선생님', '강도사님'처럼 이미 '님'으로 끝나면 '님'을 또 붙이지 않음
  const honor = (name) => (name.endsWith('님') ? '' : '님');
  function splitName(full) {
    const i = full.indexOf(' ');
    return i < 0 ? [full, ''] : [full.slice(0, i), full.slice(i + 1)];
  }

  /* =========================================================
   * 사운드 (Web Audio로 직접 합성 → 외부 파일 불필요)
   * ======================================================= */
  const sfx = (() => {
    let ctx = null;
    let master = null;
    let noiseBuf = null;
    let charge = null;

    function ac() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        const comp = ctx.createDynamicsCompressor();
        master = ctx.createGain();
        master.gain.value = 0.7;
        master.connect(comp);
        comp.connect(ctx.destination);
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }

    function env(g, t, vol, attack, dur) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    }

    function tone(f, dur, { type = 'sine', vol = 0.3, at = 0, f2 = 0, attack = 0.005 } = {}) {
      const c = ac(); if (!c) return;
      const t = c.currentTime + at;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      env(g, t, vol, attack, dur);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + dur + 0.05);
    }

    function noise(dur, { vol = 0.3, at = 0, type = 'bandpass', freq = 1000, freq2 = 0, q = 1, attack = 0.003 } = {}) {
      const c = ac(); if (!c) return;
      const t = c.currentTime + at;
      const src = c.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(freq, t);
      if (freq2) f.frequency.exponentialRampToValueAtTime(freq2, t + dur);
      f.Q.value = q;
      const g = c.createGain();
      env(g, t, vol, attack, dur);
      src.connect(f).connect(g).connect(master);
      src.start(t);
      src.stop(t + dur + 0.05);
    }

    function brass(f, at, dur, vol) {
      const c = ac(); if (!c) return;
      const t = c.currentTime + at;
      const g = c.createGain();
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(600, t);
      lp.frequency.exponentialRampToValueAtTime(3200, t + 0.06);
      lp.frequency.exponentialRampToValueAtTime(1600, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.03);
      g.gain.setValueAtTime(vol, t + Math.max(0.04, dur - 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      lp.connect(g).connect(master);
      [1, 1.006, 0.497].forEach((m) => {
        const o = c.createOscillator();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(f * m, t);
        // 살짝 비브라토
        const lfo = c.createOscillator();
        const lg = c.createGain();
        lfo.frequency.value = 5.5;
        lg.gain.value = f * 0.006;
        lfo.connect(lg).connect(o.frequency);
        o.connect(lp);
        o.start(t); lfo.start(t);
        o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
      });
    }

    return {
      unlock: ac,
      tick(strength = 1) {
        noise(0.035, { vol: 0.25 * strength, type: 'highpass', freq: 2500 });
        tone(1500, 0.03, { type: 'square', vol: 0.06 * strength });
      },
      pop() {
        noise(0.18, { vol: 0.9, type: 'bandpass', freq: 1800, freq2: 400, q: 0.8, attack: 0.001 });
        tone(700, 0.12, { type: 'sine', vol: 0.4, f2: 90 });
        noise(0.4, { vol: 0.15, type: 'highpass', freq: 4000, at: 0.03 });
      },
      boom() {
        noise(0.9, { vol: 1, type: 'lowpass', freq: 1800, freq2: 80, q: 0.5, attack: 0.002 });
        tone(110, 0.7, { type: 'sine', vol: 0.8, f2: 30 });
        noise(0.5, { vol: 0.3, type: 'highpass', freq: 3000, at: 0.02 });
      },
      heartbeat() {
        tone(70, 0.18, { vol: 0.6, f2: 45, attack: 0.01 });
        tone(65, 0.18, { vol: 0.45, f2: 40, attack: 0.01, at: 0.2 });
      },
      whoosh() {
        noise(0.7, { vol: 0.35, type: 'bandpass', freq: 300, freq2: 2400, q: 1.5, attack: 0.15 });
      },
      fanfare() {
        // 빠- 밤~!
        brass(392.0, 0, 0.16, 0.22);           // G4
        brass(392.0, 0.18, 0.12, 0.2);          // G4
        [523.25, 659.25, 783.99].forEach((f) => brass(f, 0.33, 1.6, 0.16)); // C 메이저 화음
        brass(261.63, 0.33, 1.6, 0.14);
        noise(1.8, { vol: 0.35, type: 'highpass', freq: 5000, at: 0.33, attack: 0.002 }); // 심벌
        noise(0.25, { vol: 0.7, type: 'lowpass', freq: 200, at: 0.33 });                 // 큰북
        // 반짝 아르페지오
        [1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(f, 0.35, { type: 'triangle', vol: 0.12, at: 0.6 + i * 0.08 }));
      },
      chargeStart() {
        const c = ac(); if (!c) return;
        this.chargeStop();
        const o = c.createOscillator();
        const o2 = c.createOscillator();
        const g = c.createGain();
        const lp = c.createBiquadFilter();
        o.type = 'sawtooth';
        o2.type = 'square';
        lp.type = 'lowpass';
        lp.frequency.value = 900;
        o.frequency.value = 110;
        o2.frequency.value = 111;
        g.gain.setValueAtTime(0.0001, c.currentTime);
        g.gain.exponentialRampToValueAtTime(0.12, c.currentTime + 0.05);
        o.connect(lp); o2.connect(lp);
        lp.connect(g).connect(master);
        o.start(); o2.start();
        charge = { o, o2, g, lp };
      },
      chargeSet(v) {
        if (!charge || !ctx) return;
        const t = ctx.currentTime;
        const f = 110 + v * v * 900;
        charge.o.frequency.setTargetAtTime(f, t, 0.02);
        charge.o2.frequency.setTargetAtTime(f * 1.01, t, 0.02);
        charge.lp.frequency.setTargetAtTime(900 + v * 3000, t, 0.02);
      },
      chargeStop() {
        if (!charge || !ctx) return;
        const { o, o2, g } = charge;
        const t = ctx.currentTime;
        g.gain.cancelScheduledValues(t);
        g.gain.setValueAtTime(g.gain.value || 0.1, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
        o.stop(t + 0.1); o2.stop(t + 0.1);
        charge = null;
      },
    };
  })();

  /* =========================================================
   * 파티클 (풍선 조각, 폭발, 꽃가루, 불꽃놀이)
   * ======================================================= */
  const fx = (() => {
    const cv = el.fx;
    const c2 = cv.getContext('2d');
    let parts = [];
    let running = false;
    let W = 0, H = 0, dpr = 1;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      c2.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    function add(p) {
      parts.push(Object.assign({
        x: 0, y: 0, vx: 0, vy: 0, g: 600, drag: 0.98, life: 1.5, age: 0,
        size: 8, color: '#fff', shape: 'rect', rot: Math.random() * 6.28, vr: rand(-10, 10),
        wob: Math.random() * 6.28,
      }, p));
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
    }

    let last = 0;
    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      c2.clearRect(0, 0, W, H);
      parts = parts.filter((p) => (p.age += dt) < p.life && p.y < H + 60);
      for (const p of parts) {
        const k = Math.pow(p.drag, dt * 60);
        p.vx *= k; p.vy *= k;
        p.vy += p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.wob += dt * 8;
        const a = clamp((p.life - p.age) / (p.life * 0.35), 0, 1);
        c2.globalAlpha = a;
        c2.fillStyle = p.color;
        c2.save();
        c2.translate(p.x, p.y);
        c2.rotate(p.rot);
        if (p.shape === 'circle') {
          c2.beginPath(); c2.arc(0, 0, p.size / 2, 0, 6.283); c2.fill();
        } else if (p.shape === 'glow') {
          c2.shadowBlur = 12; c2.shadowColor = p.color;
          c2.beginPath(); c2.arc(0, 0, p.size / 2, 0, 6.283); c2.fill();
        } else if (p.shape === 'shard') {
          c2.beginPath();
          c2.moveTo(-p.size / 2, -p.size / 3);
          c2.lineTo(p.size / 2, -p.size / 4);
          c2.lineTo(p.size / 5, p.size / 2);
          c2.closePath(); c2.fill();
        } else if (p.shape === 'star') {
          star(p.size);
        } else {
          c2.scale(1, Math.cos(p.wob)); // 꽃가루 펄럭임
          c2.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        }
        c2.restore();
      }
      c2.globalAlpha = 1;
      if (parts.length) requestAnimationFrame(loop);
      else { running = false; c2.clearRect(0, 0, W, H); }
    }

    function star(s) {
      c2.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? s / 4 : s / 2;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        c2.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c2.closePath(); c2.fill();
    }

    const CONFETTI = ['#ff2e7e', '#ffd23f', '#2ee59d', '#4dabf7', '#b14dff', '#ff8a00', '#ffffff'];

    return {
      balloonPop(x, y, color) {
        for (let i = 0; i < 26; i++) {
          const a = rand(0, Math.PI * 2), s = rand(250, 750);
          add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: rand(10, 22), color, shape: 'shard', g: 900, drag: 0.93, life: rand(0.8, 1.3), vr: rand(-18, 18) });
        }
        for (let i = 0; i < 18; i++) {
          const a = rand(0, Math.PI * 2), s = rand(150, 500);
          add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: rand(6, 12), color: CONFETTI[i % CONFETTI.length], shape: 'star', g: 300, drag: 0.94, life: rand(0.7, 1.1) });
        }
      },
      explosion(x, y) {
        const fire = ['#fff6a0', '#ffd000', '#ff8a00', '#ff3d00', '#ffffff'];
        for (let i = 0; i < 90; i++) {
          const a = rand(0, Math.PI * 2), s = rand(200, 1100);
          add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: rand(4, 12), color: fire[i % fire.length], shape: i % 3 ? 'glow' : 'shard', g: 500, drag: 0.92, life: rand(0.6, 1.2) });
        }
      },
      cannons() {
        const shoot = (x, dir) => {
          for (let i = 0; i < 110; i++) {
            const a = (-90 + dir * rand(15, 50)) * Math.PI / 180;
            const s = rand(700, 1500);
            add({ x, y: H + 10, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: rand(8, 14), color: CONFETTI[i % CONFETTI.length], shape: i % 5 ? 'rect' : 'circle', g: 700, drag: 0.965, life: rand(2.5, 4) });
          }
        };
        shoot(0, 1);
        shoot(W, -1);
      },
      firework(x, y) {
        const col = CONFETTI[Math.floor(rand(0, CONFETTI.length - 1))];
        for (let i = 0; i < 60; i++) {
          const a = (i / 60) * Math.PI * 2, s = rand(250, 420);
          add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: rand(4, 7), color: i % 4 ? col : '#fff', shape: 'glow', g: 150, drag: 0.94, life: rand(1, 1.6) });
        }
      },
      rain() {
        for (let i = 0; i < 120; i++) {
          add({ x: rand(0, W), y: rand(-H * 0.6, -10), vx: rand(-60, 60), vy: rand(80, 220), size: rand(8, 14), color: CONFETTI[i % CONFETTI.length], g: 120, drag: 0.99, life: rand(4, 6) });
        }
      },
    };
  })();

  /* =========================================================
   * 테마 & 배경 장식
   * ======================================================= */
  function applyTheme() {
    const root = document.documentElement.style;
    root.setProperty('--bg1', theme.bg[0]);
    root.setProperty('--bg2', theme.bg[1]);
    root.setProperty('--ink', theme.ink);
    root.setProperty('--accent', theme.accent);
    el.monthEmoji.textContent = theme.emoji;
    el.monthLabel.textContent = `${month}월의 생일`;
    el.historyTitle.textContent = `🎁 ${month}월 생일 선물 당첨 결과`;

    const decor = $('decor');
    decor.className = theme.fall ? '' : 'rise';
    const n = window.innerWidth < 600 ? 14 : 24;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.textContent = theme.decor[i % theme.decor.length];
      s.style.left = `${rand(0, 100)}%`;
      s.style.fontSize = `${rand(16, 38)}px`;
      s.style.animationDuration = `${rand(12, 26)}s`;
      s.style.animationDelay = `${-rand(0, 26)}s`;
      s.style.opacity = rand(0.4, 0.85).toFixed(2);
      decor.appendChild(s);
    }
  }

  /* =========================================================
   * 화면 1: 풍선
   * ======================================================= */
  function showScreen(name) {
    el.balloonScreen.classList.toggle('active', name === 'balloon');
    el.spinScreen.classList.toggle('active', name === 'spin');
  }

  function renderBalloons() {
    const remaining = remainingPeople();
    el.balloonField.innerHTML = '';
    el.homeHistoryBtn.hidden = results.length === 0;

    if (people.length === 0) {
      el.balloonField.hidden = true;
      el.balloonMessage.hidden = false;
      el.heroTitle.textContent = '이번 달은 쉬어가요';
      el.heroSub.textContent = '';
      el.balloonMessage.innerHTML = `<div class="big">🥲</div>${month}월에는 생일 주인공이 없어요.<br>다음 달에 만나요!`;
      return;
    }
    if (remaining.length === 0) {
      el.balloonField.hidden = true;
      el.balloonMessage.hidden = false;
      el.heroTitle.textContent = '모두 뽑았어요!';
      el.heroSub.textContent = '';
      el.balloonMessage.innerHTML = '<div class="big">🎉</div>모든 생일 주인공이 룰렛을 돌렸어요.<br>“결과 다시 보기”로 확인해 보세요!';
      return;
    }

    el.balloonField.hidden = false;
    el.balloonMessage.hidden = true;
    el.heroTitle.textContent = '이 달의 생일 주인공!';
    el.heroSub.textContent = '내 풍선을 눌러 터뜨리면 선물 룰렛이 시작돼요 🎁';

    remaining.forEach((name, i) => {
      const [main, title] = splitName(name);
      const b = document.createElement('button');
      b.className = 'balloon';
      b.type = 'button';
      b.setAttribute('aria-label', `${name} 풍선 터뜨리기`);
      b.style.setProperty('--c', colorOf(name));
      b.style.setProperty('--delay', `${i * 0.12}s`);
      b.style.setProperty('--delay2', `${-rand(0, 4)}s`);
      b.style.setProperty('--dur', `${rand(3.2, 4.8)}s`);
      b.style.setProperty('--offset', `${Math.round(rand(0, 50))}px`);
      const wave = rand(4, 9);
      b.innerHTML = `
        <span class="balloon-body">
          <span class="balloon-name">${escapeHtml(main)}</span>
          ${title ? `<span class="balloon-title">${escapeHtml(title)}</span>` : ''}
        </span>
        <span class="balloon-knot"></span>
        <svg class="balloon-string" viewBox="0 0 30 100" preserveAspectRatio="none">
          <path d="M15 0 C ${15 + wave} 20, ${15 - wave} 40, 15 55 S ${15 + wave} 85, 13 100"/>
        </svg>`;
      b.addEventListener('click', () => popBalloon(b, name));
      el.balloonField.appendChild(b);
    });
  }

  function popBalloon(btn, name) {
    if (busy) return;
    busy = true;
    sfx.unlock();
    sfx.pop();
    const r = btn.querySelector('.balloon-body').getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    btn.classList.add('popping');
    fx.balloonPop(x, y, colorOf(name));
    floatingText('pop-text', '팡!', x, y, 900);
    if (navigator.vibrate) navigator.vibrate(40);
    setTimeout(() => {
      openSpin(name);
      busy = false;
    }, 850);
  }

  function floatingText(cls, text, x, y, ms) {
    const t = document.createElement('div');
    t.className = cls;
    t.textContent = text;
    t.style.left = `${x}px`;
    t.style.top = `${y}px`;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), ms + 100);
  }

  /* =========================================================
   * 화면 2: 룰렛
   * ======================================================= */
  function buildBulbs() {
    const n = 24;
    for (let i = 0; i < n; i++) {
      const b = document.createElement('i');
      b.style.setProperty('--a', `${(360 / n) * i}deg`);
      b.style.setProperty('--d', `${i % 2 ? -0.5 : 0}s`);
      el.bulbs.appendChild(b);
    }
  }

  function drawWheel() {
    const size = el.wheelWrap.clientWidth;
    if (!size) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const cv = el.wheel;
    cv.width = Math.round(size * dpr);
    cv.height = Math.round(size * dpr);
    const c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, size, size);

    const cx = size / 2;
    const rimW = size * 0.065;
    const R = cx - rimW;

    // 금색 테두리
    const rim = c.createLinearGradient(0, 0, size, size);
    rim.addColorStop(0, '#fff1a8');
    rim.addColorStop(0.3, '#e0a91c');
    rim.addColorStop(0.55, '#fff6c9');
    rim.addColorStop(0.8, '#b27a06');
    rim.addColorStop(1, '#ffe28a');
    c.beginPath();
    c.arc(cx, cx, cx - 1, 0, Math.PI * 2);
    c.fillStyle = rim;
    c.fill();
    c.beginPath();
    c.arc(cx, cx, R + 2, 0, Math.PI * 2);
    c.fillStyle = '#6b3d00';
    c.fill();

    // 칸
    let a = -Math.PI / 2;
    const hubR = size * 0.085;
    PRIZES.forEach((p) => {
      const span = (p.angle / 360) * Math.PI * 2;
      c.beginPath();
      c.moveTo(cx, cx);
      c.arc(cx, cx, R, a, a + span);
      c.closePath();
      const g = c.createRadialGradient(cx, cx, hubR, cx, cx, R);
      g.addColorStop(0, mix(p.color, '#ffffff', 0.55));
      g.addColorStop(0.7, p.color);
      g.addColorStop(1, mix(p.color, '#000000', 0.18));
      c.fillStyle = g;
      c.fill();
      c.lineWidth = Math.max(2, size * 0.006);
      c.strokeStyle = '#fff';
      c.stroke();

      // 글자
      c.save();
      c.translate(cx, cx);
      c.rotate(a + span / 2);
      c.textAlign = 'right';
      const tx = R - size * 0.03;
      c.textBaseline = 'middle';
      const maxW = R - hubR - size * 0.06;
      let fs = size * 0.04;
      c.font = `${fs}px Jua, 'Malgun Gothic', sans-serif`;
      const text = p.label;
      const w = c.measureText(text).width;
      if (w > maxW) { fs *= maxW / w; c.font = `${fs}px Jua, 'Malgun Gothic', sans-serif`; }
      c.lineJoin = 'round';
      c.lineWidth = Math.max(3, fs * 0.28);
      c.strokeStyle = 'rgba(255,255,255,.9)';
      c.strokeText(text, tx, 0);
      c.fillStyle = '#3a1630';
      c.fillText(text, tx, 0);
      c.restore();

      a += span;
    });

    // 칸 경계의 못
    a = -Math.PI / 2;
    PRIZES.forEach((p) => {
      const px = cx + Math.cos(a) * (R - size * 0.012);
      const py = cx + Math.sin(a) * (R - size * 0.012);
      c.beginPath();
      c.arc(px, py, size * 0.011, 0, Math.PI * 2);
      c.fillStyle = '#fff3b0';
      c.fill();
      c.lineWidth = 1.5;
      c.strokeStyle = '#8a5a00';
      c.stroke();
      a += (p.angle / 360) * Math.PI * 2;
    });

    // 안쪽 그림자 링
    const sh = c.createRadialGradient(cx, cx, R * 0.82, cx, cx, R);
    sh.addColorStop(0, 'rgba(0,0,0,0)');
    sh.addColorStop(1, 'rgba(0,0,0,.18)');
    c.beginPath();
    c.arc(cx, cx, R, 0, Math.PI * 2);
    c.fillStyle = sh;
    c.fill();
  }

  function mix(hex, hex2, t) {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const A = p(hex), B = p(hex2);
    return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
  }

  // 바늘(위쪽) 아래에 있는 칸 번호
  function prizeIndexAt(angleDeg) {
    const a = (((-angleDeg) % 360) + 360) % 360;
    let acc = 0;
    for (let i = 0; i < PRIZES.length; i++) {
      acc += PRIZES[i].angle;
      if (a < acc) return i;
    }
    return PRIZES.length - 1;
  }

  function setWheel(angle) {
    wheelAngle = angle;
    el.wheel.style.transform = `rotate(${angle}deg)`;
  }

  function openSpin(name) {
    currentName = name;
    el.spinName.textContent = name;
    $('spinSuffix').textContent = `${honor(name)}의 선물을 뽑아요!`;
    resetSpinUi();
    showScreen('spin');
    const draw = () => drawWheel();
    requestAnimationFrame(draw);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  }

  function resetSpinUi() {
    state = 'ready';
    el.spinScreen.classList.remove('spinning', 'zooming', 'celebrate');
    el.controls.classList.remove('gone');
    el.gauge.classList.remove('active', 'hot', 'exploded');
    el.spinBtn.classList.remove('charging');
    setGauge(0);
    el.stage.classList.remove('zoom-reset');
    el.stage.style.transform = '';
    el.vignette.style.opacity = 0;
    el.pointer.style.setProperty('--pa', '0deg');
  }

  /* ---------- 파워 게이지 ---------- */
  const FULL_MS = 1600;
  const SHORT_CLICK_MS = 220;
  let chargeT0 = 0;
  let gaugeVal = 0;

  function setGauge(v) {
    gaugeVal = v;
    el.gauge.style.setProperty('--g', v.toFixed(3));
    el.gauge.classList.toggle('hot', v > 0.75);
    el.gaugeText.textContent = v >= 1 ? 'MAX POWER!!' : `POWER ${Math.round(v * 100)}%`;
  }

  function startCharge(e) {
    if (state !== 'ready') return;
    e.preventDefault();
    if (e.pointerId != null && el.spinBtn.setPointerCapture) {
      try { el.spinBtn.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    }
    sfx.unlock();
    state = 'charging';
    chargeT0 = performance.now();
    el.gauge.classList.add('active');
    el.spinBtn.classList.add('charging');
    sfx.chargeStart();
    requestAnimationFrame(chargeLoop);
  }

  function chargeLoop(now) {
    if (state !== 'charging') return;
    const v = clamp((now - chargeT0) / FULL_MS, 0, 1);
    setGauge(v);
    sfx.chargeSet(v);
    if (v >= 1) { explodeGauge(); return; }
    requestAnimationFrame(chargeLoop);
  }

  function releaseCharge() {
    if (state !== 'charging') return;
    const held = performance.now() - chargeT0;
    sfx.chargeStop();
    el.spinBtn.classList.remove('charging');
    el.gauge.classList.remove('active');
    const power = held < SHORT_CLICK_MS ? 0.3 : Math.max(0.3, gaugeVal);
    setGauge(power);
    state = 'launching';
    sfx.whoosh();
    setTimeout(() => startSpin(power), 250);
  }

  function explodeGauge() {
    state = 'launching';
    sfx.chargeStop();
    sfx.boom();
    el.spinBtn.classList.remove('charging');
    setGauge(1);
    const r = el.gauge.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    el.gauge.classList.add('exploded');
    fx.explosion(x, y);
    fx.explosion(r.left + r.width * 0.85, y);
    const ring = document.createElement('div');
    ring.className = 'shockwave';
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    document.body.appendChild(ring);
    setTimeout(() => ring.remove(), 700);
    floatingText('max-text', '펑!! MAX POWER', x, y, 1100);
    document.body.classList.remove('screen-shake');
    void document.body.offsetWidth;
    document.body.classList.add('screen-shake');
    setTimeout(() => document.body.classList.remove('screen-shake'), 500);
    if (navigator.vibrate) navigator.vibrate([60, 30, 120]);
    startSpin(1);
  }

  // "알아서 제일 쎄게" — 게이지를 순식간에 끝까지 채워 터뜨림
  function autoMax() {
    if (state !== 'ready') return;
    sfx.unlock();
    state = 'charging-auto';
    el.gauge.classList.add('active');
    el.spinBtn.classList.add('charging');
    sfx.chargeStart();
    const t0 = performance.now();
    const loop = (now) => {
      const v = clamp((now - t0) / 650, 0, 1);
      setGauge(v);
      sfx.chargeSet(v);
      if (v >= 1) explodeGauge();
      else requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- 회전 ---------- */
  const ZOOM_START = 0.55; // 진행률이 이만큼 지나면 바늘 쪽으로 클로즈업
  const ZOOM_SCALE = 2.5;

  function startSpin(power) {
    state = 'spinning';
    el.controls.classList.add('gone');
    el.spinScreen.classList.add('spinning');

    const turns = 3 + power * 11;
    const from = wheelAngle % 360;
    const to = from + turns * 360 + rand(0, 360);
    const dur = 5200 + power * 4300;

    // 클로즈업 기준점: 바늘 끝
    const pr = el.pointer.getBoundingClientRect();
    const sr = el.stage.getBoundingClientRect();
    const fx0 = pr.left + pr.width / 2;
    const fy0 = pr.bottom - pr.height * 0.05;
    el.stage.style.transformOrigin = `${fx0 - sr.left}px ${fy0 - sr.top}px`;
    const tx = window.innerWidth / 2 - fx0;
    const ty = window.innerHeight * 0.36 - fy0;

    const t0 = performance.now();
    let lastIdx = prizeIndexAt(from);
    let pa = 0;
    let lastBeat = 0;
    setWheel(from);

    const frame = (now) => {
      const t = clamp((now - t0) / dur, 0, 1);
      const e = 1 - Math.pow(1 - t, 4);
      const ang = from + (to - from) * e;
      setWheel(ang);

      const speed = 4 * Math.pow(1 - t, 3) * (to - from) / dur; // deg/ms
      const idx = prizeIndexAt(ang);
      if (idx !== lastIdx) {
        lastIdx = idx;
        sfx.tick(clamp(0.4 + speed, 0.4, 1));
        pa = -clamp(10 + 30 / (1 + speed * 4), 10, 32);
      }
      pa *= 0.82;
      el.pointer.style.setProperty('--pa', `${pa.toFixed(2)}deg`);

      // 클로즈업
      const zk = clamp((t - ZOOM_START) / (1 - ZOOM_START - 0.08), 0, 1);
      const z = zk < 0.5 ? 4 * zk * zk * zk : 1 - Math.pow(-2 * zk + 2, 3) / 2;
      if (z > 0) {
        el.spinScreen.classList.add('zooming');
        el.stage.style.transform = `translate(${tx * z}px, ${ty * z}px) scale(${1 + (ZOOM_SCALE - 1) * z})`;
        el.vignette.style.opacity = (z * 0.9).toFixed(3);
        if (now - lastBeat > 720) { lastBeat = now; sfx.heartbeat(); }
      }

      if (t < 1) requestAnimationFrame(frame);
      else finishSpin(ang);
    };
    requestAnimationFrame(frame);
  }

  function finishSpin(angle) {
    state = 'done';
    el.pointer.style.setProperty('--pa', '0deg');
    const idx = prizeIndexAt(angle);
    const prize = PRIZES[idx];
    // 숨 멈추는 정적… 그리고 빠밤!
    setTimeout(() => celebrate(prize), 700);
  }

  function celebrate(prize) {
    results.push({ name: currentName, prize: prize.label, emoji: prize.emoji, at: Date.now() });
    saveResults();

    sfx.fanfare();
    el.flash.classList.remove('on');
    void el.flash.offsetWidth;
    el.flash.classList.add('on');
    el.spinScreen.classList.add('celebrate');

    fx.cannons();
    const W = window.innerWidth, H = window.innerHeight;
    [[0.25, 0.25, 300], [0.75, 0.22, 650], [0.5, 0.15, 1000], [0.18, 0.4, 1350], [0.82, 0.38, 1600]].forEach(([x, y, ms]) =>
      setTimeout(() => { fx.firework(W * x, H * y); sfx.tick(0.5); }, ms));
    setTimeout(() => fx.rain(), 900);

    // 결과 카드
    el.resultName.textContent = currentName;
    $('resultSuffix').textContent = `${honor(currentName)}의 생일 선물은`;
    el.resultEmoji.textContent = prize.emoji;
    el.resultPrize.textContent = prize.label;
    const left = remainingPeople().length;
    el.nextBtn.hidden = left === 0;
    el.homeBtn.hidden = left !== 0;
    el.resultDone.hidden = left !== 0;
    el.resultOverlay.hidden = false; // display:none → 다시 보이면 CSS 애니메이션도 처음부터 재생

    // 클로즈업은 결과 카드 뒤에서 천천히 원위치
    setTimeout(() => {
      el.stage.classList.add('zoom-reset');
      el.stage.style.transform = '';
      el.vignette.style.opacity = 0;
      el.spinScreen.classList.remove('zooming');
    }, 400);
  }

  /* =========================================================
   * 결과 / 기록
   * ======================================================= */
  function backToBalloons() {
    el.resultOverlay.hidden = true;
    renderBalloons();
    showScreen('balloon');
    setTimeout(resetSpinUi, 500);
  }
  el.nextBtn.addEventListener('click', backToBalloons);
  el.homeBtn.addEventListener('click', backToBalloons);
  el.historyBtn.addEventListener('click', openHistory);

  function openHistory() {
    el.historyList.innerHTML = '';
    el.historyEmpty.hidden = results.length > 0;
    el.historyReset.hidden = results.length === 0;
    results.forEach((r, i) => {
      const li = document.createElement('li');
      li.style.setProperty('--c', colorOf(r.name));
      li.style.setProperty('--i', i);
      li.innerHTML = `
        <span class="h-num">${i + 1}</span>
        <span class="h-emoji">${r.emoji || '🎁'}</span>
        <span class="h-text">
          <div class="h-name">${escapeHtml(r.name)}</div>
          <div class="h-prize">${escapeHtml(r.prize)}</div>
        </span>`;
      el.historyList.appendChild(li);
    });
    el.historyOverlay.hidden = false;
  }

  el.historyClose.addEventListener('click', () => { el.historyOverlay.hidden = true; });
  el.historyOverlay.addEventListener('click', (e) => { if (e.target === el.historyOverlay) el.historyOverlay.hidden = true; });
  el.historyReset.addEventListener('click', () => {
    if (!confirm(`${month}월 룰렛 기록을 모두 지우고 처음부터 다시 할까요?`)) return;
    results = [];
    saveResults();
    el.historyOverlay.hidden = true;
    el.resultOverlay.hidden = true;
    resetSpinUi();
    state = 'idle';
    renderBalloons();
    showScreen('balloon');
  });
  el.homeHistoryBtn.addEventListener('click', openHistory);

  /* =========================================================
   * 입력
   * ======================================================= */
  el.spinBtn.addEventListener('pointerdown', startCharge);
  el.spinBtn.addEventListener('pointerup', releaseCharge);
  el.spinBtn.addEventListener('pointercancel', releaseCharge);
  el.spinBtn.addEventListener('lostpointercapture', releaseCharge);
  el.spinBtn.addEventListener('contextmenu', (e) => e.preventDefault());
  el.spinBtn.addEventListener('keydown', (e) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) startCharge(e);
    else if (e.key === ' ' || e.key === 'Enter') e.preventDefault();
  });
  el.spinBtn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); releaseCharge(); } });
  el.autoBtn.addEventListener('click', autoMax);

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { if (el.spinScreen.classList.contains('active')) drawWheel(); }, 120);
  });

  /* =========================================================
   * 시작
   * ======================================================= */
  applyTheme();
  buildBulbs();
  renderBalloons();
  setWheel(rand(0, 360));
})();
