const test = require('node:test');
const assert = require('node:assert/strict');
const PV = require('../public/engine.js');
const { harness } = require('./harness.cjs');

// Synthetic regression readings (not laboratory data). They keep the shape of a real
// onset: one zero above onset, four convex ("tail-like") liquid readings at 100 psi steps
// and two total volumes bracketing Psat. 4-point Psat 4080.34, 3-point 4089.51; the
// cell volume at the 4-point Psat is 71.5948.
const SYN = [
  { row: 2, p: 4100, liquid: 0, volume: 71.2385 },
  { row: 3, p: 4000, liquid: 118.6, volume: 73.0512 },
  { row: 4, p: 3900, liquid: 231.4, volume: null },
  { row: 5, p: 3800, liquid: 372.9, volume: null },
  { row: 6, p: 3700, liquid: 521.7, volume: null },
];
const SYN_TABLE = `Run,Test type,Pressure (psi),Liquid volume corrected (µL),Total volume corrected (mL)
CCE-1,CCE,4100,0,71.2385
CCE-1,CCE,4000,118.6,73.0512
CCE-1,CCE,3900,231.4,
CCE-1,CCE,3800,372.9,
CCE-1,CCE,3700,521.7,`;
const near = (a, b, tol) =>
  assert(Math.abs(a - b) <= tol, `${a} is not within ${tol} of ${b}`);

test('synthetic regression example: four-point Psat 4080.34 and cell volume 71.5948', () => {
  const g1 = PV.dewPointFit(SYN);
  assert(g1.valid);
  near(g1.pdew, 4080.34, 0.01);
  assert(g1.slope < 0);
  assert.deepEqual(
    g1.fitRows.map((r) => r.row),
    [3, 4, 5, 6],
  );
  assert.equal(g1.interval.lastZero.p, 4100);
  assert.equal(g1.interval.firstPositive.p, 4000);
  assert.deepEqual(g1.flags, []);
  // Fit sensitivity: 3- and 4-point windows; a 5-point window needs a fifth reading.
  assert.deepEqual(
    g1.sensitivity.map((s) => s.count),
    [3, 4],
  );
  near(g1.sensitivity[0].pdew, 4089.51, 0.01);
  const g2 = PV.dewVolume(SYN, g1.pdew);
  assert(g2.valid);
  assert.equal(g2.method, 'linear');
  near(g2.vdew, 71.5948, 0.0005);
  assert.equal(g2.hi.p, 4100);
  assert.equal(g2.lo.p, 4000);
  assert.equal(g2.above.length, 1);
  assert.equal(g2.below.length, 1);
  // Full precision: the volume uses the unrounded Pdew.
  const exact = 71.2385 + ((73.0512 - 71.2385) * (4100 - g1.pdew)) / (4100 - 4000);
  assert.equal(g2.vdew, exact);
});

test('Graph 2 guide point lies on the highlighted bracketing segment', () => {
  const g1 = PV.dewPointFit(SYN),
    g2 = PV.dewVolume(SYN, g1.pdew);
  const { hi, lo } = g2;
  const cross =
    (lo.volume - hi.volume) * (g1.pdew - hi.p) - (lo.p - hi.p) * (g2.vdew - hi.volume);
  near(cross, 0, 1e-9);
  assert(g2.vdew > hi.volume && g2.vdew < lo.volume);
});

test('blank cells stay blank; explicit zeros count as zero readings', () => {
  const t = PV.parseTable('P (psia),Liquid (uL)\n3400,0\n3300,\n3200,5');
  assert.equal(PV.cellNumber(t.rows[0].cells[1]), 0);
  assert.equal(PV.cellNumber(t.rows[1].cells[1]), null);
  assert(Number.isNaN(PV.cellNumber('n/a')));
  const g1 = PV.dewPointFit([
    { row: 1, p: 3400, liquid: 0 },
    { row: 2, p: 3300, liquid: null },
    { row: 3, p: 3200, liquid: 50 },
    { row: 4, p: 3100, liquid: 120 },
    { row: 5, p: 3000, liquid: 200 },
  ]);
  assert.equal(g1.readings.find((r) => r.row === 2).state, 'blank');
  assert.equal(g1.interval.lastZero.row, 1);
  assert(g1.valid);
});

