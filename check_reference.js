// reference.html の判定ロジックを AJCC 第8版の表（Gershenwald 2017, Table 2,3,5,6）と照合する
// 実行: node check_reference.js
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/reference.html', 'utf8');
eval(html.match(/<script>([\s\S]*)<\/script>/)[1]);
const assert = require('assert');

// T（0.1 mm 単位に丸めてから判定）
assert.strictEqual(tCategory('invasive', 0.7, false), 'T1a');
assert.strictEqual(tCategory('invasive', 0.75, false), 'T1b'); // 0.8 に丸める
assert.strictEqual(tCategory('invasive', 0.5, true), 'T1b');
assert.strictEqual(tCategory('invasive', 1.04, false), 'T1b'); // 1.0 に丸める
assert.strictEqual(tCategory('invasive', 1.05, false), 'T2a'); // 1.1 に丸める
assert.strictEqual(tCategory('invasive', 2.05, true), 'T3b');  // 2.1 に丸める（浮動小数の罠）
assert.strictEqual(tCategory('invasive', 4.0, false), 'T3a');
assert.strictEqual(tCategory('invasive', 4.1, true), 'T4b');

// N
assert.strictEqual(nCategory(0, false, false, false), 'N0');
assert.strictEqual(nCategory(1, false, false, false), 'N1a');
assert.strictEqual(nCategory(1, true, false, false), 'N1b');
assert.strictEqual(nCategory(0, false, false, true), 'N1c');
assert.strictEqual(nCategory(3, false, false, false), 'N2a');
assert.strictEqual(nCategory(2, true, false, false), 'N2b');
assert.strictEqual(nCategory(1, false, false, true), 'N2c');
assert.strictEqual(nCategory(4, false, false, false), 'N3a');
assert.strictEqual(nCategory(5, true, false, false), 'N3b');
assert.strictEqual(nCategory(1, false, true, false), 'N3b');
assert.strictEqual(nCategory(2, false, false, true), 'N3c');

// 病理病期（Table 6）
const p = [
  ['Tis','N0','0'], ['T1a','N0','IA'], ['T1b','N0','IA'], ['T2a','N0','IB'], ['T2b','N0','IIA'],
  ['T3a','N0','IIA'], ['T3b','N0','IIB'], ['T4a','N0','IIB'], ['T4b','N0','IIC'],
  ['T0','N1b','IIIB'], ['T0','N1c','IIIB'], ['T0','N2b','IIIC'], ['T0','N3c','IIIC'],
  ['T1a','N1a','IIIA'], ['T2a','N2a','IIIA'], ['T1b','N1b','IIIB'], ['T2a','N1c','IIIB'], ['T1a','N2b','IIIB'],
  ['T2b','N1a','IIIB'], ['T3a','N2b','IIIB'], ['T1a','N2c','IIIC'], ['T3a','N3a','IIIC'],
  ['T3b','N1a','IIIC'], ['T4a','N3c','IIIC'], ['T4b','N1a','IIIC'], ['T4b','N2c','IIIC'],
  ['T4b','N3a','IIID'], ['T4b','N3c','IIID'],
];
for (const [T, N, s] of p) assert.strictEqual(stage('p', T, N, 'M0'), s, `p ${T} ${N}`);
assert.strictEqual(stage('p', 'T1a', 'N0', 'M1a'), 'IV');

// 臨床病期（Table 5）: T1b N0 は IB、リンパ節があれば一律 III
assert.strictEqual(stage('c', 'T1b', 'N0', 'M0'), 'IB');
assert.strictEqual(stage('c', 'T2a', 'N0', 'M0'), 'IB');
assert.strictEqual(stage('c', 'T4b', 'N3c', 'M0'), 'III');
assert.strictEqual(stage('c', 'Tis', 'N1b', 'M0'), 'III');
assert.strictEqual(stage('c', 'T2a', 'N1a', 'M1d'), 'IV');

console.log('OK: all checks passed');
