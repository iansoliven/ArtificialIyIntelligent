'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { Matchboxes, Perceptron, MENACE, HEX, HUMAN, MACHINE, legal, outcome, sample } = require('../machines');

function rng(seed) {
  return () => (seed = seed * 16807 % 2147483647) / 2147483647;
}

test('draw tickets exactly follow the count ratios and skip empty colors', () => {
  const bins = [0, 2, 1, 0, 4];
  const picks = Array.from({length: 7}, (_, i) => sample(bins, () => i/7));
  assert.deepEqual(picks, [1,1,2,4,4,4,4]);
  assert.equal(sample([0,0,0]), -1);
  assert.equal(sample([4,4,4], () => .9999999), 2);
});

for (const name of [MENACE, HEX]) {
  test(name + ' maps every reachable nonterminal position to exactly its legal moves', () => {
    const engine = new Matchboxes(name);
    const start = engine.start();
    const visited = new Set(), seenBoxes = new Set();
    const code = m => (m.from ?? '-') + ':' + m.to;
    function walk(board, player) {
      const k = board.join('') + player;
      if (visited.has(k)) return;
      visited.add(k);
      const moves = legal(name, board, player);
      assert.ok(moves.length);
      if (player === MACHINE) {
        const view = engine.inspect(board);
        if (name === MENACE && moves.length === 1) assert.equal(view, null);
        else {
          seenBoxes.add(view.box.key);
          const inBox = view.groups.flatMap(g => g.moves.map(code));
          assert.deepEqual(inBox.sort(), moves.map(code).sort(), k);
          if (name === HEX) assert.equal(view.total, moves.length);
          else assert.ok(view.groups.every(g => g.count === 5 - view.box.turn));
        }
      }
      for (const m of moves) {
        const next = board.slice();
        if (m.from != null) next[m.from] = 0;
        next[m.to] = player;
        if (!outcome(name, next, player)) walk(next, 3 - player);
      }
    }
    walk(start.board, start.turn);
    assert.equal(seenBoxes.size, name === MENACE ? 304 : 19);
    assert.equal(engine.boxes.size, seenBoxes.size);
  });

  test(name + ' trains against both opponents, saves and resumes without phantom results', () => {
    const engine = new Matchboxes(name, null, rng(58));
    for (let i = 0; i < 300; i++) {
      const game = engine.practice(i % 2 ? 'random' : 'tactical');
      // The human can still move after Hexapawn's third machine reply.
      assert.ok(game.moves.length <= (name === HEX ? 7 : 9));
      assert.equal(game.turn, 0);
      assert.ok(['win','loss','draw'].includes(game.result));
      assert.equal(engine.human(game, { to:0 }), false);
      assert.equal(engine.draw(game), false);
      assert.equal(engine.stats.games, i+1);
      for (const entry of game.trace) {
        assert.ok(entry.before > 0);
        const change = name === HEX ? (game.result === 'loss' && entry === game.trace.at(-1) ? -1 : 0)
          : ({ win:3, draw:1, loss:-1 })[game.result];
        assert.equal(entry.change, change);
        if (!game.refilled) assert.equal(engine.inspect(entry.board).groups[entry.index].count, entry.before + change);
      }
    }
    const { win, loss, draw, recent } = engine.stats;
    assert.equal(win+loss+draw,300);
    assert.equal(recent.length,100);
    assert.ok(win && loss);
    if (name === HEX) assert.equal(draw,0);
    else assert.ok(draw);
    const snap = engine.save();
    const copy = new Matchboxes(name, JSON.parse(JSON.stringify(snap)));
    assert.deepEqual(copy.save(),snap);
    copy.practice();
    assert.equal(engine.stats.games,300);
    assert.equal(copy.stats.games,301);
  });
}

test('opening groups use rotational symmetry and map back to the player’s orientation', () => {
  const m = new Matchboxes(MENACE);
  const view = m.inspect(m.start().board);
  assert.deepEqual(view.groups.map(g => g.label), ['Corner','Edge','Center']);
  assert.deepEqual(view.groups.map(g => g.moves.map(x => x.to)), [[0,2,6,8],[1,3,5,7],[4]]);
  assert.equal(view.total,12);
  const a = m.inspect([1,0,0,0,2,0,0,0,0]);
  const b = m.inspect([0,0,1,0,2,0,0,0,0]);
  assert.equal(a.box,b.box);
  assert.equal(a.groups.length,4);
  assert.equal(a.groups[0].moves[0].to,8);
  assert.equal(b.groups[0].moves[0].to,6);
});

test('MENACE has no learning credit for a forced ninth move', () => {
  const m = new Matchboxes(MENACE);
  const game = m.start();
  game.board = [1,2,1,1,2,2,2,1,0];
  m.draw(game);
  assert.equal(game.forced,true);
  assert.equal(game.trace.length,0);
  assert.equal(game.result,'draw');
});