test('invalid fits are suppressed with a reason', () => {
  // Liquid decreasing as pressure falls: positive slope.
  const rising = PV.dewPointFit([
    { row: 1, p: 3400, liquid: 0 },
    { row: 2, p: 3300, liquid: 300 },
    { row: 3, p: 3200, liquid: 200 },
    { row: 4, p: 3100, liquid: 100 },
  ]);
  assert(!rising.valid);
  assert.equal(rising.pdew, null);
  assert.match(rising.reasons.join(' '), /negative slope/);
  // Too few distinct pressure levels.
  const few = PV.dewPointFit([
    { row: 1, p: 3400, liquid: 0 },
    { row: 2, p: 3300, liquid: 10 },
    { row: 3, p: 3300, liquid: 12 },
    { row: 4, p: 3200, liquid: 30 },
  ]);
  assert(!few.valid);
  assert.match(few.reasons.join(' '), /three distinct pressure levels/);
  // No sustained onset.
  const none = PV.dewPointFit([
    { row: 1, p: 3400, liquid: 0 },
    { row: 2, p: 3300, liquid: 0 },
  ]);
  assert(!none.valid);
  assert.deepEqual(none.interval.missing, ['first positive reading']);
});

test('detection limit, flagged readings and noisy early readings', () => {
  const rows = [
    { row: 1, p: 4300, liquid: 0 },
    { row: 2, p: 4200, liquid: 4 }, // noisy early reading
    { row: 3, p: 4150, liquid: 0 },
    ...SYN.slice(1),
  ];
  const g1 = PV.dewPointFit(rows);
  assert.match(g1.flags.join(' '), /Isolated positive reading at 4200/);
  assert.equal(g1.interval.lastZero.p, 4150);
  near(g1.pdew, 4080.34, 0.01);
  // A detection limit of 5 treats the 4-unit reading as not detected: no flag.
  assert.deepEqual(PV.dewPointFit(rows, { detectionLimit: 5 }).flags, []);
  // Operator flag on the first positive reading moves the fit window.
  const flagged = PV.dewPointFit(SYN, { excluded: [3] });
  assert.deepEqual(
    flagged.fitRows.map((r) => r.row),
    [4, 5, 6],
  );
  // Manual selection overrides the count.
  const manual = PV.dewPointFit(SYN, { fitRows: [3, 4, 5] });
  assert(manual.manual);
  near(manual.pdew, 4089.51, 0.01);
});

test('estimates outside the observation interval are flagged for review', () => {
  // Convex readings close to onset push the line intercept above the last zero.
  const g1 = PV.dewPointFit([
    { row: 1, p: 4040, liquid: 0 },
    { row: 2, p: 4000, liquid: 118.6 },
    { row: 3, p: 3900, liquid: 231.4 },
    { row: 4, p: 3800, liquid: 372.9 },
    { row: 5, p: 3700, liquid: 521.7 },
  ]);
  assert(g1.valid);
  assert.match(g1.flags.join(' '), /above the last zero-liquid reading/);
});

test('Graph 2: exact match, side counts, missing bracket and duplicates', () => {
  const scan = [
    { row: 1, p: 3600, volume: 85 },
    { row: 2, p: 3500, volume: 86 },
    { row: 3, p: 3400, volume: 87 },
    { row: 4, p: 3300, volume: 88 },
    { row: 5, p: 3200, volume: 90 },
    { row: 6, p: 3100, volume: 92 },
  ];
  const exact = PV.dewVolume(scan, 3300);
  assert.equal(exact.method, 'exact');
  assert.equal(exact.vdew, 88);
  const sides = PV.dewVolume(scan, 3250);
  assert.equal(sides.above.length, 4);
  assert.equal(sides.below.length, 2);
  assert.equal(sides.vdew, 89);
  assert(sides.smooth && Number.isFinite(sides.smooth.difference));
  const missing = PV.dewVolume(scan, 3050);
  assert(!missing.valid);
  assert.match(missing.reasons.join(' '), /unavailable: no valid reading below Pdew/);
  const conflict = [...scan, { row: 7, p: 3200, volume: 91 }];
  const ask = PV.dewVolume(conflict, 3250);
  assert(!ask.valid);
  assert.match(ask.reasons.join(' '), /conflicting volumes/);
  const mean = PV.dewVolume(conflict, 3250, { duplicates: 'mean' });
  assert(mean.valid);
  near(mean.vdew, 88 + (90.5 - 88) * 0.5, 1e-12);
  const same = PV.dewVolume([...scan, { row: 8, p: 3200, volume: 90 }], 3250);
  assert(same.valid);
  assert.equal(same.duplicates.length, 1);
  assert(!same.duplicates[0].conflict);
  const odd = PV.dewVolume(
    [
      { row: 1, p: 3300, volume: 90 },
      { row: 2, p: 3200, volume: 89 },
    ],
    3250,
  );
  assert.match(odd.flags.join(' '), /Unexpected volume trend/);
  assert(!PV.dewVolume(scan, NaN).valid);
});

