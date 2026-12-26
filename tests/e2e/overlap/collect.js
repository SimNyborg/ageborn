/* global window, document, getComputedStyle, NodeFilter */
// In-page overlap and clipping collector (item 59; the audit's scanner, docs: the overlap audit of 2026-12-25).
// Injected with page.addInitScript by tests/e2e/overlap.spec.ts; call
// window.__a59collect({ inset: { l, r, t, b }, root: selector }) after the screen has settled.
// Returns { findings: [...], atoms: n, layer: string|null, page: {...} }.
//
// RULES (kept in sync with audit-overlap.md, "The scanner's rules"):
//  Atoms are visible text runs (an element's own text nodes, measured with a Range), icons (outermost svg, img,
//  canvas, [role=img], small background-image boxes without children) and interactive elements (button, a[href],
//  input, select, textarea, role button/tab/radio/checkbox/switch/link/menuitem/option, [data-hit], [tabindex>=0]).
//  Visible = display and visibility on, effective opacity (product over ancestors) >= 0.12, a box of at least 2x2
//  px after the clip of every overflow ancestor in its containing-block chain.
//  F1 nested: two atoms where one element contains the other are the container's own content: never an overlap.
//  F2 contained: one box inside the other (1 px slack) is deliberate layering (a label on art, an icon on a plate).
//  F3 badge: a small (<= 40 % of the other's area, <= 44 px tall) absolutely placed element whose class, testid or
//     data attribute says badge/pip/dot/tag/count/ribbon/new/notif/corner/lock/star/crown/medal/level/rank, or with
//     [data-badge], on another atom: deliberate.
//  F4 floating layer: atoms inside a tooltip, popover, toast, caption bubble or tutorial bubble may cover the content
//     under them; they are checked against each other and for clipping only.
//  F5 covered: when a modal/sheet/dialog (aria-modal, .ui-modal, .ui-sheet, role=dialog) is open, atoms outside the
//     topmost one are under its scrim and dropped.
//  F6 duplicate: two text runs with the same text and boxes overlapping >= 70 % (IoU) are a stroke/shadow copy.
//  F7 faint: aria-hidden text at effective opacity < 0.35 is a watermark, not text.
//  F8 art: canvases, images and svgs covering >= 20 % of the viewport (or >= 260x260) are backdrop art, never an
//     overlap party (text on art is F2 territory anyway).
//  F9 icon x icon pairs are not reported (stacked art, frames and avatars layer on purpose).
//  F10 thresholds: text x text needs >= 2 px x 3 px of shared box; text x icon/interactive >= 3 x 3 px and >= 8 % of
//     the smaller box; interactive x interactive >= 2 x 2 px.
//  Clip checks: C1 own overflow (scrollWidth > clientWidth + 1, or scrollHeight > clientHeight + 2 with overflow-y
//  not visible or a line clamp), C2 ellipsis in effect, C3 the text run's box cut >= 2 px by a clipping ancestor
//  that is not a scroll container, C4 an atom partly outside the viewport (>= 2 px, its clip chain not a scroller),
//  N1 with a notch inset: text/interactive inside the left/right safe-area bands (>= 2 px), interactive in the
//  bottom home-indicator band (>= 4 px); icons there are reported as 'low'.
(function () {
  const FLOAT_SEL = '[role=tooltip], .ui-tip, .ui-tooltip, .ui-toast, [data-tooltip], .tip, .ui-popover, [class*="popover"], [class*="bubble"], [class*="Bubble"], [class*="caption"], [class*="toast"], [class*="tooltip"], [class*="Tooltip"]';
  const LAYER_SEL = '[aria-modal="true"], .ui-modal, .ui-sheet, [role=dialog], [role=alertdialog]';
  const INTERACTIVE_SEL = 'button, a[href], input:not([type=hidden]), select, textarea, [role=button], [role=tab], [role=radio], [role=checkbox], [role=switch], [role=link], [role=menuitem], [role=option], [data-hit], [tabindex]:not([tabindex="-1"])';

  const PAN_SEL = '.wp-world, [data-pan], .lb-world';
  const AFFORD_RE = /(more|scroll-hint|chev|arrow|fade|edge)/i;
  function rectOf(r) { return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }
  function inter(a, b) { return { l: Math.max(a.l, b.l), t: Math.max(a.t, b.t), r: Math.min(a.r, b.r), b: Math.min(a.b, b.b) }; }
  function w(a) { return a.r - a.l; }
  function h(a) { return a.b - a.t; }
  function area(a) { return Math.max(0, w(a)) * Math.max(0, h(a)); }
  function contains(a, b, s = 1) { return b.l >= a.l - s && b.t >= a.t - s && b.r <= a.r + s && b.b <= a.b + s; }
  function rnd(a) { return [Math.round(a.l), Math.round(a.t), Math.round(w(a)), Math.round(h(a))]; }

  const csCache = new Map();
  function cs(el) { let c = csCache.get(el); if (!c) { c = getComputedStyle(el); csCache.set(el, c); } return c; }

  function makesCB(el, forFixed) {
    const c = cs(el);
    if (c.transform !== 'none' || c.filter !== 'none' || c.perspective !== 'none' || (c.contain && /paint|layout|strict|content/.test(c.contain)) || /transform|filter/.test(c.willChange || '') || (c.backdropFilter && c.backdropFilter !== 'none') || c.containerType === 'size' || c.containerType === 'inline-size') return true;
    if (!forFixed && c.position !== 'static') return true;
    return false;
  }
  function containingBlock(el) {
    const pos = cs(el).position;
    let p = el.parentElement;
    if (pos === 'absolute') { while (p && !makesCB(p, false)) p = p.parentElement; return p; }
    if (pos === 'fixed') { while (p && !makesCB(p, true)) p = p.parentElement; return p; }
    return p;
  }
  function clipsOverflow(el) {
    const c = cs(el);
    return c.overflowX !== 'visible' || c.overflowY !== 'visible';
  }
  function isScroller(el) {
    const c = cs(el);
    const sx = (c.overflowX === 'auto' || c.overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 1;
    const sy = (c.overflowY === 'auto' || c.overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 1;
    return sx || sy;
  }
  // The clip chain: the ancestors whose overflow clips this element (containing-block chain).
  function clipInfo(el) {
    let clip = { l: -1e6, t: -1e6, r: 1e6, b: 1e6 };
    let by = null; let scroller = null;
    for (let a = containingBlock(el); a; a = containingBlock(a)) {
      if (a === document.documentElement) break;
      if (clipsOverflow(a)) {
        const c = cs(a);
        const r = a.getBoundingClientRect();
        // overflow clips at the padding box; approximate with the border box minus borders
        const bl = parseFloat(c.borderLeftWidth) || 0, bt = parseFloat(c.borderTopWidth) || 0, br = parseFloat(c.borderRightWidth) || 0, bb = parseFloat(c.borderBottomWidth) || 0;
        const ax = { l: c.overflowX === 'visible' ? -1e6 : r.left + bl, r: c.overflowX === 'visible' ? 1e6 : r.right - br, t: c.overflowY === 'visible' ? -1e6 : r.top + bt, b: c.overflowY === 'visible' ? 1e6 : r.bottom - bb };
        const n = inter(clip, ax);
        if (area(n) < area(clip) || w(n) < w(clip) || h(n) < h(clip)) { by = by || a; }
        clip = n;
        if (!scroller && isScroller(a)) scroller = a;
      }
      if (cs(a).position === 'fixed' && !containingBlock(a)) break;
    }
    return { clip, by, scroller };
  }
  function effOpacity(el) {
    let o = 1;
    for (let a = el; a && a !== document.documentElement; a = a.parentElement) { o *= parseFloat(cs(a).opacity); if (o < 0.01) return 0; }
    return o;
  }
  function hiddenish(el) {
    const c = cs(el);
    if (c.visibility === 'hidden' || c.visibility === 'collapse' || c.display === 'none' || c.contentVisibility === 'hidden') return true;
    if (el.closest('.ui-sr, .sr-only, .visually-hidden, [hidden]')) return true;
    if (c.clip === 'rect(0px, 0px, 0px, 0px)' || (c.clipPath && /inset\(50%\)/.test(c.clipPath))) return true;
    return false;
  }
  function path(el, root) {
    const parts = [];
    for (let x = el; x && x !== root && parts.length < 4; x = x.parentElement) {
      const id = x.getAttribute('data-testid');
      let cls = '';
      if (typeof x.className === 'string' && x.className.trim()) cls = '.' + x.className.trim().split(/\s+/).filter((c) => !/^is-|^_/.test(c)).slice(0, 2).join('.');
      else if (x.className && x.className.baseVal) cls = '.' + String(x.className.baseVal).trim().split(/\s+/).slice(0, 1).join('.');
      parts.unshift(`${x.tagName.toLowerCase()}${id ? `[${id}]` : ''}${cls}`);
    }
    return parts.join('>');
  }
  function sig(el) { // stable per-element signature for grouping
    const id = el.getAttribute && el.getAttribute('data-testid');
    let cls = '';
    if (typeof el.className === 'string') cls = el.className.trim().split(/\s+/).filter((c) => c && !/^is-|^_/.test(c)).slice(0, 2).join('.');
    return `${el.tagName.toLowerCase()}${id ? `[${id.replace(/[-_.]?[0-9a-f]{6,}|\d+/g, '#')}]` : ''}${cls ? '.' + cls : ''}`;
  }
  const DECO_PARTS = new Set(['scene', 'sky', 'cloud', 'clouds', 'bird', 'birds', 'flock', 'backdrop', 'bd', 'diorama', 'parallax', 'bg', 'ambient', 'deco', 'sparkle', 'sparkles', 'glow', 'shine', 'confetti', 'rays', 'ray', 'aura', 'particle', 'particles', 'smoke', 'island', 'vignette', 'halo']);
  function decoClass(s) { for (const tok of s.split(/\s+/)) for (const part of tok.split(/[-_]+/)) if (DECO_PARTS.has(part.toLowerCase())) return true; return false; }
  function deco(el) {
    for (let x = el, i = 0; x && i < 6; x = x.parentElement, i++) {
      const s = `${typeof x.className === 'string' ? x.className : (x.className && x.className.baseVal) || ''}`;
      if (decoClass(s)) return true;
    }
    return false;
  }
  const BADGE_PARTS = new Set(['badge', 'pip', 'pips', 'dot', 'tag', 'count', 'counter', 'ribbon', 'new', 'notif', 'corner', 'lock', 'star', 'stars', 'crown', 'medal', 'level', 'lvl', 'lv', 'rank', 'gem', 'alert', 'mark', 'cost', 'price', 'wins', 'pill', 'kicker', 'stamp', 'seal', 'flag', 'chip', 'ready']);
  function badgeClass(s) { for (const tok of s.split(/\s+/)) for (const part of tok.split(/[-_]+/)) if (BADGE_PARTS.has(part.toLowerCase())) return true; return false; }
  function badgey(el) {
    for (let x = el, i = 0; x && i < 3; x = x.parentElement, i++) {
      if (x.hasAttribute && (x.hasAttribute('data-badge') || x.hasAttribute('data-tag'))) return true;
      const s = `${typeof x.className === 'string' ? x.className : ''} ${x.getAttribute ? x.getAttribute('data-testid') || '' : ''}`;
      // a badge part in the class marks a badge wherever it is placed; the size test is done by the caller (F3)
      if (badgeClass(s)) return true;
    }
    return false;
  }
  // F14 only for an opaque sticky row: a see-through one lets the rows under it show (a real overlap)
  function stickyish(el) {
    for (let x = el, i = 0; x && i < 4; x = x.parentElement, i++) {
      const c = cs(x);
      if (c.position !== 'sticky') continue;
      const m = /rgba?\(([^)]+)\)/.exec(c.backgroundColor);
      const alpha = m ? (m[1].split(',')[3] !== undefined ? parseFloat(m[1].split(',')[3]) : 1) : 0;
      return alpha >= 0.9 || /gradient|url\(/.test(c.backgroundImage) && !/rgba\([^)]*0\.[0-8]\d*\)/.test(c.backgroundImage);
    }
    return false;
  }
  window.__a59collect = function (opts) {
    csCache.clear();
    const inset = opts.inset || { l: 0, r: 0, t: 0, b: 0 };
    const vw = window.innerWidth, vh = window.innerHeight;
    const VP = { l: 0, t: 0, r: vw, b: vh };
    const root = (opts.root && document.querySelector(opts.root)) || document.body;
    const findings = [];
    const add = (f) => findings.push(f);

    // F5: the topmost open layer
    let layer = null;
    for (const el of document.querySelectorAll(LAYER_SEL)) {
      if (hiddenish(el) || effOpacity(el) < 0.12) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 40) continue;
      if (el.closest('[data-testid=screens-toolbar]')) continue;
      // a nested dialog inside a layer is part of it
      if (layer && layer.contains(el)) continue;
      layer = el;
    }
    // a sheet's scrim is usually its parent's sibling; use the closest .ui-modal/.ui-sheet ancestor if any
    if (layer) { const up = layer.closest('.ui-modal, .ui-sheet'); if (up) layer = up; }

    const atoms = [];
    const seenText = new Set();
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      const txt = n.textContent;
      if (!txt || !txt.trim()) continue;
      const el = n.parentElement;
      if (!el || seenText.has(el)) continue;
      if (el.closest('script, style, noscript, title, [data-testid=screens-toolbar], option')) continue;
      seenText.add(el);
      if (hiddenish(el)) continue;
      const op = effOpacity(el);
      if (op < 0.12) continue;
      const c = cs(el);
      if (parseFloat(c.fontSize) < 1) continue;
      if (c.color === 'rgba(0, 0, 0, 0)' && (!c.webkitTextStrokeWidth || c.webkitTextStrokeWidth === '0px')) continue;
      // union of the element's own text nodes
      const range = document.createRange();
      let box = null; let full = '';
      for (const child of el.childNodes) {
        if (child.nodeType !== 3 || !child.textContent.trim()) continue;
        full += child.textContent;
        range.selectNodeContents(child);
        for (const r of range.getClientRects()) {
          if (r.width < 0.5 || r.height < 0.5) continue;
          const rr = rectOf(r);
          box = box ? { l: Math.min(box.l, rr.l), t: Math.min(box.t, rr.t), r: Math.max(box.r, rr.r), b: Math.max(box.b, rr.b) } : rr;
        }
      }
      if (!box) continue;
      const aria = el.closest('[aria-hidden="true"]') !== null;
      if (aria && op < 0.35) continue; // F7
      atoms.push({ kind: 'text', el, box, text: full.trim().replace(/\s+/g, ' ').slice(0, 60), fs: parseFloat(c.fontSize), aria });
    }
    const vpArea = vw * vh;
    for (const el of root.querySelectorAll('svg, img, canvas, [role=img], picture, video')) {
      if (el.tagName.toLowerCase() === 'svg' && el.parentElement && el.parentElement.closest('svg')) continue;
      if (el.closest('[data-testid=screens-toolbar]')) continue;
      if (el.tagName.toLowerCase() === 'img' && el.closest('picture')) continue;
      if (hiddenish(el) || effOpacity(el) < 0.12) continue;
      const r = rectOf(el.getBoundingClientRect());
      if (w(r) < 2 || h(r) < 2) continue;
      const art = area(r) >= 0.12 * vpArea || (w(r) >= 200 && h(r) >= 150) || (deco(el) && !el.closest(INTERACTIVE_SEL));
      atoms.push({ kind: art ? 'art' : 'icon', el, box: r });
    }
    for (const el of root.querySelectorAll('div, span, i, b')) {
      if (el.children.length) continue;
      const c = cs(el);
      if (!c.backgroundImage || c.backgroundImage === 'none' || !/url\(/.test(c.backgroundImage)) continue;
      if (el.textContent.trim()) continue;
      if (hiddenish(el) || effOpacity(el) < 0.12) continue;
      const r = rectOf(el.getBoundingClientRect());
      if (w(r) < 6 || h(r) < 6 || w(r) > 140 || h(r) > 140) continue;
      atoms.push({ kind: 'icon', el, box: r, bg: true });
    }
    for (const el of root.querySelectorAll(INTERACTIVE_SEL)) {
      if (el.closest('[data-testid=screens-toolbar]')) continue;
      if (hiddenish(el) || effOpacity(el) < 0.12) continue;
      const c = cs(el);
      if (c.pointerEvents === 'none') continue;
      const r = rectOf(el.getBoundingClientRect());
      if (w(r) < 2 || h(r) < 2) continue;
      if (area(r) >= 0.4 * vpArea) continue; // a whole surface (a map, a backdrop button), not a control
      atoms.push({ kind: 'hit', el, box: r });
    }

    // visible boxes, layers, floats
    const live = [];
    let covered = 0;
    for (const a of atoms) {
      const ci = clipInfo(a.el);
      a.vis = inter(a.box, ci.clip);
      // a text run is also clipped by its own element (an ellipsis box): its Range reports the whole string
      if (a.kind === 'text' && clipsOverflow(a.el)) { const r = a.el.getBoundingClientRect(); a.vis = inter(a.vis, { l: r.left, t: r.top, r: r.right, b: r.bottom }); }
      a.clipBy = ci.by; a.scroller = ci.scroller;
      if (w(a.vis) < 2 || h(a.vis) < 2) continue;
      if (w(inter(a.vis, VP)) < 1 || h(inter(a.vis, VP)) < 1) continue; // R9 off-canvas
      if (layer && !layer.contains(a.el)) { covered++; continue; } // F5
      a.float = a.el.closest(FLOAT_SEL);
      a.pan = a.el.closest(PAN_SEL) !== null;
      a.afford = (() => { for (let x = a.el, i = 0; x && i < 3; x = x.parentElement, i++) { const s = `${typeof x.className === 'string' ? x.className : ''} ${x.getAttribute ? x.getAttribute('data-testid') || '' : ''}`; if (AFFORD_RE.test(s) && (cs(x).position === 'absolute' || cs(x).position === 'sticky')) return true; } return false; })();
      if (a.kind === 'text') { const hh = h(a.vis); a.ink = { l: a.vis.l, r: a.vis.r, t: a.vis.t + 0.18 * hh, b: a.vis.b - 0.14 * hh }; } else a.ink = a.vis;
      a.badge = badgey(a.el);
      a.sticky = stickyish(a.el);
      a.path = path(a.el, root);
      a.sig = sig(a.el.closest('[data-testid]') && a.el.closest('[data-testid]') !== root ? a.el : a.el) ;
      live.push(a);
    }

    const info = (a) => ({ kind: a.kind, path: a.path, sig: sig(a.el), box: rnd(a.vis), ...(a.text ? { text: a.text } : {}) });

    // pairs
    for (let i = 0; i < live.length; i++) {
      const A = live[i];
      if (A.kind === 'art') continue;
      for (let j = i + 1; j < live.length; j++) {
        const B = live[j];
        if (B.kind === 'art') continue;
        const kinds = [A.kind, B.kind].sort().join('x');
        if (kinds === 'iconxicon') continue; // F9
        if (A.el === B.el || A.el.contains(B.el) || B.el.contains(A.el)) continue; // F1
        const I = inter(A.vis, B.vis);
        if (w(I) <= 0 || h(I) <= 0) continue;
        if (contains(A.vis, B.vis) || contains(B.vis, A.vis)) continue; // F2
        if (A.badge || B.badge) {
          const small = area(A.vis) < area(B.vis) ? A : B, big = small === A ? B : A;
          if (small.badge && area(small.vis) <= 0.4 * area(big.vis) && h(small.vis) <= 44) continue; // F3
        }
        if ((A.float && !B.float) || (B.float && !A.float)) continue; // F4
        if (A.afford || B.afford) continue; // F13 scroll affordance over a strip
        if ((A.sticky && !B.sticky && B.scroller) || (B.sticky && !A.sticky && A.scroller)) continue; // F14 a sticky row over the list it pins to
        const IK = inter(A.ink, B.ink);
        const inkMin = A.kind === 'text' && B.kind === 'text' ? 1 : 2;
        if (w(IK) < inkMin || h(IK) < inkMin) continue; // F10 ink: line-box slack only
        if (A.kind === 'text' && B.kind === 'text') {
          if (w(I) < 2 || h(I) < 3) continue;
          const iou = area(I) / (area(A.vis) + area(B.vis) - area(I));
          if (A.text === B.text && iou >= 0.7) continue; // F6
          if (A.text === B.text && (A.aria || B.aria)) continue; // F6 (aria-hidden copy)
        } else if (kinds === 'hitxhit') {
          if (w(I) < 2 || h(I) < 2) continue;
        } else {
          if (w(I) < 3 || h(I) < 3) continue;
          const smaller = Math.min(area(A.vis), area(B.vis));
          if (area(I) < 0.08 * smaller) continue;
        }
        add({ check: 'overlap', pair: kinds, a: info(A), b: info(B), inter: rnd(I) });
      }
    }

    // clipping and viewport
    for (const a of live) {
      if (a.kind === 'art') continue;
      const el = a.el; const c = cs(el);
      if (a.kind === 'text') {
        const ox = c.overflowX !== 'visible', oy = c.overflowY !== 'visible';
        const clamp = c.webkitLineClamp && c.webkitLineClamp !== 'none';
        const ell = c.textOverflow === 'ellipsis';
        if (ox && el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) add({ check: ell ? 'ellipsis' : 'clipX', a: info(a), detail: `${el.scrollWidth} > ${el.clientWidth}`, full: (el.textContent || '').trim().slice(0, 80) });
        else if ((oy || clamp) && el.scrollHeight > el.clientHeight + 2 && el.clientHeight > 0) add({ check: clamp ? 'clamp' : 'clipY', a: info(a), detail: `${el.scrollHeight} > ${el.clientHeight}`, full: (el.textContent || '').trim().slice(0, 80) });
        // C3: cut by an ancestor (not a scroller)
        const cut = { l: a.vis.l - a.box.l, t: a.vis.t - a.box.t, r: a.box.r - a.vis.r, b: a.box.b - a.vis.b };
        const maxCut = Math.max(cut.l, cut.t, cut.r, cut.b);
        if (maxCut >= 2 && a.clipBy && !a.scroller && !a.pan && !(ox && el.scrollWidth > el.clientWidth + 1)) {
          add({ check: 'cutByAncestor', a: info(a), detail: `cut ${Math.round(maxCut)}px by ${path(a.clipBy, root)}`, raw: rnd(a.box) });
        }
      }
      // C4: partly outside the viewport (raw box, unless a scroller owns it)
      const rb = a.kind === 'text' && clipsOverflow(el) ? (() => { const r = el.getBoundingClientRect(); return inter(a.box, { l: r.left, t: r.top, r: r.right, b: r.bottom }); })() : a.box;
      const out = { l: -rb.l, t: -rb.t, r: rb.r - vw, b: rb.b - vh };
      const maxOut = Math.max(out.l, out.t, out.r, out.b);
      // a frame inside the screen that clips it (a stage, a card) is not the screen's edge: only a clip at the edge counts
      const frameClip = a.clipBy && (() => { const r = a.clipBy.getBoundingClientRect(); return (out.l >= 2 && r.left > 2) || (out.r >= 2 && r.right < vw - 2) || (out.t >= 2 && r.top > 2) || (out.b >= 2 && r.bottom < vh - 2); })();
      if (maxOut >= 2 && !a.scroller && !a.pan && !frameClip && w(inter(a.box, VP)) > 0 && h(inter(a.box, VP)) > 0) {
        add({ check: 'offscreen', a: info(a), detail: `out ${Math.round(maxOut)}px (${out.l >= 2 ? 'left ' : ''}${out.r >= 2 ? 'right ' : ''}${out.t >= 2 ? 'top ' : ''}${out.b >= 2 ? 'bottom' : ''})`.trim(), raw: rnd(rb) });
      }
      // N1: safe area
      if ((inset.l || inset.r || inset.b) && !a.pan) {
        const v = a.vis;
        const inL = inset.l && v.l < inset.l - 2 && v.r > 0;
        const inR = inset.r && v.r > vw - inset.r + 2 && v.l < vw;
        const inB = inset.b && a.kind === 'hit' && !a.scroller && v.b > vh - inset.b + 4 && v.t < vh;
        if (inL || inR || inB) {
          // a full-width bar (backgrounds, tab bars) is fine as long as its content is inside: only atoms count
          const by = inL ? Math.round(inset.l - v.l) : inR ? Math.round(v.r - (vw - inset.r)) : Math.round(v.b - (vh - inset.b));
          add({ check: 'notch', sev: a.kind === 'icon' ? 'low' : undefined, a: info(a), detail: `${inL ? 'left' : inR ? 'right' : 'bottom'} band by ${by}px` });
        }
      }
    }
    // page scroll
    const rootEl = root;
    if (rootEl.scrollWidth > rootEl.clientWidth + 1 && cs(rootEl).overflowX !== 'hidden') add({ check: 'pageScroll', detail: `${rootEl.scrollWidth} > ${rootEl.clientWidth}` });
    return { findings, atoms: live.length, covered, layer: layer ? path(layer, root) : null, vw, vh };
  };

  // Draws numbered outlines over finding boxes for a capture; returns a cleanup function name.
  window.__a59mark = function (boxes) {
    const host = document.createElement('div');
    host.id = '__a59marks';
    host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647';
    for (const [i, b] of boxes.entries()) {
      const d = document.createElement('div');
      d.style.cssText = `position:absolute;left:${b.box[0]}px;top:${b.box[1]}px;width:${b.box[2]}px;height:${b.box[3]}px;outline:2px solid ${b.color || '#ff2d55'};outline-offset:0;background:${b.fill || 'rgba(255,45,85,0.12)'}`;
      const t = document.createElement('span');
      t.textContent = String(b.n ?? i + 1);
      t.style.cssText = `position:absolute;left:-2px;top:-14px;font:700 10px/12px monospace;background:${b.color || '#ff2d55'};color:#fff;padding:0 2px`;
      d.appendChild(t);
      host.appendChild(d);
    }
    document.body.appendChild(host);
  };
  window.__a59unmark = function () { document.getElementById('__a59marks')?.remove(); };
})();
