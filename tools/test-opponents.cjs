// Reproduce the MENACE experiment in What the Matchbox Remembers.
// Run with node tools/test-opponents.cjs from the repository root.
'use strict';
const { Matchboxes, MENACE } = require('../machines.js');
const assert = require('node:assert/strict');

const trials = 20;
const practiceGames = 500;
const testGames = 1000;
const opponents = ['random', 'tactical'];

// Park–Miller generator. Start each stream a million draws after the previous
// one. Even a nine-move game uses at most twelve draws from this stream.
function stream(id) {
  let x = 1;
  let jump = 16807n;
  let power = BigInt(id) * 1000000n;
  while (power > 0n) {
    if (power & 1n) x = Number(BigInt(x) * jump % 2147483647n);
    jump = jump * jump % 2147483647n;
    power >>= 1n;
  }
  return () => (x = x * 16807 % 2147483647) / 2147483647;
}

// Use the lab's ordinary turns, sampling and end conditions. Suppress only
// the end-of-game updates during the test. Empty boxes still cause losses.
class FrozenPlayer extends Matchboxes {
  finish(game, end) {
    Object.assign(game, end, { turn: 0 });
  }
}

function test(player, opponent, seed) {
  const frozen = new FrozenPlayer(MENACE, player.save(), stream(seed));
  const before = frozen.save();
  const outcomes = { win: 0, draw: 0, loss: 0 };
  for (let i = 0; i < testGames; i++) outcomes[frozen.practice(opponent).result]++;
  assert.deepEqual(frozen.save(), before);
  return outcomes;
}

console.log(`Each row pools ${trials} runs of ${testGames} test games. Practice per run: ${practiceGames} games or none.`);
const rows = [];
for (const practice of ['none', ...opponents]) {
  const players = Array.from({ length: trials }, (_, i) => {
    const player = new Matchboxes(MENACE, null, stream(i));
    if (practice !== 'none') {
      for (let j = 0; j < practiceGames; j++) player.practice(practice);
    }
    return player;
  });
  for (const [index, opponent] of opponents.entries()) {
    // Reuse the same starting seeds across training conditions for comparison.
    const results = players.map((p, i) => test(p, opponent, (index + 1) * trials + i));
    const total = key => results.reduce((sum, row) => sum + row[key], 0);
    const win = total('win'), draw = total('draw'), loss = total('loss');
    assert.equal(win + draw + loss, trials * testGames);
    rows.push({ practice, opponent, win, draw, loss,
      'wins (%)': (100 * win / (trials * testGames)).toFixed(1) });
  }
}
console.table(rows);