test('PCHIP is shape-preserving: no overshoot on monotone data', () => {
  const f = PV.pchip([1, 2, 3, 4, 5], [10, 9, 8.9, 5, 4.9]);
  for (let x = 1; x <= 5; x += 0.05) {
    const v = f(x);
    assert(v <= 10 + 1e-12 && v >= 4.9 - 1e-12);
  }
  assert.equal(f(3), 8.9);
});

test('column, unit, basis and scan-type detection', () => {
  const roles = PV.detectColumns([
    'Run',
    'Test type',
    'Temperature (°F)',
    'Pressure (psi)',
    'Liquid raw (µL)',
    'Liquid corrected (µL)',
    'Total volume raw (mL)',
    'Total volume corrected (mL)',
  ]);
  assert.deepEqual(roles, {
    row: null,
    run: 0,
    type: 1,
    temperature: 2,
    pressure: 3,
    liquidRaw: 4,
    liquidCorrected: 5,
    totalRaw: 6,
    totalCorrected: 7,
  });
  assert.equal(
    PV.pressureBasisFromUnit(PV.headerUnit('Pressure (psi)').pressure),
    'unconfirmed',
  );
  assert.equal(PV.pressureBasisFromUnit(PV.headerUnit('P (psig)').pressure), 'gauge');
  assert.equal(PV.headerUnit('Liquid (uL)').volume, 'µL');
  assert.equal(PV.scanType('CVD stage 3'), 'depletion');
  assert.equal(PV.scanType('CVD pre-depletion saturation scan'), 'cce');
  assert.equal(PV.scanType('CCE'), 'cce');
  assert.equal(PV.scanType('Run A'), 'unknown');
});

function dewHarness(table) {
  const h = harness();
  h.get('phase').value = 'dew';
  h.get('phase').onchange();
  h.get('dewData').value = table;
  h.get('dewLoad').onclick();
  return h;
}

test('UI: dew phase shows the two-graph workflow and reproduces the synthetic example', async () => {
  const h = dewHarness(SYN_TABLE);
  assert(!h.get('dewWorkflow').hidden);
  assert(h.get('bubbleWorkspace').hidden);
  assert.match(h.get('dewP').innerHTML, /^4,080\.34 <small>psi<\/small>$/);
  assert.match(h.get('dewV').innerHTML, /71\.5948/);
  assert.equal(h.get('dewPBasis').value, 'unconfirmed');
  assert.equal(h.get('dewLiqBasis').value, 'corrected');
  assert.equal(h.get('dewTotBasis').value, 'corrected');
  assert.match(h.get('dewG1Active').textContent, /Liquid volume corrected/);
  const c1 = h.get('dewChart1').innerHTML,
    c2 = h.get('dewChart2').innerHTML;
  for (const part of ['fit', 'extrapolation', 'intercept', 'interval'])
    assert.match(c1, new RegExp(`data-dew="${part}"`));
  for (const part of ['bracket', 'pdew-guide', 'vdew-guide', 'vdew'])
    assert.match(c2, new RegExp(`data-dew="${part}"`));
  assert.match(h.get('dewSens').innerHTML, /Fit sensitivity/);
  assert.match(h.get('dewG1Result').innerHTML, /estimate inside the interval/);
  h.get('dewExport').onclick();
  const record = JSON.parse(await h.blobs.at(-1).text());
  assert.equal(record.graph1.fitRows.length, 4);
  assert.equal(record.graph1.observationInterval.lastZero.pressure, 4100);
  assert.equal(record.graph2.interpolationRows.length, 2);
  assert.equal(record.pressure.basis, 'unconfirmed');
  assert.equal(record.readings[2].totalVolume, null);
  assert.equal(record.readings[0].liquid, 0);
});

