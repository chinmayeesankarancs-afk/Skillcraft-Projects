/* ==========================================================================
   CYPTORIA — Caesar Cipher Parchment & Brass Wheel + Speculatore Game Mode
   ========================================================================== */

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const STEP_DEG = 360 / 26;
const SVG_NS = 'http://www.w3.org/2000/svg';

const mod = (n, m) => ((n % m) + m) % m;

/* ==========================================================================
   CAESAR CIPHER ENGINE (Shared by Main Console & Speculatore Mode)
   ========================================================================== */
function shiftChar(ch, shift, mode) {
  const k = mod(shift, 26);
  const delta = mode === 'decrypt' ? mod(-k, 26) : k;
  const code = ch.charCodeAt(0);

  if (code >= 65 && code <= 90) {
    const x = code - 65;
    const y = mod(x + delta, 26);
    return { out: String.fromCharCode(y + 65), isAlpha: true, x, y };
  }
  if (code >= 97 && code <= 122) {
    const x = code - 97;
    const y = mod(x + delta, 26);
    return { out: String.fromCharCode(y + 97), isAlpha: true, x, y };
  }
  return { out: ch, isAlpha: false, x: null, y: null };
}

function transformText(text, shift, mode) {
  let result = '';
  const traces = [];
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const res = shiftChar(ch, shift, mode);
    result += res.out;
    traces.push({ inChar: ch, outChar: res.out, isAlpha: res.isAlpha, x: res.x, y: res.y });
  }
  return { result, traces };
}

/* ==========================================================================
   APPLICATION STATE
   ========================================================================== */
const state = {
  activeView: 'main', // 'main' | 'speculatore'
  shift: 3,
  mode: 'encrypt', // 'encrypt' | 'decrypt'
  selectedIndex: 7, // 'H' by default so HELLO -> KHOOR is immediately highlighted
  wheelAngle: -3 * STEP_DEG,
  demoTimer: null,
};

const specState = {
  difficulty: 'easy', // 'easy' | 'medium' | 'hard'
  dispatchNumber: 0,
  solvedCount: 0,
  streak: 0,
  mission: null, // { plaintext, ciphertext, shift, courier, topic, clues, hintsUsed, maxHints, attempts, solved }
};

/* ==========================================================================
   SVG HELPERS & PHYSICAL BRASS CIPHER WHEEL (#cipherWheelSvg)
   ========================================================================== */
