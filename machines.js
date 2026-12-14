/* The models are independent of the interface. The browser and the Node tests
   run the same rules, including for single turns and accelerated practice. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Machines = api;
})(globalThis, function () {
  'use strict';

  const MENACE = 'menace', HEX = 'hexapawn';
  const MACHINE = 1, HUMAN = 2;
  const cells = Array.from({ length: 9 }, (_, i) => i);
  const lines = [[0,1,2], [3,4,5], [6,7,8], [0,3,6], [1,4,7], [2,5,8], [0,4,8], [2,4,6]];
  const coord = i => 'ABC'[i % 3] + (1 + Math.floor(i / 3));
  const pick = (array, random) => array[Math.floor(random() * array.length)];
  const other = player => 3 - player;
  const startBoard = name => name === HEX ? [1,1,1,0,0,0,2,2,2] : Array(9).fill(0);

  function sample(counts, random = Math.random) {
    const total = counts.reduce((a,b) => a+b, 0);
    if (!total) return -1;
    let ticket = Math.floor(random() * total);
    return counts.findIndex(n => (ticket -= n) < 0);
  }

  function legal(name, board, player) {
    if (name === MENACE) return cells.filter(i => !board[i]).map(to => ({ to }));
    const step = player === MACHINE ? 3 : -3;
    const moves = [];
    for (const from of cells) {
      if (board[from] !== player) continue;
      const ahead = from + step;
      if (board[ahead] === 0) moves.push({ from, to: ahead });
      for (const to of [ahead - 1, ahead + 1]) {
        if (Math.abs(from % 3 - to % 3) === 1 && board[to] === other(player)) {
          moves.push({ from, to });
        }
      }
    }
    return moves;
  }

  function apply(board, player, move) {
    const next = board.slice();
    if (move.from != null) next[move.from] = 0;
    next[move.to] = player;
    return next;
  }

  // Called immediately after "player" moved. No children of a win enter the library.
  function outcome(name, board, player) {
    const result = player === MACHINE ? 'win' : 'loss';
    if (name === MENACE) {
      const line = lines.find(row => row.every(i => board[i] === player));
      if (line) return { result, line, reason: 'Three in a row' };
      if (!board.includes(0)) return { result: 'draw', reason: 'Board full' };
    } else {
      const goal = player === MACHINE ? [6,7,8] : [0,1,2];
      if (goal.some(i => board[i] === player)) return { result, reason: 'Reached the far side' };
      if (!board.includes(other(player))) return { result, reason: 'Captured every pawn' };
      if (!legal(name, board, other(player)).length) return { result, reason: 'No legal reply' };
    }
    return null;
  }

  // Maps send displayed squares to canonical squares. Only left/right
  // reflection preserves the direction of the pawns in Hexapawn.
  const transforms = [cells, cells.map(i => i + 2 - 2 * (i % 3))];
  for (let n = 0; n < 6; n++) {
    transforms.push(transforms[n].map(i => 3 * (i % 3) + 2 - Math.floor(i / 3)));
  }
  function canonical(name, board) {
    let key, map;
    for (const candidate of name === HEX ? transforms.slice(0, 2) : transforms) {
      const position = [];
      for (const i of cells) position[candidate[i]] = board[i];
      const code = position.join('');
      if (!key || code < key) { key = code; map = candidate; }
    }
    return { key, map };
  }

  function choices(name, board) {
    const actions = legal(name, board, MACHINE);
    if (name === HEX) return actions.map(move => [move]);
    const fixed = transforms.filter(map => cells.every(i => board[map[i]] === board[i]));
    const unique = new Map();
    for (const move of actions) {
      const first = Math.min(...fixed.map(map => map[move.to]));
      if (!unique.has(first)) unique.set(first, []);
      unique.get(first).push(move);
    }
    return [...unique.values()];
  }

  function library(name) {
    const seen = new Set(), boxes = new Map();
    const queue = [[startBoard(name), name === HEX ? HUMAN : MACHINE, 0]];
    for (let step = 0; step < queue.length; step++) {
      const [board, player, ply] = queue[step];
      const { key } = canonical(name, board);
      if (seen.has(key)) continue;
      seen.add(key);
      if (player === MACHINE && (name === HEX || ply < 8)) {
        const standard = [...key].map(Number);
        const options = choices(name, standard);
        const initial = name === HEX ? 1 : 4 - ply / 2;
        boxes.set(key, {
          key, board: standard, id: boxes.size + 1, turn: 1 + Math.floor(ply / 2),
          options, initial, counts: options.map(() => initial), visits: 0,
        });
      }
      for (const move of legal(name, board, player)) {
        const next = apply(board, player, move);
        if (!outcome(name, next, player)) queue.push([next, other(player), ply + 1]);
      }
    }
    return boxes;
  }

  // Return the color groups with their squares in the player's orientation.
  function inspect(name, boxes, board) {
    const { key, map } = canonical(name, board);
    const box = boxes.get(key);
    if (!box) return null;
    const groups = box.options.map((options, index) => {
      const moves = options.map(m => m.from == null
        ? { to: map.indexOf(m.to) }
        : { from: map.indexOf(m.from), to: map.indexOf(m.to) });
      const label = name === HEX ? coord(moves[0].from) + '→' + coord(moves[0].to) :
        box.turn === 1 ? ['Corner', 'Edge', 'Center'][index] :
        moves.map(m => coord(m.to)).sort().join('/');
      return { moves, label, index, count: box.counts[index] };
    });
    return { box, groups, board, total: box.counts.reduce((a, b) => a + b, 0) };
  }

  function opponent(name, board, strategy, random) {
    const moves = legal(name, board, HUMAN);
    if (strategy === 'tactical') {
      const safe = [], wins = [];
      for (const move of moves) {
        const next = apply(board, HUMAN, move);
        const end = outcome(name, next, HUMAN);
        if (end?.result === 'loss') wins.push(move);
        else if (end || !legal(name, next, MACHINE).some(reply =>
          outcome(name, apply(next, MACHINE, reply), MACHINE)?.result === 'win')) safe.push(move);
      }
      if (wins.length || safe.length) return pick(wins.length ? wins : safe, random);
    }
    return pick(moves, random);
  }

  class Matchboxes {
    constructor(name, saved, random = Math.random) {
      this.name = name;
      this.random = random;
      this.boxes = library(name);
      this.stats = { games: 0, win: 0, draw: 0, loss: 0, recent: [] };
      if (saved) {
        this.stats = saved.stats;
        for (const [key, counts, visits] of saved.learned) {
          const box = this.boxes.get(key);
          box.counts = counts.slice();
          box.visits = visits;
        }
      }
    }

    save() {
      const learned = [...this.boxes.values()].filter(b => b.visits)
        .map(b => [b.key, b.counts.slice(), b.visits]);
      return { stats: { ...this.stats, recent: this.stats.recent.slice() }, learned };
    }

    start() {
      return { board: startBoard(this.name), turn: this.name === HEX ? HUMAN : MACHINE,
        trace: [], moves: [], result: null };
    }

    inspect(board) { return inspect(this.name, this.boxes, board); }

    advance(game, move) {
      const player = game.turn;
      game.moves.push({ ...move, player });
      game.board = apply(game.board, player, move);
      const end = outcome(this.name, game.board, player);
      if (end) this.finish(game, end);
      else game.turn = other(player);
    }

    human(game, move) {
      if (game.turn !== HUMAN || !legal(this.name, game.board, HUMAN)
        .some(m => m.from === move.from && m.to === move.to)) return false;
      this.advance(game, move);
      return true;
    }

    draw(game) {
      if (game.turn !== MACHINE) return false;
      const { board } = game;
      const view = this.inspect(board);
      if (!view) {
        // In tic-tac-toe the ninth square is forced. No box or credit is needed.
        game.forced = true;
        this.advance(game, legal(this.name, board, MACHINE)[0]);
        return true;
      }
      if (!view.total) {
        game.resigned = view.box.id;
        this.finish(game, { result: 'loss', reason: 'Empty box · machine resigns' });
        return true;
      }
      const chosen = view.groups[sample(view.box.counts, this.random)];
      const move = pick(chosen.moves, this.random);
      game.trace.push({ board, move, index: chosen.index, before: chosen.count, total: view.total });
      this.advance(game, move);
      return true;
    }

    finish(game, end) {
      if (game.result) return;
      Object.assign(game, end, { turn: 0 });
      const hex = this.name === HEX;
      for (const entry of game.trace) {
        const box = this.boxes.get(canonical(this.name, entry.board).key);
        const credit = hex ? (end.result === 'loss' && entry === game.trace.at(-1) ? -1 : 0)
          : ({ win: 3, draw: 1, loss: -1 })[end.result];
        box.visits++;
        box.counts[entry.index] += credit;
        entry.change = credit;
        // A depleted *opening* would otherwise resign every subsequent game.
        if (!hex && box.turn === 1 && !box.counts.some(Boolean)) {
          box.counts.fill(box.initial);
          game.refilled = true;
        }
      }
      const stats = this.stats;
      stats.games++;
      stats[end.result]++;
      stats.recent.push(end.result);
      if (stats.recent.length > 100) stats.recent.shift();
    }

    practice(strategy = 'random') {
      const game = this.start();
      while (!game.result) {
        if (game.turn === MACHINE) this.draw(game);
        else this.advance(game, opponent(this.name, game.board, strategy, this.random));
      }
      return game;
    }
  }

  // One adjustable threshold unit. The constant input 1 controls the bias.
  const inputs = [[0,0], [0,1], [1,0], [1,1]];
  const targets = { AND: [0,0,0,1], OR: [0,1,1,1], XOR: [0,1,1,0] };
  class Perceptron {
    constructor(gate = 'AND', saved) {
      this.gate = gate;
      this.weights = [0,0,0];
      this.steps = 0;
      this.corrections = 0;
      this.cursor = 0;
      if (saved) Object.assign(this, saved);
    }
    evaluate(i) {
      const [a, b] = inputs[i];
      const [w1, w2, bias] = this.weights;
      const score = a * w1 + b * w2 + bias;
      const actual = Number(score >= 0);
      const target = targets[this.gate][i];
      return { a, b, score, target, actual, error: target - actual };
    }
    get correct() { return inputs.filter((_, i) => !this.evaluate(i).error).length; }
    step() {
      const i = this.cursor;
      const example = this.evaluate(i);
      const { a, b, error } = example;
      const before = this.weights.slice();
      this.weights = before.map((w, n) => w + error * [a,b,1][n]);
      this.steps++;
      if (error) this.corrections++;
      this.cursor = (i + 1) % 4;
      return { ...example, before, index: i };
    }
  }

  return { Matchboxes, Perceptron, legal, outcome, coord, canonical, inputs, targets, sample,
    MENACE, HEX, MACHINE, HUMAN };
});