test('UI: views, manual fit selection and independent volume bases', () => {
  const table = `Run,Pressure (psia),Liquid raw (µL),Liquid corrected (µL),Total raw (mL),Total corrected (mL)
A,4210,0,0,69.5,69.4
A,4100,0,0,71.3,71.2385
A,4000,125,118.6,73.1,73.0512
A,3900,238,231.4,75.0,74.9
A,3800,380,372.9,77.0,76.8
A,3700,530,521.7,79.2,79.0`;
  const h = dewHarness(table);
  const auto = h.get('dewP').innerHTML;
  h.get('dewG1Full').onclick();
  assert.equal(h.get('dewG1Full').attributes['aria-pressed'], 'true');
  h.run('dewToggleFit(7)'); // source line 7 is the 3700 reading
  assert.equal(h.get('dewFitCount').value, 'manual');
  assert.notEqual(h.get('dewP').innerHTML, auto);
  h.get('dewResetFit').onclick();
  assert.equal(h.get('dewP').innerHTML, auto);
  h.get('dewLiqBasis').value = 'raw';
  h.get('dewLiqBasis').onchange();
  assert.match(h.get('dewG1Active').textContent, /Liquid raw/);
  assert.match(h.get('dewG2Active').textContent, /Total corrected/);
  assert.notEqual(h.get('dewP').innerHTML, auto);
});

test('UI: CVD-only import explains that the original scan is needed', () => {
  const h = dewHarness(`Run,Pressure (psia),Liquid (µL),Total (mL)
CVD stage 1,3000,100,90
CVD stage 2,2500,200,100
CVD stage 3,2000,250,110`);
  assert.equal(h.get('dewP').innerHTML, '—');
  assert.equal(h.get('dewStatus').textContent, 'Not available');
  assert.match(h.get('dewNotice').innerHTML, /only contains CVD depletion stages/);
});

test('UI: a CVD file with a pre-depletion scan selects that scan and flags temperature', () => {
  const rows = SYN_TABLE.split('\n')
    .slice(1)
    .map((r, i) => r.replace('CCE-1,CCE', `Pre-depletion CCE,CCE,${i ? 250 : 251}`));
  const h = dewHarness(
    'Run,Test type,Temperature (°F),Pressure (psi),Liquid volume corrected (µL),Total volume corrected (mL)\n' +
      'CVD stage 1,CVD,250,2500,300,120\n' +
      rows.join('\n'),
  );
  assert.equal(h.get('dewRun').value, 'Pre-depletion CCE');
  assert.match(h.get('dewP').innerHTML, /4,080\.3/);
  assert.match(h.get('dewNotice').innerHTML, /Temperature varies by 1/);
});

test('UI: reported values are shown separately and switching back keeps bubble point', () => {
  const h = harness();
  h.demo();
  const bubble = h.get('psat').innerHTML;
  h.get('phase').value = 'dew';
  h.get('phase').onchange();
  h.get('dewData').value = SYN_TABLE;
  h.get('dewLoad').onclick();
  h.get('dewReportedP').value = '3300';
  h.get('dewReportedP').oninput();
  assert(!h.get('dewReportedBox').hidden);
  assert.match(h.get('dewReportedBox').innerHTML, /entered, not calculated/);
  assert.match(h.get('dewP').innerHTML, /4,080\.3/);
  h.get('phase').value = 'bubble';
  h.get('phase').onchange();
  assert(h.get('dewWorkflow').hidden);
  assert(!h.get('bubbleWorkspace').hidden);
  assert.equal(h.get('psat').innerHTML, bubble);
});