let largeRotorGroup = null;
let highlightWedge = null;
const outerCellGroups = [];
const innerCellGroups = [];

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function buildSectorPath(cx, cy, rInner, rOuter, startDeg, endDeg) {
  const p1 = polarToCartesian(cx, cy, rOuter, startDeg);
  const p2 = polarToCartesian(cx, cy, rOuter, endDeg);
  const p3 = polarToCartesian(cx, cy, rInner, endDeg);
  const p4 = polarToCartesian(cx, cy, rInner, startDeg);
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function buildCipherWheel() {
  const svg = document.getElementById('cipherWheelSvg');
  if (!svg) return;
  const cx = 280;
  const cy = 280;

  const defs = createSvgEl('defs');

  const outerRimGrad = createSvgEl('radialGradient', { id: 'brassOuterRim', cx: '36%', cy: '32%', r: '68%' });
  outerRimGrad.appendChild(createSvgEl('stop', { offset: '0%', 'stop-color': '#ecd18b' }));
  outerRimGrad.appendChild(createSvgEl('stop', { offset: '55%', 'stop-color': '#b98739' }));
  outerRimGrad.appendChild(createSvgEl('stop', { offset: '88%', 'stop-color': '#855a1f' }));
  outerRimGrad.appendChild(createSvgEl('stop', { offset: '100%', 'stop-color': '#5c3c13' }));
  defs.appendChild(outerRimGrad);

  const outerPlateGrad = createSvgEl('radialGradient', { id: 'brassOuterFace', cx: '38%', cy: '34%', r: '65%' });
  outerPlateGrad.appendChild(createSvgEl('stop', { offset: '0%', 'stop-color': '#9b702e' }));
  outerPlateGrad.appendChild(createSvgEl('stop', { offset: '68%', 'stop-color': '#78521e' }));
  outerPlateGrad.appendChild(createSvgEl('stop', { offset: '100%', 'stop-color': '#553712' }));
  defs.appendChild(outerPlateGrad);

  const innerBrassGrad = createSvgEl('radialGradient', { id: 'brassInnerRotor', cx: '35%', cy: '30%', r: '68%' });
  innerBrassGrad.appendChild(createSvgEl('stop', { offset: '0%', 'stop-color': '#f5db98' }));
  innerBrassGrad.appendChild(createSvgEl('stop', { offset: '52%', 'stop-color': '#cf9b46' }));
  innerBrassGrad.appendChild(createSvgEl('stop', { offset: '88%', 'stop-color': '#9a6b25' }));
  innerBrassGrad.appendChild(createSvgEl('stop', { offset: '100%', 'stop-color': '#6e4915' }));
  defs.appendChild(innerBrassGrad);

  svg.appendChild(defs);

  // Outer knurled brass rim
  svg.appendChild(createSvgEl('circle', {
    cx, cy, r: 276,
    fill: 'url(#brassOuterRim)',
    stroke: '#3c260a',
    'stroke-width': '2.5',
  }));

  for (let t = 0; t < 104; t += 1) {
    const deg = (t * 360) / 104;
    const p1 = polarToCartesian(cx, cy, 271, deg);
    const p2 = polarToCartesian(cx, cy, 276, deg);
    svg.appendChild(createSvgEl('line', {
      x1: p1.x.toFixed(1),
      y1: p1.y.toFixed(1),
      x2: p2.x.toFixed(1),
      y2: p2.y.toFixed(1),
      stroke: 'rgba(42, 26, 6, 0.45)',
      'stroke-width': '1.2',
    }));
  }

  // Outer stationary plaintext ring
  svg.appendChild(createSvgEl('circle', {
    cx, cy, r: 268,
    fill: 'url(#brassOuterFace)',
    stroke: '#442b0c',
    'stroke-width': '2',
  }));

  for (let i = 0; i < 26; i += 1) {
    const startDeg = (i - 0.5) * STEP_DEG;
    const endDeg = (i + 0.5) * STEP_DEG;
    const centerDeg = i * STEP_DEG;

    const g = createSvgEl('g', {
      class: 'wheel-letter-group',
      tabindex: '0',
      role: 'button',
      'aria-label': `Plaintext letter ${ALPHABET[i]}, position ${i}`,
    });

    const sector = createSvgEl('path', {
      d: buildSectorPath(cx, cy, 196, 268, startDeg, endDeg),
      class: 'wheel-cell-bg',
      fill: i % 2 === 0 ? 'rgba(255, 240, 198, 0.08)' : 'rgba(38, 22, 6, 0.14)',
      stroke: 'rgba(54, 34, 10, 0.55)',
      'stroke-width': '1',
    });
    g.appendChild(sector);

    const letterPos = polarToCartesian(cx, cy, 241, centerDeg);
    const letterText = createSvgEl('text', {
      x: letterPos.x,
      y: letterPos.y,
      fill: '#fff3d4',
      'font-family': 'Cinzel, serif',
      'font-size': '19',
      'font-weight': '700',
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      transform: `rotate(${centerDeg} ${letterPos.x} ${letterPos.y})`,
    });
    letterText.textContent = ALPHABET[i];
    g.appendChild(letterText);

    const numPos = polarToCartesian(cx, cy, 212, centerDeg);
    const numText = createSvgEl('text', {
      x: numPos.x,
      y: numPos.y,
      fill: '#f5d996',
      'font-family': 'EB Garamond, serif',
      'font-size': '12.5',
      'font-weight': '700',
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      transform: `rotate(${centerDeg} ${numPos.x} ${numPos.y})`,
    });
    numText.textContent = String(i);
    g.appendChild(numText);

    const selectPlain = () => {
      state.selectedIndex = i;
      syncAllUI();
    };
    g.addEventListener('click', selectPlain);
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectPlain();
      }
    });

    outerCellGroups.push({ g, sector, letterText });
    svg.appendChild(g);
  }

  svg.appendChild(createSvgEl('circle', {
    cx, cy, r: 195,
    fill: 'none',
    stroke: '#2d1c07',
    'stroke-width': '3',
  }));

  // Inner rotating brass ring
  largeRotorGroup = createSvgEl('g', { class: 'wheel-inner-rotor', id: 'largeWheelRotor' });
  largeRotorGroup.appendChild(createSvgEl('circle', {
    cx, cy, r: 193,
    fill: 'url(#brassInnerRotor)',
    stroke: '#f8e3aa',
    'stroke-width': '1.8',
  }));

  for (let i = 0; i < 26; i += 1) {
    const startDeg = (i - 0.5) * STEP_DEG;
    const endDeg = (i + 0.5) * STEP_DEG;
    const centerDeg = i * STEP_DEG;

    const g = createSvgEl('g', { class: 'wheel-letter-group' });
    const sector = createSvgEl('path', {
      d: buildSectorPath(cx, cy, 114, 193, startDeg, endDeg),
      class: 'wheel-cell-bg',
      fill: i % 2 === 0 ? 'rgba(54, 34, 10, 0.08)' : 'rgba(255, 246, 218, 0.1)',
      stroke: 'rgba(68, 43, 12, 0.42)',
      'stroke-width': '1',
    });
    g.appendChild(sector);

    const pos = polarToCartesian(cx, cy, 159, centerDeg);
    const text = createSvgEl('text', {
      x: pos.x,
      y: pos.y,
      fill: '#231506',
      'font-family': 'Cinzel, serif',
      'font-size': '18.5',
      'font-weight': '800',
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      transform: `rotate(${centerDeg} ${pos.x} ${pos.y})`,
    });
    text.textContent = ALPHABET[i];
    g.appendChild(text);

    const t1 = polarToCartesian(cx, cy, 120, centerDeg);
    const t2 = polarToCartesian(cx, cy, 132, centerDeg);
    g.appendChild(createSvgEl('line', {
      x1: t1.x,
      y1: t1.y,
      x2: t2.x,
      y2: t2.y,
      stroke: 'rgba(56, 35, 10, 0.5)',
      'stroke-width': '1.4',
    }));

    g.addEventListener('click', (e) => {
      e.stopPropagation();
      state.selectedIndex = mod(i - state.shift, 26);
      syncAllUI();
    });

    innerCellGroups.push({ g, sector, text });
    largeRotorGroup.appendChild(g);
  }

  svg.appendChild(largeRotorGroup);

  highlightWedge = createSvgEl('path', {
    d: buildSectorPath(cx, cy, 114, 268, -0.5 * STEP_DEG, 0.5 * STEP_DEG),
    fill: 'rgba(255, 236, 178, 0.14)',
    stroke: '#872818',
    'stroke-width': '2.8',
    'pointer-events': 'none',
  });
  svg.appendChild(highlightWedge);

  setupWheelDrag(svg);
}

function setupWheelDrag(svg) {
  let dragging = false;
  let startPointerAngle = 0;
  let startWheelAngle = 0;
  let moved = false;

  const getPointerAngle = (clientX, clientY) => {
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  svg.addEventListener('pointerdown', (e) => {
    const rect = svg.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const dist = Math.hypot(dx, dy);
    const maxR = rect.width * 0.48;
    const minR = rect.width * 0.17;
    if (dist < minR || dist > maxR * 0.72) return;

    dragging = true;
    moved = false;
    startPointerAngle = getPointerAngle(e.clientX, e.clientY);
    startWheelAngle = state.wheelAngle;
    if (largeRotorGroup) largeRotorGroup.classList.add('is-dragging');
    svg.setPointerCapture(e.pointerId);
  });

  svg.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const current = getPointerAngle(e.clientX, e.clientY);
    let delta = current - startPointerAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    if (Math.abs(delta) > 2) moved = true;

    const rawAngle = startWheelAngle + delta;
    state.wheelAngle = rawAngle;
    if (largeRotorGroup) {
      largeRotorGroup.style.transform = `rotate(${rawAngle.toFixed(2)}deg)`;
    }

    const snappedShift = mod(Math.round(-rawAngle / STEP_DEG), 26);
    if (snappedShift !== state.shift) {
      state.shift = snappedShift;
      syncAllUI({ skipWheelAngleUpdate: true });
    }
  });

  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    if (largeRotorGroup) largeRotorGroup.classList.remove('is-dragging');
    if (moved) {
      setShift(state.shift, { forceSnap: true });
    }
    try {
      svg.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture already released
    }
  };

  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', endDrag);
}

