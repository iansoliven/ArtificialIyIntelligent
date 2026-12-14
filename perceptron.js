const Neuron = (() => {
  'use strict';
  const { icon } = Art;
  const { Perceptron, inputs, targets } = Machines;
  let root, lab, hooks, timer, count;
  const sign = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);

  // Clip the visible square against w₁A + w₂B + bias ≥ 0. The two crossings
  // are the endpoints of the decision boundary, even for vertical lines.
  function region([w1,w2,bias]) {
    const score = ([a,b]) => a*w1 + b*w2 + bias;
    const corners = [[-.29,-.29],[1.29,-.29],[1.29,1.29],[-.29,1.29]];
    const coords = ([x,y]) => (60+x*204) + ',' + (260-y*204);
    const positive = [], crossings = [];
    corners.forEach((p,i) => {
      const q = corners[(i+1)%4];
      const x = score(p), y = score(q);
      if (x >= 0) positive.push(coords(p));
      if ((x >= 0) !== (y >= 0)) {
        const pt = coords(p.map((v,j) => v + (q[j]-v)*x/(x-y)));
        crossings.push(pt);
        positive.push(pt);
      }
    });
    return `${positive.length ? `<polygon points="${positive.join(' ')}" fill="#7bcfb1" opacity=".27"/>` : ''}
      ${crossings.length > 1 ? `<polyline points="${crossings.join(' ')}" fill="none" stroke="#fac65a" stroke-width="3.3" stroke-dasharray="8 5" />` : ''}`;
  }

  function plot(p) {
    return `<div class="graph">
      <svg viewBox="-25 -8 374 363" role="img" aria-label="Decision boundary and four target points">
        ${region(p.weights)}
        <g stroke="#edf2d9" opacity=".3" stroke-dasharray="3 5"><path d="M60 0v319M264 0v319M1 56h322M1 260h322"/></g>
        <g fill="#e0e5d7" font-size="16" font-family="Mono, monospace" text-anchor="middle">
          <text x="60" y="340">0</text><text x="264" y="340">1</text><text x="162" y="340">A →</text>
          <text x="-12" y="62">1</text><text x="-12" y="265">0</text><text x="-12" y="160">B</text>
        </g>
        ${inputs.map(([a,b],i) => {
          const x = 60 + 204*a, y = 260 - 204*b;
          const data = p.evaluate(i);
          return `<g transform="translate(${x} ${y})">
            ${p.cursor === i ? '<circle r="33" fill="none" stroke="#fff6d9" stroke-width="1.8" stroke-dasharray="3 4"/>' : ''}
            <circle r="23" fill="${data.target ? '#bcf1d9' : '#173734'}" stroke="${data.error ? '#ff9470' : '#bcf1d9'}" stroke-width="4"/>
            <text y="8" fill="${data.target ? '#173734' : '#f7f5ed'}" text-anchor="middle" font-family="Space, sans-serif" font-size="24" font-weight="700">${data.target}</text>
          </g>`;
        }).join('')}
      </svg></div>`;
  }
  function dials(p) {
    return ['Weight A','Weight B','Bias'].map((label,i) => {
      const value = p.weights[i], limit = Math.max(6,Math.abs(value));
      return `<label class="dial"><span>${label}</span>
        <span class="knob" style="--angle:${value / limit * 137}deg">
          <span class="edge"><span class="pointer"></span></span>
          <input type="range" step="1" min="-${limit}" max="${limit}" value="${value}" aria-label="${label}" data-weight="${i}" ${timer ? 'disabled' : ''}>
        </span><output>${sign(value)}</output></label>`;
    }).join('');
  }
  function message(p) {
    if (!timer && p.correct === 4) return `<b>All four correct.</b> The dials now implement ${p.gate}.`;
    if (!timer && count >= 40) return p.gate === 'XOR' ? '<b>Stopped at 40 steps.</b> No straight line separates the two XOR pairs.' : '<b>Stopped at 40 steps.</b> Try another run to continue learning.';
    if (!lab.last) return 'Drag a dial or teach one example. Each mistake adjusts the active weights and bias.';
    const { a,b,actual,target,error } = lab.last;
    return `<b>Last example (${a}, ${b})</b> · ${actual} predicted, ${target} wanted. ${error ? 'Correction ' + sign(error) + ' to ' + [a && 'A', b && 'B', 'bias'].filter(Boolean).join(', ') + '.' : 'No adjustment.'}`;
  }
  function refresh(keepDials = false) {
    const p = lab.unit;
    const button = document.querySelector('[data-act="neuron-train"]');
    button.disabled = p.correct === 4;
    button.innerHTML = timer ? icon('pause',16) + 'Pause' : icon('auto') + 'Auto-train';
    const next = p.evaluate(p.cursor);
    root.querySelector('.board-panel').innerHTML = `
      <div class="board-head"><h2>Decision boundary</h2><span class="mono">${p.correct} / 4 correct</span></div>
      ${plot(p)}
      <div class="graph-legend"><span><i></i>Predicts 1</span><span><i></i>Wrong</span><span><i></i>Next</span></div>`;
    root.querySelector('.gate-picker').innerHTML = Object.keys(targets).map(gate =>
      `<button data-gate="${gate}" aria-pressed="${p.gate === gate}" ${timer ? 'disabled' : ''}>${gate}</button>`).join('');
    root.querySelector('.gate-desc').textContent = {
      AND: 'Output 1 when both inputs are on.', OR: 'Output 1 when either or both inputs are on.',
      XOR: 'Output 1 when exactly one input is on.'
    }[p.gate];
    const area = root.querySelector('.dials');
    if (!keepDials) area.innerHTML = dials(p);
    else area.querySelectorAll('.dial').forEach((el,i) => {
      const w = p.weights[i];
      el.querySelector('.knob').style.setProperty('--angle', w/Number(el.querySelector('input').max)*137+'deg');
      el.querySelector('output').value = sign(w);
    });
    root.querySelector('.example-score').innerHTML = `<span>Next input (${next.a}, ${next.b})</span>
      <b>${next.a} × (${p.weights[0]}) + ${next.b} × (${p.weights[1]}) + (${p.weights[2]}) = ${next.score}</b>
      <span>Predict ${next.actual} · Target ${next.target}</span>`;
    root.querySelector('.neuron-actions').innerHTML = `<button class="btn" data-act="zero" ${timer ? 'disabled' : ''}>${icon('restart',17)}Reset dials</button>
      <button class="btn dark" data-act="teach" ${timer ? 'disabled' : ''}>${icon('play',15)}Teach one</button>`;
    root.querySelector('.examples').innerHTML = `<div class="trace-head"><h2>Training examples</h2>
      <b class="mono">${p.steps} steps · ${p.corrections} corrections</b></div>
      <p aria-live="polite">${message(p)}</p>
      <div class="example-list">${inputs.map(([a,b],i) => {
        const row = p.evaluate(i);
        return `<button class="example-btn" data-input="${i}" aria-pressed="${p.cursor === i}" ${timer ? 'disabled' : ''}>
          <b>A = ${a} &nbsp; B = ${b}</b> <span class="${row.error ? 'loss' : 'win'}">${icon(row.error ? 'close' : 'check',16)}Predict ${row.actual} · Target ${row.target}</span>
        </button>`;
      }).join('')}</div>`;
    hooks.save();
  }
  function stop() {
    if (!timer) return;
    clearInterval(timer);
    timer = null;
    refresh();
  }
  function step() {
    lab.last = lab.unit.step();
    if (timer) count++;
    if (lab.unit.correct === 4 || count >= 40) {
      hooks.clink(lab.unit.correct === 4 ? 'win' : 'tap');
      stop();
    } else hooks.clink('tap');
    refresh();
  }
  function action(button) {
    const { input, gate, act } = button.dataset;
    if (act === 'neuron-train') {
      if (timer) return stop();
      count = 0;
      timer = setInterval(step, 240);
      step();
      return;
    }
    if (timer) return;
    count = 0;
    if (act === 'teach') return step();
    if (input != null) lab.unit.cursor = +input;
    else if (act === 'zero' || (gate && gate !== lab.unit.gate)) {
      lab.unit = new Perceptron(gate || lab.unit.gate);
      lab.last = null;
    } else return;
    refresh();
  }
  function mount(container, session, handlers) {
    root = container; lab = session; hooks = handlers; count = 0;
    root.innerHTML = `<div class="workbench neuron">
      <section class="panel board-panel"></section>
      <section class="panel analog">
        <div class="box-head"><h2>Logic rule</h2><div class="segmented gate-picker"></div></div>
        <p class="gate-desc"></p>
        <div class="dials"></div>
        <div class="example-score"></div>
        <div class="neuron-actions"></div>
      </section>
    </div><section class="panel examples"></section>`;
    root.querySelector('.dials').addEventListener('input', event => {
      lab.unit.weights[Number(event.target.dataset.weight)] = Number(event.target.value);
      lab.last = null; count = 0;
      refresh(true);
    });
    refresh();
  }
  return { mount, action, stop };
})();
