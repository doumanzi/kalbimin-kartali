// Kalbimin Kartalı: Taha ♥ Hilal — 2D HTML5 Canvas Tandem Action-Adventure Engine
(function () {
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // --- DOM References ---
  const elHud = document.getElementById('hud');
  const elHearts = document.getElementById('hud-hearts');
  const elLeaderDot = document.getElementById('leader-dot');
  const elLeaderName = document.getElementById('leader-name');
  const elChapterTitle = document.getElementById('hud-chapter-title');
  const elProgressFill = document.getElementById('hud-progress-fill');
  const elScore = document.getElementById('hud-score');
  const elCombo = document.getElementById('hud-combo');
  const elLoveFill = document.getElementById('hud-love-fill');
  const elChapterBanner = document.getElementById('chapter-banner');
  const elChapterBannerText = document.getElementById('chapter-banner-text');

  const elIremToast = document.getElementById('irem-toast');
  const elIremToastText = document.getElementById('irem-toast-text');

  const elDialogueOverlay = document.getElementById('dialogue-overlay');
  const elDialoguePortrait = document.getElementById('dialogue-portrait');
  const elDialogueFallback = document.getElementById('dialogue-fallback-emoji');
  const elDialogueSpeaker = document.getElementById('dialogue-speaker');
  const elDialogueRole = document.getElementById('dialogue-role');
  const elDialogueText = document.getElementById('dialogue-text');
  const btnDialogueNext = document.getElementById('btn-dialogue-next');

  const elTitleOverlay = document.getElementById('title-overlay');
  const elTitleBest = document.getElementById('title-best-score');
  const elClearOverlay = document.getElementById('clear-overlay');
  const elClearTitle = document.getElementById('clear-title');
  const elClearStars = document.getElementById('clear-stars');
  const elClearChapterScore = document.getElementById('clear-chapter-score');
  const elClearTotalScore = document.getElementById('clear-total-score');
  const elEndingOverlay = document.getElementById('ending-overlay');
  const elEndingStars = document.getElementById('ending-stars');
  const elEndingScore = document.getElementById('ending-score');
  const elEndingBest = document.getElementById('ending-best');
  const elGameoverOverlay = document.getElementById('gameover-overlay');
  const elGameoverScore = document.getElementById('gameover-score');
  const elGameoverBest = document.getElementById('gameover-best');

  const elTouchControls = document.getElementById('touch-controls');
  const btnMute = document.getElementById('btn-mute');
  const btnMenu = document.getElementById('btn-menu');
  const btnStartGame = document.getElementById('btn-start-game');
  const btnNextChapter = document.getElementById('btn-next-chapter');
  const btnReplayAll = document.getElementById('btn-replay-all');
  const btnEndingMenu = document.getElementById('btn-ending-menu');
  const btnRetryChapter = document.getElementById('btn-retry-chapter');
  const btnGameoverMenu = document.getElementById('btn-gameover-menu');

  const ctrlLeft = document.getElementById('ctrl-left');
  const ctrlRight = document.getElementById('ctrl-right');
  const ctrlJump = document.getElementById('ctrl-jump');
  const ctrlAction = document.getElementById('ctrl-action');
  const ctrlSwap = document.getElementById('ctrl-swap');
  const ctrlIrem = document.getElementById('ctrl-irem');
  const ctrlLove = document.getElementById('ctrl-love');
  const elActionIcon = document.getElementById('action-icon');
  const elActionLabel = document.getElementById('action-label');
  const elIremCdLabel = document.getElementById('irem-cd-label');

  // --- Constants ---
  const WORLD_H = 600;
  const GROUND_Y = 472; // ~78.6% height, aligns with 1600x900 backgrounds
  const GRAVITY = 1580;
  const MAX_HP = 5;
  const IREM_COOLDOWN_SEC = 14;
  const LOVE_DURATION_SEC = 6;

  // --- Asset Manager ---
  const ASSETS = {
    taha: { src: 'assets/sprites/taha_sheet.png', img: null, ready: false, cols: 4, rows: 2, cellW: 256, cellH: 256 },
    hilal: { src: 'assets/sprites/hilal_sheet.png', img: null, ready: false, cols: 4, rows: 2, cellW: 256, cellH: 256 },
    irem: { src: 'assets/sprites/irem_sheet.png', img: null, ready: false, cols: 4, rows: 1, cellW: 256, cellH: 256 },
    props: { src: 'assets/sprites/props_sheet.png', img: null, ready: false, cols: 4, rows: 2, cellW: 128, cellH: 128 },
    ch1: { src: 'assets/bg/ch1_besiktas.png', img: null, ready: false },
    ch2: { src: 'assets/bg/ch2_garden.png', img: null, ready: false },
    ch3: { src: 'assets/bg/ch3_bosphorus.png', img: null, ready: false }
  };

  function loadAssets() {
    Object.keys(ASSETS).forEach((key) => {
      const entry = ASSETS[key];
      const img = new Image();
      img.onload = () => {
        entry.img = img;
        entry.ready = true;
        if (entry.cols && entry.rows) {
          entry.cellW = Math.floor(img.naturalWidth / entry.cols);
          entry.cellH = Math.floor(img.naturalHeight / entry.rows);
        }
      };
      img.onerror = () => {
        entry.ready = false;
      };
      img.src = entry.src;
    });

    // Optional manifest sync if artist provides custom grid metadata
    fetch('assets/manifest.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((manifest) => {
        if (!manifest) return;
        const applyGrid = (key, meta) => {
          if (!meta || !ASSETS[key]) return;
          if (meta.cols) ASSETS[key].cols = meta.cols;
          if (meta.rows) ASSETS[key].rows = meta.rows;
          if (meta.cellWidth) ASSETS[key].cellW = meta.cellWidth;
          if (meta.cellHeight) ASSETS[key].cellH = meta.cellHeight;
        };
        if (manifest.sprites) {
          applyGrid('taha', manifest.sprites.taha_sheet || manifest.sprites.taha);
          applyGrid('hilal', manifest.sprites.hilal_sheet || manifest.sprites.hilal);
          applyGrid('irem', manifest.sprites.irem_sheet || manifest.sprites.irem);
          applyGrid('props', manifest.sprites.props_sheet || manifest.sprites.props);
        }
      })
      .catch(() => {});
  }

  // --- Game State ---
  const state = {
    mode: 'title', // title | dialogue | playing | clear | ending | gameover
    chapterIndex: 0,
    score: 0,
    chapterScore: 0,
    bestScore: 0,
    hp: MAX_HP,
    loveMeter: 0,
    loveTimer: 0,
    speedBoostTimer: 0,
    invulnTimer: 0,
    iremCooldown: 0,
    iremLineIdx: 0,
    leader: 'taha', // 'taha' | 'hilal'
    cameraX: 0,
    shakeTime: 0,
    shakeMag: 0,
    time: 0,
    celebrating: false,
    celebrateTimer: 0,
    viewportW: 960,
    scale: 1,

    // Entities
    taha: null,
    hilal: null,
    leaderHistory: [],
    platforms: [],
    puddles: [],
    seagulls: [],
    iremSpots: [],
    collectibles: [],
    particles: [],
    popups: [],
    ambient: [],
    thrownCoffees: [],
    summonedIrem: null,

    // Dialogue queue
    dialogueQueue: [],
    dialogueIndex: 0,
    dialogueCallback: null,
    toastTimer: 0,
    bannerTimer: 0
  };

  try {
    state.bestScore = parseInt(localStorage.getItem('kk_best_score') || '0', 10) || 0;
  } catch (_) {}
  elTitleBest.textContent = state.bestScore;

  // --- Input State ---
  const input = {
    left: false,
    right: false,
    jumpHeld: false,
    jumpJustPressed: false,
    actionHeld: false,
    actionJustPressed: false
  };

  function resetInputs() {
    input.left = false;
    input.right = false;
    input.jumpHeld = false;
    input.jumpJustPressed = false;
    input.actionHeld = false;
    input.actionJustPressed = false;
  }

  // --- Character Factory ---
  function createChar(id, x) {
    return {
      id,
      x,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      w: 44,
      h: 82,
      facing: 1,
      onGround: true,
      jumpsLeft: id === 'hilal' ? 2 : 1,
      dashTimer: 0,
      dashCooldown: 0,
      floating: false,
      animTime: 0,
      scaleX: 1,
      scaleY: 1,
      twirlTimer: 0
    };
  }

  function getLeader() {
    return state.leader === 'taha' ? state.taha : state.hilal;
  }

  function getFollower() {
    return state.leader === 'taha' ? state.hilal : state.taha;
  }

  // --- Ambient Particles ---
  function initAmbient(type) {
    state.ambient = [];
    const count = type === 'stars' ? 42 : 28;
    for (let i = 0; i < count; i++) {
      state.ambient.push({
        x: Math.random() * 1400,
        y: Math.random() * (GROUND_Y - 20),
        size: type === 'bokeh' ? 6 + Math.random() * 14 : 3 + Math.random() * 5,
        speedX: type === 'petals' ? -18 - Math.random() * 24 : -6 + Math.random() * 12,
        speedY: type === 'petals' ? 18 + Math.random() * 22 : (type === 'bokeh' ? -6 - Math.random() * 10 : 0),
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.55
      });
    }
  }

  // --- Load Chapter ---
  function loadChapter(index, keepScore = false) {
    const data = window.GameData.CHAPTERS[index];
    if (!data) return;

    state.chapterIndex = index;
    state.chapterScore = 0;
    if (!keepScore) {
      state.score = 0;
      state.hp = MAX_HP;
      state.loveMeter = 25;
    } else {
      state.hp = Math.min(MAX_HP, Math.max(state.hp, 3) + 1);
    }

    state.loveTimer = 0;
    state.speedBoostTimer = 0;
    state.invulnTimer = 0;
    state.iremCooldown = 0;
    state.leader = 'taha';
    state.cameraX = 0;
    state.celebrating = false;
    state.celebrateTimer = 0;

    state.taha = createChar('taha', 160);
    state.hilal = createChar('hilal', 105);
    state.leaderHistory = [];
    for (let i = 0; i < 20; i++) {
      state.leaderHistory.push({ x: 160 - i * 3, y: GROUND_Y, onGround: true, facing: 1 });
    }

    state.platforms = data.platforms.map((p) => ({
      x: p.x,
      y: GROUND_Y - p.y,
      w: p.w,
      h: 22
    }));

    state.puddles = data.puddles.map((p) => ({
      x: p.x,
      y: GROUND_Y,
      w: 66,
      h: 22
    }));

    state.seagulls = data.seagulls.map((s) => ({
      x: s.x,
      baseX: s.x,
      y: GROUND_Y - s.y,
      baseY: GROUND_Y - s.y,
      patrol: s.patrol,
      speed: s.speed,
      dir: -1,
      alive: true,
      phase: Math.random() * Math.PI * 2
    }));

    state.iremSpots = data.iremSpots.map((spot) => ({
      x: spot.x,
      y: GROUND_Y,
      line: spot.line,
      triggered: false,
      pose: 0, // 0 idle, 1 wave, 2 toss, 3 sassy
      poseTimer: 0
    }));

    state.collectibles = data.collectibles.map((c) => ({
      x: c.x,
      y: GROUND_Y - c.y,
      type: c.type,
      collected: false,
      phase: Math.random() * Math.PI * 2
    }));

    state.particles = [];
    state.popups = [];
    state.thrownCoffees = [];
    state.summonedIrem = null;
    initAmbient(data.ambientType);

    elChapterTitle.textContent = data.title;
    clearToasts();
    showChapterBanner(data.introBanner);
    updateHUD();
    updateActionButtonUI();
  }

  // --- UI Helpers ---
  function clearToasts() {
    state.toastTimer = 0;
    state.bannerTimer = 0;
    elIremToast.classList.add('hidden');
    elChapterBanner.classList.add('hidden');
  }

  function hideAllOverlays() {
    elTitleOverlay.classList.add('hidden');
    elDialogueOverlay.classList.add('hidden');
    elClearOverlay.classList.add('hidden');
    elEndingOverlay.classList.add('hidden');
    elGameoverOverlay.classList.add('hidden');
  }

  function showHUD(visible) {
    elHud.classList.toggle('hidden', !visible);
    elTouchControls.classList.toggle('hidden', !visible);
  }

  function showChapterBanner(text) {
    if (state.toastTimer > 0) return;
    elChapterBannerText.textContent = text;
    elChapterBanner.classList.remove('hidden');
    state.bannerTimer = 4.2;
  }

  function showIremToast(text, duration = 4.8) {
    state.bannerTimer = 0;
    elChapterBanner.classList.add('hidden');
    elIremToastText.textContent = `"${text}"`;
    elIremToast.classList.remove('hidden');
    state.toastTimer = duration;
  }

  function saveBestScore() {
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      try {
        localStorage.setItem('kk_best_score', String(state.bestScore));
      } catch (_) {}
    }
    elTitleBest.textContent = state.bestScore;
  }

  function updateActionButtonUI() {
    if (state.leader === 'taha') {
      elLeaderName.textContent = 'Taha Önde';
      elLeaderDot.classList.remove('hilal');
      elActionIcon.textContent = '🦅';
      elActionLabel.textContent = 'ATIL';
    } else {
      elLeaderName.textContent = 'Hilal Önde';
      elLeaderDot.classList.add('hilal');
      elActionIcon.textContent = '✨';
      elActionLabel.textContent = 'SÜZÜL';
    }
  }

  function updateHUD() {
    let heartsStr = '';
    for (let i = 0; i < MAX_HP; i++) {
      heartsStr += i < state.hp ? '♥' : '♡';
    }
    elHearts.textContent = heartsStr;
    elScore.textContent = state.score;

    const isLove = state.loveTimer > 0;
    elCombo.classList.toggle('hidden', !isLove);
    if (isLove) {
      elCombo.textContent = `x2 ♥ ${Math.ceil(state.loveTimer)}s`;
    }

    const lovePct = isLove
      ? Math.max(0, (state.loveTimer / LOVE_DURATION_SEC) * 100)
      : Math.min(100, state.loveMeter);
    elLoveFill.style.width = `${lovePct}%`;
    elLoveFill.classList.toggle('ready', state.loveMeter >= 100 && !isLove);
    ctrlLove.classList.toggle('hidden', !(state.loveMeter >= 100 && !isLove));

    const chapter = window.GameData.CHAPTERS[state.chapterIndex];
    const leader = getLeader();
    if (chapter && leader) {
      const prog = Math.max(0, Math.min(100, (leader.x / chapter.goalX) * 100));
      elProgressFill.style.width = `${prog}%`;
    }

    if (state.iremCooldown > 0) {
      ctrlIrem.classList.add('cooldown');
      elIremCdLabel.textContent = `${Math.ceil(state.iremCooldown)}s`;
    } else {
      ctrlIrem.classList.remove('cooldown');
      elIremCdLabel.textContent = "İREM'İ ÇAĞIR";
    }
  }

  // --- Dialogue System ---
  const PORTRAIT_MAP = {
    taha: { src: 'assets/portraits/taha.png', emoji: '🦅' },
    hilal: { src: 'assets/portraits/hilal.png', emoji: '🌹' },
    irem: { src: 'assets/portraits/irem.png', emoji: '👓' }
  };

  function startDialogue(lines, onFinish) {
    if (!lines || lines.length === 0) {
      if (onFinish) onFinish();
      return;
    }
    state.mode = 'dialogue';
    state.dialogueQueue = lines;
    state.dialogueIndex = 0;
    state.dialogueCallback = onFinish;
    resetInputs();
    clearToasts();
    hideAllOverlays();
    elDialogueOverlay.classList.remove('hidden');
    renderDialogueLine();
  }

  function renderDialogueLine() {
    const line = state.dialogueQueue[state.dialogueIndex];
    if (!line) return;
    const p = PORTRAIT_MAP[line.portrait] || PORTRAIT_MAP.taha;
    elDialoguePortrait.style.display = 'block';
    elDialoguePortrait.onerror = () => {
      elDialoguePortrait.style.display = 'none';
    };
    elDialoguePortrait.src = p.src;
    elDialogueFallback.textContent = p.emoji;
    elDialogueSpeaker.textContent = line.speaker;
    elDialogueRole.textContent = line.role || '';
    elDialogueText.textContent = line.text;
    btnDialogueNext.textContent =
      state.dialogueIndex < state.dialogueQueue.length - 1 ? 'Devam Et ▸' : 'Başla ♥';
  }

  function advanceDialogue() {
    if (state.mode !== 'dialogue') return;
    window.GameAudio.playClick();
    state.dialogueIndex++;
    if (state.dialogueIndex >= state.dialogueQueue.length) {
      elDialogueOverlay.classList.add('hidden');
      const cb = state.dialogueCallback;
      state.dialogueCallback = null;
      if (cb) cb();
    } else {
      renderDialogueLine();
    }
  }

  // --- Effects & Popups ---
  function spawnParticles(x, y, color, count = 10, kind = 'circle', speed = 150) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.75);
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: 4 + Math.random() * 5,
        color,
        kind,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  function addPopup(x, y, text, color = '#ffcf70') {
    state.popups.push({
      x,
      y,
      text,
      color,
      life: 1.05,
      maxLife: 1.05
    });
  }

  function addScore(points, x, y, label = '') {
    const mult = state.loveTimer > 0 ? 2 : 1;
    const total = points * mult;
    state.score += total;
    state.chapterScore += total;
    saveBestScore();
    addPopup(x, y, `${label ? label + ' ' : ''}+${total}`, mult > 1 ? '#ff85b3' : '#ffcf70');
  }

  function triggerShake(mag = 7, duration = 0.2) {
    state.shakeMag = Math.max(state.shakeMag, mag);
    state.shakeTime = Math.max(state.shakeTime, duration);
  }

  // --- Player Actions ---
  function swapLeader() {
    if (state.mode !== 'playing' || state.celebrating) return;
    const oldLeader = getLeader();
    state.leader = state.leader === 'taha' ? 'hilal' : 'taha';
    const newLeader = getLeader();

    // Smoothly snap new leader near old leader so swap feels instantaneous and never loses ground
    newLeader.x = oldLeader.x;
    newLeader.y = oldLeader.y;
    newLeader.vx = oldLeader.vx;
    newLeader.vy = Math.min(oldLeader.vy, 0);
    newLeader.onGround = oldLeader.onGround;
    newLeader.facing = oldLeader.facing;
    newLeader.jumpsLeft = newLeader.id === 'hilal' ? (newLeader.onGround ? 2 : 1) : (newLeader.onGround ? 1 : 0);
    newLeader.scaleX = 1.2;
    newLeader.scaleY = 0.82;

    oldLeader.x = newLeader.x - newLeader.facing * 44;
    oldLeader.y = newLeader.y;
    oldLeader.dashTimer = 0;

    window.GameAudio.playSwap();
    spawnParticles(newLeader.x, newLeader.y - 42, state.leader === 'taha' ? '#ffffff' : '#ff9ec4', 12, 'heart', 140);
    addPopup(newLeader.x, newLeader.y - 88, state.leader === 'taha' ? 'TAHA ÖNDE 🦅' : 'HİLAL ÖNDE 🌹', '#fff');
    updateActionButtonUI();
    updateHUD();
  }

  function triggerAction() {
    if (state.mode !== 'playing' || state.celebrating) return;
    const leader = getLeader();

    if (leader.id === 'taha') {
      // Taha: Kartal Atılışı (Eagle Dash)
      if (leader.dashCooldown <= 0 && leader.dashTimer <= 0) {
        leader.dashTimer = 0.28;
        leader.dashCooldown = 0.68;
        leader.vy = Math.min(leader.vy, -80);
        leader.scaleX = 1.3;
        leader.scaleY = 0.78;
        window.GameAudio.playDash();
        spawnParticles(leader.x, leader.y - 40, '#ffffff', 9, 'feather', 190);
        spawnParticles(leader.x, leader.y - 40, '#1a1a22', 9, 'feather', 190);
        addPopup(leader.x, leader.y - 90, 'KARTAL ATILIŞI! 🦅', '#ffffff');
      }
    } else {
      // Hilal: Beyaz Süzülüş / Romantic Twirl Jump
      if (leader.onGround) {
        leader.vy = -590;
        leader.onGround = false;
        leader.jumpsLeft = 1;
        leader.twirlTimer = 0.35;
        window.GameAudio.playFloat();
        spawnParticles(leader.x, leader.y - 25, '#ffe3f0', 12, 'heart', 140);
      } else if (leader.jumpsLeft > 0) {
        leader.vy = -520;
        leader.jumpsLeft--;
        leader.twirlTimer = 0.4;
        window.GameAudio.playFloat();
        spawnParticles(leader.x, leader.y - 30, '#ffb6d9', 14, 'heart', 150);
      }
    }
  }

  function triggerLoveCombo() {
    if (state.mode !== 'playing' || state.celebrating) return;
    if (state.loveMeter < 100 || state.loveTimer > 0) return;
    state.loveMeter = 0;
    state.loveTimer = LOVE_DURATION_SEC;
    window.GameAudio.playLoveCombo();
    const leader = getLeader();
    spawnParticles(leader.x, leader.y - 45, '#ff6b9d', 24, 'heart', 230);
    spawnParticles(leader.x, leader.y - 45, '#ffcf70', 18, 'star', 210);
    addPopup(leader.x, leader.y - 105, 'AŞK BAĞI KOMBOSU! ♥ x2', '#ff85b3');
    triggerShake(6, 0.25);
    updateHUD();
  }

  function summonIrem() {
    if (state.mode !== 'playing' || state.celebrating) return;
    if (state.iremCooldown > 0) return;

    const leader = getLeader();
    state.iremCooldown = IREM_COOLDOWN_SEC;
    state.speedBoostTimer = Math.max(state.speedBoostTimer, 4.5);

    const lines = window.GameData.IREM_SUMMON_LINES;
    const line = lines[state.iremLineIdx % lines.length];
    state.iremLineIdx++;

    state.summonedIrem = {
      x: leader.x - 160,
      targetX: leader.x + 115,
      y: GROUND_Y,
      timer: 3.4,
      pose: 2
    };

    // Clear nearby seagulls!
    let cleared = 0;
    state.seagulls.forEach((g) => {
      if (g.alive && Math.abs(g.x - leader.x) < 650) {
        g.alive = false;
        cleared++;
        spawnParticles(g.x, g.y, '#ffcf70', 14, 'star', 200);
        addScore(100, g.x, g.y - 25, 'KANKA! ☕');
      }
    });

    // Heal 1 heart if hurt
    if (state.hp < MAX_HP) {
      state.hp++;
      addPopup(leader.x, leader.y - 95, '+1 CAN ☕', '#ff85b3');
    } else if (cleared === 0) {
      addScore(100, leader.x, leader.y - 95, 'KANKA DESTEĞİ ☕');
    }

    window.GameAudio.playIremSummon();
    showIremToast(line, 5.2);
    spawnParticles(leader.x + 50, GROUND_Y - 45, '#f5b971', 18, 'star', 180);
    updateHUD();
  }

  function hurtPlayer(sourceX) {
    if (state.invulnTimer > 0 || state.loveTimer > 0 || state.celebrating) return;
    const leader = getLeader();
    if (leader.dashTimer > 0) return;

    state.hp--;
    state.invulnTimer = 1.5;
    leader.vy = -340;
    leader.vx = leader.x < sourceX ? -200 : 200;
    window.GameAudio.playHurt();
    triggerShake(9, 0.25);
    spawnParticles(leader.x, leader.y - 40, '#ff5d8f', 14, 'circle', 160);
    addPopup(leader.x, leader.y - 80, 'AH! -1 ♥', '#ff5d8f');
    updateHUD();

    if (state.hp <= 0) {
      state.mode = 'gameover';
      saveBestScore();
      window.GameAudio.stopBGM();
      showHUD(false);
      elGameoverScore.textContent = state.score;
      elGameoverBest.textContent = state.bestScore;
      elGameoverOverlay.classList.remove('hidden');
    }
  }

  // --- Update Loop ---
  function update(dt) {
    state.time += dt;

    if (state.bannerTimer > 0) {
      state.bannerTimer -= dt;
      if (state.bannerTimer <= 0) elChapterBanner.classList.add('hidden');
    }
    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) elIremToast.classList.add('hidden');
    }
    if (state.shakeTime > 0) {
      state.shakeTime -= dt;
    }

    // Update ambient particles even on title screen for living background
    const chapter = window.GameData.CHAPTERS[state.chapterIndex] || window.GameData.CHAPTERS[0];
    state.ambient.forEach((p) => {
      p.x += p.speedX * dt;
      p.y += p.speedY * dt;
      p.phase += dt * 2.2;
      if (p.x < -40) p.x = state.viewportW + 40;
      if (p.x > state.viewportW + 60) p.x = -30;
      if (p.y > GROUND_Y + 20) {
        p.y = -20;
        p.x = Math.random() * state.viewportW;
      }
      if (p.y < -30) {
        p.y = GROUND_Y - 10;
        p.x = Math.random() * state.viewportW;
      }
    });

    if (state.mode !== 'playing') return;

    // Timers
    if (state.invulnTimer > 0) state.invulnTimer -= dt;
    if (state.speedBoostTimer > 0) state.speedBoostTimer -= dt;
    if (state.iremCooldown > 0) {
      state.iremCooldown = Math.max(0, state.iremCooldown - dt);
    }
    if (state.loveTimer > 0) {
      state.loveTimer -= dt;
      if (Math.random() < 0.45) {
        const l = getLeader();
        spawnParticles(l.x + (Math.random() - 0.5) * 40, l.y - 30 - Math.random() * 40, '#ff6b9d', 1, 'heart', 65);
      }
      if (state.loveTimer <= 0) {
        state.loveTimer = 0;
      }
    }

    // Celebration at chapter goal
    if (state.celebrating) {
      state.celebrateTimer -= dt;
      state.taha.animTime += dt;
      state.hilal.animTime += dt;
      if (Math.random() < 0.25) {
        spawnParticles(
          chapter.goalX + (Math.random() - 0.5) * 180,
          GROUND_Y - 80 - Math.random() * 140,
          Math.random() < 0.5 ? '#ff6b9d' : '#ffcf70',
          4,
          'heart',
          140
        );
      }
      updateParticlesAndPopups(dt);
      if (state.celebrateTimer <= 0) {
        finishChapter();
      }
      return;
    }

    const leader = getLeader();
    const follower = getFollower();

    // Cooldowns & squash recovery
    [state.taha, state.hilal].forEach((c) => {
      if (c.dashCooldown > 0) c.dashCooldown -= dt;
      if (c.twirlTimer > 0) c.twirlTimer -= dt;
      c.scaleX += (1 - c.scaleX) * Math.min(1, dt * 12);
      c.scaleY += (1 - c.scaleY) * Math.min(1, dt * 12);
    });

    // Horizontal Movement
    const speedMult = (state.loveTimer > 0 ? 1.28 : 1) * (state.speedBoostTimer > 0 ? 1.2 : 1);
    const moveSpeed = 305 * speedMult;

    if (leader.dashTimer > 0) {
      leader.dashTimer -= dt;
      leader.vx = leader.facing * 740;
      leader.vy = 0;
      if (Math.random() < 0.7) {
        spawnParticles(leader.x - leader.facing * 20, leader.y - 42, Math.random() < 0.5 ? '#fff' : '#181822', 1, 'feather', 90);
      }
    } else {
      let dir = 0;
      if (input.left) dir -= 1;
      if (input.right) dir += 1;
      if (dir !== 0) {
        leader.facing = dir;
        leader.vx += (dir * moveSpeed - leader.vx) * Math.min(1, dt * 16);
      } else {
        leader.vx *= Math.pow(0.001, dt);
        if (Math.abs(leader.vx) < 8) leader.vx = 0;
      }
    }

    // Jump & Hilal's Double Jump + Dress Float
    if (input.jumpJustPressed) {
      if (leader.onGround) {
        leader.vy = -610;
        leader.onGround = false;
        leader.jumpsLeft = leader.id === 'hilal' ? 1 : 0;
        leader.scaleX = 0.82;
        leader.scaleY = 1.22;
        window.GameAudio.playJump();
        spawnParticles(leader.x, leader.y, '#ffe3f0', 6, 'circle', 80);
      } else if (leader.id === 'hilal' && leader.jumpsLeft > 0) {
        leader.vy = -530;
        leader.jumpsLeft--;
        leader.twirlTimer = 0.35;
        leader.scaleX = 1.18;
        leader.scaleY = 0.86;
        window.GameAudio.playFloat();
        spawnParticles(leader.x, leader.y - 24, '#ffb6d9', 12, 'heart', 120);
      }
    }

    if (input.actionJustPressed) {
      triggerAction();
    }

    // Hilal Dress Float when holding Jump or Action while falling
    leader.floating =
      leader.id === 'hilal' &&
      !leader.onGround &&
      leader.vy > 0 &&
      (input.jumpHeld || input.actionHeld);

    if (leader.dashTimer <= 0) {
      const grav = leader.floating ? GRAVITY * 0.22 : GRAVITY;
      leader.vy += grav * dt;
      if (leader.floating && leader.vy > 145) {
        leader.vy = 145;
        if (Math.random() < 0.35) {
          spawnParticles(leader.x, leader.y - 16, '#fff0f6', 1, 'heart', 45);
        }
      }
    }

    // Integrate Leader position & Platform collisions
    const prevY = leader.y;
    leader.x += leader.vx * dt;
    leader.y += leader.vy * dt;

    leader.x = Math.max(36, Math.min(chapter.length - 40, leader.x));
    const wasOnGround = leader.onGround;
    leader.onGround = false;

    // One-way platform landing
    if (leader.vy >= 0) {
      for (const plat of state.platforms) {
        if (
          leader.x + 18 > plat.x &&
          leader.x - 18 < plat.x + plat.w &&
          prevY <= plat.y + 8 &&
          leader.y >= plat.y
        ) {
          leader.y = plat.y;
          leader.vy = 0;
          leader.onGround = true;
          leader.jumpsLeft = leader.id === 'hilal' ? 2 : 1;
          break;
        }
      }
    }

    // Ground landing
    if (leader.y >= GROUND_Y) {
      leader.y = GROUND_Y;
      leader.vy = 0;
      leader.onGround = true;
      leader.jumpsLeft = leader.id === 'hilal' ? 2 : 1;
    }

    if (!wasOnGround && leader.onGround) {
      leader.scaleX = 1.2;
      leader.scaleY = 0.82;
    }

    leader.animTime += dt * (Math.abs(leader.vx) > 25 ? Math.min(1.8, Math.abs(leader.vx) / 220) : 1);

    // Record history for Follower
    state.leaderHistory.unshift({
      x: leader.x,
      y: leader.y,
      onGround: leader.onGround,
      facing: leader.facing
    });
    if (state.leaderHistory.length > 26) state.leaderHistory.pop();

    // Update Follower smoothly
    const targetSample =
      state.loveTimer > 0
        ? { x: leader.x - leader.facing * 32, y: leader.y, onGround: leader.onGround, facing: leader.facing }
        : state.leaderHistory[Math.min(10, state.leaderHistory.length - 1)] || leader;

    const targetFx = targetSample.x - (state.loveTimer > 0 ? 0 : leader.facing * 26);
    const dxF = targetFx - follower.x;
    const dyF = targetSample.y - follower.y;
    follower.x += dxF * Math.min(1, dt * 10);
    follower.y += dyF * Math.min(1, dt * 12);
    follower.vx = dxF * 8;
    follower.onGround = targetSample.onGround && Math.abs(dyF) < 12;
    follower.facing = Math.abs(dxF) > 4 ? (dxF > 0 ? 1 : -1) : leader.facing;
    follower.animTime += dt * (Math.abs(dxF) > 6 ? 1.25 : 0.9);

    // Heart-tether ambient sparkle when close
    const distPair = Math.hypot(leader.x - follower.x, leader.y - follower.y);
    if (distPair < 130 && Math.random() < (state.loveTimer > 0 ? 0.35 : 0.08)) {
      const mx = (leader.x + follower.x) * 0.5;
      const my = (leader.y + follower.y) * 0.5 - 42;
      spawnParticles(mx, my, '#ff7eb3', 1, 'heart', 35);
    }

    // Smooth Camera
    const targetCamX = leader.x - state.viewportW * 0.34;
    const maxCamX = Math.max(0, chapter.length - state.viewportW);
    state.cameraX += (Math.max(0, Math.min(maxCamX, targetCamX)) - state.cameraX) * Math.min(1, dt * 8);

    // Collectibles
    for (const c of state.collectibles) {
      if (c.collected) continue;
      c.phase += dt * 3.5;

      // Magnetize during Love Sync
      if (state.loveTimer > 0) {
        const d = Math.hypot(leader.x - c.x, leader.y - 42 - c.y);
        if (d < 220) {
          c.x += (leader.x - c.x) * dt * 8;
          c.y += (leader.y - 42 - c.y) * dt * 8;
        }
      }

      if (Math.hypot(leader.x - c.x, leader.y - 42 - c.y) < 46) {
        c.collected = true;
        const ptsMap = { coffee: 50, rose: 75, heart: 90, badge: 120 };
        const loveMap = { coffee: 10, rose: 12, heart: 14, badge: 18 };
        const iconMap = { coffee: '☕', rose: '🌹', heart: '♥', badge: '🦅' };

        addScore(ptsMap[c.type] || 50, c.x, c.y - 10, iconMap[c.type]);
        if (state.loveTimer <= 0) {
          state.loveMeter = Math.min(100, state.loveMeter + (loveMap[c.type] || 10));
        }
        window.GameAudio.playCollect(c.type, state.loveTimer > 0 ? 4 : 1);
        spawnParticles(c.x, c.y, c.type === 'badge' ? '#ffffff' : '#ffcf70', 10, c.type === 'heart' ? 'heart' : 'star', 130);
      }
    }

    // Spilled Coffee Puddles
    for (const p of state.puddles) {
      if (
        leader.onGround &&
        Math.abs(leader.x - p.x) < 34 &&
        Math.abs(leader.y - p.y) < 16
      ) {
        hurtPlayer(p.x);
      }
    }

    // Seagulls
    for (const g of state.seagulls) {
      if (!g.alive) continue;
      g.phase += dt * 4;
      g.x += g.dir * g.speed * dt;
      if (g.x < g.baseX - g.patrol) g.dir = 1;
      if (g.x > g.baseX + g.patrol) g.dir = -1;
      g.y = g.baseY + Math.sin(g.phase) * 18;

      const dx = Math.abs(leader.x - g.x);
      const dy = Math.abs(leader.y - 42 - g.y);
      if (dx < 42 && dy < 40) {
        const isStomp = leader.vy > 40 && leader.y - 20 < g.y;
        if (leader.dashTimer > 0 || state.loveTimer > 0 || isStomp) {
          g.alive = false;
          if (isStomp) leader.vy = -440;
          window.GameAudio.playSmash();
          triggerShake(6, 0.16);
          spawnParticles(g.x, g.y, '#ffffff', 14, 'feather', 190);
          addScore(150, g.x, g.y - 18, leader.dashTimer > 0 ? 'KARTAL! 🦅' : 'MARTI! ✨');
          if (state.loveTimer <= 0) state.loveMeter = Math.min(100, state.loveMeter + 12);
        } else {
          hurtPlayer(g.x);
        }
      }
    }

    // İrem Checkpoints
    for (const spot of state.iremSpots) {
      const dist = Math.abs(leader.x - spot.x);
      if (!spot.triggered) {
        if (dist < 420 && dist >= 185) {
          spot.pose = 1; // wave
        } else if (dist < 185) {
          spot.triggered = true;
          spot.pose = 2; // toss coffee
          spot.poseTimer = 0.65;

          state.thrownCoffees.push({
            x: spot.x,
            y: spot.y - 68,
            t: 0,
            startX: spot.x,
            startY: spot.y - 68
          });

          window.GameAudio.playIremSummon();
          showIremToast(spot.line, 5.4);
        }
      } else if (spot.poseTimer > 0) {
        spot.poseTimer -= dt;
        if (spot.poseTimer <= 0) {
          spot.pose = 3; // sassy hands-on-hips
        }
      }
    }

    // Thrown Coffee Cups from İrem
    for (let i = state.thrownCoffees.length - 1; i >= 0; i--) {
      const cup = state.thrownCoffees[i];
      cup.t += dt * 2.1;
      const targetX = leader.x;
      const targetY = leader.y - 46;
      cup.x = cup.startX + (targetX - cup.startX) * cup.t;
      cup.y = cup.startY + (targetY - cup.startY) * cup.t - Math.sin(cup.t * Math.PI) * 95;
      if (cup.t >= 1) {
        state.thrownCoffees.splice(i, 1);
        if (state.hp < MAX_HP) state.hp++;
        state.speedBoostTimer = Math.max(state.speedBoostTimer, 4.0);
        addScore(150, leader.x, leader.y - 95, 'KANKA KAHVESİ ☕');
        spawnParticles(leader.x, leader.y - 45, '#f5b971', 16, 'heart', 160);
      }
    }

    // Summoned İrem
    if (state.summonedIrem) {
      const si = state.summonedIrem;
      si.timer -= dt;
      si.x += (si.targetX - si.x) * Math.min(1, dt * 6);
      if (si.timer < 2.3) si.pose = 3; // sassy pose!
      if (si.timer <= 0) state.summonedIrem = null;
    }

    // Goal Arch Check
    if (leader.x >= chapter.goalX - 30) {
      state.celebrating = true;
      state.celebrateTimer = 2.0;
      addScore(300, chapter.goalX, GROUND_Y - 120, 'BÖLÜM ZAFERİ! ♥');
      window.GameAudio.playChapterClear();
      spawnParticles(chapter.goalX, GROUND_Y - 90, '#ff6b9d', 28, 'heart', 240);
      spawnParticles(chapter.goalX, GROUND_Y - 90, '#ffcf70', 24, 'star', 220);
    }

    updateParticlesAndPopups(dt);
    updateHUD();

    // Clear one-frame input flags
    input.jumpJustPressed = false;
    input.actionJustPressed = false;
  }

  function updateParticlesAndPopups(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.kind === 'feather' ? 110 : 280) * dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.popups.length - 1; i >= 0; i--) {
      const pop = state.popups[i];
      pop.life -= dt;
      pop.y -= 42 * dt;
      if (pop.life <= 0) state.popups.splice(i, 1);
    }
  }

  function finishChapter() {
    saveBestScore();
    const chapter = window.GameData.CHAPTERS[state.chapterIndex];
    const isFinal = state.chapterIndex >= window.GameData.CHAPTERS.length - 1;

    if (isFinal) {
      startDialogue(window.GameData.ENDING_DIALOGUE, () => {
        state.mode = 'ending';
        showHUD(false);
        elEndingScore.textContent = state.score;
        elEndingBest.textContent = state.bestScore;
        elEndingStars.textContent = state.score >= 3000 ? '★★★' : state.score >= 1800 ? '★★☆' : '★☆☆';
        elEndingOverlay.classList.remove('hidden');
      });
    } else {
      startDialogue(chapter.clearDialogue, () => {
        state.mode = 'clear';
        showHUD(false);
        elClearTitle.textContent = `${chapter.title} Tamamlandı!`;
        elClearChapterScore.textContent = state.chapterScore;
        elClearTotalScore.textContent = state.score;
        elClearStars.textContent = state.chapterScore >= 1200 ? '★★★' : state.chapterScore >= 700 ? '★★☆' : '★☆☆';
        elClearOverlay.classList.remove('hidden');
      });
    }
  }

  // --- Rendering ---
  function drawBackground(chapter) {
    const bg = ASSETS[chapter.bgKey];
    const vw = state.viewportW;

    if (bg && bg.ready && bg.img) {
      const img = bg.img;
      const drawH = WORLD_H;
      const drawW = (img.naturalWidth / img.naturalHeight) * drawH;
      const scroll = state.cameraX * 0.38;
      const firstTile = Math.floor(scroll / drawW);
      const numTiles = Math.ceil(vw / drawW) + 2;
      for (let i = firstTile; i < firstTile + numTiles; i++) {
        const x = i * drawW - scroll;
        const mirror = ((i % 2) + 2) % 2 === 1;
        if (mirror) {
          ctx.save();
          ctx.translate(x + drawW, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(img, 0, 0, drawW + 1, drawH);
          ctx.restore();
        } else {
          ctx.drawImage(img, x, 0, drawW + 1, drawH);
        }
      }
      // Subtle warm vignette at bottom so platforms & ground pop cleanly
      const gGrad = ctx.createLinearGradient(0, GROUND_Y - 10, 0, WORLD_H);
      gGrad.addColorStop(0, 'rgba(20, 14, 30, 0.0)');
      gGrad.addColorStop(0.28, 'rgba(20, 14, 30, 0.38)');
      gGrad.addColorStop(1, 'rgba(15, 10, 24, 0.72)');
      ctx.fillStyle = gGrad;
      ctx.fillRect(0, GROUND_Y - 10, vw, WORLD_H - GROUND_Y + 10);
    } else {
      // Stylized gradient fallback while loading
      const sky = ctx.createLinearGradient(0, 0, 0, WORLD_H);
      sky.addColorStop(0, chapter.skyFallback[0]);
      sky.addColorStop(0.55, chapter.skyFallback[1]);
      sky.addColorStop(1, chapter.skyFallback[2]);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, vw, WORLD_H);

      // Stylized ground
      ctx.fillStyle = chapter.groundColor;
      ctx.fillRect(0, GROUND_Y, vw, WORLD_H - GROUND_Y);
    }

    // Crisp subtle top ground trim line for platformer readability
    ctx.fillStyle = chapter.groundAccent;
    ctx.globalAlpha = 0.45;
    ctx.fillRect(0, GROUND_Y, vw, 3);
    ctx.globalAlpha = 1;
  }

  function drawAmbient(chapter) {
    ctx.save();
    for (const p of state.ambient) {
      const twinkle = 0.55 + 0.45 * Math.sin(p.phase);
      ctx.globalAlpha = p.alpha * twinkle;
      if (chapter.ambientType === 'bokeh') {
        ctx.fillStyle = '#ffcf70';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (chapter.ambientType === 'petals') {
        ctx.fillStyle = '#ff6b81';
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.phase);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = '#e8f6ff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawPropSprite(col, row, x, y, drawW, drawH, flipX = false) {
    const props = ASSETS.props;
    if (props.ready && props.img) {
      ctx.save();
      ctx.translate(x, y);
      if (flipX) ctx.scale(-1, 1);
      ctx.drawImage(
        props.img,
        col * props.cellW,
        row * props.cellH,
        props.cellW,
        props.cellH,
        -drawW * 0.5,
        -drawH * 0.5,
        drawW,
        drawH
      );
      ctx.restore();
      return true;
    }
    return false;
  }

  function drawCharacterSprite(char, sheetKey) {
    const sheet = ASSETS[sheetKey];
    const drawSize = 114; // 256px sprite scaled nicely; feet at ~235/256 -> ~10px bottom pad
    const footPad = (21 / 256) * drawSize;

    // Blink during invulnerability
    if (state.invulnTimer > 0 && Math.floor(state.invulnTimer * 14) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    // Ground shadow
    const shadowScale = Math.max(0.35, 1 - (GROUND_Y - char.y) / 360);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(char.x, char.y + 2, 24 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Determine frame (col, row)
    let col = 0;
    let row = 1; // Row 1: [0] idle, [1] jump, [2] dash/twirl, [3] celebrate
    if (state.celebrating) {
      row = 1;
      col = 3;
    } else if (char.dashTimer > 0 || char.twirlTimer > 0 || (state.loveTimer > 0 && char.id === 'hilal' && !char.onGround)) {
      row = 1;
      col = 2;
    } else if (!char.onGround) {
      row = 1;
      col = 1;
    } else if (Math.abs(char.vx) > 25) {
      row = 0;
      col = Math.floor(char.animTime * 9) % 4;
    } else {
      row = 1;
      col = 0;
    }

    ctx.save();
    ctx.translate(char.x, char.y);
    ctx.scale(char.facing * char.scaleX, char.scaleY);

    // Love Sync Aura
    if (state.loveTimer > 0) {
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.15 * Math.sin(state.time * 12);
      ctx.fillStyle = char.id === 'taha' ? '#ffcf70' : '#ff6b9d';
      ctx.beginPath();
      ctx.ellipse(0, -48, 34, 48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (sheet && sheet.ready && sheet.img) {
      ctx.drawImage(
        sheet.img,
        col * sheet.cellW,
        row * sheet.cellH,
        sheet.cellW,
        sheet.cellH,
        -drawSize * 0.5,
        -drawSize + footPad,
        drawSize,
        drawSize
      );
    } else {
      // Clean stylized fallback only while image loads
      ctx.fillStyle = char.id === 'taha' ? '#22242c' : '#fff8fa';
      ctx.strokeStyle = char.id === 'taha' ? '#ffffff' : '#ff85b3';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-18, -74, 36, 56, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f6cfa6';
      ctx.beginPath();
      ctx.arc(0, -86, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = char.id === 'taha' ? '#1e2028' : '#6c3d28';
      ctx.beginPath();
      ctx.arc(0, -92, 14, Math.PI, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.globalAlpha = 1;

    // Leader crown/indicator dot above active character
    if (char.id === state.leader && !state.celebrating) {
      const bob = Math.sin(state.time * 6) * 3;
      ctx.save();
      ctx.fillStyle = char.id === 'taha' ? '#ffffff' : '#ff85b3';
      ctx.strokeStyle = '#181224';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(char.x, char.y - 106 + bob);
      ctx.lineTo(char.x - 7, char.y - 117 + bob);
      ctx.lineTo(char.x + 7, char.y - 117 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawIremCharacter(x, y, pose, labelText = null) {
    const sheet = ASSETS.irem;
    const drawSize = 114;
    const footPad = (21 / 256) * drawSize;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (sheet && sheet.ready && sheet.img) {
      ctx.drawImage(
        sheet.img,
        (pose % sheet.cols) * sheet.cellW,
        0,
        sheet.cellW,
        sheet.cellH,
        x - drawSize * 0.5,
        y - drawSize + footPad,
        drawSize,
        drawSize
      );
    } else {
      ctx.fillStyle = '#c89b74';
      ctx.beginPath();
      ctx.roundRect(x - 17, y - 74, 34, 56, 10);
      ctx.fill();
      ctx.fillStyle = '#f6cfa6';
      ctx.beginPath();
      ctx.arc(x, y - 86, 15, 0, Math.PI * 2);
      ctx.fill();
    }

    if (labelText) {
      ctx.save();
      ctx.font = '800 12px Nunito, sans-serif';
      const w = ctx.measureText(labelText).width + 18;
      ctx.fillStyle = 'rgba(26, 18, 40, 0.86)';
      ctx.strokeStyle = '#f5b971';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x - w * 0.5, y - 126, w, 24, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffe3b8';
      ctx.textAlign = 'center';
      ctx.fillText(labelText, x, y - 110);
      ctx.restore();
    }
  }

  function drawHeartShape(x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.35);
    ctx.bezierCurveTo(-size, -size * 0.4, -size * 0.6, -size * 1.15, 0, -size * 0.45);
    ctx.bezierCurveTo(size * 0.6, -size * 1.15, size, -size * 0.4, 0, size * 0.35);
    ctx.fill();
    ctx.restore();
  }

  function render() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = canvas.clientWidth || window.innerWidth;
    const cssH = canvas.clientHeight || window.innerHeight;
    if (canvas.width !== Math.floor(cssW * dpr) || canvas.height !== Math.floor(cssH * dpr)) {
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
    }

    state.scale = cssH / WORLD_H;
    state.viewportW = cssW / state.scale;

    ctx.save();
    ctx.scale(dpr * state.scale, dpr * state.scale);

    const chapter = window.GameData.CHAPTERS[state.chapterIndex] || window.GameData.CHAPTERS[0];

    // 1. Background & Ambient
    drawBackground(chapter);
    drawAmbient(chapter);

    // Camera transform + subtle screen shake
    let shakeX = 0;
    let shakeY = 0;
    if (state.shakeTime > 0) {
      shakeX = (Math.random() - 0.5) * state.shakeMag * 2;
      shakeY = (Math.random() - 0.5) * state.shakeMag * 2;
    }

    ctx.save();
    ctx.translate(-state.cameraX + shakeX, shakeY);

    // 2. Platforms (wooden cafe tables)
    for (const plat of state.platforms) {
      if (plat.x + plat.w < state.cameraX - 100 || plat.x > state.cameraX + state.viewportW + 100) continue;
      if (!drawPropSprite(2, 1, plat.x + plat.w * 0.5, plat.y + 24, plat.w + 18, 92)) {
        ctx.fillStyle = '#7d4e2d';
        ctx.strokeStyle = '#ffcf70';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(plat.x, plat.y, plat.w, plat.h, 8);
        ctx.fill();
        ctx.stroke();
      }
    }

    // 3. Spilled Coffee Puddles
    for (const p of state.puddles) {
      if (p.x < state.cameraX - 100 || p.x > state.cameraX + state.viewportW + 100) continue;
      if (!drawPropSprite(1, 1, p.x, p.y - 16, 76, 62)) {
        ctx.fillStyle = '#4a2511';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 2, 34, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Goal Archway
    const gx = chapter.goalX;
    if (gx > state.cameraX - 200 && gx < state.cameraX + state.viewportW + 250) {
      // Warm glow behind arch
      const glow = ctx.createRadialGradient(gx, GROUND_Y - 85, 10, gx, GROUND_Y - 85, 125);
      glow.addColorStop(0, 'rgba(255, 207, 112, 0.5)');
      glow.addColorStop(1, 'rgba(255, 207, 112, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(gx, GROUND_Y - 85, 125, 0, Math.PI * 2);
      ctx.fill();

      if (!drawPropSprite(3, 1, gx, GROUND_Y - 82, 175, 185)) {
        ctx.strokeStyle = '#ffcf70';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(gx, GROUND_Y - 60, 62, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
    }

    // 5. İrem Checkpoints
    for (const spot of state.iremSpots) {
      if (spot.x < state.cameraX - 150 || spot.x > state.cameraX + state.viewportW + 150) continue;
      drawIremCharacter(spot.x, spot.y, spot.pose, spot.triggered ? "İrem ☕" : "İrem'in Kahvesi ☕");
    }

    // 6. Collectibles
    const colMap = { coffee: 0, rose: 1, heart: 2, badge: 3 };
    for (const c of state.collectibles) {
      if (c.collected) continue;
      if (c.x < state.cameraX - 80 || c.x > state.cameraX + state.viewportW + 80) continue;
      const bob = Math.sin(c.phase) * 7;
      if (!drawPropSprite(colMap[c.type] || 0, 0, c.x, c.y + bob, 48, 48)) {
        drawHeartShape(c.x, c.y + bob, 14, '#ff6b9d');
      }
    }

    // 7. Seagulls
    for (const g of state.seagulls) {
      if (!g.alive) continue;
      if (g.x < state.cameraX - 120 || g.x > state.cameraX + state.viewportW + 120) continue;
      // Seagull sprite faces left by default; flipX when moving right
      if (!drawPropSprite(0, 1, g.x, g.y, 76, 68, g.dir > 0)) {
        ctx.fillStyle = '#f8f9fa';
        ctx.beginPath();
        ctx.ellipse(g.x, g.y, 24, 14, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 8. Glowing Heart-Tether between Taha & Hilal
    if (state.taha && state.hilal) {
      const dist = Math.hypot(state.taha.x - state.hilal.x, state.taha.y - state.hilal.y);
      if (dist < 180) {
        ctx.save();
        ctx.strokeStyle = state.loveTimer > 0 ? 'rgba(255, 207, 112, 0.7)' : 'rgba(255, 107, 157, 0.42)';
        ctx.lineWidth = state.loveTimer > 0 ? 4 : 2.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(state.taha.x, state.taha.y - 46);
        ctx.lineTo(state.hilal.x, state.hilal.y - 46);
        ctx.stroke();
        ctx.restore();
      }

      // Draw Follower first, then Leader on top
      const follower = getFollower();
      const leader = getLeader();
      drawCharacterSprite(follower, follower.id);
      drawCharacterSprite(leader, leader.id);
    }

    // 9. Summoned İrem & Thrown Coffee Cups
    if (state.summonedIrem) {
      drawIremCharacter(state.summonedIrem.x, state.summonedIrem.y, state.summonedIrem.pose, "Kanka Desteği! ☕");
    }
    for (const cup of state.thrownCoffees) {
      if (!drawPropSprite(0, 0, cup.x, cup.y, 44, 44)) {
        ctx.fillStyle = '#f5b971';
        ctx.beginPath();
        ctx.arc(cup.x, cup.y, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 10. Particles
    for (const p of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      if (p.kind === 'heart') {
        drawHeartShape(p.x, p.y, p.size, p.color);
      } else if (p.kind === 'feather') {
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.vx * 0.01);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.6, p.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 11. Floating Score Popups
    for (const pop of state.popups) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
      ctx.font = '900 16px Fredoka, Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(20, 12, 32, 0.85)';
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    ctx.restore(); // end camera
    ctx.restore(); // end dpr/scale
  }

  // --- Main RAF Loop ---
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // --- Start / Navigation Flows ---
  function beginChapter(index, withIntro = false, keepScore = false) {
    window.GameAudio.init();
    loadChapter(index, keepScore);
    hideAllOverlays();

    if (withIntro) {
      showHUD(false);
      startDialogue(window.GameData.INTRO_DIALOGUE, () => {
        state.mode = 'playing';
        showHUD(true);
        window.GameAudio.startBGM(index);
      });
    } else {
      state.mode = 'playing';
      showHUD(true);
      window.GameAudio.startBGM(index);
    }
  }

  function returnToTitle() {
    window.GameAudio.playClick();
    window.GameAudio.stopBGM();
    state.mode = 'title';
    resetInputs();
    clearToasts();
    showHUD(false);
    hideAllOverlays();
    elTitleOverlay.classList.remove('hidden');
  }

  // --- Event Listeners: Buttons ---
  btnStartGame.addEventListener('click', () => {
    window.GameAudio.playClick();
    beginChapter(0, true, false);
  });

  document.querySelectorAll('.chapter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.GameAudio.playClick();
      const idx = parseInt(btn.getAttribute('data-chapter'), 10) || 0;
      beginChapter(idx, idx === 0, false);
    });
  });

  btnDialogueNext.addEventListener('click', advanceDialogue);
  elDialogueOverlay.addEventListener('click', (e) => {
    if (e.target === elDialogueOverlay) advanceDialogue();
  });

  btnNextChapter.addEventListener('click', () => {
    window.GameAudio.playClick();
    beginChapter(state.chapterIndex + 1, false, true);
  });

  btnReplayAll.addEventListener('click', () => {
    window.GameAudio.playClick();
    beginChapter(0, true, false);
  });

  btnEndingMenu.addEventListener('click', returnToTitle);
  btnGameoverMenu.addEventListener('click', returnToTitle);
  btnMenu.addEventListener('click', returnToTitle);

  btnRetryChapter.addEventListener('click', () => {
    window.GameAudio.playClick();
    beginChapter(state.chapterIndex, false, false);
  });

  btnMute.addEventListener('click', () => {
    window.GameAudio.init();
    const muted = window.GameAudio.toggleMute();
    btnMute.textContent = muted ? '🔇' : '🔊';
  });
  btnMute.textContent = window.GameAudio.muted ? '🔇' : '🔊';

  // --- Keyboard Controls ---
  window.addEventListener('keydown', (e) => {
    if (state.mode === 'dialogue') {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        advanceDialogue();
      }
      return;
    }

    if (state.mode !== 'playing') return;

    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = true;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      if (!input.jumpHeld) input.jumpJustPressed = true;
      input.jumpHeld = true;
    }
    if (e.code === 'KeyX' || e.code === 'KeyK') {
      if (!input.actionHeld) input.actionJustPressed = true;
      input.actionHeld = true;
    }
    if ((e.code === 'KeyE' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) {
      swapLeader();
    }
    if ((e.code === 'KeyQ' || e.code === 'KeyI') && !e.repeat) {
      summonIrem();
    }
    if (e.code === 'KeyF' && !e.repeat) {
      triggerLoveCombo();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = false;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') input.jumpHeld = false;
    if (e.code === 'KeyX' || e.code === 'KeyK') input.actionHeld = false;
  });

  // --- Touch / Pointer Controls ---
  function bindHoldButton(el, onDown, onUp) {
    const start = (e) => {
      e.preventDefault();
      el.classList.add('pressed');
      onDown();
    };
    const end = (e) => {
      e.preventDefault();
      el.classList.remove('pressed');
      onUp();
    };
    el.addEventListener('pointerdown', start);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('pointerleave', end);
  }

  bindHoldButton(ctrlLeft, () => (input.left = true), () => (input.left = false));
  bindHoldButton(ctrlRight, () => (input.right = true), () => (input.right = false));
  bindHoldButton(
    ctrlJump,
    () => {
      input.jumpJustPressed = true;
      input.jumpHeld = true;
    },
    () => (input.jumpHeld = false)
  );
  bindHoldButton(
    ctrlAction,
    () => {
      input.actionJustPressed = true;
      input.actionHeld = true;
    },
    () => (input.actionHeld = false)
  );

  ctrlSwap.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    swapLeader();
  });
  ctrlIrem.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    summonIrem();
  });
  ctrlLove.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    triggerLoveCombo();
  });

  // --- Init ---
  loadAssets();
  loadChapter(0, false);
  requestAnimationFrame(loop);
})();