/* ==========================================================================
   SHIFT & MODE MANAGEMENT
   ========================================================================== */
function setShift(newShift, { forceSnap = false } = {}) {
  const normalized = mod(Number(newShift) || 0, 26);
  const prevShift = state.shift;

  let stepDiff = normalized - prevShift;
  if (stepDiff > 13) stepDiff -= 26;
  if (stepDiff < -13) stepDiff += 26;

  state.shift = normalized;
  if (forceSnap) {
    const targetMod = -normalized * STEP_DEG;
    const turns = Math.round((state.wheelAngle - targetMod) / 360);
    state.wheelAngle = targetMod + turns * 360;
  } else {
    state.wheelAngle -= stepDiff * STEP_DEG;
  }

  syncAllUI();
}

function setMode(newMode) {
  if (state.mode === newMode) return;
  state.mode = newMode;
  syncAllUI();
}

/* ==========================================================================
   SYNCHRONIZE MAIN CONSOLE & SHARED WHEEL UI
   ========================================================================== */
function syncAllUI({ skipWheelAngleUpdate = false } = {}) {
  const k = state.shift;
  const x = state.selectedIndex;
  const encIdx = mod(x + k, 26);
  const plainChar = ALPHABET[x];
  const cipherChar = ALPHABET[encIdx];

  // 1. Main Control Console Cipher Output
  const inputEl = document.getElementById('messageInput');
  const outputEl = document.getElementById('messageOutput');
  const charCountEl = document.getElementById('charCountLabel');
  const inputLamp = document.getElementById('inputLamp');
  const outputModeLabel = document.getElementById('outputModeLabel');
  const modeBadgeText = document.getElementById('modeBadgeText');
  const encryptBtn = document.getElementById('encryptBtn');
  const decryptBtn = document.getElementById('decryptBtn');

  const rawText = inputEl ? inputEl.value : '';
  const { result, traces } = transformText(rawText, k, state.mode);
  if (outputEl) outputEl.value = result;

  if (charCountEl) {
    const count = rawText.length;
    charCountEl.textContent = `${count} ${count === 1 ? 'CHAR' : 'CHARS'}`;
  }
  if (inputLamp) {
    inputLamp.classList.toggle('ink-status--active', rawText.trim().length > 0);
  }

  const isEncrypt = state.mode === 'encrypt';
  if (outputModeLabel) {
    outputModeLabel.textContent = isEncrypt ? 'ENCRYPTED OUTPUT' : 'DECRYPTED OUTPUT';
  }
  if (modeBadgeText) {
    modeBadgeText.textContent = isEncrypt ? 'ENCRYPTING' : 'DECRYPTING';
  }
  if (encryptBtn) {
    encryptBtn.classList.toggle('seal-btn--active', isEncrypt);
    encryptBtn.setAttribute('aria-pressed', String(isEncrypt));
  }
  if (decryptBtn) {
    decryptBtn.classList.toggle('seal-btn--active', !isEncrypt);
    decryptBtn.setAttribute('aria-pressed', String(!isEncrypt));
  }

  // 2. Shift Readouts
  const shiftDisplay = document.getElementById('shiftValueDisplay');
  const shiftRange = document.getElementById('shiftRange');
  const shiftDirNote = document.getElementById('shiftDirectionNote');

  if (shiftDisplay) shiftDisplay.textContent = String(k);
  if (shiftRange) shiftRange.value = String(k);
  if (shiftDirNote) {
    const dirWord = isEncrypt ? 'FORWARD +' : 'BACKWARD −';
    shiftDirNote.textContent = `${dirWord}${k} ${k === 1 ? 'POSITION' : 'POSITIONS'}`;
  }

  // 3. Letter-by-Letter Transcription Strip
  const traceTokens = document.getElementById('traceTokens');
  const traceFormulaSummary = document.getElementById('traceFormulaSummary');
  if (traceFormulaSummary) {
    traceFormulaSummary.textContent = isEncrypt
      ? `E(x) = (x + ${k}) mod 26`
      : `D(x) = (x − ${k}) mod 26`;
  }
  if (traceTokens) {
    traceTokens.innerHTML = '';
    const slice = traces.slice(0, 18);
    if (slice.length === 0) {
      const empty = document.createElement('span');
      empty.className = 'ink-micro';
      empty.textContent = 'INSCRIBE A MESSAGE ABOVE TO INSPECT LETTER TRANSFORMATIONS';
      traceTokens.appendChild(empty);
    } else {
      slice.forEach((item) => {
        const chip = document.createElement(item.isAlpha ? 'button' : 'span');
        if (item.isAlpha) {
          chip.type = 'button';
          chip.className = 'trace-chip';
          chip.title = `Inspect ${item.inChar.toUpperCase()} (${item.x}) → ${item.outChar.toUpperCase()} (${item.y})`;
          chip.innerHTML = `<span>${item.inChar}</span><span class="trace-chip__arrow">→</span><span class="trace-chip__out">${item.outChar}</span>`;
          chip.addEventListener('click', () => {
            state.selectedIndex = isEncrypt ? item.x : item.y;
            syncAllUI();
          });
        } else {
          chip.className = 'trace-chip trace-chip--punct';
          chip.textContent = item.inChar === ' ' ? '␣' : item.inChar;
        }
        traceTokens.appendChild(chip);
      });
      if (traces.length > 18) {
        const more = document.createElement('span');
        more.className = 'ink-micro';
        more.textContent = `+${traces.length - 18} MORE`;
        traceTokens.appendChild(more);
      }
    }
  }

  // 4. Brass Cipher Wheel Rotation & Highlight
  if (!skipWheelAngleUpdate && largeRotorGroup) {
    largeRotorGroup.style.transform = `rotate(${state.wheelAngle.toFixed(2)}deg)`;
  }

  if (highlightWedge) {
    const startDeg = (x - 0.5) * STEP_DEG;
    const endDeg = (x + 0.5) * STEP_DEG;
    highlightWedge.setAttribute('d', buildSectorPath(280, 280, 114, 268, startDeg, endDeg));
  }

  outerCellGroups.forEach((cell, idx) => {
    const active = idx === x;
    cell.sector.setAttribute(
      'fill',
      active ? 'rgba(135, 40, 24, 0.34)' : idx % 2 === 0 ? 'rgba(255, 240, 198, 0.08)' : 'rgba(38, 22, 6, 0.14)',
    );
    cell.letterText.setAttribute('fill', active ? '#fff9e6' : '#fff3d4');
  });

  innerCellGroups.forEach((cell, idx) => {
    const active = idx === encIdx;
    cell.sector.setAttribute(
      'fill',
      active ? 'rgba(255, 243, 204, 0.44)' : idx % 2 === 0 ? 'rgba(54, 34, 10, 0.08)' : 'rgba(255, 246, 218, 0.1)',
    );
    cell.text.setAttribute('fill', active ? '#6b1609' : '#231506');
  });

  // 5. Center Wheel Hub & Rotor Alignment Inspector
  const wheelHubShift = document.getElementById('wheelHubShift');
  const wheelHubMap = document.getElementById('wheelHubMap');
  const inspPlainChar = document.getElementById('inspPlainChar');
  const inspPlainIdx = document.getElementById('inspPlainIdx');
  const inspCipherChar = document.getElementById('inspCipherChar');
  const inspCipherIdx = document.getElementById('inspCipherIdx');
  const inspShiftTag = document.getElementById('inspShiftTag');
  const inspCalculation = document.getElementById('inspCalculation');
  const inspWrapNote = document.getElementById('inspWrapNote');

  if (wheelHubShift) wheelHubShift.textContent = `k = ${k}`;
  if (wheelHubMap) wheelHubMap.textContent = `${plainChar} → ${cipherChar}`;
  if (inspPlainChar) inspPlainChar.textContent = plainChar;
  if (inspPlainIdx) inspPlainIdx.textContent = `x = ${x}`;
  if (inspCipherChar) inspCipherChar.textContent = cipherChar;
  if (inspCipherIdx) inspCipherIdx.textContent = `E(x) = ${encIdx}`;
  if (inspShiftTag) inspShiftTag.textContent = `+${k}`;

  if (inspCalculation) {
    const rawSum = x + k;
    const wrapStr = rawSum >= 26 ? ` = ${rawSum} mod 26` : '';
    inspCalculation.innerHTML = `<code>E(${x}) = (${x} + ${k}) mod 26${wrapStr} = ${encIdx} → ${cipherChar}</code>`;
  }
  if (inspWrapNote) {
    if (x + k >= 26) {
      inspWrapNote.innerHTML = `Because <strong>${x} + ${k} = ${x + k} ≥ 26</strong>, the wheel wraps past <strong>Z (25)</strong> back through <strong>A (0)</strong> to land on <strong>${cipherChar} (${encIdx})</strong>.`;
    } else {
      inspWrapNote.innerHTML = `At shift <strong>k = ${k}</strong>, outer plaintext <strong>${plainChar} (${x})</strong> aligns with inner ciphertext <strong>${cipherChar} (${encIdx})</strong>.`;
    }
  }

  // 6. Speculatore Wheel Decoding Aid (when playing Speculatore mode)
  const specWheelReadout = document.getElementById('specWheelReadout');
  const specWheelPairText = document.getElementById('specWheelPairText');
  if (specWheelReadout) {
    specWheelReadout.textContent = `TEST SHIFT k = ${k}`;
  }
  if (specWheelPairText) {
    specWheelPairText.innerHTML = `At test shift <strong>k = ${k}</strong>: Outer Plain <strong>${plainChar}</strong> ↔ Inner Cipher <strong>${cipherChar}</strong> (Cipher <strong>${cipherChar}</strong> decodes to <strong>${plainChar}</strong>)`;
  }
}

