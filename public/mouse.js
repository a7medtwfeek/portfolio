/*!
 * mouse.js (Precision Figma-Swarm Edition):
 * Every cursor physically locks pixel-for-pixel onto the exact corner, caret, pen point,
 * or duplicate handle of the element it is drawing — ZERO random wandering, ZERO detached boxes.
 * Smooth smart-scrolls down the entire website as each row finishes.
 */
(() => {
  'use strict';
  const me = document.currentScript, opt = (me && me.dataset) || {};
  const query = new URLSearchParams(location.search), forced = query.has('mouse');
  const qMode = query.get('mouse');
  const FULL = qMode === 'hero' ? false : qMode === 'full' ? true : (opt.mode || 'full') === 'full';
  const seen = false; // Native site experience: always plays cleanly on site load (SKIP exits anytime)
  const able = typeof Highlight === 'function' && window.CSS && CSS.highlights && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!able || window.mouseJs || (!forced && location.hash)) return;
  window.mouseJs = { state: 'waiting' };

  const CURSORS = Math.min(20, Math.max(4, parseInt(opt.cursors, 10) || 14));
  const COLOR = opt.color || '#FF3B1F';
  const STEP = 1 / 120, SIZE = 1.15, TOP = 2147483000;
  // Crisp Editorial Cinema palette
  const COLORS = ['#FF3B1F', '#F1EFEA', '#FF8552', '#E5B95C', '#38BDF8', '#F43F5E', '#B4F8C8', '#CFCBC2'];
  const MEDIA = 'img,video,canvas,iframe,input,textarea,select,picture,object,embed,audio,progress,meter';
  const ARABIC = (document.documentElement.lang || '').startsWith('ar') || document.documentElement.dir === 'rtl';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const outExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -9 * t));
  const inOutCubic = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

  let vw, vh, dpr, maxY, mode, now = 0, builtAt = 0, endAt = 0, scroll = 0, speed = 0, light = false, pointer = null, over = false;
  let tasks = [], agents = [], fx = [], procs = [], layer, canvas, ctx, bar, style, hidden, guard, lastScrollY = -1;
  let ringAlpha = 0, ringRadius = 0, bigScale = 6.2, bigAlpha = 1;
  const saved = new Map();

  const clearBootShield = () => {
    clearTimeout(window.__mouseBootTimer);
    document.documentElement.removeAttribute('data-mouse-boot');
  };

  // ---------------------------------------------------------------- DOM scanner
  const solid = (v) => v && v !== 'transparent' && !/rgba\([^)]*,\s*0\)$|\/\s*0\)$/.test(v);
  const paints = (s) =>
    solid(s.backgroundColor) ||
    s.backgroundImage !== 'none' ||
    s.boxShadow !== 'none' ||
    ['Top', 'Right', 'Bottom', 'Left'].some(
      (d) => parseFloat(s[`border${d}Width`]) > 0 && s[`border${d}Style`] !== 'none' && solid(s[`border${d}Color`])
    );
  const words = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
  const isMedia = (el) => el.matches(MEDIA) || !!el.shadowRoot;
  const rectOf = (el, fixed) => {
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top + (fixed ? 0 : scrollY), w: r.width, h: r.height };
  };

  function letters(el, fixed) {
    const list = [], range = document.createRange();
    const walk = (node) => {
      for (const n of node.childNodes) {
        if (n.nodeType === 1) {
          const s = getComputedStyle(n);
          if (!isMedia(n) && n.tagName !== 'svg' && s.visibility === 'visible' && s.display !== 'none' && !(n !== el && paints(s))) walk(n);
          continue;
        }
        if (n.nodeType !== 3 || !n.data.trim()) continue;
        for (let i = 0; i < n.data.length && list.length < 1800; i++) {
          range.setStart(n, i);
          range.setEnd(n, i + 1);
          const r = range.getClientRects()[0];
          if (!r || !r.height) continue;
          const last = list[list.length - 1];
          const space = /\s/.test(n.data[i]) && last;
          const rtl = space ? last.rtl : /[\u0590-\u08FF]/.test(n.data[i]);
          list.push({ n, i, x: rtl ? r.left : r.right, y: r.top + (fixed ? 0 : scrollY), h: r.height, rtl });
        }
      }
    };
    walk(el);
    return list;
  }

  function scan() {
    const limit = FULL ? Infinity : vh;
    const push = (t) => { t.state = 'wait'; tasks.push(t); return t; };
    const visit = (el, parent, fixed) => {
      if (tasks.length > 2600 || el === layer) return;
      if (['SCRIPT', 'STYLE', 'TEMPLATE', 'NOSCRIPT', 'LINK'].includes(el.tagName)) return;
      if (el.hasAttribute && el.hasAttribute('data-mouse-skip')) return;
      if (el.classList && el.classList.contains('grain-layer')) return;
      const s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility !== 'visible' || +s.opacity === 0) return;
      fixed = fixed || s.position === 'fixed';
      const r = rectOf(el, fixed), big = r.w >= 4 && r.h >= 4;
      if (big && (r.y >= limit || r.y + r.h <= 0)) return;
      if (big && Math.min(r.x + r.w, vw) - Math.max(r.x, 0) < Math.min(r.w * 0.25, 40)) return;
      if ((s.overflow !== 'visible' || s.clip !== 'auto') && r.w * r.h < 9) return;
      if (isMedia(el)) {
        if (big) push({ kind: 'media', el, r, parent, fixed, hides: true });
        return;
      }
      if (el.tagName === 'svg') {
        if (big) push({ kind: 'pen', el, r, parent, fixed, hides: true });
        return;
      }
      let p = parent;
      const backdrop = r.w > vw * 0.88 && r.h > vh * 0.45;
      const hugeDeco = s.pointerEvents === 'none' && r.w > 220 && r.h > 220 && !words(el);
      if (big && !backdrop && !hugeDeco && s.display !== 'contents' && paints(s)) {
        p = push({ kind: 'box', el, r, parent, fixed, hides: true, round: parseFloat(s.borderTopLeftRadius) || 0 });
      }
      if (words(el)) {
        const chars = letters(el, fixed);
        if (chars.length) {
          const xs = chars.map((c) => c.x);
          const top = Math.min(...chars.map((c) => c.y));
          const x = Math.min(...xs) - 4;
          p = push({
            kind: 'text',
            el,
            r: { x, y: top, w: Math.max(...xs) - x + 6, h: Math.max(...chars.map((c) => c.y + c.h)) - top },
            parent: p,
            fixed,
            chars,
            hides: !(p && p.el === el) && !backdrop,
            ink: s.color,
          });
        }
        for (const c of el.children) inner(c, p, fixed);
      } else {
        for (const c of el.children) visit(c, p, fixed);
      }
    };
    const inner = (el, parent, fixed) => {
      if (el.hasAttribute && el.hasAttribute('data-mouse-skip')) return;
      if (el.tagName === 'svg' || isMedia(el) || paints(getComputedStyle(el))) visit(el, parent, fixed);
      else for (const c of el.children) inner(c, parent, fixed);
    };
    for (const el of document.body.children) visit(el, null, false);

    // Detect repeated sibling cards for clean Figma Option+Drag duplication
    const groups = new Map();
    for (const t of tasks) {
      if (t.kind === 'box' && t.r.h > 85 && t.r.w > 85 && t.r.w < vw * 0.55) {
        const l = groups.get(t.el.parentElement) || [];
        l.push(t);
        groups.set(t.el.parentElement, l);
      }
    }
    for (const l of groups.values()) {
      const same = l.filter(
        (t) => t.el.tagName === l[0].el.tagName && Math.abs(t.r.w - l[0].r.w) < 4 && Math.abs(t.r.h - l[0].r.h) < 4
      );
      if (same.length > 2) {
        same.slice(1).forEach((t, i) => Object.assign(t, { kind: 'copy', from: same[0], turn: i }));
      }
    }
    tasks.sort(
      (a, b) =>
        Math.round(a.r.y / 40) - Math.round(b.r.y / 40) ||
        (ARABIC ? b.r.x + b.r.w - a.r.x - a.r.w : a.r.x - b.r.x)
    );
  }

  // ---------------------------------------------------------------- reversible hide/show
  const css = (el, k, v) => {
    if (!saved.has(el)) saved.set(el, { style: el.getAttribute('style') });
    el.style.setProperty(k, v, 'important');
  };
  const cover = (t, from) => {
    if (t.range) hidden.delete(t.range);
    t.range = null;
    const c = t.chars[from];
    if (!c) return;
    const last = t.chars[t.chars.length - 1];
    const g = document.createRange();
    g.setStart(c.n, c.i);
    g.setEnd(last.n, last.i + 1);
    t.range = g;
    hidden.add(g);
  };
  const reveal = (t) => { if (t.hides) css(t.el, 'visibility', 'visible'); };
  const done = (t) => {
    t.state = 'done';
    if (t.chars) cover(t, Infinity);
    if (t.cut) { css(t.el, 'clip-path', t.clip); t.cut = false; }
    reveal(t);
  };
  const cut = (t, v) => {
    if (!t.cut) { t.clip = getComputedStyle(t.el).clipPath; t.cut = true; }
    css(t.el, 'clip-path', v);
  };

  // ---------------------------------------------------------------- pixel-locked coordinate helpers
  const X = (t) => t.r.x;
  const Y = (t) => t.r.y - (t.fixed ? 0 : scroll);
  const run = (gen) => procs.push({ gen });
  function* wait(s) { const e = now + s; while (now < e) yield; }
  function* tween(s, fn) {
    const a = now;
    for (;;) {
      const t = clamp((now - a) / s, 0, 1);
      fn(t);
      if (t >= 1) return;
      yield;
    }
  }

  /**
   * Direct, confident travel straight to the exact target corner —
   * NO wiggly drunken paths!
   */
  function* go(a, tx, ty, s) {
    const x0 = a.x, y0 = a.y;
    const d = Math.hypot(tx() - x0, ty() - y0);
    const dur = s || clamp(0.1 + d / 3400, 0.12, 0.32);
    a.moving = true;
    a.lock = null;
    yield* tween(dur, (t) => {
      const e = inOutCubic(t);
      a.x = x0 + (tx() - x0) * e;
      a.y = y0 + (ty() - y0) * e;
    });
    a.x = tx();
    a.y = ty();
    a.moving = false;
  }

  const fade = (s, sec = 0.18) =>
    run(
      (function* () {
        const g = s.grey, a = s.a;
        yield* tween(sec, (k) => {
          s.grey = g * (1 - k);
          s.a = a * (1 - Math.max(0, k * 2 - 1));
        });
        s.dead = true;
      })()
    );

  /**
   * Physically locks the cursor crosshair onto the EXACT active drag corner
   * on every single frame (even while the page scrolls underneath!).
   */
  function* drag(a, t, hold, isMediaBig) {
    const right = ARABIC ? Math.random() < 0.7 : Math.random() < 0.25;
    const r = t.r;
    const startX = () => X(t) + (right ? r.w : 0);
    const startY = () => Y(t);

    // 1. Travel cleanly to the exact starting corner (top-left or top-right)
    yield* go(a, startX, startY);

    // 2. Press down & lock cursor precisely to the moving opposite corner!
    a.icon = 'cross';
    a.press = 1;
    const s = {
      t,
      w: 0,
      h: 0,
      right,
      a: 1,
      grey: 1,
      icon: isMediaBig,
      round: Math.min(t.round || 0, r.h / 2),
      badge: true,
      handles: true,
    };
    fx.push(s);

    // Hard lock function evaluated AFTER scroll update every frame!
    a.lock = () => {
      const sx = X(t) + (right ? r.w - s.w : s.w);
      const sy = Y(t) + s.h;
      return { x: sx, y: sy };
    };

    const dur = clamp(0.16 + (r.w + r.h) / 3600, 0.18, 0.42);
    yield* tween(dur, (k) => {
      const e = outExpo(k);
      s.w = r.w * e;
      s.h = r.h * outExpo(clamp(k * 1.06, 0, 1));
    });

    s.w = r.w;
    s.h = r.h;
    a.press = 0;
    yield* wait(hold);
    a.lock = null;
    return s;
  }

  const MOVES = {
    *box(a, t) {
      const s = yield* drag(a, t, 0.04, false);
      done(t);
      fade(s, 0.16);
    },

    *media(a, t) {
      const big = t.r.w * t.r.h > 45000;
      const s = yield* drag(a, t, 0.06, big);
      if (!big) {
        done(t);
        fade(s, 0.14);
        return;
      }
      // Keep cursor pinned to the bottom edge while the real image/video wipes into place!
      cut(t, 'inset(0 0 100% 0)');
      reveal(t);
      a.icon = 'cross';
      let pct = 0;
      a.lock = () => ({
        x: X(t) + t.r.w * (s.right ? 0 : 1),
        y: Y(t) + t.r.h * pct,
      });
      yield* tween(0.28, (k) => {
        pct = outExpo(k);
        cut(t, `inset(0 0 ${(1 - pct) * 100}% 0)`);
      });
      a.lock = null;
      done(t);
      fade(s, 0.2);
    },

    *pen(a, t) {
      a.icon = 'pen';
      const end = (k) => (ARABIC ? 1 - k : k);
      yield* go(a, () => X(t) + t.r.w * end(0), () => Y(t) + t.r.h * 0.5);
      cut(t, 'inset(0 0 0 100%)');
      reveal(t);
      const s = { t, w: t.r.w, h: t.r.h, right: true, a: 0.9, grey: 0, thin: true };
      fx.push(s);
      let prog = 0;
      a.lock = () => ({
        x: X(t) + t.r.w * end(prog),
        y: Y(t) + t.r.h * (0.5 + 0.18 * Math.sin(prog * Math.PI * 2)),
      });
      yield* tween(clamp(t.r.w / 680, 0.14, 0.3), (k) => {
        prog = k;
        const p = (1 - k) * 100;
        cut(t, ARABIC ? `inset(-20% -5% -20% ${p}%)` : `inset(-20% ${p}% -20% -5%)`);
      });
      a.lock = null;
      done(t);
      fade(s, 0.12);
    },

    *text(a, t) {
      const c = t.chars, n = c.length, f = c[0];
      const dy = () => (t.fixed ? 0 : scroll);
      yield* go(a, () => f.x, () => f.y - dy() + f.h * 0.5);
      a.icon = 'text';
      cover(t, 0);
      reveal(t);
      const s = { t, w: t.r.w, h: t.r.h, right: true, a: 1, grey: 0 };
      const caret = { caret: true, x: f.x, y: f.y - dy(), h: f.h };
      fx.push(s, caret);

      let shown = 0;
      let activeChar = f;
      // Cursor I-beam locked 100% pixel-for-pixel onto the live typing caret!
      a.lock = () => {
        const cy = activeChar.y - dy();
        caret.x = activeChar.x;
        caret.y = cy;
        caret.h = activeChar.h;
        return { x: activeChar.x, y: cy + activeChar.h * 0.5 };
      };

      yield* tween(clamp(n / 150, 0.14, 0.65), (k) => {
        const m = Math.min(n, Math.ceil(k * n));
        if (m !== shown) {
          cover(t, (shown = m));
          activeChar = c[Math.max(0, m - 1)];
        }
      });

      done(t);
      s.handles = true;
      s.badge = n > 14;
      yield* wait(0.05);
      a.lock = null;
      caret.dead = true;
      fade(s, 0.15);
    },

    *copy(a, t) {
      const f = t.from;
      yield* wait(Math.min(0.18, t.turn * 0.04));
      // Grab the exact center of the source card
      yield* go(a, () => X(f) + f.r.w / 2, () => Y(f) + f.r.h / 2);
      a.icon = 'arrow';
      a.press = 1;
      const s = { copy: true, f, x: X(f), y: Y(f), a: 1 };
      fx.push(s);

      // Pin cursor tip strictly to the dragged clone card's center handle!
      a.lock = () => ({
        x: s.x + f.r.w / 2,
        y: s.y + f.r.h / 2,
      });

      const dur = clamp(0.2 + Math.hypot(t.r.x - f.r.x, t.r.y - f.r.y) / 3000, 0.22, 0.44);
      yield* tween(dur, (k) => {
        const e = inOutCubic(k);
        s.x = f.r.x + (t.r.x - f.r.x) * e;
        s.y = f.r.y + (t.r.y - f.r.y) * e - scroll;
      });
      a.press = 0;
      a.lock = null;
      done(t);
      run(
        (function* () {
          yield* tween(0.16, (k) => {
            s.a = 1 - k;
            s.x = X(t);
            s.y = Y(t);
          });
          s.dead = true;
        })()
      );
    },
  };

  // Strict visible window — ONLY draw elements currently in view so nothing pops off-screen!
  const front = () => scroll + vh * 1.05;
  const ready = (t) =>
    t.state === 'wait' &&
    (!t.parent || t.parent.state === 'done' || t.r.y < scroll + vh * 0.15) &&
    !(t.kind === 'copy' && t.from.state !== 'done') &&
    (!FULL || t.fixed || t.r.y < front() || scroll >= maxY - 2);

  function pick(a) {
    let best = null, cost = Infinity, rank = 0;
    for (const t of tasks) {
      if (t.state !== 'wait') continue;
      // Never let any missed element stall scroll! Auto-complete anything left behind viewport
      if (FULL && !t.fixed && t.r.y + t.r.h < scroll - vh * 0.12) {
        done(t);
        continue;
      }
      if (!ready(t)) continue;
      const dy = Y(t);
      const c = Math.hypot(X(t) - a.x, dy - a.y) / 1000 + rank * 0.07;
      if (c < cost) { cost = c; best = t; }
      if (++rank > 24) break;
    }
    return best;
  }

  function* work(a) {
    yield* wait(a.i * 0.015);
    while (mode === 'build') {
      const t = pick(a);
      a.icon = 'arrow';
      if (t) {
        t.state = 'busy';
        yield* MOVES[t.kind](a, t);
        a.icon = 'arrow';
        continue;
      }
      // NO random wandering! Rest calmly until the next element enters view
      a.moving = false;
      yield;
    }
  }

  function swirl(a, cx, cy, radius, pull) {
    const dx = a.x - cx, dy = a.y - cy, d = Math.hypot(dx, dy) || 1;
    const want = radius * (0.88 + 0.22 * a.wide);
    const far = clamp((d - want) / 140, -1, 1);
    const ux = -dy / d - (dx / d) * far * 1.6;
    const uy = dx / d - (dy / d) * far * 1.6;
    const u = Math.hypot(ux, uy) || 1;
    const v = 390;
    const k = clamp(STEP * pull, 0, 1);
    a.vx += ((ux / u) * v - a.vx) * k;
    a.vy += ((uy / u) * v - a.vy) * k;
    a.x += a.vx * STEP;
    a.y += a.vy * STEP;
    a.turn = Math.atan2(a.vy, a.vx);
  }

  function step() {
    now += STEP;

    // ACT 1: Giant Hero Cursor swoops in, clicks dead center with shockwave ring!
    if (mode === 'giant') {
      const t = clamp(now / 0.72, 0, 1);
      if (t < 0.55) {
        // Elastic dramatic pop-in
        const p = outExpo(t / 0.55);
        bigScale = 2.6 + p * 3.8;
        bigAlpha = p;
        ringAlpha = 0;
      } else if (t < 0.78) {
        // Crisp dramatic click squash
        const p = (t - 0.55) / 0.23;
        bigScale = 6.4 - Math.sin(p * Math.PI) * 1.45;
        bigAlpha = 1;
        ringAlpha = 0;
      } else {
        // Impact wave starts expanding right before split!
        const p = (t - 0.78) / 0.22;
        bigScale = 6.4 + p * 0.6;
        bigAlpha = 1 - p * 0.35;
        ringRadius = 18 + p * 56;
        ringAlpha = 1 - p * 0.2;
      }
      if (now >= 0.72) {
        mode = 'split';
        builtAt = now;
        const cx = vw / 2, cy = vh / 2;
        const fan = Math.min(vw * 0.32, vh * 0.28, 280);
        for (let i = 0; i < agents.length; i++) {
          const a = agents[i];
          const ang = (i / agents.length) * Math.PI * 2 - Math.PI / 2;
          a.x = cx;
          a.y = cy;
          a.sx = cx;
          a.sy = cy;
          a.tx = cx + Math.cos(ang) * fan;
          a.ty = cy + Math.sin(ang) * fan * 0.72;
          a.scale = 3.0;
          a.turn = ang;
        }
      }
    }

    // ACT 2: Giant cursor splits radially into 14 precision designer cursors!
    if (mode === 'split') {
      const p = clamp((now - builtAt) / 0.58, 0, 1);
      const e = outExpo(p);
      ringRadius = 74 + e * 240;
      ringAlpha = (1 - p) * 0.85;
      bigAlpha = Math.max(0, 1 - p * 4);

      for (const a of agents) {
        a.x = a.sx + (a.tx - a.sx) * e;
        a.y = a.sy + (a.ty - a.sy) * e;
        a.scale = 3.0 - e * (3.0 - 1.0);
        a.turn = Math.atan2(a.ty - a.sy, a.tx - a.sx);
      }

      if (p >= 1) {
        mode = 'build';
        builtAt = now;
        ringAlpha = 0;
        for (const a of agents) {
          a.scale = 1;
          a.vx = a.vy = 0;
          run(work(a));
        }
      }
    }

    if (mode === 'build') {
      // Safety unblock: complete any orphaned copy/parent tasks left far above scroll
      for (const t of tasks) {
        if (t.state === 'wait' && FULL && !t.fixed && t.r.y + t.r.h < scroll - vh * 0.05) {
          done(t);
        } else if (t.state === 'wait' && t.parent && t.parent.state === 'wait' && t.r.y < scroll + vh * 0.5) {
          t.parent = null;
        } else if (t.state === 'wait' && t.kind === 'copy' && t.from && t.from.state === 'wait' && t.r.y < scroll + vh * 0.35) {
          t.kind = 'box';
        }
      }

      const open = tasks.filter((t) => t.state !== 'done');
      if (FULL) {
        maxY = Math.max(0, document.documentElement.scrollHeight - vh);
        const unfinishedAboveFold = open.filter(
          (t) => !t.fixed && t.r.y + t.r.h * 0.35 < scroll + vh * 0.72
        ).length;
        // Guaranteed forward progress — NEVER deadlocks mid-page!
        const target =
          now - builtAt < 0.75
            ? 0
            : unfinishedAboveFold > 10
            ? 85
            : unfinishedAboveFold > 3
            ? 200
            : unfinishedAboveFold > 0
            ? 340
            : 520;
        speed += (target - speed) * STEP * 5;
        scroll = Math.min(maxY, scroll + speed * STEP);
      }

      if (!open.length && (!FULL || scroll >= maxY - 2)) {
        mode = 'end';
        endAt = now;
        giveBack();
        bar.remove();
        for (const a of agents) {
          a.lock = null;
          a.vx = Math.cos(a.i) * 200;
          a.vy = Math.sin(a.i) * 200;
        }
      }
    }
    if (mode === 'end') {
      const c = pointer || { x: vw / 2, y: vh / 2 };
      for (const a of agents) swirl(a, c.x, c.y, Math.min(86, vw / 5), 5);
      if (now - endAt > 1.8) return stop();
    }

    for (const p of procs) p.dead = p.gen.next().done;
    procs = procs.filter((p) => !p.dead);
    fx = fx.filter((f) => !f.dead);

    // Apply pixel-exact locks AFTER scroll/tweens update so cursors NEVER detach!
    for (const a of agents) {
      if (a.lock) {
        const pt = a.lock();
        a.x = pt.x;
        a.y = pt.y;
      }
    }
  }

  // ---------------------------------------------------------------- sharp cinema drawing
  const rr = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.roundRect(x, y, Math.max(0, w), Math.max(0, h), Math.max(0, Math.min(r || 0, w / 2, h / 2)));
  };
  function drawFx(s) {
    if (s.caret) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = COLOR;
      ctx.fillRect(s.x - 1, s.y + s.h * 0.08, 2.5, s.h * 0.84);
      return;
    }
    if (s.copy) {
      const { w, h } = s.f.r;
      ctx.globalAlpha = s.a * 0.25;
      ctx.fillStyle = '#2A2A2A';
      ctx.fillRect(s.x, s.y, w, h);
      ctx.globalAlpha = s.a;
      ctx.strokeStyle = COLOR;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(s.x, s.y, w, h);
      ctx.strokeRect(X(s.f), Y(s.f), w, h);
      return;
    }
    const x = X(s.t) + (s.right ? s.t.r.w - s.w : 0);
    const y = Y(s.t);
    if (s.grey > 0) {
      ctx.globalAlpha = s.a * s.grey * 0.72;
      ctx.fillStyle = light ? '#D5D2CA' : '#1E1E1E';
      rr(x, y, s.w, s.h, s.round);
      ctx.fill();
    }
    ctx.globalAlpha = s.a;
    ctx.strokeStyle = COLOR;
    ctx.lineWidth = s.thin ? 1 : 1.5;
    ctx.strokeRect(x, y, s.w, s.h);
    if (s.handles) {
      ctx.fillStyle = '#F1EFEA';
      for (const [i, j] of [[x, y], [x + s.w, y], [x, y + s.h], [x + s.w, y + s.h]]) {
        ctx.fillRect(i - 2.5, j - 2.5, 5, 5);
        ctx.strokeRect(i - 2.5, j - 2.5, 5, 5);
      }
    }
    if (s.badge && s.w > 34) {
      const text = `${Math.round(s.w)}×${Math.round(s.h)}`;
      const m = clamp(x + s.w / 2, 42, vw - 42);
      const b = Math.min(y + s.h + 7, vh - 26);
      ctx.font = '600 10px "IBM Plex Mono", ui-monospace, monospace';
      ctx.direction = 'ltr';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const w = ctx.measureText(text).width + 10;
      ctx.fillStyle = COLOR;
      ctx.fillRect(m - w / 2, b, w, 16);
      ctx.fillStyle = '#0A0A0A';
      ctx.fillText(text, m, b + 8.5);
    }
  }
  function icon(a, x, y, customScale, customAlpha) {
    ctx.save();
    const alpha = customAlpha !== undefined ? customAlpha : (mode === 'end' ? clamp(1.8 - (now - endAt), 0, 1) : 1);
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    const k = (customScale !== undefined ? customScale : SIZE * (a.scale || 1)) * (a.press ? 0.86 : 1);
    ctx.scale(k, k);
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.fillStyle = a.color;
    const edge = '#0A0A0A';
    ctx.strokeStyle = edge;
    const poly = (pts) => {
      ctx.beginPath();
      for (const p of pts) ctx.lineTo(...p);
      ctx.closePath();
      ctx.lineWidth = customScale && customScale > 3 ? 1.1 : 2.4;
      ctx.stroke();
      ctx.fill();
    };
    const lines = (l) => {
      for (const [w, c] of [[4.2, edge], [2, a.color]]) {
        ctx.lineWidth = w;
        ctx.strokeStyle = c;
        ctx.beginPath();
        for (const [i, j, m, n] of l) { ctx.moveTo(i, j); ctx.lineTo(m, n); }
        ctx.stroke();
      }
    };
    // Exact hotspot (0,0) for every tool!
    if (a.icon === 'cross') lines([[-8, 0, 8, 0], [0, -8, 0, 8]]);
    else if (a.icon === 'text') lines([[-3.5, -8, 3.5, -8], [0, -8, 0, 8], [-3.5, 8, 3.5, 8]]);
    else if (a.icon === 'pen') poly([[0, 0], [3, -10], [8.5, -15], [14, -9.5], [9.5, -3.5]]);
    else {
      if (mode === 'end' || mode === 'split') ctx.rotate(a.turn + Math.PI * 0.75);
      poly([[0, 0], [4.5, 16], [8, 9], [15.2, 6.2]]);
    }
    ctx.restore();
  }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);
    if (mode === 'build' && FULL && Math.abs(scroll - lastScrollY) > 0.5) {
      lastScrollY = scroll;
      scrollTo({ top: scroll, behavior: 'instant' });
    }
    // Re-sync locked cursors with the exact applied scroll offset before rendering!
    for (const a of agents) {
      if (a.lock) {
        const pt = a.lock();
        a.x = pt.x;
        a.y = pt.y;
      }
    }

    // Shockwave ring for Giant Cursor click -> split
    if (ringAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = ringAlpha;
      ctx.strokeStyle = COLOR;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(vw / 2, vh / 2, ringRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Solid dark stage during Giant Cursor opening so the real site never flashes underneath!
    if (mode === 'giant') {
      icon({ color: '#F1EFEA', icon: 'arrow', press: 0 }, vw / 2 - 22, vh / 2 - 28, bigScale, bigAlpha);
      if (bar) bar.firstChild.textContent = ARABIC ? 'جاري التحميل...' : 'CLICK TO BUILD...';
      return;
    }

    for (const f of fx) drawFx(f);
    for (const a of agents) {
      // Only show cursors actively holding a lock, travelling straight to a task, or in split/outro!
      if (mode === 'build' && !a.lock && !a.moving) continue;
      icon(a, a.x, a.y);
    }

    if (mode === 'split' && bigAlpha > 0.01) {
      icon({ color: '#FF3B1F', icon: 'arrow', press: 0 }, vw / 2 - 22, vh / 2 - 28, bigScale, bigAlpha);
    }

    if (mode === 'split') {
      bar.firstChild.textContent = ARABIC ? `انقسام إلى ${CURSORS} مصمم...` : `SPLITTING INTO ${CURSORS} CURSORS...`;
    } else if (mode === 'build') {
      const doneCount = tasks.filter((t) => t.state === 'done').length;
      const pct = tasks.length > 0 ? Math.min(100, Math.round((doneCount / tasks.length) * 100)) : 100;
      bar.firstChild.textContent = ARABIC
        ? `${CURSORS} مصمم بيرسموا الموقع · ${pct}%`
        : `${CURSORS} CURSORS BUILDING · ${pct}%`;
    }
  }

  // ---------------------------------------------------------------- clean restore
  function giveBack() {
    if (hidden) hidden.clear();
    CSS.highlights.delete('mouse-js');
    for (const [el, s] of saved) {
      if (s.style === null) { el.setAttribute('style', ''); el.removeAttribute('style'); }
      else el.setAttribute('style', s.style);
    }
    saved.clear();
    if (style) style.remove();
  }
  const EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
  const skip = (e) => {
    if (e && e.target && bar && bar.contains(e.target)) return;
    if (mode !== 'end') stop();
  };
  const move = (e) => { if (e.pointerType !== 'touch') pointer = { x: e.clientX, y: e.clientY }; };
  function stop() {
    if (over) return;
    over = true;
    clearTimeout(guard);
    clearBootShield();
    giveBack();
    if (layer) layer.remove();
    for (const e of EVENTS) removeEventListener(e, skip, true);
    removeEventListener('pointermove', move);
    removeEventListener('resize', stop);
    window.mouseJs.state = 'finished';
  }

  function begin() {
    if (!forced && scrollY > 20) { clearBootShield(); return; }
    try { sessionStorage.setItem('mouse-js', '1'); } catch { /* private window */ }
    try {
      scrollTo({ top: 0, behavior: 'instant' });
      vw = document.documentElement.clientWidth;
      vh = innerHeight;
      dpr = Math.min(2, devicePixelRatio || 1);
      maxY = Math.max(0, document.documentElement.scrollHeight - vh);

      style = document.createElement('style');
      style.textContent = `::highlight(mouse-js){color:transparent;-webkit-text-fill-color:transparent;text-shadow:none}html{scroll-behavior:auto!important}body *{transition:none!important}`;
      document.head.append(style);

      layer = document.createElement('div');
      layer.setAttribute('aria-hidden', 'true');
      layer.style.cssText = `position:fixed;inset:0;z-index:${TOP};pointer-events:none`;

      canvas = document.createElement('canvas');
      canvas.width = vw * dpr;
      canvas.height = vh * dpr;
      canvas.style.cssText = `position:absolute;left:0;top:0;width:${vw}px;height:${vh}px`;
      ctx = canvas.getContext('2d');

      bar = document.createElement('div');
      bar.dir = ARABIC ? 'rtl' : 'ltr';
      bar.style.cssText =
        'position:absolute;left:50%;bottom:20px;transform:translateX(-50%);display:flex;gap:14px;align-items:center;height:40px;padding:0 6px 0 16px;background:#0A0A0A;color:#F1EFEA;border:1px solid rgba(241,239,234,0.35);font:500 11px/1 "IBM Plex Mono",ui-monospace,monospace;letter-spacing:0.12em;white-space:nowrap;pointer-events:auto';
      bar.append(document.createElement('span'));
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = ARABIC ? 'تخطّي' : 'SKIP';
      b.style.cssText = `all:unset;cursor:pointer;background:${COLOR};color:#0A0A0A;font-weight:700;padding:8px 14px;letter-spacing:0.14em`;
      b.onclick = stop;
      bar.append(b);
      bar.firstChild.textContent = 'INITIALIZING...';

      const bg = [getComputedStyle(document.body).backgroundColor, getComputedStyle(document.documentElement).backgroundColor].find(solid) || 'rgb(10,10,10)';
      const m = (bg.match(/[\d.]+/g) || [10, 10, 10]).map(Number);
      light = /^rgb/.test(bg) ? m[0] * 0.3 + m[1] * 0.59 + m[2] * 0.11 > 128 : m[0] > 0.6;

      // Temporarily allow layout scan while keeping #root visually hidden via CSS opacity/visibility!
      clearBootShield();
      scan();
      if (tasks.length < 3) return stop();

      hidden = new Highlight();
      CSS.highlights.set('mouse-js', hidden);
      layer.append(canvas, bar);
      document.body.append(layer);

      for (const t of tasks) {
        if (t.chars) cover(t, 0);
        if (t.hides) css(t.el, 'visibility', 'hidden');
      }
      agents = Array.from({ length: CURSORS }, (_, i) => {
        const g = (i / CURSORS) * Math.PI * 2;
        return {
          i,
          x: vw / 2,
          y: vh / 2,
          sx: vw / 2,
          sy: vh / 2,
          tx: vw / 2,
          ty: vh / 2,
          vx: 0,
          vy: 0,
          scale: 3.0,
          wide: Math.random(),
          color: COLORS[i % COLORS.length],
          icon: 'arrow',
          press: 0,
          turn: g,
          moving: false,
          lock: null,
        };
      });

      for (const e of EVENTS) addEventListener(e, skip, { capture: true, passive: true });
      addEventListener('pointermove', move, { passive: true });
      addEventListener('resize', stop);
      guard = setTimeout(stop, FULL ? 120000 : 18000);

      mode = 'giant';
      window.mouseJs = {
        state: 'playing',
        stop,
        get mode() { return mode; },
        get parts() { return tasks.length; },
        get left() { return tasks.filter((t) => t.state !== 'done').length; },
        get took() { return (mode === 'end' ? endAt : now) - builtAt; },
      };

      let last = 0, owed = 0;
      const loop = (t) => {
        if (over) return;
        try {
          owed += last ? Math.min((t - last) / 1000, 0.08) : 0;
          last = t;
          while (owed >= STEP && !over) { owed -= STEP; step(); }
          if (!over) draw();
        } catch (e) {
          stop();
          console.warn('mouse.js stopped:', e);
          return;
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    } catch (e) {
      stop();
      console.warn('mouse.js stopped:', e);
    }
  }

  const soon = () =>
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 500))]).then(() =>
      requestAnimationFrame(begin)
    );
  if (document.readyState === 'complete') soon();
  else addEventListener('load', soon, { once: true });
})();
