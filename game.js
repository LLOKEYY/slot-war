(() => {
  const COLS = 5;
  const ROWS = 3;
  const LINES = 20;
  const BETS = [0.2, 0.4, 0.6, 0.8, 1, 1.6, 2, 4, 8, 10, 20, 40, 80, 100];
  const JP = { mini: 20, minor: 100, major: 500, grand: 2000 };

  const PAYLINES = [
    [1, 1, 1, 1, 1],
    [0, 0, 0, 0, 0],
    [2, 2, 2, 2, 2],
    [0, 1, 2, 1, 0],
    [2, 1, 0, 1, 2],
    [0, 0, 1, 2, 2],
    [2, 2, 1, 0, 0],
    [1, 0, 0, 0, 1],
    [1, 2, 2, 2, 1],
    [0, 1, 1, 1, 0],
    [2, 1, 1, 1, 2],
    [0, 1, 0, 1, 0],
    [2, 1, 2, 1, 2],
    [1, 0, 1, 0, 1],
    [1, 2, 1, 2, 1],
    [0, 0, 2, 0, 0],
    [2, 2, 0, 2, 2],
    [1, 1, 0, 1, 1],
    [1, 1, 2, 1, 1],
    [0, 2, 1, 2, 0],
  ];

  const LINE_COLORS = [
    "#ffe27a", "#ff6b6b", "#7ec8ff", "#9dff8a", "#ff8a3d",
    "#d4a5ff", "#5ce1e6", "#ffd166", "#ef476f", "#06d6a0",
    "#f4a261", "#e9c46a", "#2a9d8f", "#e76f51", "#8ecae6",
    "#ffb4a2", "#bde0fe", "#caffbf", "#fdffb6", "#ffc6ff",
  ];

  const SYMBOLS = {
    wild:    { id: "wild",    name: "Sergeant",  kind: "wild",    img: "assets/wild-sergeant.png",    pays: [0, 0, 0, 25, 100, 500] },
    scatter:   { id: "scatter",   name: "Colonel",   kind: "scatter", img: "assets/scatter-colonel.png",   pays: [0, 0, 0, 2, 10, 50] },
    collector: { id: "collector", name: "Collector", kind: "collect", img: "assets/symbol-collector.png",  pays: [0, 0, 0, 0, 0, 0] },
    coin:      { id: "coin",      name: "Coin",      kind: "coin",    img: "assets/bonus-coin.png",        pays: [0, 0, 0, 0, 0, 0] },
    tank:    { id: "tank",    name: "Tank",      kind: "pic",     img: "assets/symbol-tank.png",      pays: [0, 0, 0, 15, 50, 200] },
    fighter: { id: "fighter", name: "Fighter",   kind: "pic",     img: "assets/symbol-fighter.png",   pays: [0, 0, 0, 12, 40, 150] },
    medal:   { id: "medal",   name: "Medal",     kind: "pic",     img: "assets/symbol-medal.png",     pays: [0, 0, 0, 10, 30, 100] },
    helmet:  { id: "helmet",  name: "Helmet",    kind: "pic",     img: "assets/symbol-helmet.png",    pays: [0, 0, 0, 8, 25, 80] },
    cannon:  { id: "cannon",  name: "Artillery", kind: "pic",     img: "assets/symbol-cannon.png",    pays: [0, 0, 0, 6, 20, 60] },
    A:       { id: "A",       name: "Ace",       kind: "rank",    letter: "A",                        pays: [0, 0, 0, 5, 15, 50] },
    K:       { id: "K",       name: "King",      kind: "rank",    letter: "K",                        pays: [0, 0, 0, 4, 12, 40] },
    Q:       { id: "Q",       name: "Queen",     kind: "rank",    letter: "Q",                        pays: [0, 0, 0, 4, 10, 30] },
    J:       { id: "J",       name: "Jack",      kind: "rank",    letter: "J",                        pays: [0, 0, 0, 3, 8, 25] },
    ten:     { id: "ten",     name: "Ten",       kind: "rank",    letter: "10",                       pays: [0, 0, 0, 3, 8, 20] },
  };

  const WEIGHTS = [
    ["scatter", 5],
    ["wild", 5],
    ["collector", 1],
    ["coin", 10],
    ["tank", 8],
    ["fighter", 9],
    ["medal", 10],
    ["helmet", 12],
    ["cannon", 12],
    ["A", 14],
    ["K", 14],
    ["Q", 16],
    ["J", 16],
    ["ten", 16],
  ];

  const TICKER = [
    "3 COLONELS AWARD THE COIN DROP BONUS",
    "COINS PAY WHEN THE COLLECTOR LANDS",
    "THE SERGEANT IS WILD ON REELS 2–5",
    "FILL THE BOARD DURING COIN DROP FOR THE GRAND",
    "WAR MUSEUM OF THESSALONIKI",
    "20 FIXED PAYLINES · LEFT TO RIGHT",
  ];

  const state = {
    credit: 5000,
    betIndex: 4,
    win: 0,
    grid: null,
    spinning: false,
    bonus: false,
    muted: false,
    autoLeft: 0,
    forceBonus: false,
    forceSteal: false,
    forceCollect: false,
    coinGrid: null,
    nextCoins: null,
  };

  const el = (id) => document.getElementById(id);
  const bet = () => BETS[state.betIndex];
  const lineBet = () => bet() / LINES;
  const fmt = (n) => n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  let audioCtx = null;
  function sfx(kind) {
    if (state.muted) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const t = audioCtx.currentTime;
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.connect(g);
      g.connect(audioCtx.destination);
      const tones = {
        spin:  [180, 0.08, "sawtooth", 0.04],
        stop:  [220, 0.07, "square", 0.05],
        tick:  [640, 0.04, "square", 0.03],
        win:   [523, 0.18, "triangle", 0.07],
        coin:  [880, 0.12, "triangle", 0.08],
        bonus: [392, 0.35, "sawtooth", 0.08],
        big:   [261, 0.4, "triangle", 0.09],
      };
      const [f, d, type, v] = tones[kind] || tones.tick;
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (kind === "win") o.frequency.exponentialRampToValueAtTime(f * 2, t + d);
      if (kind === "bonus") o.frequency.exponentialRampToValueAtTime(f * 2.2, t + d);
      if (kind === "coin") o.frequency.exponentialRampToValueAtTime(1320, t + d);
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.start(t);
      o.stop(t + d + 0.02);
    } catch (_) { /* autoplay / unsupported */ }
  }

  function weightedId(col) {
    const bag = [];
    for (const [id, w] of WEIGHTS) {
      if (id === "wild" && col === 0) continue;
      for (let i = 0; i < w; i++) bag.push(id);
    }
    return pick(bag);
  }

  function generateGrid(forceBonus) {
    const grid = Array.from({ length: COLS }, (_, c) =>
      Array.from({ length: ROWS }, () => weightedId(c))
    );
    if (forceBonus) {
      const spots = [];
      for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) spots.push([c, r]);
      for (let i = spots.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [spots[i], spots[j]] = [spots[j], spots[i]];
      }
      const n = rand(3, 4);
      for (let i = 0; i < n; i++) {
        const [c, r] = spots[i];
        grid[c][r] = "scatter";
      }
    }
    return grid;
  }

  function fillCoins(grid) {
    const coins = Array.from({ length: COLS }, () => Array(ROWS).fill(null));
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS; r++) {
        if (grid[c][r] === "coin") coins[c][r] = pickCoin();
      }
    }
    return coins;
  }

  function findSymbol(grid, id) {
    const pos = [];
    for (let c = 0; c < COLS; c++)
      for (let r = 0; r < ROWS; r++)
        if (grid[c][r] === id) pos.push([c, r]);
    return pos;
  }

  function evalCollect(grid, coinGrid) {
    const collectors = findSymbol(grid, "collector");
    const coins = findSymbol(grid, "coin");
    if (!collectors.length || !coins.length) {
      return { pay: 0, collectors, coins, times: 0 };
    }
    let pay = 0;
    for (const [c, r] of coins) {
      const coin = coinGrid?.[c]?.[r];
      if (coin) pay += coin.mult * bet();
    }
    pay *= collectors.length;
    return { pay, collectors, coins, times: collectors.length };
  }

  function cellH() {
    const sym = document.querySelector(".reel .sym");
    if (sym && sym.offsetHeight) {
      const mb = parseFloat(getComputedStyle(sym).marginBottom) || 0;
      return sym.offsetHeight + mb;
    }
    const styles = getComputedStyle(document.documentElement);
    const cell = parseFloat(styles.getPropertyValue("--cell"));
    const gap = parseFloat(styles.getPropertyValue("--gap"));
    const h = (Number.isFinite(cell) ? cell : 118) + (Number.isFinite(gap) ? gap : 7);
    return h > 0 ? h : 118;
  }

  function stripY(node, y) {
    const v = `translate3d(0, ${y}px, 0)`;
    node.style.transform = v;
    node.style.webkitTransform = v;
  }

  function makeSym(id, coin, drop) {
    const s = SYMBOLS[id];
    const d = document.createElement("div");
    d.className = "sym";
    d.dataset.id = id;
    if (id === "coin") {
      const c = coin || pickCoin();
      d.classList.add("coin-sym");
      if (c.kind !== "cash") d.classList.add("jackpot", c.kind);
      const img = document.createElement("img");
      img.src = "assets/bonus-coin.png";
      img.alt = "Coin";
      img.className = "coin-face";
      const val = document.createElement("div");
      val.className = "coin-val";
      val.textContent = c.kind === "cash" ? fmt(c.mult * bet()) : c.label;
      d.appendChild(img);
      d.appendChild(val);
      return d;
    }
    if (s.kind === "rank") {
      const r = document.createElement("div");
      r.className = "rank";
      r.textContent = s.letter;
      d.appendChild(r);
    } else {
      const img = document.createElement("img");
      img.src = s.img;
      img.alt = s.name;
      d.appendChild(img);
    }
    return d;
  }

  function buildReels() {
    const root = el("reels");
    const svg = el("winLines");
    root.querySelectorAll(".reel").forEach((n) => n.remove());
    state.grid = generateGrid(false);
    state.coinGrid = fillCoins(state.grid);
    for (let c = 0; c < COLS; c++) {
      const reel = document.createElement("div");
      reel.className = "reel";
      const strip = document.createElement("div");
      strip.className = "strip";
      for (let r = 0; r < ROWS; r++) {
        strip.appendChild(makeSym(state.grid[c][r], state.coinGrid[c][r]));
      }
      reel.appendChild(strip);
      root.insertBefore(reel, svg);
    }
  }

  function paintGrid(grid) {
    document.querySelectorAll(".reel").forEach((reel, c) => {
      const strip = reel.querySelector(".strip");
      strip.style.transition = "none";
      strip.style.webkitTransition = "none";
      stripY(strip, 0);
      strip.innerHTML = "";
      (grid[c] || []).forEach((id, r) => strip.appendChild(makeSym(id, state.coinGrid?.[c]?.[r])));
    });
  }

  function setStrip(col, current, pad, result) {
    const reel = document.querySelectorAll(".reel")[col];
    const strip = reel.querySelector(".strip");
    strip.style.transition = "none";
    strip.style.webkitTransition = "none";
    strip.innerHTML = "";
    result.forEach((id, r) => strip.appendChild(makeSym(id, state.nextCoins?.[col]?.[r])));
    pad.forEach((id) => strip.appendChild(makeSym(id)));
    current.forEach((id, r) => strip.appendChild(makeSym(id, state.coinGrid?.[col]?.[r])));
    stripY(strip, -(result.length + pad.length) * cellH());
    void strip.offsetHeight;
    return strip;
  }

  function evalLines(grid) {
    const lineBetVal = lineBet();
    const wins = [];
    for (let i = 0; i < PAYLINES.length; i++) {
      const rows = PAYLINES[i];
      const cells = rows.map((row, col) => grid[col][row]);
      if (cells[0] === "scatter" || cells[0] === "coin" || cells[0] === "collector") continue;
      let target = cells[0] === "wild" ? null : cells[0];
      let count = 0;
      for (const id of cells) {
        if (id === "scatter" || id === "coin" || id === "collector") break;
        if (id === "wild") { count++; continue; }
        if (target === null) target = id;
        if (id === target) count++;
        else break;
      }
      if (!target) target = "wild";
      if (count < 3) continue;
      const pay = SYMBOLS[target].pays[count] * lineBetVal;
      if (pay <= 0) continue;
      const positions = [];
      for (let c = 0; c < count; c++) positions.push([c, rows[c]]);
      wins.push({ line: i, symbol: target, count, pay, positions });
    }
    return wins;
  }

  function scatterCount(grid) {
    const pos = [];
    for (let c = 0; c < COLS; c++)
      for (let r = 0; r < ROWS; r++)
        if (grid[c][r] === "scatter") pos.push([c, r]);
    return pos;
  }

  function scatterPay(n) {
    if (n < 3) return 0;
    return SYMBOLS.scatter.pays[Math.min(n, 5)] * bet();
  }

  function updateMeters() {
    const creditNode = el("credit");
    if (creditNode && creditNode.tagName !== "INPUT") creditNode.textContent = fmt(state.credit);
    el("bet").textContent = fmt(bet());
    el("win").textContent = fmt(state.win);
    el("jpGrand").textContent = fmt(bet() * JP.grand);
    el("jpMajor").textContent = fmt(bet() * JP.major);
    el("jpMinor").textContent = fmt(bet() * JP.minor);
    el("jpMini").textContent = fmt(bet() * JP.mini);
  }

  function parseCredit(raw) {
    const n = Number(String(raw).replace(/,/g, "").trim());
    if (!Number.isFinite(n)) return null;
    return Math.max(0, Math.min(99999999, Math.round(n * 100) / 100));
  }

  function beginCreditEdit() {
    const box = el("credit");
    if (!box || box.tagName === "INPUT") return;
    const input = document.createElement("input");
    input.id = "credit";
    input.className = "credit-edit";
    input.type = "text";
    input.inputMode = "decimal";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.setAttribute("aria-label", "Credit");
    input.value = String(state.credit);
    box.replaceWith(input);
    input.focus();
    input.select();
    let closed = false;
    const finish = (commit) => {
      if (closed) return;
      closed = true;
      const next = document.createElement("b");
      next.id = "credit";
      input.replaceWith(next);
      if (commit) {
        const n = parseCredit(input.value);
        if (n !== null) {
          state.credit = n;
          setMessage(`CREDIT SET TO ${fmt(n)}`);
          sfx("tick");
        }
      }
      updateMeters();
    };
    input.addEventListener("blur", () => finish(true));
    input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        input.blur();
      } else if (e.key === "Escape") {
        e.preventDefault();
        finish(false);
      }
    });
  }

  function setMessage(text) {
    el("message").textContent = text;
  }

  function clearWins() {
    document.querySelectorAll(".sym.win, .sym.scatter-pulse").forEach((n) => {
      n.classList.remove("win", "scatter-pulse");
    });
    el("winLines").innerHTML = "";
  }

  function cellCenter(col, row) {
    const reels = el("reels");
    const reel = document.querySelectorAll(".reel")[col];
    const sym = reel.querySelectorAll(".sym")[row];
    const a = reels.getBoundingClientRect();
    const b = sym.getBoundingClientRect();
    return { x: b.left - a.left + b.width / 2, y: b.top - a.top + b.height / 2 };
  }

  function drawLine(win) {
    const svg = el("winLines");
    svg.innerHTML = "";
    const color = LINE_COLORS[win.line % LINE_COLORS.length];
    const pts = win.positions.map(([c, r]) => cellCenter(c, r));
    const d = pts.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    path.setAttribute("stroke", color);
    svg.appendChild(path);
  }

  function highlight(positions) {
    document.querySelectorAll(".sym.win").forEach((n) => n.classList.remove("win"));
    for (const [c, r] of positions) {
      const reel = document.querySelectorAll(".reel")[c];
      const sym = reel.querySelectorAll(".sym")[r];
      if (sym) sym.classList.add("win");
    }
  }

  function countUp(from, to, ms, fn) {
    return new Promise((resolve) => {
      const t0 = performance.now();
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        fn(to);
        resolve();
      };
      const step = (now) => {
        if (done) return;
        const k = Math.max(0, Math.min(1, (now - t0) / Math.max(1, ms)));
        const eased = 1 - Math.pow(1 - k, 3);
        fn(from + (to - from) * eased);
        if (k < 1) requestAnimationFrame(step);
        else finish();
      };
      requestAnimationFrame(step);
      setTimeout(finish, ms + 80);
    });
  }

  function rain(n = 18) {
    const box = el("coinRain");
    for (let i = 0; i < n; i++) {
      const c = document.createElement("div");
      c.className = "rain-coin";
      c.style.left = `${Math.random() * 100}%`;
      c.style.animationDelay = `${Math.random() * 0.6}s`;
      c.style.animationDuration = `${1.2 + Math.random()}s`;
      box.appendChild(c);
      setTimeout(() => c.remove(), 2200);
    }
  }

  async function showSplash(label, amount) {
    const splash = el("winSplash");
    el("splashKicker").textContent = label;
    splash.classList.remove("hidden");
    sfx("big");
    rain(24);
    await countUp(0, amount, 900, (v) => {
      el("splashAmount").textContent = fmt(v);
    });
    await wait(700);
    splash.classList.add("hidden");
  }

  async function presentWins(lineWins, scatPay, scatPos, collect) {
    const total = lineWins.reduce((s, w) => s + w.pay, 0) + scatPay + (collect?.pay || 0);
    if (total <= 0) {
      setMessage("NO WIN — TRY AGAIN");
      return total;
    }
    state.win = total;
    state.credit += total;
    const ratio = total / bet();
    if (ratio >= 50) await showSplash("MEGA WIN", total);
    else if (ratio >= 20) await showSplash("SUPER WIN", total);
    else if (ratio >= 8) await showSplash("BIG WIN", total);

    await countUp(0, total, 500, (v) => {
      el("win").textContent = fmt(v);
      el("credit").textContent = fmt(state.credit - total + v);
    });
    updateMeters();
    sfx("win");

    if (collect?.pay) {
      highlight([...collect.collectors, ...collect.coins]);
      const collectorNodes = collect.collectors.map(([c, r]) =>
        document.querySelectorAll(".reel")[c].querySelectorAll(".sym")[r]
      );
      const coinNodes = collect.coins.map(([c, r]) =>
        document.querySelectorAll(".reel")[c].querySelectorAll(".sym")[r]
      );
      collectorNodes.forEach((sym) => {
        if (sym) sym.classList.add("scatter-pulse", "collecting");
      });
      const extra = collect.times > 1 ? ` ×${collect.times} COLLECTORS` : "";
      setMessage(`COLLECTOR GATHERS ${collect.coins.length} COIN${collect.coins.length > 1 ? "S" : ""}${extra} · ${fmt(collect.pay)}`);
      sfx("coin");
      rain(8);
      await flyCoinsToCollectors(coinNodes, collectorNodes);
      collectorNodes.forEach((sym) => {
        if (sym) sym.classList.remove("collecting");
      });
    }

    if (scatPos.length >= 3) {
      highlight(scatPos);
      scatPos.forEach(([c, r]) => {
        const sym = document.querySelectorAll(".reel")[c].querySelectorAll(".sym")[r];
        sym.classList.add("scatter-pulse");
      });
      setMessage(`${scatPos.length} COLONELS · SCATTER PAYS ${fmt(scatPay)}`);
      await wait(900);
    }

    if (lineWins.length) {
      const allPos = [];
      el("winLines").innerHTML = "";
      for (const w of lineWins) {
        allPos.push(...w.positions);
        const color = LINE_COLORS[w.line % LINE_COLORS.length];
        const pts = w.positions.map(([c, r]) => cellCenter(c, r));
        const d = pts.map((p, i) => `${i ? "L" : "M"}${p.x},${p.y}`).join(" ");
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", d);
        path.setAttribute("stroke", color);
        el("winLines").appendChild(path);
      }
      highlight(allPos);
      const linePay = lineWins.reduce((s, w) => s + w.pay, 0);
      setMessage(
        lineWins.length === 1
          ? `LINE ${lineWins[0].line + 1} · ${lineWins[0].count}× ${SYMBOLS[lineWins[0].symbol].name.toUpperCase()} · ${fmt(linePay)}`
          : `${lineWins.length} LINES · ${fmt(linePay)}`
      );
    }
    return total;
  }

  function spinStrip(col, result, duration) {
    return new Promise((resolve) => {
      const n = Math.max(14, Math.round(duration / 26));
      const pad = Array.from({ length: n }, () => weightedId(col));
      const current = state.grid[col].slice();
      const strip = setStrip(col, current, pad, result);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          strip.style.transition = `transform ${duration}ms cubic-bezier(0.08, 0.72, 0.18, 1)`;
          strip.style.webkitTransition = `transform ${duration}ms cubic-bezier(0.08, 0.72, 0.18, 1)`;
          stripY(strip, 0);
        });
      });
      setTimeout(() => {
        strip.style.transition = "none";
        strip.style.webkitTransition = "none";
        strip.innerHTML = "";
        result.forEach((id, r) => {
          strip.appendChild(makeSym(id, state.nextCoins?.[col]?.[r], id === "coin"));
        });
        stripY(strip, 0);
        sfx("stop");
        resolve();
      }, duration + 20);
    });
  }

  async function spinReels(grid) {
    clearWins();
    const reels = document.querySelectorAll(".reel");
    let scatters = 0;
    const jobs = [];
    for (let c = 0; c < COLS; c++) {
      const anticipate = scatters >= 2;
      if (anticipate) reels[c].classList.add("anticipate");
      const dur = 1200 + c * 240 + (anticipate ? 1100 : 0);
      jobs.push(spinStrip(c, grid[c], dur).then(() => {
        reels[c].classList.remove("anticipate");
      }));
      scatters += grid[c].filter((id) => id === "scatter").length;
    }
    await Promise.all(jobs);
    state.grid = grid;
  }

  function pickCoin() {
    const r = Math.random();
    if (r < 0.03) {
      const jr = Math.random();
      if (jr < 0.82) return { kind: "mini", label: "MINI", mult: JP.mini };
      if (jr < 0.97) return { kind: "minor", label: "MINOR", mult: JP.minor };
      return { kind: "major", label: "MAJOR", mult: JP.major };
    }
    const table = [
      [0.22, 0.5], [0.18, 1], [0.14, 1.5], [0.12, 2], [0.1, 3],
      [0.08, 5], [0.06, 8], [0.05, 10], [0.03, 15], [0.015, 25], [0.005, 50],
    ];
    let x = Math.random();
    for (const [p, m] of table) {
      if (x < p) return { kind: "cash", label: `${m}×`, mult: m };
      x -= p;
    }
    return { kind: "cash", label: "1×", mult: 1 };
  }

  function renderBonusCell(cell, coin, drop) {
    cell.className = "bcell";
    cell.innerHTML = "";
    if (!coin) {
      cell.classList.add("empty");
      return;
    }
    cell.classList.add("coin");
    if (coin.kind !== "cash") cell.classList.add("jackpot", coin.kind);
    const img = document.createElement("img");
    img.src = "assets/bonus-coin.png";
    img.alt = "coin";
    const val = document.createElement("div");
    val.className = "coin-val";
    val.textContent = coin.kind === "cash" ? fmt(coin.mult * bet()) : coin.label;
    cell.appendChild(img);
    cell.appendChild(val);
    if (drop) sfx("coin");
  }

  function bonusDropFace(result) {
    const d = document.createElement("div");
    d.className = "bdrop";
    if (result.kind === "empty") {
      d.classList.add("empty");
      return d;
    }
    if (result.kind === "coin") {
      d.classList.add("coin");
      if (result.coin.kind !== "cash") d.classList.add("jackpot", result.coin.kind);
      const img = document.createElement("img");
      img.src = "assets/bonus-coin.png";
      img.alt = "coin";
      const val = document.createElement("div");
      val.className = "coin-val";
      val.textContent = result.coin.kind === "cash" ? fmt(result.coin.mult * bet()) : result.coin.label;
      d.appendChild(img);
      d.appendChild(val);
      return d;
    }
    d.classList.add("guest", result.kind);
    const img = document.createElement("img");
    img.src = result.kind === "evil" ? "assets/symbol-parathiroglou.png" : "assets/symbol-collector.png";
    img.alt = result.kind;
    d.appendChild(img);
    return d;
  }

  function applyBonusResult(cell, result) {
    if (result.kind === "coin") renderBonusCell(cell, result.coin, true);
    else if (result.kind === "empty") renderBonusCell(cell, null, false);
    else renderBonusGuest(cell, result.kind, false);
  }

  function spinBonusCell(cell, result, duration) {
    return new Promise((resolve) => {
      const h = cell.offsetHeight || parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--cell")) || 126;
      const n = Math.max(12, Math.round(duration / 28));
      const strip = document.createElement("div");
      strip.className = "bstrip";
      strip.appendChild(bonusDropFace(result));
      for (let i = 0; i < n; i++) {
        strip.appendChild(Math.random() < 0.78
          ? bonusDropFace({ kind: "coin", coin: pickCoin() })
          : bonusDropFace({ kind: "empty" }));
      }
      strip.appendChild(bonusDropFace({ kind: "empty" }));
      [...strip.children].forEach((face) => { face.style.height = `${h}px`; });
      cell.className = "bcell spinning";
      cell.innerHTML = "";
      cell.appendChild(strip);
      strip.style.transition = "none";
      strip.style.webkitTransition = "none";
      const start = -(1 + n) * h;
      strip.style.transform = `translate3d(0, ${start}px, 0)`;
      strip.style.webkitTransform = `translate3d(0, ${start}px, 0)`;
      void strip.offsetHeight;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const t = `transform ${duration}ms cubic-bezier(0.08, 0.72, 0.18, 1)`;
          strip.style.transition = t;
          strip.style.webkitTransition = t;
          strip.style.transform = "translate3d(0, 0, 0)";
          strip.style.webkitTransform = "translate3d(0, 0, 0)";
        });
      });
      setTimeout(() => {
        applyBonusResult(cell, result);
        resolve();
      }, duration + 20);
    });
  }

  async function spinBonusSpots(spots, results, cells) {
    sfx("spin");
    const byCol = Array.from({ length: COLS }, () => []);
    spots.forEach((spot, i) => byCol[spot[0]].push({ spot, result: results[i] }));
    await Promise.all(byCol.map((items, c) => {
      if (!items.length) return Promise.resolve();
      const dur = 1100 + c * 220;
      return Promise.all(items.map(({ spot, result }) =>
        spinBonusCell(cells[spot[0]][spot[1]], result, dur)
      )).then(() => sfx("stop"));
    }));
  }

  function setLamps(n) {
    const box = el("lamps");
    box.innerHTML = "";
    for (let i = 0; i < 3; i++) {
      const l = document.createElement("div");
      l.className = "lamp" + (i < n ? " on" : "");
      box.appendChild(l);
    }
  }

  async function showBigPapaIntro(n) {
    const box = el("bonusIntro");
    el("introSub").textContent = `${n} COLONELS`;
    box.classList.remove("run");
    box.classList.remove("hidden");
    sfx("bonus");
    await wait(700);
    void box.offsetHeight;
    box.classList.add("run");
    rain(28);
    await wait(3400);
    box.classList.add("hidden");
    box.classList.remove("run");
    await wait(900);
  }

  async function showBonusOutro(total) {
    const box = el("bonusOutro");
    el("outroAmount").textContent = fmt(0);
    box.classList.remove("run");
    box.classList.remove("hidden");
    await wait(600);
    void box.offsetHeight;
    box.classList.add("run");
    sfx("big");
    rain(40);
    await countUp(0, total, 2200, (v) => {
      el("outroAmount").textContent = fmt(v);
    });
    sfx("win");
    rain(18);
    await wait(2000);
    box.classList.add("hidden");
    box.classList.remove("run");
    await wait(900);
  }

  function nodeCenter(node) {
    const r = node.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  }

  function makeCoinFlyer(src, from) {
    const fly = document.createElement("div");
    fly.className = "coin-fly";
    fly.style.left = `${from.x - from.w / 2}px`;
    fly.style.top = `${from.y - from.h / 2}px`;
    fly.style.width = `${from.w}px`;
    fly.style.height = `${from.h}px`;
    const img = document.createElement("img");
    img.src = "assets/fly-coin.png";
    img.alt = "";
    fly.appendChild(img);
    const srcVal = src.querySelector(".coin-val");
    if (srcVal) {
      const val = document.createElement("div");
      val.className = "coin-fly-val";
      val.textContent = srcVal.textContent;
      val.style.fontSize = `${Math.max(11, Math.round(from.w * 0.16))}px`;
      fly.appendChild(val);
    }
    return fly;
  }

  async function flyCoinsToCollectors(coinNodes, collectorNodes) {
    const coins = [...coinNodes].filter(Boolean);
    const collectors = [...collectorNodes].filter(Boolean);
    if (!coins.length || !collectors.length) return;

    const layer = el("coinFlight");
    layer.innerHTML = "";
    coins.forEach((n) => n.classList.add("draining"));

    const origins = coins.map(nodeCenter);
    const targets = collectors.map(nodeCenter);
    const order = origins
      .map((o, i) => ({
        i,
        d: Math.min(...targets.map((t) => Math.hypot(t.x - o.x, t.y - o.y))),
      }))
      .sort((a, b) => a.d - b.d);

    const jobs = [];
    order.forEach(({ i }, launch) => {
      const from = origins[i];
      targets.forEach((to, ti) => {
        const fly = makeCoinFlyer(coins[i], from);
        layer.appendChild(fly);
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const dist = Math.hypot(dx, dy) || 1;
        const arc = Math.min(96, 16 + dist * 0.24);
        const side = ((i + ti) % 2 === 0 ? 1 : -1);
        const mx = dx * 0.45 + (-dy / dist) * arc * side;
        const my = dy * 0.38 + (dx / dist) * arc * side - 26;
        const spin = side * (130 + (i % 6) * 26);
        const delay = launch * 70 + ti * 90;
        const dur = 980 + Math.min(220, dist * 0.15);
        const anim = fly.animate(
          [
            { transform: "translate(0, 0) scale(1) rotate(0deg)", opacity: 1, offset: 0 },
            { transform: `translate(${dx * 0.12}px, ${dy * 0.08 - 18}px) scale(1.08) rotate(${spin * 0.12}deg)`, opacity: 1, offset: 0.16 },
            { transform: `translate(${mx}px, ${my}px) scale(1.16) rotate(${spin * 0.5}deg)`, opacity: 1, offset: 0.52 },
            { transform: `translate(${dx * 0.88}px, ${dy * 0.88}px) scale(0.62) rotate(${spin * 0.88}deg)`, opacity: 1, offset: 0.8 },
            { transform: `translate(${dx}px, ${dy}px) scale(0.12) rotate(${spin}deg)`, opacity: 0.85, offset: 0.94 },
            { transform: `translate(${dx}px, ${dy}px) scale(0.04) rotate(${spin * 1.08}deg)`, opacity: 0, offset: 1 },
          ],
          { duration: dur, delay, easing: "cubic-bezier(0.33, 0.08, 0.25, 1)", fill: "forwards" }
        );
        jobs.push(anim.finished.then(() => fly.remove()).catch(() => fly.remove()));
      });
    });

    const firstArrive = 980 * 0.78;
    wait(firstArrive).then(() => {
      collectors.forEach((n) => n.classList.add("collect-gulp"));
      sfx("coin");
    });

    await Promise.all(jobs);
    coins.forEach((n) => n.classList.remove("draining"));
    collectors.forEach((n) => n.classList.remove("collect-gulp"));
    layer.innerHTML = "";
  }

  function renderBonusGuest(cell, kind, slam = true) {
    cell.className = "bcell guest " + kind;
    cell.innerHTML = "";
    const img = document.createElement("img");
    img.src = kind === "evil" ? "assets/symbol-parathiroglou.png" : "assets/symbol-collector.png";
    img.alt = kind;
    cell.appendChild(img);
    if (kind === "evil") {
      const b = document.createElement("div");
      b.className = "badge evil";
      b.textContent = "STEAL";
      cell.appendChild(b);
    }
    if (kind === "collector") {
      if (slam) cell.classList.add("collector-in");
      const ring = document.createElement("div");
      ring.className = "collect-ring";
      cell.appendChild(ring);
    }
  }

  function boardCoinPay(coins) {
    let pay = 0;
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS; r++) {
        const coin = coins[c][r];
        if (coin) pay += coin.mult * bet();
      }
    }
    return pay;
  }

  async function showStealSplash() {
    const box = el("stealSplash");
    box.classList.remove("run");
    box.classList.remove("hidden");
    await wait(500);
    void box.offsetHeight;
    box.classList.add("run");
    sfx("bonus");
    rain(40);
    await wait(3200);
    box.classList.add("hidden");
    box.classList.remove("run");
    await wait(900);
  }

  async function leaveBonus(board) {
    el("reels").classList.remove("dim");
    board.classList.add("hidden");
    el("respinHud").classList.add("hidden");
    document.body.classList.remove("papa-bonus");
    await wait(900);
    paintGrid(state.grid);
    clearWins();
    state.bonus = false;
  }

  async function coinDropBonus(scatPos) {
    state.bonus = true;
    document.body.classList.add("papa-bonus");

    const board = el("bonusBoard");
    board.innerHTML = "";
    board.classList.remove("hidden");
    el("respinHud").classList.remove("hidden");

    const coins = Array.from({ length: COLS }, () => Array(ROWS).fill(null));
    const cells = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = document.createElement("div");
        cell.className = "bcell empty";
        board.appendChild(cell);
        if (!cells[c]) cells[c] = [];
        cells[c][r] = cell;
      }
    }

    const intro = showBigPapaIntro(scatPos.length);
    await wait(600);
    el("reels").classList.add("dim");
    await intro;

    const firstDrop = scatPos.map(([c, r]) => {
      coins[c][r] = pickCoin();
      return { kind: "coin", coin: coins[c][r] };
    });
    await spinBonusSpots(scatPos, firstDrop, cells);

    let respins = 3;
    setLamps(respins);
    setMessage("COIN DROP · NEW COINS RESET RESPINS TO 3");

    const LAND = 0.11;
    const COLLECT_P = 0.012;
    const EVIL_P = 0.0035;
    let cancelled = false;
    let stealArmed = state.forceSteal;
    let collectArmed = state.forceCollect;
    state.forceSteal = false;
    state.forceCollect = false;

    while (respins > 0 && !cancelled) {
      const empty = [];
      for (let c = 0; c < COLS; c++)
        for (let r = 0; r < ROWS; r++)
          if (!coins[c][r]) empty.push([c, r]);
      if (!empty.length) break;

      empty.forEach(([c, r]) => {
        cells[c][r].className = "bcell spinning";
      });

      let landed = 0;
      const collectors = [];
      let evilSpot = null;
      let forcedEvil = null;
      let forcedCollector = null;
      if (stealArmed && empty.length) {
        forcedEvil = pick(empty);
        stealArmed = false;
      } else if (collectArmed && empty.length) {
        forcedCollector = pick(empty);
        collectArmed = false;
      }
      const results = empty.map(([c, r]) => {
        if (forcedEvil && forcedEvil[0] === c && forcedEvil[1] === r) {
          evilSpot = [c, r];
          return { kind: "evil" };
        }
        if (forcedCollector && forcedCollector[0] === c && forcedCollector[1] === r) {
          collectors.push([c, r]);
          return { kind: "collector" };
        }
        const roll = Math.random();
        if (roll < EVIL_P) {
          evilSpot = [c, r];
          return { kind: "evil" };
        }
        if (roll < EVIL_P + COLLECT_P) {
          collectors.push([c, r]);
          return { kind: "collector" };
        }
        if (roll < EVIL_P + COLLECT_P + LAND) {
          coins[c][r] = pickCoin();
          landed++;
          return { kind: "coin", coin: coins[c][r] };
        }
        return { kind: "empty" };
      });
      await spinBonusSpots(empty, results, cells);

      if (evilSpot) {
        cancelled = true;
        setMessage("PARATHYROGLOU HAS STOLEN YOUR COINS!");
        await wait(800);
        await showStealSplash();
        break;
      }

      if (collectors.length) {
        setMessage("COLLECTOR!");
        sfx("win");
        await wait(850);
        const collectorNodes = collectors.map(([c, r]) => cells[c][r]);
        collectorNodes.forEach((cell) => {
          cell.classList.add("collecting");
          const flash = document.createElement("div");
          flash.className = "collect-flash";
          cell.appendChild(flash);
        });
        const coinNodes = document.querySelectorAll(".bcell.coin");
        const grab = boardCoinPay(coins) * collectors.length;
        if (grab > 0) {
          setMessage(`COLLECTOR GRABS ${fmt(grab)}`);
          await flyCoinsToCollectors(coinNodes, collectorNodes);
          state.win += grab;
          state.credit += grab;
          updateMeters();
          el("win").textContent = fmt(state.win);
          sfx("coin");
        } else {
          setMessage("COLLECTOR — NO COINS TO GRAB");
          await wait(700);
        }
        collectorNodes.forEach((cell) => cell.classList.remove("collecting"));
        collectors.forEach(([c, r]) => renderBonusCell(cells[c][r], null, false));
      }

      if (landed > 0) {
        respins = 3;
        setMessage(`${landed} NEW COIN${landed > 1 ? "S" : ""} · RESPINS RESET`);
      } else {
        respins--;
        setMessage(respins ? `${respins} RESPIN${respins === 1 ? "" : "S"} LEFT` : "COLLECTING COINS…");
      }
      setLamps(respins);
      await wait(700);
    }

    if (cancelled) {
      setMessage("PARATHYROGLOU HAS STOLEN YOUR COINS!");
      await leaveBonus(board);
      return;
    }

    let filled = 0;
    let total = 0;
    const collected = [];
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS; r++) {
        const coin = coins[c][r];
        if (!coin) continue;
        filled++;
        collected.push({ c, r, coin });
      }
    }

    const gotGrand = filled === 15;
    if (gotGrand) {
      document.querySelectorAll(".bcell.coin").forEach((n) => n.classList.add("grand-glow"));
      await showSplash("GRAND JACKPOT", bet() * JP.grand);
      total += bet() * JP.grand;
    }

    for (const item of collected) {
      cells[item.c][item.r].classList.add("grand-glow");
      const add = item.coin.mult * bet();
      total += add;
      sfx("coin");
      setMessage(`${item.coin.kind === "cash" ? "COIN" : item.coin.label} · ${fmt(add)}`);
      await wait(280);
    }

    state.win += total;
    state.credit += total;
    await countUp(state.win - total, state.win, 600, (v) => {
      el("win").textContent = fmt(v);
    });
    updateMeters();
    setMessage(`BIG PAPA BONUS PAID ${fmt(total)}`);
    await showBonusOutro(total);
    await leaveBonus(board);
  }

  function busy(on) {
    state.spinning = on;
    el("btnSpin").disabled = on;
    el("btnSpin").classList.toggle("busy", on);
    el("betUp").disabled = on;
    el("betDown").disabled = on;
  }

  async function doSpin() {
    if (state.spinning || state.bonus) return;
    if (state.credit < bet()) {
      setMessage("NOT ENOUGH CREDIT — LOWER THE BET");
      return;
    }
    busy(true);
    state.credit -= bet();
    state.win = 0;
    updateMeters();
    setMessage("GOOD LUCK");
    sfx("spin");

    const grid = generateGrid(state.forceBonus);
    state.forceBonus = false;
    state.nextCoins = fillCoins(grid);
    await spinReels(grid);
    state.coinGrid = state.nextCoins;

    const lines = evalLines(grid);
    const scatPos = scatterCount(grid);
    const scatPay = scatterPay(scatPos.length);
    const collect = evalCollect(grid, state.coinGrid);
    await presentWins(lines, scatPay, scatPos, collect);

    if (scatPos.length >= 3) await coinDropBonus(scatPos);

    if (state.win <= 0) updateMeters();
    busy(false);

    if (state.autoLeft > 0) {
      state.autoLeft--;
      el("btnAuto").textContent = state.autoLeft ? `AUTO ${state.autoLeft}` : "AUTO";
      el("btnAuto").classList.toggle("active", state.autoLeft > 0);
      if (state.autoLeft > 0) {
        await wait(350);
        doSpin();
      }
    }
  }

  function changeBet(dir) {
    if (state.spinning) return;
    state.betIndex = Math.max(0, Math.min(BETS.length - 1, state.betIndex + dir));
    updateMeters();
    sfx("tick");
  }

  function buildPaytable() {
    const specials = el("paySpecials");
    const grid = el("payGrid");
    specials.innerHTML = "";
    grid.innerHTML = "";

    const special = [SYMBOLS.scatter, SYMBOLS.wild, SYMBOLS.collector, SYMBOLS.coin];
    special.forEach((s) => {
      const card = document.createElement("div");
      card.className = "pay-card";
      const copy = {
        scatter: "3+ anywhere trigger Coin Drop. Scatter also pays 2× / 10× / 50× total bet for 3 / 4 / 5.",
        wild: "Substitutes for every symbol except Colonel, Collector, and Coins. Does not land on reel 1.",
        collect: "Collects every coin on the reels. Extra Collectors multiply the total.",
        coin: "Cash prizes and jackpot stars. Pays only when a Collector lands on the same spin.",
      };
      card.innerHTML = `
        <img src="${s.img}" alt="${s.name}" />
        <div>
          <h4>${s.name.toUpperCase()} · ${s.kind === "collect" ? "COLLECT" : s.kind.toUpperCase()}</h4>
          <p>${copy[s.kind]}</p>
        </div>`;
      specials.appendChild(card);
    });

    Object.values(SYMBOLS).forEach((s) => {
      if (s.kind === "wild" || s.kind === "scatter" || s.kind === "collect" || s.kind === "coin") return;
      const card = document.createElement("div");
      card.className = "pay-card";
      const art = s.img
        ? `<img src="${s.img}" alt="${s.name}" />`
        : `<div class="rank-mini">${s.letter}</div>`;
      card.innerHTML = `${art}<div><h4>${s.name.toUpperCase()}</h4>
        <ul>
          <li>5 = ${s.pays[5]}× line · ${fmt(s.pays[5] * lineBet())}</li>
          <li>4 = ${s.pays[4]}× line · ${fmt(s.pays[4] * lineBet())}</li>
          <li>3 = ${s.pays[3]}× line · ${fmt(s.pays[3] * lineBet())}</li>
        </ul></div>`;
      grid.appendChild(card);
    });
  }

  function fit() {
    const w = Math.round(window.visualViewport?.width || document.documentElement.clientWidth || window.innerWidth);
    const h = Math.round(window.visualViewport?.height || document.documentElement.clientHeight || window.innerHeight);
    const phone = w <= 900;
    document.body.classList.toggle("phone", phone);
    const stage = el("stage");
    const root = document.documentElement.style;
    if (phone) {
      const landscape = w > h;
      const gap = 4;
      const size = landscape
        ? Math.max(44, Math.floor((h - 90) / 3.4))
        : Math.max(48, Math.min(
            Math.floor((w - 56) / 5),
            Math.floor((h - 390) / 3.15)
          ));
      root.setProperty("--reel-w", `${size}px`);
      root.setProperty("--cell", `${size}px`);
      root.setProperty("--gap", `${gap}px`);
      stage.style.transform = "none";
      stage.style.webkitTransform = "none";
      stage.style.width = "";
      stage.style.height = "";
      stage.style.margin = "";
      stage.style.left = "";
      stage.style.top = "";
      return;
    }
    root.removeProperty("--reel-w");
    root.removeProperty("--cell");
    root.removeProperty("--gap");
    stage.style.left = "50%";
    stage.style.top = "50%";
    stage.style.width = "1280px";
    stage.style.height = "800px";
    stage.style.margin = "-400px 0 0 -640px";
    const s = Math.min(w / 1280, h / 800);
    stage.style.transform = `scale(${s})`;
    stage.style.webkitTransform = `scale(${s})`;
  }

  async function preload() {
    const urls = [
      "assets/bg-museum.jpg",
      "assets/bg-papa.jpg",
      "assets/bg-papa-mobile.jpg",
      "assets/scatter-colonel.png",
      "assets/papa-colonel.jpg",
      "assets/wild-sergeant.png",
      "assets/symbol-tank.png",
      "assets/symbol-fighter.png",
      "assets/symbol-medal.png",
      "assets/symbol-helmet.png",
      "assets/symbol-cannon.png",
      "assets/bonus-coin.png",
      "assets/fly-coin.png",
      "assets/symbol-collector.png",
      "assets/symbol-parathiroglou.png",
      "assets/parathiroglou-steal.jpg",
    ];
    let done = 0;
    await Promise.all(urls.map((src) => new Promise((res) => {
      const img = new Image();
      img.onload = img.onerror = () => {
        done++;
        el("loaderFill").style.width = `${(done / urls.length) * 100}%`;
        res();
      };
      img.src = src;
    })));
    await wait(280);
    el("loader").classList.add("done");
  }

  function bind() {
    el("btnSpin").addEventListener("click", doSpin);
    el("betUp").addEventListener("click", () => changeBet(1));
    el("betDown").addEventListener("click", () => changeBet(-1));
    el("btnMute").addEventListener("click", () => {
      state.muted = !state.muted;
      el("btnMute").classList.toggle("active", state.muted);
      el("btnMute").textContent = state.muted ? "♫" : "♪";
    });
    el("btnMenu").addEventListener("click", () => {
      buildPaytable();
      el("overlay").classList.remove("hidden");
    });
    el("closePaytable").addEventListener("click", () => el("overlay").classList.add("hidden"));
    el("overlay").addEventListener("click", (e) => {
      if (e.target.id === "overlay") el("overlay").classList.add("hidden");
    });
    el("btnAuto").addEventListener("click", () => {
      if (state.autoLeft > 0) {
        state.autoLeft = 0;
        el("btnAuto").textContent = "AUTO";
        el("btnAuto").classList.remove("active");
        return;
      }
      if (state.spinning) return;
      el("autoPanel").classList.remove("hidden");
    });
    el("autoCancel").addEventListener("click", () => el("autoPanel").classList.add("hidden"));
    el("autoPanel").addEventListener("click", (e) => {
      if (e.target.id === "autoPanel") el("autoPanel").classList.add("hidden");
    });
    document.querySelectorAll("[data-auto]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.autoLeft = Number(btn.dataset.auto);
        el("autoPanel").classList.add("hidden");
        el("btnAuto").textContent = `AUTO ${state.autoLeft}`;
        el("btnAuto").classList.add("active");
        doSpin();
      });
    });

    window.addEventListener("keydown", (e) => {
      if (e.target.closest("input")) return;
      if (e.code === "Space") {
        e.preventDefault();
        doSpin();
      } else if (e.code === "ArrowUp") changeBet(1);
      else if (e.code === "ArrowDown") changeBet(-1);
      else if (e.key === "i" || e.key === "I") {
        buildPaytable();
        el("overlay").classList.toggle("hidden");
      } else if (e.key === "m" || e.key === "M") el("btnMute").click();
    });

    el("creditMeter").addEventListener("click", beginCreditEdit);

    let taps = 0;
    document.querySelector(".title h1").addEventListener("click", () => {
      taps++;
      if (taps >= 5) {
        state.forceBonus = true;
        setMessage("COLONEL IS WATCHING — NEXT SPIN DROPS COINS");
        taps = 0;
      }
    });

    let stealTaps = 0;
    document.querySelector(".jp-mini").addEventListener("click", () => {
      stealTaps++;
      if (stealTaps >= 5) {
        state.forceBonus = true;
        state.forceSteal = true;
        setMessage("PARATHYROGLOU IS WAITING — NEXT SPIN");
        stealTaps = 0;
      }
    });

    window.addEventListener("resize", fit);
    window.addEventListener("orientationchange", fit);
    window.visualViewport?.addEventListener("resize", fit);
  }

  let tick = 0;
  setInterval(() => {
    tick = (tick + 1) % TICKER.length;
    el("ticker").textContent = TICKER[tick];
  }, 4200);

  const params = new URLSearchParams(location.search);
  if (params.has("bonus")) state.forceBonus = true;
  if (params.has("steal")) {
    state.forceBonus = true;
    state.forceSteal = true;
  }
  if (params.has("collect")) {
    state.forceBonus = true;
    state.forceCollect = true;
  }
  if (params.has("credit")) {
    const n = parseCredit(params.get("credit"));
    if (n !== null) state.credit = n;
  }

  updateMeters();
  bind();
  fit();
  buildReels();
  preload();
})();