/* ==========================================================================
   DEMO STEPPER (HELLO -> KHOOR at k=3 on Main Console)
   ========================================================================== */
function stopDemoAnimation() {
  if (state.demoTimer) {
    clearInterval(state.demoTimer);
    state.demoTimer = null;
  }
  const btn = document.getElementById('animateDemoBtn');
  if (btn) btn.textContent = '▶ ANIMATE HELLO → KHOOR';
}

function runDemoAnimation() {
  if (state.demoTimer) {
    stopDemoAnimation();
    return;
  }
  state.mode = 'encrypt';
  setShift(3);

  const inputEl = document.getElementById('messageInput');
  if (inputEl && inputEl.value.trim() === '') {
    inputEl.value = 'HELLO';
  }

  const demoSequence = [7, 4, 11, 11, 14]; // H, E, L, L, O
  const cells = document.querySelectorAll('.demo-cell');
  const btn = document.getElementById('animateDemoBtn');
  if (btn) btn.textContent = '■ STOP DEMO';

  let step = 0;
  const advance = () => {
    if (step >= demoSequence.length) {
      stopDemoAnimation();
      return;
    }
    state.selectedIndex = demoSequence[step];
    cells.forEach((c, idx) => c.classList.toggle('is-active', idx === step));
    syncAllUI();
    step += 1;
  };

  advance();
  state.demoTimer = setInterval(advance, 950);
}

/* ==========================================================================
   SPECULATORE — DYNAMIC ROMAN DISPATCH GENERATOR & GAMEPLAY LOGIC
   ========================================================================== */
const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