test('the red bead game in the manuscript changes exactly three drawers', () => {
  // A zero draw selects the first remaining bead and the first square it names.
  const player = new Matchboxes(MENACE, null, () => 0);
  const game = player.start();
  for (const to of [4, 1, 7]) {
    player.draw(game);
    assert.ok(player.human(game, {to}));
  }
  assert.equal(game.result, 'loss');
  assert.deepEqual(game.line, [1,4,7]);
  assert.equal(player.save().learned.length, 3);
  const ledger = game.trace.map(entry => {
    const { box, groups, total } = player.inspect(entry.board);
    return [box.id, entry.move.to, entry.before, entry.total, groups[entry.index].count, total];
  });
  assert.deepEqual(ledger, [
    [1, 0, 4, 12, 3, 11],
    [4, 8, 3, 12, 2, 11],
    [48, 6, 2, 10, 1, 9],
  ]);
});

test('illegal moves and abandoned games leave all memories untouched', () => {
  const m = new Matchboxes(MENACE);
  const g = m.start();
  assert.equal(m.human(g,{to:2}), false);
  m.draw(g);
  assert.equal(m.human(g,{to:g.moves[0].to}),false);
  assert.equal(m.human(g,{to:9}),false);
  assert.equal(m.draw(g),false);
  m.start();
  assert.deepEqual(m.save().learned,[]);
  assert.equal(m.stats.games,0);
});

test('empty later MENACE box resigns, and losing the last opening bead refills only that box', () => {
  const m = new Matchboxes(MENACE, null, () => 0);
  const g = m.start();
  const first = m.inspect(g.board).box;
  first.counts = [1,0,0];
  m.draw(g);
  m.human(g,{to:4});
  const second = m.inspect(g.board).box;
  second.counts.fill(0);
  m.draw(g);
  assert.equal(g.resigned, second.id);
  assert.equal(g.result,'loss');
  assert.equal(g.refilled,true);
  assert.deepEqual(first.counts,[4,4,4]);
  assert.equal(second.counts.some(Boolean), false);
});

test('tabletop example mirrors the digital Hexapawn machine', () => {
  const robot = new Matchboxes(HEX, null, () => 0);
  assert.equal([...robot.boxes.values()].reduce((n,b) => n + b.options.length,0),47);
  const game = robot.start();
  assert.equal(robot.human(game,{from:7,to:3}), false);
  robot.human(game,{from:7,to:4});
  const box = robot.inspect(game.board).box;
  assert.equal(box.id,2);
  robot.draw(game);
  assert.deepEqual(game.trace[0].move,{from:0,to:3});
  robot.human(game,{from:4,to:2});
  assert.equal(game.result,'loss');
  assert.deepEqual(box.counts,[0,1,1,1]);
  assert.equal(outcome(HEX,[1,0,0,2,0,0,0,0,0],HUMAN).reason,'No legal reply');
  assert.equal(outcome(HEX,[0,0,0,1,0,0,0,0,0],MACHINE).reason,'Captured every pawn');
});

test('Hexapawn resignation removes the previous selected move', () => {
  const robot = new Matchboxes(HEX,null,() => 0);
  const g = robot.start();
  assert.ok(robot.human(g, {from:8,to:5}));
  robot.draw(g);
  assert.ok(robot.human(g, {from:7,to:4}));
  assert.equal(g.turn,MACHINE);
  const next = robot.inspect(g.board);
  next.box.counts.fill(0);
  robot.draw(g);
  assert.equal(g.resigned,next.box.id);
  assert.equal(g.trace.length,1);
  assert.equal(g.trace[0].change,-1);
  assert.equal(robot.inspect(g.trace[0].board).groups[g.trace[0].index].count,0);
});

test('the two-envelope lesson empties #007 and then removes slip 1 from #002', () => {
  const robot = new Matchboxes(HEX, null, () => 0);
  const captures = [{from:4, to:2}, {from:5, to:1}];
  for (let round = 0; round < 3; round++) {
    const game = robot.start();
    assert.ok(robot.human(game, {from:7, to:4}));
    const first = robot.inspect(game.board).box;
    assert.equal(first.id, 2);
    robot.draw(game);
    assert.deepEqual(game.trace[0].move, {from:0, to:3});
    assert.ok(robot.human(game, {from:8, to:5}));
    const second = robot.inspect(game.board);
    assert.equal(second.box.id, 7);
    assert.equal(second.total, 2 - round);
    robot.draw(game);
    if (round < 2) {
      assert.equal(game.trace[1].index, round);
      assert.ok(robot.human(game, captures[round]));
      assert.deepEqual(first.counts, [1,1,1,1]);
    } else {
      assert.equal(game.resigned, 7);
      assert.deepEqual(first.counts, [0,1,1,1]);
    }
    assert.equal(game.result, 'loss');
  }
});

test('threshold unit updates bias, uses only active inputs, and learns AND and OR', () => {
  for (const gate of ['AND','OR']) {
    const p = new Perceptron(gate);
    assert.equal(p.evaluate(0).actual,1);
    p.step();
    assert.deepEqual(p.weights,[0,0,-1]);
    while (p.steps < 40 && p.correct < 4) {
      const { a,b,error,before } = p.step();
      assert.deepEqual(p.weights, before.map((w,i) => w + error*[a,b,1][i]));
    }
    assert.equal(p.correct,4);
    assert.equal(p.steps,gate === 'AND' ? 18 : 9);
  }
});

test('XOR remains unsolved at the 40-step practice limit', () => {
  const p = new Perceptron('XOR');
  for (let i = 0; i < 40; i++) {
    p.step();
    assert.ok(p.correct < 4);
  }
  assert.equal(p.corrections,38);
});