test('dew report: Psat, cell volume, both graphs, columns used; details only when chosen', () => {
  const R = require('../public/report.js');
  const { jsPDF } = require('jspdf');
  const h = dewHarness(SYN_TABLE);
  assert(!h.get('dewPrint').disabled);
  const m = h.run('dewReportModel()');
  assert.equal(m.kind, 'dew');
  assert.equal(m.psatText, '4,080.34');
  assert.equal(m.vcellText, '71.5948');
  assert.equal(m.pressureLabel, 'psi');
  assert.match(m.pressureBasisText, /not confirmed/);
  assert.match(m.liquidColumn, /Liquid volume corrected \(µL\) · corrected/);
  assert.match(m.totalColumn, /Total volume corrected \(mL\) · corrected/);
  assert.equal(m.graphs.length, 2);
  assert.equal(m.includeDetails, false);
  const html = R.html(m);
  assert.match(html, /Psat · Dew point/);
  assert.match(html, /Cell volume at Psat/);
  assert.match(html, /data-dew="extrapolation"/);
  assert.match(html, /data-dew="bracket"/);
  assert.match(html, /data-dew="pdew-guide"/);
  assert.match(html, /Psat 4,080\.34 psi/);
  assert(!html.includes('Analysis details'));
  const pdf = R.createPdf(m, jsPDF);
  assert.equal(pdf.getNumberOfPages(), 1);
  const data = pdf.output();
  assert.match(data, /4,080\.34/);
  assert.match(data, /71\.5948/);
  assert(!data.includes('/Subtype /Image'));
  h.get('dewReportDetails').checked = true;
  const detailed = h.run('dewReportModel()');
  assert.match(R.html(detailed), /Analysis details/);
  assert.match(R.html(detailed), /Fit sensitivity/);
  assert.equal(R.createPdf(detailed, jsPDF).getNumberOfPages(), 2);
});