const DISPATCH_POOLS = {
  easy: {
    couriers: ['GALLIC SCOUT', 'RIVER WATCH', 'GATE COURIER'],
    topics: ['frontier defense', 'river patrol', 'garrison supplies', 'watchtower signals'],
    build() {
      const pattern = Math.random() < 0.65 ? 'imperative' : 'report';
      if (pattern === 'imperative') {
        const actions = ['HOLD', 'GUARD', 'SCOUT', 'WATCH', 'SECURE', 'DEFEND', 'FORTIFY', 'PATROL'];
        const targets = [
          'THE NORTH GATE',
          'THE STONE BRIDGE',
          'THE RIVER FORD',
          'THE SIGNAL TOWER',
          'THE CAMP WALL',
          'THE HARBOR PIER',
          'THE SUPPLY ROAD',
          'THE VALLEY PASS',
          'THE HILL FORT',
          'THE EASTERN POST',
        ];
        return { text: `${pickRandom(actions)} ${pickRandom(targets)}`, topic: 'garrison defense' };
      }
      const units = ['THIRD COHORT', 'FIFTH LEGION', 'SCOUT TROOP', 'HARBOR WATCH', 'RIVER GUARD'];
      const verbs = ['HOLDS', 'GUARDS', 'PATROLS', 'WATCHES', 'SECURES'];
      const places = ['THE BRIDGE', 'THE RIDGE', 'THE GATE', 'THE ROAD', 'THE TOWER', 'THE FORD'];
      return { text: `${pickRandom(units)} ${pickRandom(verbs)} ${pickRandom(places)}`, topic: 'troop deployment' };
    },
  },
  medium: {
    couriers: ['ALPINE OUTPOST', 'RHINE PATROL', 'PRAETORIAN DISPATCH'],
    build() {
      const units = [
        'FIRST LEGION',
        'TENTH COHORT',
        'AUXILIARY CAVALRY',
        'PRAETORIAN SCOUTS',
        'FRONTIER WATCH',
        'SEVENTH LEGION',
      ];
      const actions = [
        'ADVANCE TO',
        'REINFORCE',
        'WITHDRAW FROM',
        'INTERCEPT COURIERS NEAR',
        'HOLD POSITION AT',
        'OBSERVE ENEMY CAMPS NEAR',
      ];
      const places = [
        'THE RUBICON CROSSING',
        'THE NORTHERN RIDGE',
        'THE AQUEDUCT ARCHES',
        'THE RHINE OUTPOST',
        'THE MOUNTAIN DEFILE',
        'THE COASTAL HARBOR',
        'THE OLD GRANARY',
      ];
      const timings = [
        'BEFORE DAWN.',
        'AT FIRST LIGHT!',
        'BY MIDNIGHT.',
        'AT THE THIRD WATCH!',
        'WITHOUT DELAY.',
        'BEFORE SUNSET.',
      ];
      return {
        text: `${pickRandom(units)} ${pickRandom(actions)} ${pickRandom(places)} ${pickRandom(timings)}`,
        topic: 'legion movement and timing',
      };
    },
  },
  hard: {
    couriers: ['DEEP COVER AGENT', 'IMPERIAL CIPHER', 'SHADOW COURIER'],
    build() {
      const headers = [
        'REPORT FROM GAUL:',
        'IMPERIAL SEAL:',
        'NIGHT DISPATCH:',
        'FRONTIER CIPHER:',
        'PRAETORIAN BRIEF:',
      ];
      const observations = [
        'ENEMY CAVALRY MASSING BEYOND THE RHINE',
        'RIVAL SCOUTS HAVE CROSSED THE NORTHERN FORD',
        'SUPPLY WAGONS ARE DELAYED AT THE ALPINE PASS',
        'SIGNAL FIRES BURN ALONG THE EASTERN RIDGE',
        'HOSTILE BARGES GATHER NEAR THE HARBOR MOUTH',
      ];
      const directives = [
        'FORTIFY THE STONE BRIDGE',
        'DOUBLE THE NIGHT WATCH',
        'DISPATCH RIDERS TO ROME',
        'CONCEAL ALL LEGION BANNERS',
        'HOLD THE VALLEY ROAD',
      ];
      const contingencies = [
        'UNTIL THE NINTH LEGION ARRIVES!',
        'BEFORE THE MOON SETS TONIGHT.',
        'OR THE WESTERN FLANK WILL FALL!',
        'AND BURN THIS SCROLL AT DAWN.',
        'WHILE OUR SCOUTS TRACK THEIR CAMP.',
      ];
      return {
        text: `${pickRandom(headers)} ${pickRandom(observations)}; ${pickRandom(directives)} ${pickRandom(contingencies)}`,
        topic: 'classified strategic intelligence',
      };
    },
  },
};

function generateDispatch(difficulty, prevPlaintext, prevShift) {
  const pool = DISPATCH_POOLS[difficulty] || DISPATCH_POOLS.easy;
  let built = pool.build();
  let guard = 0;
  while (built.text === prevPlaintext && guard < 12) {
    built = pool.build();
    guard += 1;
  }

  const minShift = difficulty === 'hard' ? 2 : 1;
  const maxShift = difficulty === 'hard' ? 24 : 25;
  let shift = minShift + Math.floor(Math.random() * (maxShift - minShift + 1));
  if (shift === prevShift) {
    shift = shift >= maxShift ? minShift : shift + 1;
  }

  const ciphertext = transformText(built.text, shift, 'encrypt').result;
  const courier = pickRandom(pool.couriers);

  return {
    plaintext: built.text,
    ciphertext,
    shift,
    courier,
    topic: built.topic,
  };
}

function getFirstAlphaMapping(plaintext, ciphertext) {
  for (let i = 0; i < plaintext.length; i += 1) {
    const p = plaintext[i].toUpperCase();
    const idx = ALPHABET.indexOf(p);
    if (idx !== -1) {
      return {
        plainChar: p,
        cipherChar: ciphertext[i].toUpperCase(),
        plainIdx: idx,
        cipherIdx: ALPHABET.indexOf(ciphertext[i].toUpperCase()),
      };
    }
  }
  return null;
}

