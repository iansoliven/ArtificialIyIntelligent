/* Original, scalable instrument drawings. The tray is projected from the
   model's current contents. The bead on the table is the actual draw. */
const Art = (() => {
  'use strict';

  const paths = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
    menace: '<path d="M8 2v20M16 2v20M2 8h20M2 16h20"/><path d="m2.6 2.6 2.8 2.8m0-2.8L2.6 5.4M18.6 18.6l2.8 2.8m0-2.8-2.8 2.8"/><circle cx="12" cy="12" r="1.75"/>',
    hexapawn: '<path d="M8.5 9.7A4.65 4.65 0 1 1 15.5 9.7l1.5 1.5v1.3H7v-1.3zM9 12.5c0 3-1.6 4.4-3.3 5.7l-.7 3h14l-.7-3c-1.7-1.3-3.3-2.7-3.3-5.7M6 18.2h12"/>',
    perceptron: '<circle cx="5" cy="5" r="2.65"/><circle cx="5" cy="19" r="2.65"/><circle cx="19" cy="12" r="3.15"/><path d="m7.35 6.2 8.8 4.4m-8.8 7.2 8.8-4.4M5 7.7v8.6"/>',
    book: '<path d="M12 6C9 3.5 5 3.5 2 4.8V20c3.3-1.5 7.8-1.3 10 1 2.2-2.3 6.7-2.5 10-1V4.8C19 3.5 15 3.5 12 6Zm0 0v15"/>',
    mute: '<path d="M11 4 6 8H2v8h4l5 4zM16 9l6 6m0-6-6 6"/>',
    sound: '<path d="M11 4 6 8H2v8h4l5 4zM15 8.5a5 5 0 0 1 0 7M18 5a9 9 0 0 1 0 14"/>',
    restart: '<path d="M3.5 10A8.6 8.6 0 1 1 5 17M3 4v6h6"/>',
    auto: '<path fill="currentColor" d="M2.7 5.2c0-.7.7-1 1.2-.6l8.2 6.6q.8.8 0 1.6l-8.2 6.6c-.5.4-1.2.1-1.2-.6zM13.2 5.2c0-.7.7-1 1.2-.6l8.2 6.6q.8.8 0 1.6l-8.2 6.6c-.5.4-1.2.1-1.2-.6z" stroke="none"/>',
    play: '<path d="M6 4v16l13-8z" fill="currentColor"/>',
    pause: '<path d="M8 5v14M16 5v14" stroke-width="5"/>',
    help: '<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.8 2.4c-1.5 1-1.8 1.25-1.8 2.6m0 3v.1"/>',
    close: '<path d="m5 5 14 14M19 5 5 19"/>',
    arrow: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    chart: '<path d="M4 20v-6m5 6V9m5 11v-9m5 9V4" stroke-width="2.8"/>',
    check: '<path d="m4 12 5 5 11-11"/>',
    brain: '<path d="M12 7V5a3 3 0 0 0-6 0v1a4 4 0 0 0-3 6 4 4 0 0 0 2.5 6.5A3.3 3.3 0 0 0 12 18V7zm0 0V5a3 3 0 0 1 6 0v1a4 4 0 0 1 3 6 4 4 0 0 1-2.5 6.5A3.3 3.3 0 0 1 12 18M6 6q0 2 2 2m10-2q0 2-2 2M5.5 18.5Q5 15 8 15m10.5 3.5Q19 15 16 15M3 12h2m16 0h-2"/>',
    box: '<path d="m2 7 10-5 10 5v10l-10 5-10-5zM2 7l10 5 10-5m-10 5v10M7 4.5l10 5"/>',
    cursor: '<path d="m4 3 16 8-7 2-2 7z"/>',
    open: '<path d="M5 19 19 5M6 5h13v13"/>',
    history: '<path d="M3 10a9 9 0 1 1 1.3 7M3 4v6h6m3-3v5l3 2"/>',
    reset: '<path d="M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7"/>',
    tune: '<path d="M2 7h4m4 0h12M2 17h12m4 0h4"/><circle cx="8" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',
  };
  function icon(id, size = 19) {
    return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[id]}</svg>`;
  }

  const colors = [
    ['#f05438','#ffb586','#de311a','#88160e'],
    ['#2584d0','#a6e5ff','#1a66bb','#102f77'],
    ['#f7b31e','#fffba0','#ef9410','#a33f00'],
    ['#24a178','#99f4c8','#087951','#083b38'],
    ['#a575db','#ebcaff','#7345b1','#462472'],
    ['#e86599','#ffcae2','#c82e70','#80254c'],
    ['#55656d','#bcc9d7','#39454f','#121625'],
  ];
  const dot = index => `<span class="bead bead-${index}" style="--c:${colors[index][0]};--light:${colors[index][1]};--mid:${colors[index][2]};--dark:${colors[index][3]}" aria-hidden="true"></span>`;
  const pad = n => String(n).padStart(3, '0');

  function symbol(player, hex = false) {
    if (hex) return `<svg class="piece p${player}" viewBox="0 0 80 80" aria-hidden="true">
      <path d="M27 33a16 16 0 1 1 26 0l5 5v5H22v-5zM29 43c0 9-6 15-10 17l-3 10h48l-3-10c-4-2-10-8-10-17z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
      <path d="M24 43h32M20 60h40" stroke="var(--slate)" stroke-width="2.6"/></svg>`;
    return `<svg class="piece p${player}" viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round">
      ${player === 1 ? '<path d="M14 12Q36 31 65 66M65 13Q38 36 14 67" stroke-width="9"/><path d="M10 12 65 71M68 10 10 67" opacity=".6" stroke-width="2"/>'
        : '<path d="M39 11C58 10 70 23 69 41S56 70 38 69 9 56 11 37 25 10 42 11Z" stroke-width="8.5"/><path d="M40 14C6 12 6 66 39 65 74 65 75 9 40 7" opacity=".7" stroke-width="2"/>'}
    </svg>`;
  }

  // A screen-space shadow and highlight keep the marbles round on an oblique tray.
  function marble(index, x, y, radius, drawn = false) {
    return `<g transform="translate(${x} ${y}) scale(${radius / 20})">
      <g class="${drawn ? 'picked' : 'marble'}">
        <ellipse cx="5" cy="13" rx="26" ry="10" fill="#412716" opacity=".26" filter="url(#smear)"/>
        <ellipse cx="2" cy="16" rx="15" ry="5" fill="#311a0e" opacity=".45" filter="url(#smear)"/>
        <circle r="20" fill="url(#glass${index})" stroke="${colors[index][3]}" stroke-opacity=".6" stroke-width=".7"/>
        <path d="M-16 3 Q-9 22 10 13 Q-7 27-16 3" fill="${colors[index][1]}" opacity=".53"/>
        <ellipse cx="-8.5" cy="-9.7" rx="5.2" ry="3.2" transform="rotate(-31 -8 -10)" fill="white" opacity=".95"/>
        <circle cx="-.4" cy="-13" r="1.75" fill="white" opacity=".77"/>
        <path d="M10-12Q16-9 16-1Q14-8 10-12" fill="white" opacity=".45"/>
      </g></g>`;
  }

  function contents(groups, drawn) {
    const remaining = groups.map(g => Math.max(0, g.count - Number(g.index === drawn)));
    const total = remaining.reduce((a, b) => a + b, 0);
    const n = Math.min(30, total);
    if (!n) return '';
    // Above 30 show a proportional sample. All selection math uses the exact counts.
    const beads = [];
    for (let i = 0; i < n; i++) {
      let t = (i + .5) * total / n;
      beads.push(remaining.findIndex(count => (t -= count) < 0));
    }
    let seed = 2583;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = n - 1; i; i--) {
      const j = Math.floor(random() * (i + 1));
      [beads[i], beads[j]] = [beads[j], beads[i]];
    }
    // Local coordinates along the length and width, followed by projection.
    const cols = n <= 4 ? 2 : n <= 12 ? 4 : n <= 20 ? 5 : 6;
    const rows = Math.ceil(n / cols);
    const radius = n <= 4 ? 20 : n <= 12 ? 18.6 : n <= 20 ? 15.4 : 12.6;
    const positions = [];
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols), col = i % cols;
      const inRow = Math.min(cols, n - row * cols);
      const u = 303 + (col - (inRow - 1) / 2) * (152 / cols) + (random() - .5) * 7;
      const v = 84 + (row - (rows - 1) / 2) * (141 / rows) + (random() - .5) * 10;
      positions.push({ x: 143 + u - .70*v, y: 17 + .304*u + .525*v + 32 - radius, color: beads[i] });
    }
    return positions.sort((a,b) => a.y-b.y).map(p => marble(p.color, p.x, p.y, radius)).join('');
  }

  function matchbox(view, entry, name, state, preview) {
    const { box, groups, total } = view;
    const hex = name === 'hexapawn', chosen = entry && groups[entry.index];
    const picked = state === 'picked' && chosen;
    const caption = picked ? (hex ? chosen.label : box.turn === 1 ?
      'Drew ' + (chosen.index === 1 ? 'an edge' : chosen.index === 0 ? 'a corner' : 'the center') :
      'Chose ' + Machines.coord(entry.move.to)) :
      state === 'mixing' ? 'Drawing…' : state === 'preview' ? preview :
      state === 'finished' ? ({ '-1': 'Removed 1 bead', 0:'All beads returned', 1:'Added 1 bead', 3:'Added 3 beads' })[entry.change] :
      !total ? 'Empty box' : 'Ready to draw';
    const gradients = colors.map(([shade, light, mid, dark],i) => `
      <radialGradient id="glass${i}" cx=".32" cy=".24" r=".79">
        <stop stop-color="${light}"/><stop offset=".34" stop-color="${shade}"/>
        <stop offset=".72" stop-color="${mid}"/><stop offset=".93" stop-color="${dark}"/>
        <stop offset="1" stop-color="${mid}"/>
      </radialGradient>`).join('');
    const ink = hex ? '#156b75' : '#e54825';
    const emblem = hex ?
      '<path d="M97 74a11 11 0 1 1 16 0l4 4v3H93v-3zM98 83c0 5-3 10-8 13v4h30v-4q-8-5-8-13z"/>' :
      '<path d="M97 57v46m16-46v46M82 72h46M82 88h46" stroke-width="3.3" stroke="currentColor"/><path d="m84 59 9 9m0-9-9 9m33 24 9 9m0-9-9 9" stroke="currentColor" stroke-width="4"/><circle cx="105" cy="80" r="4" fill="none" stroke="currentColor" stroke-width="3"/>';
    const rays = Array.from({length:32},(_,i) => `<path transform="rotate(${11.25*i} 105 80)" d="M103 45l2 -${i%2 ? 11 : 17} 2 ${i%2 ? 11 : 17}z"/>`).join('');
    return `<svg class="match-illustration ${state}" viewBox="0 0 640 290" role="img" aria-label="${hex ? 'Hexapawn' : 'MENACE'} matchbox ${box.id}, ${total} beads. ${caption}.">
      <defs>
        ${gradients}
        <filter id="smear" x="-40%" y="-90%" width="200%" height="300%"><feGaussianBlur stdDeviation="2.3"/></filter>
        <filter id="cast" x="-25%" y="-50%" width="160%" height="220%"><feGaussianBlur stdDeviation="9"/></filter>
        <pattern id="striker" width="5.3" height="6" patternUnits="userSpaceOnUse">
          <rect width="5.3" height="6" fill="#392525"/><path d="M0 0 5.3 6M5.3 0 0 6" stroke="#935942" stroke-width="1.05"/>
        </pattern>
        <linearGradient id="bottom" x2=".87" y2=".45"><stop stop-color="#62432a"/><stop offset=".44" stop-color="#ba8c59"/><stop offset="1" stop-color="#ead3a3"/></linearGradient>
        <linearGradient id="wall" x2=".97" y2=".1"><stop stop-color="#795031"/><stop offset=".34" stop-color="#c39667"/><stop offset="1" stop-color="#e7c295"/></linearGradient>
        <linearGradient id="side"><stop stop-color="#986747"/><stop offset=".09" stop-color="#cc9e70"/><stop offset="1" stop-color="#e7c496"/></linearGradient>
        <linearGradient id="lid" x2=".9" y2=".7"><stop stop-color="#fff2cc" stop-opacity=".14"/><stop offset=".6" stop-color="#f98832" stop-opacity=".03"/><stop offset="1" stop-color="#542108" stop-opacity=".15"/></linearGradient>
        <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".64" numOctaves="3" stitchTiles="stitch"/></filter>
        <clipPath id="material"><path d="M24 106 143 17 353 81 353 85 535 140 535 182 416 271 234 216 234 221 24 157z"/></clipPath>
      </defs>
      <path d="M26 158 149 88 367 127 544 186 422 275 237 223Z" fill="#5c4229" opacity=".27" filter="url(#cast)" transform="translate(3 4)"/>
      <path d="M24 157 140 89 353 129 535 182 416 271 234 221Z" fill="#573222" opacity=".41" filter="url(#smear)"/>
      <g class="carton">
        <path d="M222 174 352 85 535 140 416 230Z" fill="url(#bottom)"/>
        <path d="M350 85 535 140 529 178 346 122Z" fill="url(#wall)"/>
        <path d="M350 85 532 140 526 143 346 88Z" fill="#ffebc9"/>
        <path d="M236 167 352 82 347 123 235 201Z" fill="#56341e"/>
        <g class="beads">${contents(groups, picked ? chosen.index : -1)}</g>
        <path d="M233 172 416 228 416 271 233 215Z" fill="url(#side)" stroke="#9e7044" stroke-width="1.1"/>
        <path d="M416 228 535 140 535 182 416 271Z" fill="#f8dfb3" stroke="#bd9264" stroke-width="1"/>
        <path d="M233 172 238 168 416 222 529 138 535 140 416 229Z" fill="#fff6da"/>
        <path d="M416 230v40l-4-2-1-38z" fill="#c3976d" opacity=".63"/>
        <path d="m420 265 110-82" fill="none" stroke="#e1b985" stroke-width="1.2"/>
        <path d="M230 169 353 81 353 88 239 175 238 216 234 221Z" fill="#5b3926"/>
        <g transform="matrix(1 .304 0 1 24 106)">
          <path d="M0 0H210V51H0Z" fill="#eaca9b" stroke="#7d4c2c" stroke-width="1.2"/>
          <rect x="3" y="4" width="204" height="42.5" rx=".9" fill="url(#striker)"/>
          <path d="M0 0h210v2H0Z" fill="#fff3ca"/>
          <path d="M0 48h210v3H0Z" fill="#8e4f32" opacity=".7"/>
        </g>
        <g transform="matrix(1 .304 -.70 .525 143 17)" fill="#fff1ce">
          <rect width="210" height="170" fill="${ink}" stroke="${hex ? '#103f48' : '#ac341d'}" stroke-width="1.4"/>
          <rect x="7" y="7" width="196" height="156" fill="none" stroke="#ffecc9" stroke-width="3"/>
          <rect x="12" y="12" width="186" height="146" fill="none" stroke="#ffecc9" stroke-width="1.1"/>
          <g transform="translate(0 -14)">
            ${rays}<circle cx="105" cy="80" r="33"/>
            <g color="${ink}" fill="${ink}">${emblem}</g>
            <path d="M40 61q0 18 14 19-14 2-14 19-1-17-14-19 13-1 14-19M170 61q0 18 14 19-14 2-14 19-1-17-14-19 13-1 14-19"/>
          </g>
          <text x="105" y="132" text-anchor="middle" font-family="Space, sans-serif" font-size="${hex ? 31 : 37}" font-weight="700" letter-spacing="-1.1" stroke="#fff1ce" stroke-width=".9">${hex ? 'HEXAPAWN' : 'MENACE'}</text>
          <path d="M23 145h49m66 0h49" stroke="#fff1ce" stroke-width="1.7"/>
          <text x="105" y="150" text-anchor="middle" font-family="Mono, monospace" font-size="13.5" font-weight="500" letter-spacing="1">Nº ${pad(box.id)}</text>
          <rect width="210" height="170" fill="url(#lid)"/>
        </g>
        <g clip-path="url(#material)" opacity=".29" style="mix-blend-mode:multiply;pointer-events:none"><rect width="550" height="275" filter="url(#paper)"/></g>
      </g>
      <g class="callout" fill="#2f3937">
        <text x="505" y="57" text-anchor="middle" font-size="30" font-weight="600" font-family="Hand, cursive" transform="rotate(-6 505 57)">${caption}</text>
        <path d="${picked ? 'M540 67Q602 78 585 157m-12-18 12 19 16-16' : 'M470 70Q467 100 420 114m11-16-12 16 21 2'}" stroke="#374441" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      ${picked ? marble(chosen.index, 581, 195, 22, true) : ''}
    </svg>`;
  }

  return { icon, dot, pad, symbol, matchbox, colors };
})();