test('dew report follows a fit change and omits unavailable values with the reason', () => {
  const R = require('../public/report.js');
  const h = dewHarness(SYN_TABLE);
  h.get('dewFitCount').value = '3';
  h.get('dewFitCount').onchange();
  assert.match(h.get('dewP').innerHTML, /^4,089\.51 /);
  assert.match(h.get('dewV').innerHTML, /^71\.4286 /);
  assert.match(h.get('dewG1Caption').textContent, /3 fit points/);
  assert.equal(h.run('dewReportModel()').psatText, '4,089.51');
  // No liquid onset: Psat and cell volume unavailable, reason given, no number.
  h.get('dewData').value = SYN_TABLE.replace(
    /,118\.6,|,231\.4,|,372\.9,|,521\.7,/g,
    ',0,',
  );
  h.get('dewLoad').onclick();
  const m = h.run('dewReportModel()');
  assert.equal(m.psat, null);
  assert.equal(m.vcell, null);
  assert.match(m.psatReason, /No sustained liquid onset/);
  const html = R.html(m);
  assert.match(html, /Not available\. No sustained liquid onset/);
  assert(!/result-number">\d/.test(html));
  assert.match(h.get('dewNotice').innerHTML, /data-dew-action/);
});

test('both modes share the result position, Print report action and number format', () => {
  const h = harness();
  h.demo();
  assert.equal(h.get('psat').innerHTML, '1,000.00 <small>psig</small>');
  assert.equal(h.get('vsat').innerHTML, '35.0000 <small>cc</small>');
  assert.equal(h.get('psatTitle').textContent, 'Psat · BUBBLE POINT');
  assert(!h.get('print').disabled);
  assert(h.get('resultNotice').hidden);
  h.get('phase').value = 'dew';
  h.get('phase').onchange();
  h.get('dewData').value = SYN_TABLE;
  h.get('dewLoad').onclick();
  assert(!h.get('dewPrint').disabled);
  assert.equal(h.get('dewP').innerHTML, '4,080.34 <small>psi</small>');
  assert.equal(h.get('dewV').innerHTML, '71.5948 <small>mL</small>');
});

test('each analysis keeps its own case name; reports use it after switching modes', () => {
  const h = harness();
  h.demo();
  h.get('case').value = 'Sample A';
  h.get('phase').value = 'dew';
  h.get('phase').onchange();
  assert.equal(h.get('case').value, '');
  assert.equal(h.get('caseLabel').textContent, 'Case name · dew point');
  assert.match(h.get('caseNote').textContent, /Bubble point case: “Sample A”/);
  h.get('case').value = 'Sample B';
  h.get('dewData').value = SYN_TABLE;
  h.get('dewLoad').onclick();
  assert.equal(h.run('dewReportModel()').caseName, 'Sample B');
  assert.equal(h.run('currentReport()').caseName, 'Sample A');
  h.get('phase').value = 'bubble';
  h.get('phase').onchange();
  assert.equal(h.get('case').value, 'Sample A');
  assert.equal(h.run('currentReport()').caseName, 'Sample A');
  assert.equal(h.run('dewReportModel()').caseName, 'Sample B');
  assert.match(h.get('caseNote').textContent, /Dew point case: “Sample B”/);
});

test('relative total volume (Vtot/Vsat) is detected, labelled and reported', () => {
  const R = require('../public/report.js');
  const { jsPDF } = require('jspdf');
  assert.equal(
    PV.detectColumns(['Pressure (psia)', 'Relative Vol (Vtot/Vsat)', '% Liq/Sat'])
      .totalRaw,
    1,
  );
  // Synthetic: liquid as % of the dew-point volume, total volume relative to it.
  const h =
    dewHarness(`Run,Pressure (psia),Liquid dropout (% Vliq/Vsat),Total relative volume (Vtot/Vsat)
S,4210,,0.9805
S,4100,0,0.9950
S,4000,1.66,1.0203
S,3900,3.23,1.0450
S,3800,5.21,1.0710
S,3700,7.29,1.0990`);
  assert.equal(h.get('dewTotUnit').value, 'Vtot/Vsat');
  assert.equal(h.get('dewLiqUnit').value, '%');
  assert.match(h.get('dewV').innerHTML, /<small>Vtot\/Vsat<\/small>$/);
  assert.match(h.get('dewChart2').innerHTML, /Relative total volume \(Vtot\/Vsat, raw\)/);
  assert(!h.get('dewChart2').innerHTML.includes('(mL'));
  const m = h.run('dewReportModel()');
  assert.equal(m.volumeUnit, 'Vtot/Vsat');
  assert.match(R.html(m), /Vtot\/Vsat/);
  assert.equal(R.createPdf(m, jsPDF).getNumberOfPages(), 1);
});

test('headerless table: assumed units and unknown scan type can be confirmed', async () => {
  // Synthetic, tab-separated, no header: pressure, liquid, total volume.
  const h = dewHarness(
    [
      '4210\t0\t69.4',
      '4100\t0\t71.2385',
      '4000\t118.6\t73.0512',
      '3900\t231.4\t74.9',
      '3800\t372.9\t76.8',
      '3700\t521.7\t79.0',
    ].join('\n'),
  );
  assert.match(h.get('dewP').innerHTML, /^4,080\.34 /);
  assert.match(
    h.get('dewNotice').innerHTML,
    /Volume units are not in the column headers/,
  );
  assert.match(
    h.get('dewNotice').innerHTML,
    /liquid as µL and total volume as mL are assumed/,
  );
  assert.match(h.get('dewNotice').innerHTML, /Scan type not identified/);
  assert.equal(h.get('dewStatus').textContent, 'Review flags');
  assert.equal(h.get('dewStatusSub').textContent, '4 fit points · 2 to review');
  h.run('DEW_ACTIONS.scan()');
  assert.doesNotMatch(h.get('dewNotice').innerHTML, /Scan type not identified/);
  assert.equal(h.get('dewStatusSub').textContent, '4 fit points · 1 to review');
  // Choosing a unit by hand also confirms the units.
  h.get('dewLiqUnit').value = 'µL';
  h.get('dewLiqUnit').onchange();
  assert(h.get('dewNotice').hidden);
  assert.equal(h.get('dewStatus').textContent, 'Estimate ready');
  assert.equal(h.get('dewStatusSub').textContent, '4 fit points · nothing to review');
  h.get('dewReportDetails').checked = true;
  const m = h.run('dewReportModel()');
  assert.equal(m.warnings.length, 0);
  const flags = m.details
    .find((d) => d.heading === 'Flags and data checks')
    .lines.join(' ');
  assert.match(flags, /Scan type confirmed by the user/);
  assert.match(flags, /Volume units confirmed by the user: liquid µL, total mL/);
  h.get('dewExport').onclick();
  const record = JSON.parse(await h.blobs.at(-1).text());
  assert.equal(record.scanConfirmedByUser, true);
  assert.equal(record.unitsConfirmedByUser, true);
  // Reading a new table clears the confirmations.
  h.get('dewLoad').onclick();
  assert.match(h.get('dewNotice').innerHTML, /Confirm CCE scan/);
});