function startNewMission() {
  const diff = specState.difficulty;
  const prevPlain = specState.mission ? specState.mission.plaintext : '';
  const prevShift = specState.mission ? specState.mission.shift : null;

  const generated = generateDispatch(diff, prevPlain, prevShift);
  specState.dispatchNumber += 1;

  const clues = [];
  if (diff === 'easy') {
    const first = getFirstAlphaMapping(generated.plaintext, generated.ciphertext);
    if (first) {
      clues.push(
        `Starter Decoding: The first cipher letter '${first.cipherChar}' (position ${first.cipherIdx}) shifted backward by ${generated.shift} gives '${first.plainChar}' (position ${first.plainIdx}).`,
      );
    }
  }

  const maxHints = diff === 'easy' ? Infinity : diff === 'medium' ? 2 : 0;

  specState.mission = {
    ...generated,
    clues,
    hintsUsed: 0,
    maxHints,
    attempts: 0,
    solved: false,
    revealedWordsCount: 0,
  };

  // In Medium/Hard, make sure the wheel does not accidentally begin pre-aligned to the answer
  if (diff !== 'easy' && state.shift === generated.shift) {
    setShift(mod(generated.shift + 4, 25) + 1);
  }

  const answerInput = document.getElementById('specAnswerInput');
  if (answerInput) answerInput.value = '';

  const feedbackEl = document.getElementById('specFeedback');
  if (feedbackEl) {
    feedbackEl.hidden = true;
    feedbackEl.className = 'mission-feedback';
    feedbackEl.innerHTML = '';
  }

  renderSpeculatoreUI();
}

function requestSpeculatoreHint() {
  const m = specState.mission;
  if (!m || m.solved) return;

  if (specState.difficulty === 'hard') return;

  if (specState.difficulty === 'medium') {
    if (m.hintsUsed >= m.maxHints) return;
    m.hintsUsed += 1;

    if (m.hintsUsed === 1) {
      const low = Math.max(1, m.shift - (m.shift % 5));
      const high = Math.min(25, low + 5);
      const wordCount = m.plaintext.split(/\s+/).length;
      m.clues.push(
        `Field Note (1/2): The encryption shift k lies between ${low} and ${high} (inclusive). Decryption steps backward (−k) across a ${wordCount}-word dispatch regarding ${m.topic}.`,
      );
    } else if (m.hintsUsed === 2) {
      const words = m.plaintext.split(/\s+/);
      const firstAlpha = getFirstAlphaMapping(m.plaintext, m.ciphertext);
      const parity = m.shift % 2 === 0 ? 'even' : 'odd';
      const fragment = firstAlpha
        ? `Cipher letter '${firstAlpha.cipherChar}' decodes to '${firstAlpha.plainChar}'`
        : 'Check letter frequencies';
      m.clues.push(
        `Intercepted Fragment (2/2): The shift k is an ${parity} number. ${fragment}, and the opening word has ${words[0].replace(/[^A-Z]/gi, '').length} letters.`,
      );
    }
  } else if (specState.difficulty === 'easy') {
    m.hintsUsed += 1;
    const words = m.plaintext.split(/\s+/);
    if (m.revealedWordsCount < words.length) {
      const idx = m.revealedWordsCount;
      const plainWord = words[idx];
      const cipherWord = m.ciphertext.split(/\s+/)[idx];
      m.clues.push(`Word ${idx + 1} Decoded: "${cipherWord}" → "${plainWord}".`);
      m.revealedWordsCount += 1;
    } else {
      m.clues.push(`All ${words.length} words of this dispatch have been revealed above.`);
    }
  }

  renderSpeculatoreUI();
}

function submitSpeculatoreAnswer() {
  const m = specState.mission;
  if (!m) return;

  const answerInput = document.getElementById('specAnswerInput');
  const feedbackEl = document.getElementById('specFeedback');
  if (!answerInput || !feedbackEl) return;

  const rawAnswer = answerInput.value;
  if (rawAnswer.trim() === '') {
    feedbackEl.hidden = false;
    feedbackEl.className = 'mission-feedback mission-feedback--warning';
    feedbackEl.innerHTML = `
      <div class="mission-feedback__title">EMPTY TRANSMISSION</div>
      <div>Inscribe your decoded message before submitting the intelligence report.</div>
    `;
    answerInput.focus();
    return;
  }

  if (m.solved) return;

  const normalizedGuess = rawAnswer.trim().toUpperCase();
  const normalizedTarget = m.plaintext.trim().toUpperCase();

  if (normalizedGuess === normalizedTarget) {
    m.solved = true;
    specState.solvedCount += 1;
    specState.streak += 1;

    feedbackEl.hidden = false;
    feedbackEl.className = 'mission-feedback mission-feedback--success';
    feedbackEl.innerHTML = `
      <div class="mission-feedback__title">MISSION ACCOMPLISHED • TRANSMISSION DECODED</div>
      <div>Confirmed Shift <strong>k = ${m.shift}</strong>. True dispatch verified: <strong>${m.plaintext}</strong></div>
    `;
  } else {
    m.attempts += 1;
    specState.streak = 0;

    feedbackEl.hidden = false;
    feedbackEl.className = 'mission-feedback mission-feedback--error';
    feedbackEl.innerHTML = `
      <div class="mission-feedback__title">DECODING UNSUCCESSFUL • TRY AGAIN</div>
      <div>Attempt #${m.attempts} did not match the intercepted dispatch. Rotate the brass wheel to verify your shift alignment and preserve punctuation.</div>
    `;
  }

  renderSpeculatoreUI();
}

