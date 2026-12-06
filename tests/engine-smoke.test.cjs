const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const projectRoot = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(projectRoot, 'index.html'), 'utf8');
const engineStart = html.indexOf('const HEADER =');
const engineEnd = html.indexOf('function metric(');

if (engineStart < 0 || engineEnd < 0 || engineEnd <= engineStart) {
  throw new Error('Could not locate the embedded CSV and correlation engine in index.html');
}

const engineSource = html.slice(engineStart, engineEnd);
const engine = vm.runInNewContext(
  `${engineSource}\n;({ PRESETS, parseCSV, correlate })`,
  Object.create(null)
);

const scenarios = [
  ['healthy-network.csv', null],
  ['fiber-cut-34km.csv', 'FIBER_CUT'],
  ['heavy-rain-microwave.csv', 'MW_RAIN_FADE'],
  ['one-way-low-rsl-hardware-fault.csv', 'FE_PA_OUTPUT_LOW'],
  ['dish-side-lobe-misalignment.csv', 'MW_ALIGNMENT_ERROR'],
  ['site-power-outage-battery.csv', 'AC_MAINS_FAIL'],
  ['normal-power-link-down-trace-mismatch.csv', 'MW_LOS'],
];

test('all bundled scenarios produce their documented root-cause result', () => {
  for (const [filename, expectedRoot] of scenarios) {
    const csv = fs.readFileSync(path.join(projectRoot, 'samples', filename), 'utf8');
    const result = engine.correlate(engine.parseCSV(csv));
    assert.equal(result.rootCode, expectedRoot, filename);
  }
});

test('fiber-cut scenario suppresses downstream symptoms without deleting rows', () => {
  const csv = fs.readFileSync(path.join(projectRoot, 'samples', 'fiber-cut-34km.csv'), 'utf8');
  const result = engine.correlate(engine.parseCSV(csv));
  assert.equal(result.rootCode, 'FIBER_CUT');
  assert.equal(result.rows.length, 8);
  assert.equal(result.suppressed, 7);
  assert.equal(result.rootCount, 1);
});

test('Z-score is calculated from the supplied baseline values', () => {
  const csv = fs.readFileSync(path.join(projectRoot, 'samples', 'fiber-cut-34km.csv'), 'utf8');
  const rows = engine.parseCSV(csv);
  assert.equal(rows[0].z, 5);
  assert.equal(rows[0].isAnomaly, true);
});

test('CSV parser rejects a zero baseline standard deviation', () => {
  const invalid = [
    'timestamp,node,layer,alarm_code,metric,value,baseline_mean,baseline_std',
    '03:58:00,MW-HOP-01,Microwave,NONE,MW_RSL,-39,-39,0',
  ].join('\n');
  assert.throws(() => engine.parseCSV(invalid), /baseline_std must be greater than zero/);
});

test('CSV parser rejects missing required columns', () => {
  const invalid = 'timestamp,node,layer,alarm_code,metric,value\n03:58:00,N1,Access,NONE,KPI,1';
  assert.throws(() => engine.parseCSV(invalid), /Missing required columns/);
});
