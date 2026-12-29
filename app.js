(() => {
  'use strict';
  const { Matchboxes, Perceptron, coord, legal, MENACE, HEX, MACHINE, HUMAN } = Machines;
  const { icon, pad, dot, matchbox, symbol } = Art;
  const $ = selector => document.querySelector(selector);
  const intro = $('#intro'), bench = $('#bench'), modal = $('#popup'), body = $('#dialog-body');
  const pages = {
    menace: { title: 'MENACE', author: 'Donald Michie', year: 1961,
      description: 'Teach a machine to play tic-tac-toe using only matchboxes and colored beads.' },
    hexapawn: { title: 'Hexapawn', author: 'Martin Gardner', year: 1962,
      description: 'Race three pawns across the board. Each loss teaches the machine which move to avoid.' },
    perceptron: { title: 'Perceptron', author: 'Frank Rosenblatt', year: 1958,
      description: 'Turn three dials to teach a single artificial neuron a logic rule.' },
  };
  const names = Object.keys(pages);
  const pageId = () => names.includes(location.hash.slice(1)) ? location.hash.slice(1) : MENACE;
  const number = value => value.toLocaleString('en-US');
  const percent = (part, total) => total ? Number((part * 100 / total).toFixed(1)) + '%' : '—';
  const signed = n => n > 0 ? '+' + n : n < 0 ? '−' + Math.abs(n) : '0';
  const key = id => 'learning-machines-v1-' + id;
  function load(id) {
    try { return JSON.parse(localStorage.getItem(key(id))); }
    catch { return null; }
  }
  function save(id, data) {
    try { localStorage.setItem(key(id), JSON.stringify(data)); }
    catch { $('.storage-note').hidden = false; }
  }

  const labs = {};
  let page, lab, hex, selected = null, moving = false, timer, manual = !!load('manual');
  let soundOn = !!load('sound'), audio;
  let popup = '', training, trainerLoop, filter = 'all', shown = 0, sandbox;
  const kit = '<a class="kit-link" download="Hexapawn-Tabletop-Kit.pdf" href="output/pdf/Hexapawn-Tabletop-Kit.pdf">Download the Hexapawn tabletop kit (PDF)</a>';
  function speak(text) { $('#live').textContent = text; }
  function updateSound() {
    $('#sound').innerHTML = icon(soundOn ? 'sound' : 'mute', 20);
    $('#sound').title = 'Turn ' + (soundOn ? 'off' : 'on') + ' sound';
    $('#sound').setAttribute('aria-label', $('#sound').title);
  }
  function clink(kind) {
    if (!soundOn || !window.AudioContext) return;
    try {
      audio ||= new AudioContext();
      if (audio.state === 'suspended') audio.resume();
      const notes = kind === 'draw' ? [790, 1120, 935, 1200] : kind === 'win' ? [523,659,784] : [475];
      notes.forEach((pitch, i) => {
        const start = audio.currentTime + i * (kind === 'win' ? .09 : .047);
        const oscillator = audio.createOscillator(), gain = audio.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(pitch, start);
        oscillator.frequency.exponentialRampToValueAtTime(pitch * .91, start + .07);
        gain.gain.setValueAtTime(.0001, start);
        gain.gain.exponentialRampToValueAtTime(.1, start + .002);
        gain.gain.exponentialRampToValueAtTime(.0001, start + .15);
        oscillator.connect(gain).connect(audio.destination);
        oscillator.start(start);
        oscillator.stop(start + .16);
      });
    } catch { /* Audio is optional, including on locked-down school devices. */ }
  }
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function initLab(id, clear = false) {
    const data = clear ? null : load(id);
    if (id === 'perceptron') return { unit: new Perceptron('AND', data), last: null };
    const engine = new Matchboxes(id, data);
    const game = engine.start();
    if (!manual && game.turn === MACHINE) engine.draw(game);
    return { engine, game };
  }

  function mount() {
    Neuron.stop();
    if (modal.open) close(true);
    clearTimeout(timer);
    selected = null;
    moving = false;
    page = pageId();
    hex = page === HEX;
    lab = labs[page] ||= initLab(page);
    const meta = pages[page], neuron = page === 'perceptron';
    document.title = 'Learning Machines · ' + meta.title;
    $('#tabs').innerHTML = names.map(id => `<a href="#${id}" ${id === page ? 'aria-current="page"' : ''}>${icon(id, 20)}${pages[id].title}</a>`).join('');
    intro.innerHTML = `<div>
      <div class="eyebrow"><b>Experiment 0${1 + names.indexOf(page)}</b><i></i>${meta.author}, ${meta.year}</div>
      <h1>${meta.title}</h1>
      <p>${meta.description}</p>
    </div><div class="actions">
      <button class="btn" data-act="guide">${icon('help')}How it works</button>
      ${neuron ? `<button class="btn primary" data-act="neuron-train">${icon('auto')}Auto-train</button>` :
        `<button class="btn primary" data-act="train">${icon('auto')}Auto-train</button>`}
    </div>`;
    if (neuron) {
      Neuron.mount(bench, lab, { clink, speak, save: () => save('perceptron', labs.perceptron.unit) });
    } else if (lab.game.turn === MACHINE && !manual) draw();
    else render();
  }

  // The same position and probability data power the large board, odds and library.
  function miniBoard(board, highlighted = [], isHex = hex) {
    return `<span class="mini ${isHex ? 'checkered' : ''}" aria-hidden="true">${board.map((v,i) =>
      `<span class="${highlighted.includes(i) ? 'lit' : ''}">${v ? symbol(v, isHex) : ''}</span>`).join('')}</span>`;
  }
  function currentView() {
    const { game, engine } = lab;
    if (game.turn === MACHINE || game.resigned) {
      const view = engine.inspect(game.board);
      if (view) return { view, state: moving ? 'mixing' : 'ready' };
    }
    if (game.trace.length) {
      const entry = game.trace.at(-1);
      return { entry, view: engine.inspect(entry.board), state: game.result ? 'finished' : 'picked' };
    }
    // No box is used before a human opening in Hexapawn. Preview the selected pawn.
    const from = selected ?? 7;
    const board = game.board.slice();
    board[from] = 0;
    board[from-3] = HUMAN;
    return { view: engine.inspect(board), state: 'preview', preview: 'If ' + coord(from) + ' → ' + coord(from-3) };
  }
  function boardCells(game) {
    const playing = game.turn === HUMAN;
    const moves = legal(page, game.board, HUMAN);
    const last = game.moves.at(-1)?.to;
    return game.board.map((v,i) => {
      const destination = hex && selected !== null && moves.some(m => m.from === selected && m.to === i);
      const playable = playing && (hex ? destination || moves.some(m => m.from === i) : !v);
      const label = v ? (v === HUMAN ? (hex ? 'your pawn' : 'your O') : (hex ? 'machine pawn' : 'machine X')) : 'empty';
      const classes = [game.line?.includes(i) && 'won', selected === i && 'chosen',
        destination && 'destination', last === i && 'last'].filter(Boolean).join(' ');
      return `<button class="cell ${classes}" data-cell="${i}" aria-label="${coord(i)}, ${label}${destination ? ', move here' : ''}" ${playable ? '' : 'disabled'}>
        ${v ? symbol(v, hex) : (playable && !hex ? `<span class="ghost">${symbol(HUMAN)}</span>` : '')}
      </button>`;
    }).join('');
  }
  function status(game) {
    if (game.result) {
      const who = { win: pages[page].title + ' wins', draw: 'Draw', loss: 'You win' }[game.result];
      return `<div class="result"><strong>${who}</strong><small>${game.reason}</small></div>
        <button data-act="new" class="btn primary">Play again ${icon('arrow',16)}</button>`;
    }
    if (game.turn === MACHINE) {
      if (moving) return `<b><span class="pulse"></span>Machine’s turn</b><span>${game.moves.length === 8 ? 'One square left' : 'Drawing a bead…'}</span>`;
      const view = lab.engine.inspect(game.board);
      return `<b>Machine’s turn</b><button class="btn primary" data-act="draw">${icon('play',15)}${!view ? 'Play last square' : view.total ? 'Draw a bead' : 'Resign'}</button>`;
    }
    return `<b><span class="pulse"></span>Your turn</b><span>${hex ? selected == null ? 'Select one of your pawns' : 'Choose a highlighted square' : 'Select an empty square'}</span>`;
  }
  function boardPanel() {
    const { game } = lab;
    return `<section class="board-panel panel" aria-label="${hex ? 'Hexapawn' : 'Tic-tac-toe'} board">
      <div class="board-head"><div class="players">
        <span>${symbol(MACHINE,hex)} ${hex ? 'Machine' : 'MENACE'}</span>
        <span>${symbol(HUMAN,hex)} You</span>
      </div>
      <button data-act="new" class="plain" title="Start a fresh game and keep all learned moves">${icon('restart',16)}Restart</button></div>
      <div class="board-field">
        <div class="board ${hex ? 'pawn-board' : ''}">
          ${hex ? '' : `<svg class="chalk" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true">
            <path d="M100 5 Q99 80 101 144 T99 294M199 6 Q202 145 200 295M4 101 Q125 99 296 100M5 200 Q132 202 295 199" stroke-width="3.9"/>
            <path opacity=".65" d="M98 10 101 296M201 3 198 291M3 99 292 102M9 202 293 197" stroke-width="1.2"/>
          </svg>`}
          ${[0,1,2].map(i => `<span class="axis col" style="--i:${i}">${'ABC'[i]}</span><span class="axis row" style="--i:${i}">${i+1}</span>`).join('')}
          ${boardCells(game)}
        </div>
      </div>
      <div class="status ${game.result ? 'end' : ''}">${status(game)}</div>
    </section>`;
  }
  function odds(view, picked) {
    return `<div class="odds ${view.groups.length > 3 ? 'many' : ''}" style="--n:${view.groups.length}">
      ${view.groups.map(g => `<div class="odd ${picked === g.index ? 'drawn' : ''}" data-group="${g.index}"
        title="${g.count} of ${view.total} beads · ${g.moves.map(m => coord(m.to)).join(' or ')}">
        ${dot(g.index)}<span class="move-name">${g.label}</span><span class="count">×${number(g.count)}</span>
        <span class="chance">${percent(g.count,view.total)}</span>
      </div>`).join('')}</div>`;
  }
  function boxPanel() {
    const { view, entry, state, preview } = currentView();
    return `<section class="inside panel" aria-label="Machine's matchbox">
      <div class="box-head">
        <h2>Matchbox <span>#${pad(view.box.id)}</span></h2>
        <button data-act="boxes" class="btn small">${icon('grid',16)}Box library</button>
      </div>
      <div class="art-area">
        ${matchbox(view, entry, page, state, preview)}
        ${view.total > 30 ? '<span class="sample">Tray shows a sample</span>' : ''}
      </div>
      <div class="mix">
        <div class="mix-head">${lab.game.result ? `<button class="changes-link" data-act="changes">Review changes ${icon('chevron',14)}</button>` :
          `<span>${state === 'preview' ? 'Example odds' : 'Draw odds'}</span>`}<span>${number(view.total)} bead${view.total === 1 ? '' : 's'}</span></div>
        ${odds(view, entry?.index)}
      </div>
    </section>`;
  }
  function record(engine) {
    const { stats } = engine;
    const labels = [['games','Games'], ['win','Wins'], ...(hex ? [] : [['draw','Draws']]), ['loss','Losses']];
    return `<section class="panel record">
      <div class="record-title">${icon('chart',23)}<h2>Machine record</h2></div>
      <div class="stats">
        ${labels.map(([key,label]) => `<div class="stat ${key}"><span>${label}</span><strong>${number(stats[key])}</strong></div>`).join('')}
      </div>
      <div class="recent"><div>Last 20 games</div>
        <div class="marks" aria-label="Recent results, oldest first">${Array.from({length:20},(_,i) => {
          const result = stats.recent.slice(-20)[i];
          return `<i class="${result || ''}" title="${result ? 'Game ' + (Math.max(0,stats.games - 20) + i+1) + ' · ' + result : 'No game yet'}"></i>`;
        }).join('')}</div>
      </div>
      <button class="icon-btn" data-act="reset" aria-label="Reset learning" title="Reset learning">${icon('reset',19)}</button>
    </section>`;
  }
  function tracePanel(game, engine) {
    const detail = game.result ? (game.refilled ? 'Opening refilled after depletion' : hex ?
      game.result === 'win' ? 'All beads returned' : 'Last selected bead removed' :
      signed(game.trace[0]?.change || 0) + ' per selected color') : 'Learning happens at the end of the game.';
    return `<section class="trace">
      <div class="trace-head"><h2>${icon('history',20)} ${game.result ? 'What changed' : 'This game'}</h2>
        <label class="switch"><input type="checkbox" id="manual" ${manual ? 'checked' : ''}>Draw beads manually</label>
      </div><p>${detail}</p>
      <div class="steps">${game.trace.map((e,i) => {
        const { box, groups, total } = engine.inspect(e.board);
        const group = groups[e.index];
        return `<button class="step" data-trace="${i}">
          ${miniBoard(e.board, [e.move.to])}
          <span><small>Box #${pad(box.id)}</small>
          <b>${dot(e.index)}${hex ? group.label : coord(e.move.to)}</b></span>
          <span class="step-count">${game.result ? `${number(e.before)} → ${number(group.count)}<small>${percent(e.before,e.total)} → ${percent(group.count,total)}</small>` : `${number(e.before)} / ${number(e.total)}<small>${percent(e.before,e.total)}</small>`}</span>
        </button>`;
      }).join('')}${game.forced ? '<p>The last square was forced, so it needed no bead.</p>' : ''}
      </div>
    </section>`;
  }

  function render() {
    const { game, engine } = lab;
    const keepFocus = bench.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
    bench.innerHTML = `<div class="workbench">${boardPanel()}${boxPanel()}</div>${record(engine)}${tracePanel(game,engine)}`;
    if (keepFocus && !modal.open) {
      const next = $('.status button, .cell.destination') || $('.cell:enabled') || $('.board-head button');
      next?.focus({ preventScroll:true });
    }
  }
  function finishTurn() {
    const { game, engine } = lab;
    if (game.result) {
      save(page, engine.save());
      clink(game.result === 'win' ? 'win' : 'tap');
    }
    render();
    const last = game.moves.at(-1);
    if (last?.player === MACHINE && !game.result) $('.match-illustration')?.classList.add('just-drawn');
    speak((last?.player === MACHINE ? 'Machine played ' + coord(last.to) + '. ' : '') + $('.status').innerText);
    if (game.result && !modal.open && innerWidth < 740) {
      $('.board-panel').scrollIntoView({ block: 'nearest', behavior: reduced() ? 'instant' : 'smooth' });
    }
  }
  function draw() {
    if (lab.game.turn !== MACHINE || moving) return;
    moving = true;
    render();
    clink('draw');
    timer = setTimeout(() => {
      lab.engine.draw(lab.game);
      moving = false;
      finishTurn();
    }, reduced() ? 30 : 520);
  }
  function human(i) {
    if (lab.game.turn !== HUMAN) return;
    const { game, engine } = lab;
    if (hex && game.board[i] === HUMAN) {
      selected = selected === i ? null : i;
      render();
      return;
    }
    if (!engine.human(game, hex ? { from: selected, to:i } : { to:i })) return;
    selected = null;
    if (!game.result && !manual) draw();
    else { clink('tap'); finishTurn(); }
  }
  function newGame() {
    clearTimeout(timer);
    moving = false;
    selected = null;
    lab.game = lab.engine.start();
    if (lab.game.turn === MACHINE && !manual) draw();
    else render();
  }

  function dialog(id, title, html) {
    popup = id;
    $('#dialog-title').textContent = title;
    modal.className = id;
    body.innerHTML = html;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  function close(switching = false) {
    if (popup === 'training') {
      clearInterval(trainerLoop);
      if (training?.trained) {
        save(page, lab.engine.save());
        // No game may straddle two different versions of the box contents.
        if (switching) lab.game = lab.engine.start();
        else newGame();
      }
      training = null;
    }
    popup = '';
    modal.close();
  }
  function overview() {
    if (page === 'perceptron') Neuron.stop();
    const tasks = [
      'Play O. Can you make a corner less likely? Check the opening odds after a win, then after 100 practice games.',
      'Play the light pawns. Compare the first machine loss with MENACE’s. How many boxes changed?',
      'Train AND, then XOR. Why can a single straight line separate the correct answers for only one of those rules?',
    ];
    dialog('guide', 'Lab guide', `<p>Where does a machine store what it learns? Follow one move, inspect the memory it changes, then try a different learning rule.</p>
      <div class="lessons">${names.map((id,i) => `<button data-lesson="${id}"><strong>${icon(id,20)}${pages[id].title}${icon('arrow',17)}</strong><span>${tasks[i]}</span></button>`).join('')}</div>
      <h3>Read along</h3>
      <p>Follow a losing bead through a game, teach two envelopes to play Hexapawn and find out why one neuron needs help with XOR.</p>
      <p><a class="kit-link" download="What-the-Matchbox-Remembers.pdf" href="output/pdf/What-the-Matchbox-Remembers.pdf">Download What the Matchbox Remembers (PDF, 16 pages)</a></p>
      <h3>Build one on a table</h3>
      <p>Use 19 envelopes or small boxes. The three printable pages include the board, counters and numbered paper slips that stand in for beads.</p>
      <p>${kit}</p>
      <h3>Keep track of experiments</h3>
      <p>Use <b>How it works</b> for rules and history. In either game, turn on <b>Draw beads manually</b> below the record to pause before each draw. Open a box to experiment with a copy.</p>
      <p>Completed games and dial settings save in this browser when storage is available. Restart clears the board and keeps your training. The trash icon clears the current machine’s learned moves after confirmation.</p>`);
  }
  function guide() {
    const guides = {
      menace: `<p>Donald Michie’s <strong>Matchbox Educable Noughts and Crosses Engine</strong> plays X. You play O. Get three in a row in any direction.</p>
        <h3>1. Find the box</h3><p>Each box represents the board just before X moves. Rotate or reflect a board and the same box works again. This model needs 304 boxes. The last square needs no decision.</p>
        <h3>2. Draw a move</h3><p>Each bead color stands for a move or a group of equivalent moves. The first box has four beads each for corners, edges and center. If a corner wins the draw, one of the four corners is chosen at random.</p>
        <div class="example">${dot(0)} 4 corner beads ÷ 12 total = 33.3%<br>After a win, 7 ÷ 15 = 46.7%</div>
        <h3>3. Learn from the result</h3><p>On turns one to four, new boxes start with four, three, two and one bead per choice respectively. Draws are recorded, then each chosen color changes when the game ends.</p>
        <div class="rule-row"><b class="win">Win +3</b><b class="draw">Draw +1</b><b class="loss">Loss −1</b></div>
        <p>An empty box causes resignation. This lab refills a completely depleted opening box so the machine can play again.</p>
        <h3>Try an experiment</h3><p>Train 100 games against a random opponent. Look at box #001, then switch to a tactical opponent. Does the most popular opening still work? A high win count can reflect a weak opponent.</p>
        <p class="source">Read <a href="https://gwern.net/doc/reinforcement-learning/model-free/1963-michie.pdf" target="_blank" rel="noopener">Michie’s 1963 paper ↗</a> for the bead scheme and <a href="https://chalkdustmagazine.com/features/menace-machine-educable-noughts-crosses-engine/" target="_blank" rel="noopener">Chalkdust’s reconstruction ↗</a> for the 304-box arrangement.</p>`,
      hexapawn: `<p>Martin Gardner’s <strong>Hexapawn Educable Robot</strong> learns by eliminating moves. You control the pale pawns and go first.</p>
        <h3>1. Race to the top</h3><p>Select a pawn and then a highlighted square. Move straight ahead into an empty square or diagonally forward to capture. Reach the far side, take all opposing pawns or leave the opponent without a move to win.</p>
        <h3>2. Follow the arrows</h3><p>A bead names both a starting and a destination square. The machine has one bead per legal move at first. The coordinates run A–C from left to right and 1–3 from top to bottom.</p>
        <p>${kit}</p>
        <h3>3. Remove the last mistake</h3><p>After a loss only the last bead the machine drew is discarded. After a win all beads go back. At an empty box the machine resigns, so its previous choice loses a bead.</p>
        <h3>Try an experiment</h3><p>Train 50 games, then filter the library by changed boxes. Can you find an opening reply the machine has ruled out? Try the opposite side of the board. The machine shares the same memory for both.</p>
        <p class="source">This version uses 19 boxes by reflecting all left/right pairs. Gardner kept five extra mirror copies for easier handling in <a href="https://bobson.ludost.net/copycrime/mgardner/gardner04.pdf#page=93" target="_blank" rel="noopener">A Matchbox Game-Learning Machine ↗</a>.</p>`,
      perceptron: `<p>Frank Rosenblatt’s Mark I Perceptron used physical potentiometers to store adjustable weights. This teaching model isolates a single threshold unit with two binary inputs and a bias.</p>
        <h3>1. Choose a rule</h3><p>AND needs both inputs on. OR needs at least one. XOR needs exactly one. The four points on the board show the four possible inputs and their target outputs.</p>
        <h3>2. Set the dials</h3><p>Multiply each input by its weight and add the bias. A score of zero or higher gives 1. A negative score gives 0. The shaded side of the line is the region that predicts 1.</p>
        <div class="example">score = A × w₁ + B × w₂ + bias</div>
        <h3>3. Learn from a mistake</h3><p>Select an input pair or cycle through them with Teach one. The error is the target minus the prediction. Add it to the bias and each active input’s weight. A correct prediction leaves the dials alone.</p>
        <h3>Try an experiment</h3><p>Train AND, then try XOR. The positive XOR points occupy opposite corners. A single straight line cannot separate them from the other two. Auto-training stops at four correct examples or after 40 steps.</p>
        <p class="source">Explore the <a href="https://americanhistory.si.edu/collections/object/nmah_334414" target="_blank" rel="noopener">Smithsonian’s Mark I Perceptron ↗</a>. Its full sensor array and association units are omitted here.</p>`,
    };
    if (page === 'perceptron') Neuron.stop();
    dialog('guide', pages[page].title + ' · Lab guide', guides[page] + `<button class="btn dark wide" data-act="close">Back to experiment ${icon('arrow',17)}</button>`);
  }
  function showLibrary() {
    const list = [...lab.engine.boxes.values()].filter(box => filter === 'all' ||
      (filter === 'used' ? box.visits > 0 : box.counts.some(c => c !== box.initial)));
    const limit = 24;
    shown = Math.min(shown, Math.max(0, Math.ceil(list.length / limit) - 1));
    const slice = list.slice(shown * limit, (shown + 1) * limit);
    dialog('library', 'Box library', `<p>${lab.engine.boxes.size} positions share memory across ${hex ? 'left and right reflections' : 'rotations and reflections'}. Select a box to see the odds.</p>
      <div class="filter"><div class="segmented">
        ${[['all','All'],['used','Used'],['changed','Changed']].map(([id,text]) => `<button data-filter="${id}" aria-pressed="${id === filter}">${text}</button>`).join('')}
      </div><span>${list.length} boxes</span></div>
      <div class="box-list">${slice.map(box => `<button class="lib-box ${box.visits ? 'used' : ''}" data-box="${box.key}">
        ${miniBoard(box.board)}<span>#${pad(box.id)}</span></button>`).join('')}</div>
      ${!list.length ? '<p class="empty">Play a game or run auto-training to see boxes here.</p>' : ''}
      ${list.length > limit ? `<div class="pager"><button class="btn small" data-paginate="-1" ${!shown ? 'disabled' : ''}>Previous</button>
      <span>${shown + 1} / ${Math.ceil(list.length / limit)}</span><button class="btn small" data-paginate="1" ${shown * limit + limit >= list.length ? 'disabled' : ''}>Next</button></div>` : ''}`);
  }
  function inspectBox(board, entry = null) {
    const { groups, total, box } = lab.engine.inspect(board);
    const picked = entry && groups[entry.index];
    sandbox = { original: box.counts.slice(), counts: box.counts.slice() };
    dialog('inspect', 'Matchbox #' + pad(box.id), `
      <div class="inspect-summary">${miniBoard(board, entry ? [entry.move.to] : [])}
        <div><b>Machine turn ${box.turn}</b><p>${number(box.visits)} completed visits<br>${number(total)} beads in the box</p></div>
      </div>
      ${entry ? `<p>${dot(entry.index)} The machine selected <strong>${hex ? picked.label : coord(entry.move.to)}</strong> from ${entry.before} of ${entry.total} beads (${percent(entry.before,entry.total)}). ${entry.change == null ? 'The game is still in progress.' : `Change for this choice <b>${signed(entry.change)}.</b>`}</p>` : ''}
      <div class="prob-table"><div class="prob header"><span>Move</span><span>Initial</span><span>Now</span><span>Odds</span></div>
      ${groups.map(group => `<div class="prob" data-preview="${group.moves.map(m => m.to).join(',')}"><span>${dot(group.index)}${group.label}</span><span>${box.initial}</span><span>${number(group.count)}</span><span>${percent(group.count,total)}</span></div>`).join('')}</div>
      <p>${!total ? 'This box is empty. The machine will resign here.' : hex ? 'Each arrow connects a starting square to a destination.' : 'Equivalent moves share one color. A draw from that color selects one of its squares at random.'}</p>
      <details class="sandbox"><summary>Experiment with a copy</summary>
        <p>Change the bead counts, then draw 100 times with replacement. Your machine keeps its own beads.</p>
        <div class="try-grid"><b>Move</b><b>Beads</b><b>Odds</b><b>Draws</b>
        ${groups.map(g => `<span>${dot(g.index)}${g.label}</span>
          <input aria-label="${g.label} beads" type="number" min="0" max="9999999" step="1" data-count="${g.index}" value="${g.count}">
          <span data-odds="${g.index}">${percent(g.count,total)}</span><span data-hits="${g.index}">—</span>`).join('')}</div>
        <div class="actions"><button class="btn small" data-act="restore">Restore</button>
        <button class="btn small dark" data-act="sample" ${!total ? 'disabled' : ''}>Draw 100 times</button></div>
      </details>
      <button data-act="${entry ? 'close' : 'back-library'}" class="btn wide">${entry ? 'Back to game' : 'Back to library'}</button>`);
  }
  function tryDraws(draws) {
    const { counts } = sandbox;
    const total = counts.reduce((a,b) => a+b,0);
    const hits = counts.map(() => 0);
    if (total) for (let i = 0; i < draws; i++) hits[Machines.sample(counts)]++;
    counts.forEach((count,i) => {
      body.querySelector(`[data-odds="${i}"]`).textContent = percent(count,total);
      body.querySelector(`[data-hits="${i}"]`).textContent = draws ? hits[i] : '—';
    });
    body.querySelector('[data-act="sample"]').disabled = !total;
    if (draws) { clink('draw'); speak('Draw totals ' + hits.join(', ')); }
  }
  function resetPrompt() {
    dialog('reset', 'Reset ' + pages[page].title + '?', `<p>This clears all learned beads, the machine record and the current game for ${pages[page].title}. Other experiments keep their progress.</p>
      <div class="actions"><button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="confirm-reset">Reset learning</button></div>`);
  }
  function trainer() {
    if (moving) { clearTimeout(timer); moving = false; lab.engine.draw(lab.game); finishTurn(); }
    training = { target: 100, strategy: 'random', trained: false, running: false, games: 0 };
    dialog('training', 'Auto-train ' + pages[page].title, `<p>Play practice games against a simulated opponent. Each game updates the same matchboxes you play against.</p>
      <div class="train-label">Number of games</div>
      <div class="segmented wide">${[10,50,100,1000].map(n => `<button data-amount="${n}" aria-pressed="${n === 100}">${number(n)}</button>`).join('')}</div>
      <div class="train-label">Opponent</div>
      <div class="segmented wide"><button aria-pressed="true" data-strategy="random">Random</button><button aria-pressed="false" data-strategy="tactical">Tactical</button></div>
      <p id="strategy-copy">Chooses uniformly from legal moves.</p>
      <div id="training-output"></div>
      ${!lab.game.result && lab.game.moves.some(m => m.player === HUMAN) ? '<p class="warning">Starting practice will replace the unfinished game.</p>' : ''}
      <div class="actions"><button class="btn" data-act="close" id="train-close">Cancel</button><button class="btn primary" data-act="run" id="run">${icon('auto')}Start training</button></div>`);
  }
  function progress() {
    const t = training, box = lab.engine.boxes.values().next().value;
    const after = box.counts, sum = arr => arr.reduce((a,b) => a+b,0);
    const view = lab.engine.inspect(box.board);
    $('#training-output').innerHTML = `<div class="run-head"><strong>${t.running ? 'Training…' : t.games === t.target ? 'Practice complete' : 'Paused'}</strong><span>${number(t.games)} / ${number(t.target)}</span></div>
      <progress value="${t.games}" max="${t.target}"></progress>
      <div class="rule-row"><b class="win">${t.win} wins</b>${hex ? '' : `<b class="draw">${t.draw} draws</b>`}<b class="loss">${t.loss} losses</b></div>
      <div class="train-change"><b>${hex ? 'First reply · box #001' : 'Opening odds · box #001'}</b>
      ${view.groups.map((g,i) => `<div>${dot(i)} ${g.label}<span>${percent(t.before[i],sum(t.before))} → ${percent(after[i],sum(after))}</span></div>`).join('')}</div>`;
    $('#run').innerHTML = t.running ? icon('pause',15) + 'Pause' : icon('auto') + (t.games === t.target ? 'Train again' : 'Resume');
    $('#train-close').textContent = t.running ? 'Stop & return' : 'Done';
  }
  function run() {
    const t = training;
    if (t.running) {
      clearInterval(trainerLoop);
      t.running = false;
      progress();
      return;
    }
    if (!t.games || t.games === t.target) {
      Object.assign(t, { games: 0, win: 0, draw: 0, loss: 0, before: lab.engine.boxes.values().next().value.counts.slice() });
    }
    body.querySelectorAll('[data-amount],[data-strategy]').forEach(btn => btn.disabled = true);
    body.querySelector('.warning')?.remove();
    t.running = true;
    const tick = () => {
      const end = Math.min(t.target, t.games + Math.ceil(t.target / 32));
      while (t.games < end) {
        const game = lab.engine.practice(t.strategy);
        t[game.result]++;
        t.games++;
        t.trained = true;
      }
      save(page, lab.engine.save());
      if (t.games === t.target) {
        clearInterval(trainerLoop);
        t.running = false;
        body.querySelectorAll('[data-amount],[data-strategy]').forEach(btn => btn.disabled = false);
        clink('win');
        speak('Training complete. ' + t.win + ' wins in ' + t.games + ' games.');
      }
      progress();
    };
    trainerLoop = setInterval(tick, 47);
    tick();
    $('#run').scrollIntoView({block:'nearest'});
  }
  function changePractice(button) {
    if (button.dataset.amount) training.target = Number(button.dataset.amount);
    else {
      training.strategy = button.dataset.strategy;
      $('#strategy-copy').textContent = training.strategy === 'random' ? 'Chooses uniformly from legal moves.' :
        'Takes an immediate win, then avoids immediate losses when possible.';
    }
    button.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
    training.games = 0;
    $('#training-output').innerHTML = '';
    $('#run').innerHTML = icon('auto') + 'Start training';
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const data = button.dataset;
    if (data.lesson) {
      close();
      if (page === data.lesson) guide();
      else location.hash = data.lesson;
      return;
    }
    if (data.cell != null) return human(+data.cell);
    if (data.trace != null) {
      const entry = lab.game.trace[+data.trace];
      return inspectBox(entry.board, entry);
    }
    if (data.filter) { filter = data.filter; shown = 0; return showLibrary(); }
    if (data.paginate) { shown += +data.paginate; return showLibrary(); }
    if (data.box) return inspectBox(lab.engine.boxes.get(data.box).board);
    if (data.strategy || data.amount) return changePractice(button);
    switch (data.act) {
      case 'sound':
        soundOn = !soundOn; save('sound',soundOn); updateSound(); clink('tap'); break;
      case 'guide': guide(); break;
      case 'overview': overview(); break;
      case 'changes': $('.trace').scrollIntoView({ behavior: reduced() ? 'instant' : 'smooth', block: 'center' }); break;
      case 'sample': tryDraws(100); break;
      case 'restore':
        sandbox.counts = sandbox.original.slice();
        body.querySelectorAll('[data-count]').forEach((el,i) => el.value = sandbox.counts[i]);
        tryDraws(0);
        break;
      case 'close': close(); break;
      case 'new': newGame(); break;
      case 'draw': draw(); break;
      case 'boxes': shown = 0; filter = 'all'; showLibrary(); break;
      case 'back-library': showLibrary(); break;
      case 'train': trainer(); break;
      case 'run': run(); break;
      case 'reset': resetPrompt(); break;
      case 'confirm-reset':
        close();
        clearTimeout(timer); moving = false; selected = null;
        lab = labs[page] = initLab(page,true);
        save(page,lab.engine.save());
        render(); speak('Learning reset.'); break;
      default:
        if (page === 'perceptron') Neuron.action(button);
    }
  });
  body.addEventListener('input', event => {
    const input = event.target;
    if (input.dataset.count == null) return;
    const n = Math.max(0,Math.min(+input.max,Math.floor(+input.value || 0)));
    if (input.value !== '' && +input.value !== n) input.value = n;
    sandbox.counts[+input.dataset.count] = n;
    tryDraws(0);
  });
  document.addEventListener('change', event => {
    if (event.target.dataset.count != null && !event.target.value) event.target.value = '0';
    if (event.target.id !== 'manual') return;
    manual = event.target.checked;
    save('manual',manual);
    if (!manual && lab.game.turn === MACHINE) draw();
  });
  document.addEventListener('pointerover', event => {
    const item = event.target.closest('[data-group],[data-preview]');
    if (!item) return;
    if (item.dataset.group != null) {
      const group = currentView().view.groups[item.dataset.group];
      for (const move of group.moves) {
        const square = document.querySelector('[data-cell="' + move.to + '"]');
        square.style.setProperty('--hint', Art.colors[group.index][0]);
        square.classList.add('hint');
      }
    } else {
      const marked = item.dataset.preview.split(',').map(Number);
      body.querySelectorAll('.mini > span').forEach((el,i) => el.classList.toggle('lit',marked.includes(i)));
    }
  });
  document.addEventListener('pointerout', event => {
    const item = event.target.closest('[data-group]');
    if (item && !item.contains(event.relatedTarget)) document.querySelectorAll('.cell.hint').forEach(el => el.classList.remove('hint'));
  });
  modal.addEventListener('cancel', event => { event.preventDefault(); close(); });
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const r = modal.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close();
  });
  $('#guide').innerHTML = icon('book',20) + 'Lab guide';
  $('[data-act="close"]').innerHTML = icon('close',20);
  updateSound();
  window.addEventListener('hashchange', mount);
  mount();
})();