function renderSpeculatoreUI() {
  const m = specState.mission;
  if (!m) return;

  const tierLabels = {
    easy: 'EASY — GUIDED',
    medium: 'MEDIUM — RESTRICTED',
    hard: 'HARD — DEEP COVER',
  };

  // Difficulty cards active state
  document.querySelectorAll('.difficulty-card').forEach((card) => {
    const active = card.dataset.difficulty === specState.difficulty;
    card.classList.toggle('is-selected', active);
    card.setAttribute('aria-pressed', String(active));
  });

  // Ledger bar
  const tierBadge = document.getElementById('specTierBadge');
  const dispatchNum = document.getElementById('specDispatchNum');
  const solvedCount = document.getElementById('specSolvedCount');
  const streakCount = document.getElementById('specStreakCount');
  const missionStatus = document.getElementById('specMissionStatus');

  if (tierBadge) tierBadge.textContent = tierLabels[specState.difficulty];
  if (dispatchNum) dispatchNum.textContent = `#${specState.dispatchNumber}`;
  if (solvedCount) solvedCount.textContent = String(specState.solvedCount);
  if (streakCount) streakCount.textContent = String(specState.streak);
  if (missionStatus) {
    missionStatus.textContent = m.solved ? 'DECODED' : 'AWAITING DECODING';
    missionStatus.classList.toggle('is-decoded', m.solved);
  }

  // Intercepted Transmission
  const courierTag = document.getElementById('specCourierTag');
  const ciphertextDisplay = document.getElementById('specCiphertextDisplay');
  const autoIntel = document.getElementById('specAutoIntel');

  if (courierTag) courierTag.textContent = m.courier;
  if (ciphertextDisplay) ciphertextDisplay.textContent = m.ciphertext;

  if (autoIntel) {
    if (specState.difficulty === 'easy') {
      autoIntel.innerHTML = `
        <span class="intercept-intel-badge">SHIFT KEY REVEALED: k = ${m.shift}</span>
        <span>Direction Hint: Step <strong>backward by ${m.shift}</strong> positions (read each ciphertext letter on the inner brass ring and follow its aligned plaintext letter on the outer ring).</span>
      `;
    } else if (specState.difficulty === 'medium') {
      autoIntel.innerHTML = `
        <span class="intercept-intel-badge">SHIFT CONCEALED</span>
        <span>Rotate the brass wheel to test shifts. You may request up to <strong>2 field clues</strong> for this transmission.</span>
      `;
    } else {
      autoIntel.innerHTML = `
        <span class="intercept-intel-badge">DEEP COVER • NO CLUES</span>
        <span>No shift value, direction, or clues are available. Deduce the key independently with the brass wheel.</span>
      `;
    }
  }

  // Clues & Hints Panel
  const hintsRemaining = document.getElementById('specHintsRemaining');
  const cluesList = document.getElementById('specCluesList');
  const requestHintBtn = document.getElementById('requestHintBtn');

  if (hintsRemaining) {
    if (specState.difficulty === 'easy') {
      hintsRemaining.textContent = 'HINTS: UNLIMITED';
    } else if (specState.difficulty === 'medium') {
      const left = Math.max(0, m.maxHints - m.hintsUsed);
      hintsRemaining.textContent = `HINTS REMAINING: ${left} / ${m.maxHints}`;
    } else {
      hintsRemaining.textContent = 'HINTS: 0 (LOCKED)';
    }
  }

  if (cluesList) {
    cluesList.innerHTML = '';
    if (m.clues.length === 0) {
      const li = document.createElement('li');
      li.className = 'clues-list__empty';
      li.textContent =
        specState.difficulty === 'hard'
          ? 'Deep Cover protocol active — no intelligence clues permitted.'
          : 'No additional clues requested yet.';
      cluesList.appendChild(li);
    } else {
      m.clues.forEach((text) => {
        const li = document.createElement('li');
        li.textContent = text;
        cluesList.appendChild(li);
      });
    }
  }

  if (requestHintBtn) {
    if (specState.difficulty === 'hard') {
      requestHintBtn.disabled = true;
      requestHintBtn.textContent = 'NO CLUES IN DEEP COVER';
    } else if (specState.difficulty === 'medium' && m.hintsUsed >= m.maxHints) {
      requestHintBtn.disabled = true;
      requestHintBtn.textContent = 'ALL CLUES USED (2/2)';
    } else if (m.solved) {
      requestHintBtn.disabled = true;
      requestHintBtn.textContent = 'DISPATCH DECODED';
    } else {
      requestHintBtn.disabled = false;
      requestHintBtn.textContent = '✦ REQUEST CLUE';
    }
  }
}

/* ==========================================================================
   VIEW NAVIGATION & SHARED INTERACTIVE WHEEL MOUNTING
   ========================================================================== */
function switchView(targetView, scrollTargetId = null) {
  const mainView = document.getElementById('mainAppView');
  const specView = document.getElementById('speculatoreView');
  const specNavBtn = document.getElementById('speculatoreNavBtn');
  const sharedWheel = document.getElementById('sharedWheelStage');
  const consoleSlot = document.getElementById('consoleWheelSlot');
  const specSlot = document.getElementById('speculatoreWheelSlot');
  const demoBtn = document.getElementById('animateDemoBtn');

  if (!mainView || !specView || !sharedWheel) return;

  stopDemoAnimation();
  state.activeView = targetView;

  if (targetView === 'speculatore') {
    mainView.hidden = true;
    specView.hidden = false;
    if (specSlot) specSlot.appendChild(sharedWheel);
    if (demoBtn) demoBtn.hidden = true;
    if (specNavBtn) specNavBtn.textContent = '← Return to Console';

    if (!specState.mission) {
      startNewMission();
    } else {
      renderSpeculatoreUI();
    }
    syncAllUI();
    window.scrollTo({ top: 0, behavior: 'auto' });
  } else {
    specView.hidden = true;
    mainView.hidden = false;
    if (consoleSlot) consoleSlot.appendChild(sharedWheel);
    if (demoBtn) demoBtn.hidden = false;
    if (specNavBtn) specNavBtn.textContent = 'Become a Speculatore';
    syncAllUI();

    if (scrollTargetId) {
      const targetEl = document.querySelector(scrollTargetId);
      if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }
}

/* ==========================================================================
   SCROLL PROGRESS FALLBACK
   ========================================================================== */
function setupScrollProgressFallback() {
  const progressBar = document.getElementById('scrollProgress');
  const supportsTimeline =
    typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline', 'scroll()');
  if (supportsTimeline || !progressBar) return;

  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = scrollable > 0 ? Math.min(1, Math.max(0, scrollTop / scrollable)) : 0;
        progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
        ticking = false;
      });
    },
    { passive: true },
  );
}

/* ==========================================================================
   EVENT BINDINGS & BOOTSTRAP
   ========================================================================== */
function bindEvents() {
  const inputEl = document.getElementById('messageInput');
  const shiftRange = document.getElementById('shiftRange');
  const shiftDecBtn = document.getElementById('shiftDecBtn');
  const shiftIncBtn = document.getElementById('shiftIncBtn');
  const encryptBtn = document.getElementById('encryptBtn');
  const decryptBtn = document.getElementById('decryptBtn');
  const clearBtn = document.getElementById('clearInputBtn');
  const swapBtn = document.getElementById('swapBtn');
  const copyBtn = document.getElementById('copyOutputBtn');
  const copyFeedback = document.getElementById('copyFeedback');

  const wheelStepBackBtn = document.getElementById('wheelStepBackBtn');
  const wheelStepFwdBtn = document.getElementById('wheelStepFwdBtn');
  const wheelReset3Btn = document.getElementById('wheelReset3Btn');
  const animateDemoBtn = document.getElementById('animateDemoBtn');

  // Main Console Inputs
  if (inputEl) {
    inputEl.addEventListener('input', () => {
      const val = inputEl.value;
      for (let i = val.length - 1; i >= 0; i -= 1) {
        const idx = ALPHABET.indexOf(val[i].toUpperCase());
        if (idx !== -1) {
          state.selectedIndex = idx;
          break;
        }
      }
      syncAllUI();
    });
  }

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!inputEl) return;
      inputEl.value = btn.dataset.preset;
      const firstAlpha = ALPHABET.indexOf(inputEl.value[0]?.toUpperCase() || 'H');
      if (firstAlpha !== -1) state.selectedIndex = firstAlpha;
      syncAllUI();
    });
  });

  if (clearBtn && inputEl) {
    clearBtn.addEventListener('click', () => {
      inputEl.value = '';
      inputEl.focus();
      syncAllUI();
    });
  }

  if (shiftRange) shiftRange.addEventListener('input', (e) => setShift(Number(e.target.value)));
  if (shiftDecBtn) shiftDecBtn.addEventListener('click', () => setShift(state.shift - 1));
  if (shiftIncBtn) shiftIncBtn.addEventListener('click', () => setShift(state.shift + 1));
  if (wheelStepBackBtn) wheelStepBackBtn.addEventListener('click', () => setShift(state.shift - 1));
  if (wheelStepFwdBtn) wheelStepFwdBtn.addEventListener('click', () => setShift(state.shift + 1));
  if (wheelReset3Btn) wheelReset3Btn.addEventListener('click', () => setShift(3));
  if (animateDemoBtn) animateDemoBtn.addEventListener('click', runDemoAnimation);
  if (encryptBtn) encryptBtn.addEventListener('click', () => setMode('encrypt'));
  if (decryptBtn) decryptBtn.addEventListener('click', () => setMode('decrypt'));

  if (swapBtn && inputEl) {
    swapBtn.addEventListener('click', () => {
      const outputEl = document.getElementById('messageOutput');
      if (!outputEl) return;
      inputEl.value = outputEl.value;
      setMode(state.mode === 'encrypt' ? 'decrypt' : 'encrypt');
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const outputEl = document.getElementById('messageOutput');
      if (!outputEl || !outputEl.value) return;
      try {
        await navigator.clipboard.writeText(outputEl.value);
        if (copyFeedback) copyFeedback.textContent = 'COPIED';
        setTimeout(() => {
          if (copyFeedback) copyFeedback.textContent = '';
        }, 2000);
      } catch {
        outputEl.select();
        document.execCommand('copy');
        if (copyFeedback) copyFeedback.textContent = 'COPIED';
      }
    });
  }

  document.querySelectorAll('.demo-cell').forEach((cell) => {
    cell.addEventListener('click', () => {
      stopDemoAnimation();
      setShift(3);
      const idx = ALPHABET.indexOf(cell.dataset.plain || 'H');
      if (idx !== -1) state.selectedIndex = idx;
      document.querySelectorAll('.demo-cell').forEach((c) => c.classList.remove('is-active'));
      cell.classList.add('is-active');
      syncAllUI();
    });
  });

  // Navigation & Speculatore Mode Triggers
  const specNavBtn = document.getElementById('speculatoreNavBtn');
  const backToConsoleBtn = document.getElementById('backToConsoleBtn');
  const beginMissionBtn = document.getElementById('beginMissionBtn');

  if (specNavBtn) {
    specNavBtn.addEventListener('click', () => {
      if (state.activeView === 'speculatore') {
        switchView('main');
      } else {
        switchView('speculatore');
      }
    });
  }

  if (backToConsoleBtn) {
    backToConsoleBtn.addEventListener('click', () => switchView('main'));
  }

  document.querySelectorAll('[data-nav-view="main"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (state.activeView !== 'main') {
        e.preventDefault();
        switchView('main', href);
      }
    });
  });

  if (beginMissionBtn) {
    beginMissionBtn.addEventListener('click', () => {
      const diffDeck = document.getElementById('difficultyDeck');
      if (diffDeck) diffDeck.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Difficulty Selection Cards
  document.querySelectorAll('.difficulty-card').forEach((card) => {
    card.addEventListener('click', () => {
      const nextDiff = card.dataset.difficulty;
      if (!nextDiff) return;
      specState.difficulty = nextDiff;
      startNewMission();
      const station = document.getElementById('missionStation');
      if (station) station.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });

  // Speculatore Gameplay Actions
  const requestHintBtn = document.getElementById('requestHintBtn');
  const submitAnswerBtn = document.getElementById('submitAnswerBtn');
  const skipMissionBtn = document.getElementById('skipMissionBtn');
  const newMissionBtn = document.getElementById('newMissionBtn');
  const specAnswerInput = document.getElementById('specAnswerInput');

  if (requestHintBtn) requestHintBtn.addEventListener('click', requestSpeculatoreHint);
  if (submitAnswerBtn) submitAnswerBtn.addEventListener('click', submitSpeculatoreAnswer);
  if (skipMissionBtn) skipMissionBtn.addEventListener('click', startNewMission);
  if (newMissionBtn) newMissionBtn.addEventListener('click', startNewMission);

  if (specAnswerInput) {
    specAnswerInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        submitSpeculatoreAnswer();
      }
    });
  }
}

function init() {
  buildCipherWheel();
  bindEvents();
  setupScrollProgressFallback();
  syncAllUI({ skipWheelAngleUpdate: false });
}

document.addEventListener('DOMContentLoaded', init);
