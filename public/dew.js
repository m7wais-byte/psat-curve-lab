// Gas-condensate dew point: two-graph workflow. Uses PV.parseTable, PV.dewPointFit and
// PV.dewVolume from engine.js and shared helpers ($, num, esc, axisTick, download) from
// app.js. The bubble-point workflow in app.js is not changed by this file.
const DEW_ROLES = [
  ['pressure', 'mapPressure'],
  ['liquidRaw', 'mapLiquidRaw'],
  ['liquidCorrected', 'mapLiquidCorrected'],
  ['totalRaw', 'mapTotalRaw'],
  ['totalCorrected', 'mapTotalCorrected'],
  ['temperature', 'mapTemperature'],
  ['run', 'mapRun'],
  ['type', 'mapType'],
  ['row', 'mapRow'],
];
// Temperature spread (in the data's own unit) above which an isothermal scan is flagged.
const DEW_TEMPERATURE_TOLERANCE = 0.5;
const dew = {
  table: null,
  roles: {},
  rows: [],
  g1: null,
  g2: null,
  excluded: new Set(),
  fitRows: null,
  view1: 'zoom',
  view2: 'window',
  demo: false,
  blocked: '',
  scan: 'unknown',
  temperatureSpread: null,
  // Units found in the column labels, and the user's confirmations for headerless files.
  unitsFromHeader: { liquid: false, total: false },
  unitsConfirmed: false,
  scanConfirmed: false,
  temperatureMean: null,
  notices: [],
};
function dewActive() {
  return $('phase').value === 'dew';
}
function dewPressureLabel() {
  const unit = $('dewPUnit').value,
    basis = $('dewPBasis').value;
  if (unit === 'psi')
    return basis === 'absolute' ? 'psia' : basis === 'gauge' ? 'psig' : 'psi';
  return unit + (basis === 'absolute' ? ' (abs)' : basis === 'gauge' ? ' (gauge)' : '');
}
// The basis status is shown in the summary, report details and active-column line;
// the axis keeps the plain unit label (psi stays psi until the basis is confirmed).
function dewPressureAxisLabel() {
  return 'Pressure (' + dewPressureLabel() + ')';
}
function dewColumnName(role) {
  const i = dew.roles[role];
  return i === null || i === undefined ? null : dew.table.headers[i];
}
function dewCell(row, role) {
  const i = dew.roles[role];
  return i === null || i === undefined ? '' : row.cells[i];
}
function dewFillMapping() {
  const headers = dew.table?.headers || [];
  for (const [role, id] of DEW_ROLES) {
    const select = $(id);
    select.innerHTML =
      '<option value="">— none —</option>' +
      headers.map((h, i) => `<option value="${i}">${esc(h)}</option>`).join('');
    select.value =
      dew.roles[role] === null || dew.roles[role] === undefined
        ? ''
        : String(dew.roles[role]);
  }
}
// Units come from the column labels; the user confirms the pressure basis.
function dewUnitsFromHeaders() {
  const p = PV.headerUnit(dewColumnName('pressure')).pressure;
  if (p) {
    const u = p.toLowerCase();
    $('dewPUnit').value = u.startsWith('psi')
      ? 'psi'
      : u.startsWith('bar')
        ? 'bar'
        : u === 'kpa'
          ? 'kPa'
          : 'MPa';
    $('dewPBasis').value = PV.pressureBasisFromUnit(u);
  } else $('dewPBasis').value = 'unconfirmed';
  const lu =
    PV.headerUnit(dewColumnName('liquidCorrected')).volume ||
    PV.headerUnit(dewColumnName('liquidRaw')).volume;
  if (lu) $('dewLiqUnit').value = /^cm/.test(lu) ? 'cc' : lu === 'ml' ? 'mL' : lu;
  const tu =
    PV.headerUnit(dewColumnName('totalCorrected')).volume ||
    PV.headerUnit(dewColumnName('totalRaw')).volume;
  // Reports often give total volume relative to the dew-point volume (dimensionless).
  const totalHeader = dewColumnName('totalCorrected') || dewColumnName('totalRaw') || '';
  const relative = dewIsRelativeHeader(totalHeader);
  if (relative) $('dewTotUnit').value = 'Vtot/Vsat';
  else if (tu && tu !== '%')
    $('dewTotUnit').value = /^cm/.test(tu) ? 'cc' : tu === 'ml' ? 'mL' : tu;
  dew.unitsFromHeader = { liquid: !!lu, total: relative || (!!tu && tu !== '%') };
}
function dewIsRelativeHeader(header) {
  return /relative|v\s*_?tot\s*\/\s*v\s*_?(sat|d)\b|\bvt\s*\/\s*v(s|sat|d)\b/i.test(
    String(header),
  );
}
function dewTotalAxisLabel() {
  const tu = $('dewTotUnit').value,
    basis = $('dewTotBasis').value;
  return tu === 'Vtot/Vsat'
    ? `Relative total volume (Vtot/Vsat, ${basis})`
    : `Total cell volume (${tu}, ${basis})`;
}
function dewRuns() {
  if (!dew.table) return [];
  if (dew.roles.run === null || dew.roles.run === undefined) return ['All rows'];
  const seen = [];
  dew.table.rows.forEach((r) => {
    const v = dewCell(r, 'run') || '(blank)';
    if (!seen.includes(v)) seen.push(v);
  });
  return seen;
}
function dewFillRuns(keep) {
  const runs = dewRuns();
  $('dewRun').innerHTML = runs
    .map((r) => {
      const type = dewRunType(r);
      return `<option value="${esc(r)}">${esc(r)}${type === 'depletion' ? ' · CVD depletion' : type === 'cce' ? ' · CCE / saturation scan' : ''}</option>`;
    })
    .join('');
  const prefer =
    (keep && runs.includes(keep) && keep) ||
    runs.find((r) => dewRunType(r) === 'cce') ||
    runs.find((r) => dewRunType(r) !== 'depletion') ||
    runs[0] ||
    '';
  $('dewRun').value = prefer;
}
function dewRunRows(run) {
  if (!dew.table) return [];
  return dew.table.rows.filter(
    (r) =>
      dew.roles.run === null ||
      dew.roles.run === undefined ||
      (dewCell(r, 'run') || '(blank)') === run,
  );
}
// Scan identity from the test-type column, else from the run label.
function dewRunType(run) {
  const rows = dewRunRows(run);
  const labels = [
    ...new Set(rows.map((r) => dewCell(r, 'type')).filter((v) => String(v).trim())),
  ];
  if (labels.length) {
    const types = labels.map(PV.scanType);
    if (types.includes('cce')) return 'cce';
    if (types.every((t) => t === 'depletion')) return 'depletion';
    return 'unknown';
  }
  return run === 'All rows' ? 'unknown' : PV.scanType(run);
}
// Corrected by default where the selected run has valid corrected readings.
function dewDefaultBasis(correctedRole) {
  if (dew.roles[correctedRole] === null || dew.roles[correctedRole] === undefined)
    return 'raw';
  const valid = dewRunRows($('dewRun').value).filter((r) => {
    const v = PV.cellNumber(dewCell(r, correctedRole));
    return v !== null && Number.isFinite(v);
  }).length;
  return valid > 0 ? 'corrected' : 'raw';
}
function dewResetSelections() {
  dew.excluded = new Set();
  dew.fitRows = null;
  $('dewFitCount').value = '4';
  $('dewLiqBasis').value = dewDefaultBasis('liquidCorrected');
  $('dewTotBasis').value = dewDefaultBasis('totalCorrected');
}
function dewRead() {
  $('dewErrors').textContent = '';
  const parsed = PV.parseTable($('dewData').value);
  if (parsed.errors.length) {
    dew.table = null;
    $('dewErrors').textContent = parsed.errors.join('\n');
    dewFillMapping();
    dewCompute();
    return;
  }
  dew.table = parsed;
  dew.unitsConfirmed = false;
  dew.scanConfirmed = false;
  dew.roles = PV.detectColumns(parsed.headers);
  // Headerless tables: assume pressure, liquid, total volume order and let the user remap.
  if (!parsed.hasHeader) {
    dew.roles.pressure = 0;
    if (parsed.headers.length > 1) dew.roles.liquidRaw = 1;
    if (parsed.headers.length > 2) dew.roles.totalRaw = 2;
  }
  dewFillMapping();
  dewUnitsFromHeaders();
  dewFillRuns();
  dewResetSelections();
  dewCompute();
}
function dewReadings() {
  const run = $('dewRun').value,
    liqRole = $('dewLiqBasis').value === 'corrected' ? 'liquidCorrected' : 'liquidRaw',
    totRole = $('dewTotBasis').value === 'corrected' ? 'totalCorrected' : 'totalRaw';
  return dewRunRows(run).map((r) => ({
    row: r.line,
    label: String(dewCell(r, 'row') || '').trim() || 'line ' + r.line,
    p: PV.cellNumber(dewCell(r, 'pressure')),
    liquid: dew.roles[liqRole] == null ? null : PV.cellNumber(dewCell(r, liqRole)),
    volume: dew.roles[totRole] == null ? null : PV.cellNumber(dewCell(r, totRole)),
    temperature: PV.cellNumber(dewCell(r, 'temperature')),
    rawLiquid: dewCell(r, liqRole),
    rawVolume: dewCell(r, totRole),
  }));
}
// Notices that decide whether a result can be used sit directly under the result strip.
// Each has an optional action: {label, run} where run names a DEW_ACTIONS entry.
const DEW_ACTIONS = {
  scan: () => {
    dew.scanConfirmed = true;
    dewCompute();
  },
  units: () => {
    dew.unitsConfirmed = true;
    dewCompute();
  },
  mapping: () => {
    $('dewMapping').open = true;
    $('mapPressure').focus?.();
  },
  basis: () => {
    $('dewMapping').open = true;
    $('dewPBasis').focus?.();
  },
  run: () => $('dewRun').focus?.(),
  upper: () => {
    $('boundary').value = 'upper';
    $('boundary').onchange();
  },
  details: () => {
    $('dewDetails').open = true;
    $('dewDetails').scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  },
  reset: () => $('dewResetFit').onclick(),
  dup: () => $('dewDup').focus?.(),
  liquid: () => $('dewLiqBasis').focus?.(),
};
function dewCompute() {
  dew.g1 = dew.g2 = null;
  dew.blocked = '';
  dew.rows = [];
  dew.notices = [];
  const notice = (level, text, action) => dew.notices.push({ level, text, action });
  if (dew.table) {
    const run = $('dewRun').value;
    dew.scan = dewRunType(run);
    dew.rows = dewReadings();
    const runs = dewRuns();
    if (dew.roles.pressure == null) {
      dew.blocked = 'Map the pressure column.';
      notice('block', dew.blocked, { label: 'Map columns', run: 'mapping' });
    } else if (dew.scan === 'depletion') {
      const only = runs.every((r) => dewRunType(r) === 'depletion');
      dew.blocked = only
        ? 'This file only contains CVD depletion stages after gas withdrawal. The two-graph calculation needs the original CCE or pre-depletion saturation scan of the same sample. Enter any reported values under Analysis details.'
        : 'The selected run is a CVD depletion stage. Select the original CCE or pre-depletion saturation scan.';
      notice(
        'block',
        dew.blocked,
        only
          ? { label: 'Open analysis details', run: 'details' }
          : { label: 'Choose run', run: 'run' },
      );
    } else if ($('boundary').value === 'lower') {
      dew.blocked =
        'This workflow estimates the upper (retrograde) dew point, where liquid first appears as pressure falls.';
      notice('block', dew.blocked, { label: 'Use upper boundary', run: 'upper' });
    }
    if (dew.scan === 'unknown' && !dew.scanConfirmed)
      notice(
        'review',
        'Scan type not identified from the run or test-type column. Confirm it is a CCE or other constant-composition saturation scan.',
        { label: 'Confirm CCE scan', run: 'scan' },
      );
    const assumed = [
      !dew.unitsFromHeader.liquid ? `liquid as ${$('dewLiqUnit').value}` : '',
      !dew.unitsFromHeader.total ? `total volume as ${$('dewTotUnit').value}` : '',
    ].filter(Boolean);
    if (assumed.length && !dew.unitsConfirmed)
      notice(
        'review',
        `Volume units are not in the column headers, so ${assumed.join(' and ')} are assumed. Confirm them, or change them in Columns & units.`,
        { label: 'Confirm units', run: 'units' },
      );
    const pBad = dew.rows.filter((r) => r.p === null || !Number.isFinite(r.p));
    if (pBad.length)
      notice(
        'info',
        `${pBad.length} row(s) without a valid pressure are ignored (${pBad.map((r) => r.label).join(', ')}).`,
      );
    const temps = dew.rows.map((r) => r.temperature).filter(Number.isFinite);
    dew.temperatureSpread = temps.length ? Math.max(...temps) - Math.min(...temps) : null;
    dew.temperatureMean = temps.length
      ? temps.reduce((s, t) => s + t, 0) / temps.length
      : null;
    if (
      dew.temperatureSpread !== null &&
      dew.temperatureSpread > DEW_TEMPERATURE_TOLERANCE
    )
      notice(
        'review',
        `Temperature varies by ${num(dew.temperatureSpread, 3)} across this run (${num(Math.min(...temps), 3)}–${num(Math.max(...temps), 3)}). A CCE scan should be isothermal: review before use.`,
      );
    for (const [role, label, run] of [
      [dewRole('liquid'), 'liquid', 'liquid'],
      [dewRole('total'), 'total volume', 'mapping'],
    ])
      if (dew.roles[role] == null)
        notice(
          'block',
          `No ${role.endsWith('Corrected') ? 'corrected' : 'raw'} ${label} column is mapped.`,
          { label: 'Map columns', run },
        );
    if (!dew.blocked && dew.roles.pressure != null) {
      const limit = Math.max(0, Number($('dewLimit').value) || 0),
        count = Number($('dewFitCount').value);
      dew.g1 = PV.dewPointFit(dew.rows, {
        count: [3, 4, 5].includes(count) ? count : 4,
        detectionLimit: limit,
        excluded: [...dew.excluded],
        fitRows: $('dewFitCount').value === 'manual' ? dew.fitRows || [] : null,
      });
      dew.g2 = PV.dewVolume(dew.rows, dew.g1.valid ? dew.g1.pdew : NaN, {
        duplicates: $('dewDup').value,
      });
      if (!dew.g1.valid)
        notice(
          'block',
          'Psat not resolved: ' + dewWords(dew.g1.reasons.join(' ')),
          dew.g1.manual
            ? { label: 'Reset to automatic fit', run: 'reset' }
            : { label: 'Review readings', run: 'details' },
        );
      else {
        for (const f of dew.g1.flags.filter(
          (f) =>
            /observation|last zero|first positive reading \(/i.test(f) &&
            /Estimated/.test(f),
        ))
          notice('review', dewWords(f), { label: 'Review fit points', run: 'details' });
        if (!dew.g2.valid)
          notice(
            'block',
            'Cell volume at Psat unavailable: ' + dewWords(dew.g2.reasons.join(' ')),
            dew.g2.conflicts.length
              ? { label: 'Choose duplicate rule', run: 'dup' }
              : { label: 'Check total-volume column', run: 'mapping' },
          );
        for (const f of dew.g2.flags.filter((f) => /Unexpected volume trend/.test(f)))
          notice('review', dewWords(f), { label: 'Review readings', run: 'details' });
      }
    }
  }
  dewRender();
}
// Engine messages say Pdew/Vdew; the interface calls them Psat and cell volume at Psat.
function dewWords(text) {
  return String(text)
    .replace(/Estimated Pdew/g, 'Psat')
    .replace(/Pdew/g, 'Psat')
    .replace(/Vdew/g, 'Cell volume at Psat')
    .replace(/Cell volume at dew point/g, 'Cell volume at Psat');
}
function dewRole(kind) {
  if (kind === 'liquid')
    return $('dewLiqBasis').value === 'corrected' ? 'liquidCorrected' : 'liquidRaw';
  return $('dewTotBasis').value === 'corrected' ? 'totalCorrected' : 'totalRaw';
}
// Same number formats as the bubble-point result and both reports.
function dewFmtP(p) {
  return PVReport.formatPressure(p, $('dewPUnit').value);
}
function dewFmtV(v) {
  return PVReport.formatVolume(v);
}
function dewNeedsMapping() {
  if (!dew.table) return false;
  const r = dew.roles;
  return (
    !dew.table.hasHeader ||
    r.pressure == null ||
    (r.liquidRaw == null && r.liquidCorrected == null) ||
    (r.totalRaw == null && r.totalCorrected == null)
  );
}
function dewTemperatureText() {
  const header = dewColumnName('temperature') || '',
    unit = (header.match(/°\s*[CFK]|\bdeg\s*[CF]\b|\b[CFK]\b(?=\))/i) || [''])[0].replace(
      /\s/g,
      '',
    );
  if (dew.temperatureMean !== null && dew.temperatureMean !== undefined)
    return `${num(dew.temperatureMean, 2)}${unit ? ' ' + unit : ''}${dew.temperatureSpread > 0 ? ` (range ${num(dew.temperatureSpread, 3)})` : ''}`;
  return $('temp').value ? `${$('temp').value} ${$('tunit').value}` : '';
}
function dewBasisText() {
  const b = $('dewPBasis').value;
  return `${dewPressureLabel()} · ${b === 'unconfirmed' ? 'basis not confirmed' : b === 'absolute' ? 'absolute' : 'gauge'}`;
}
function dewRender() {
  const g1 = dew.g1,
    g2 = dew.g2,
    pl = dewPressureLabel(),
    lu = $('dewLiqUnit').value,
    tu = $('dewTotUnit').value,
    runs = dewRuns();
  $('dewDataState').textContent = dew.table
    ? `${dew.table.rows.length} rows · ${runs.length} run${runs.length > 1 ? 's' : ''}`
    : $('dewData').value.trim()
      ? 'Not plotted'
      : 'No data';
  $('dewInputStatus').textContent = dew.table
    ? 'Click Graph 1 points to change the fit.'
    : $('dewData').value.trim()
      ? 'Ready to plot.'
      : 'Paste a table or upload CSV / TXT.';
  $('dewRunField').hidden = runs.length < 2;
  $('dewMappingState').textContent = dew.table
    ? dewNeedsMapping()
      ? '· check mapping'
      : '· detected from headers'
    : '';
  $('dewSummaryCase').textContent =
    $('case').value.trim() || (dew.table ? 'Untitled case' : 'No case loaded');
  const temp = dewTemperatureText();
  $('dewSummaryMeta').textContent = dew.table
    ? [
        'Dew point · upper boundary',
        runs.length > 1 || $('dewRun').value !== 'All rows'
          ? 'run ' + $('dewRun').value
          : '',
        dewBasisText(),
        `liquid ${lu} (${$('dewLiqBasis').value})`,
        `total ${tu} (${$('dewTotBasis').value})`,
        temp,
      ]
        .filter(Boolean)
        .join(' · ')
    : 'Dew point · upper boundary';
  $('dewSampleBadge').hidden = !dew.demo;
  $('dewP').innerHTML = g1?.valid ? `${dewFmtP(g1.pdew)} <small>${esc(pl)}</small>` : '—';
  $('dewV').innerHTML = g2?.valid ? `${dewFmtV(g2.vdew)} <small>${esc(tu)}</small>` : '—';
  $('dewPSub').textContent = g1?.valid
    ? `Graph 1 · ${g1.fitRows.length}-point line to zero liquid${g1.manual ? ' (manual)' : ''}`
    : 'Graph 1 · zero-liquid intercept';
  $('dewVSub').textContent = g2?.valid
    ? g2.method === 'exact'
      ? 'Graph 2 · measured at Psat'
      : 'Graph 2 · linear between bracketing readings'
    : 'Graph 2 · total cell volume at Psat';
  const blocking = dew.notices.filter((n) => n.level === 'block'),
    review = dew.notices.filter((n) => n.level === 'review'),
    flagCount = (g1?.flags.length || 0) + (g2?.flags.length || 0) + review.length;
  let status = 'Awaiting data',
    color = '';
  if (dew.table) {
    if (dew.blocked || (g1 && !g1.valid)) {
      status = dew.blocked ? 'Not available' : 'Psat not resolved';
      color = '#a16c34';
    } else if (g1?.valid && !g2?.valid) {
      status = 'Cell volume unavailable';
      color = '#a16c34';
    } else if (g1?.valid) {
      status = review.length ? 'Review flags' : 'Estimate ready';
      color = review.length ? '#a16c34' : '#0f766e';
    }
  }
  $('dewStatus').textContent = status;
  $('dewStatus').style.color = color;
  $('dewStatusSub').textContent = g1
    ? `${g1.fitRows.length} fit points · ${flagCount ? `${flagCount} to review` : 'nothing to review'}`
    : '';
  const box = $('dewNotice'),
    shown = [...blocking, ...review];
  box.hidden = !shown.length;
  box.innerHTML = shown
    .map(
      (n, i) =>
        `<div class="notice-row notice-${n.level}"><span>${esc(n.text)}</span>${n.action ? `<button type="button" data-dew-action="${n.action.run}" data-index="${i}">${esc(n.action.label)}</button>` : ''}</div>`,
    )
    .join('');
  box.querySelectorAll?.('[data-dew-action]').forEach((b) => {
    b.onclick = () => DEW_ACTIONS[b.dataset.dewAction]?.();
  });
  dewRenderReported();
  dewRenderActive();
  dewRenderG1Text();
  dewRenderG2Text();
  dewRenderTable();
  dewDraw();
  const ready = !!dew.table;
  $('dewPrint').disabled = !ready;
  $('dewSavePdf').disabled = !ready;
  $('dewReportDetails').disabled = !ready;
  $('dewExport').disabled = !ready;
  $('dewSaveG1').disabled = !g1;
  $('dewSaveG2').disabled = !g2?.valid;
  $('dewResetFit').disabled = !ready;
  $('dewThP').textContent = `Pressure (${pl})`;
  $('dewThL').textContent = `Liquid · ${$('dewLiqBasis').value} (${lu})`;
  $('dewThT').textContent = `Total · ${$('dewTotBasis').value} (${tu})`;
}

function dewRenderReported() {
  const rp = $('dewReportedP').value,
    rv = $('dewReportedV').value,
    box = $('dewReportedBox');
  box.hidden = !rp && !rv;
  if (box.hidden) return;
  let s = '<b>Reported values (entered, not calculated):</b> ';
  const parts = [];
  if (rp) {
    let t = `Psat ${esc(rp)} ${esc(dewPressureLabel())}`;
    if (dew.g1?.valid) {
      const d = dew.g1.pdew - Number(rp);
      t += ` · calculated − reported = ${d >= 0 ? '+' : '−'}${dewFmtP(Math.abs(d))}`;
    }
    parts.push(t);
  }
  if (rv) {
    let t = `Cell volume ${esc(rv)} ${esc($('dewTotUnit').value)}`;
    if (dew.g2?.valid) {
      const d = dew.g2.vdew - Number(rv);
      t += ` · calculated − reported = ${d >= 0 ? '+' : '−'}${dewFmtV(Math.abs(d))}`;
    }
    parts.push(t);
  }
  box.innerHTML = s + parts.join(' · ');
}
function dewRenderActive() {
  const lRole = $('dewLiqBasis').value === 'corrected' ? 'liquidCorrected' : 'liquidRaw',
    tRole = $('dewTotBasis').value === 'corrected' ? 'totalCorrected' : 'totalRaw';
  $('dewG1Active').textContent = dew.table
    ? `Active columns · X: “${dewColumnName('pressure') || 'not mapped'}” as ${dewPressureLabel()}${$('dewPBasis').value === 'unconfirmed' ? ' (basis not confirmed)' : ''} · Y: “${dewColumnName(lRole) || 'not mapped'}” as ${$('dewLiqUnit').value}, ${$('dewLiqBasis').value}`
    : '';
  $('dewG2Active').textContent = dew.table
    ? `Active columns · X: “${dewColumnName(tRole) || 'not mapped'}” as ${$('dewTotUnit').value}, ${$('dewTotBasis').value} · Y: “${dewColumnName('pressure') || 'not mapped'}” as ${dewPressureLabel()}`
    : '';
}
function dewRenderG1Text() {
  const g1 = dew.g1,
    pl = dewPressureLabel(),
    lu = $('dewLiqUnit').value;
  if (!g1) {
    $('dewG1Result').textContent =
      dew.blocked || (dew.table ? '' : 'Read a table to start.');
    $('dewG1Flags').innerHTML = '';
    $('dewSens').innerHTML = '';
    return;
  }
  const iv = g1.interval;
  let html = '';
  if (g1.valid)
    html += `<p><b>Psat ${dewFmtP(g1.pdew)} ${esc(pl)}</b> from V<sub>liq</sub> = m·P + b with m = ${g1.slope.toPrecision(6)} ${esc(lu)}/${esc(pl)}, b = ${g1.intercept.toPrecision(7)} ${esc(lu)}; Psat = −b/m. Fit RMSE ${num(g1.rmse, 4)} ${esc(lu)}.</p>`;
  else
    html += `<p class="dew-invalid"><b>Psat not resolved.</b> ${esc(dewWords(g1.reasons.join(' ')))}</p>`;
  if (g1.fitRows.length)
    html += `<p>Fit rows${g1.manual ? ' (manual)' : ''}: ${g1.fitRows.map((r) => `${esc(dew.rows.find((x) => x.row === r.row)?.label || r.row)} (${dewFmtP(r.p)}, ${num(r.liquid, 6)})`).join('; ')}.</p>`;
  const lz = iv.lastZero,
    fp = iv.firstPositive;
  if (lz && fp)
    html += `<p>Observation interval: last zero ${dewFmtP(lz.p)} ${esc(pl)} → first positive ${dewFmtP(fp.p)} ${esc(pl)}${g1.valid ? (g1.pdew <= lz.p + 1e-9 * lz.p && g1.pdew >= fp.p ? ' · estimate inside the interval' : ' · estimate outside the interval') : ''}.</p>`;
  else
    html += `<p>Observation interval unavailable: missing ${iv.missing.join(' and ') || 'readings'}.</p>`;
  const visual = Number($('dewVisual').value);
  if ($('dewVisual').value !== '' && Number.isFinite(visual) && g1.valid) {
    const d = g1.pdew - visual;
    html += `<p>Visual dew point ${dewFmtP(visual)} ${esc(pl)} · graphical − visual = ${d >= 0 ? '+' : '−'}${dewFmtP(Math.abs(d))} ${esc(pl)}.</p>`;
  }
  $('dewG1Result').innerHTML = html;
  $('dewG1Flags').innerHTML = g1.flags
    .map((f) => `<li>${esc(dewWords(f))}</li>`)
    .join('');
  if (g1.sensitivity.length) {
    let t = `<table><caption>Fit sensitivity · first 3, 4 and 5 eligible positive readings</caption><thead><tr><th>Points</th><th>Rows used</th><th>Psat (${esc(pl)})</th></tr></thead><tbody>`;
    for (const s of g1.sensitivity)
      t += `<tr${!g1.manual && s.count === g1.fitRows.length ? ' class="dew-sens-active"' : ''}><td>${s.count}</td><td>${s.rows.map((row) => esc(dew.rows.find((x) => x.row === row)?.label || row)).join(', ')}</td><td>${s.valid ? dewFmtP(s.pdew) : 'invalid fit'}</td></tr>`;
    t += '</tbody></table>';
    if (g1.sensitivityRange)
      t += `<p class="small">Fit sensitivity: ${dewFmtP(g1.sensitivityRange.max - g1.sensitivityRange.min)} ${esc(pl)} spread between fit windows. This is not a confidence interval.</p>`;
    else
      t +=
        '<p class="small">Fewer than two valid fit windows: fit sensitivity not available.</p>';
    $('dewSens').innerHTML = t;
  } else $('dewSens').innerHTML = '';
}
function dewRenderG2Text() {
  const g2 = dew.g2,
    pl = dewPressureLabel(),
    tu = $('dewTotUnit').value;
  if (!g2) {
    $('dewG2Result').textContent = dew.g1 ? '' : '';
    $('dewG2Flags').innerHTML = '';
    return;
  }
  let html = '';
  const lab = (l) =>
    l.rows.map((row) => esc(dew.rows.find((x) => x.row === row)?.label || row)).join('+');
  if (g2.valid && g2.method === 'exact')
    html += `<p><b>Cell volume at Psat ${dewFmtV(g2.vdew)} ${esc(tu)}</b> — measured at Psat (row ${lab(g2.exact)}).</p>`;
  else if (g2.valid) {
    const { hi, lo } = g2;
    html += `<p><b>Cell volume at Psat ${dewFmtV(g2.vdew)} ${esc(tu)}</b> = V<sub>hi</sub> + (V<sub>lo</sub> − V<sub>hi</sub>)·(P<sub>hi</sub> − Psat)/(P<sub>hi</sub> − P<sub>lo</sub>) with P<sub>hi</sub> ${dewFmtP(hi.p)} (row ${lab(hi)}, ${dewFmtV(hi.volume)}) and P<sub>lo</sub> ${dewFmtP(lo.p)} (row ${lab(lo)}, ${dewFmtV(lo.volume)}). Psat is used at full precision.</p>`;
    if (g2.smooth)
      html += `<p class="small">Shape-preserving (PCHIP) curve through the ${g2.smooth.points} displayed readings gives ${dewFmtV(g2.smooth.vdew)} ${esc(tu)} (difference ${g2.smooth.difference >= 0 ? '+' : '−'}${num(Math.abs(g2.smooth.difference), 5)} ${esc(tu)}). Comparison only; the result uses the straight segment drawn.</p>`;
  } else
    html += `<p class="dew-invalid"><b>Cell volume at Psat unavailable.</b> ${esc(dewWords(g2.reasons.join(' ')))}</p>`;
  if (dew.g1?.valid)
    html += `<p class="small">Displayed: ${g2.above.length} distinct pressure${g2.above.length === 1 ? '' : 's'} above Psat and ${g2.below.length} below (up to 5 each)${g2.exact ? ', plus the exact match' : ''}.${g2.missing.length ? ` ${g2.missing.length} row(s) have no valid total volume.` : ''}</p>`;
  const flags = [...g2.flags];
  g2.duplicates.forEach((d) =>
    flags.push(
      `Duplicate pressure ${d.p}: rows ${d.rows.map((row) => dew.rows.find((x) => x.row === row)?.label || row).join(', ')} · volumes ${d.volumes.join(', ')}${d.conflict ? ` · conflict, rule: ${$('dewDup').value}` : ' · identical'}.`,
    ),
  );
  $('dewG2Result').innerHTML = html;
  $('dewG2Flags').innerHTML = flags.map((f) => `<li>${esc(dewWords(f))}</li>`).join('');
}
const DEW_STATE_TEXT = {
  zero: 'Zero (explicit)',
  belowLimit: 'At / below detection limit',
  positive: 'Positive',
  blank: 'Blank liquid cell',
  invalid: 'Invalid liquid value',
  excluded: 'Flagged · excluded',
};
function dewRenderTable() {
  const body = $('dewRows');
  body.replaceChildren();
  if (!dew.rows.length) {
    body.innerHTML = '<tr><td colspan="7">No readings yet.</td></tr>';
    return;
  }
  const fit = new Set(dew.g1?.fitRows.map((r) => r.row) || []),
    states = new Map(dew.g1?.readings.map((r) => [r.row, r.state]) || []),
    onsetRow = dew.g1?.interval.firstPositive?.row,
    zeroRow = dew.g1?.interval.lastZero?.row,
    bracket = new Set([
      ...(dew.g2?.hi?.rows || []),
      ...(dew.g2?.lo?.rows || []),
      ...(dew.g2?.exact?.rows || []),
    ]);
  dew.rows.forEach((r) => {
    const tr = document.createElement('tr'),
      state = states.get(r.row);
    tr.className = fit.has(r.row)
      ? 'dew-row-fit'
      : state === 'excluded'
        ? 'dew-row-flagged'
        : '';
    let status =
      r.p === null || !Number.isFinite(r.p)
        ? 'No valid pressure'
        : DEW_STATE_TEXT[state] || '—';
    if (r.row === zeroRow) status += ' · last zero';
    if (r.row === onsetRow) status += ' · first positive';
    if (fit.has(r.row)) status += ' · in fit';
    if (bracket.has(r.row)) status += ' · Graph 2 bracket';
    const cells = [
      r.label,
      r.p === null ? 'blank' : Number.isFinite(r.p) ? num(r.p, 6) : 'invalid',
      r.liquid === null
        ? 'blank'
        : Number.isFinite(r.liquid)
          ? num(r.liquid, 6)
          : 'invalid',
      r.volume === null
        ? 'blank'
        : Number.isFinite(r.volume)
          ? num(r.volume, 6)
          : 'invalid',
      status,
    ];
    cells.forEach((value) => {
      const td = document.createElement('td');
      td.textContent = value;
      tr.append(td);
    });
    for (const kind of ['fit', 'flag']) {
      const td = document.createElement('td'),
        box = document.createElement('input');
      box.type = 'checkbox';
      if (kind === 'fit') {
        box.checked = fit.has(r.row);
        box.disabled = state !== 'positive';
        box.setAttribute('aria-label', 'Use row ' + r.label + ' in the Graph 1 fit');
        box.onchange = () => dewToggleFit(r.row);
      } else {
        box.checked = dew.excluded.has(r.row);
        box.disabled = !Number.isFinite(r.p);
        box.setAttribute(
          'aria-label',
          'Flag row ' + r.label + ' and exclude it from Graph 1',
        );
        box.onchange = () => {
          if (dew.excluded.has(r.row)) dew.excluded.delete(r.row);
          else dew.excluded.add(r.row);
          if (dew.fitRows) dew.fitRows = dew.fitRows.filter((x) => !dew.excluded.has(x));
          dewCompute();
        };
      }
      td.append(box);
      tr.append(td);
    }
    body.append(tr);
  });
}
function dewToggleFit(row) {
  if (!dew.g1) return;
  const state = dew.g1.readings.find((r) => r.row === row)?.state;
  const current = dew.g1.fitRows.map((r) => r.row);
  if (state !== 'positive' && !current.includes(row)) return;
  dew.fitRows = current.includes(row)
    ? current.filter((r) => r !== row)
    : [...current, row];
  $('dewFitCount').value = 'manual';
  dewCompute();
}
// ---------- charts ----------
// Charts are scenes (PVReport.sceneSvg / scenePdf), so the screen, the HTML report and the
// PDF draw the same thing. Grid, typography and markers follow the bubble-point P–V graph.
const DEW_COLORS = {
  fit: '#0f766e', // Graph 1 fitted line and fit points (bubble high-fit colour)
  segment: '#c05a13', // Graph 2 interpolation segment (bubble low-fit colour)
  none: '#82918c', // measured, not used
  zero: '#34475c',
  result: '#19352f', // Psat / cell-volume marker, as the bubble intersection
  guide: '#718378',
  band: '#eef1f4',
  bandEdge: '#a7b3c0',
  line: '#a9b5ae',
  sens3: '#7d6bb3',
  sens5: '#3b8ea5',
  visual: '#5b6b8c',
  duplicate: '#a16c34',
};
function dewSensColor(count) {
  return count === 3 ? DEW_COLORS.sens3 : count === 5 ? DEW_COLORS.sens5 : '#5f7068';
}
function dewChartWidth(id) {
  return Math.round(Math.min(1020, Math.max(320, $(id).clientWidth || 1020)));
}
function dewChartHeight(W) {
  return W < 520 ? 330 : Math.round(Math.min(470, W * 0.46));
}
function dewTextWidth(s, size) {
  return String(s).length * size * 0.56;
}
// Plot frame with graph-paper grid, ticks and axis titles in the bubble-point style.
function dewFrame(W, H, xRange, yRange, xLabel, yLabel) {
  const narrow = W < 520,
    m = { l: narrow ? 62 : 84, r: narrow ? 14 : 24, t: 18, b: narrow ? 54 : 62 },
    xd = narrow ? 4 : 6,
    yd = 5,
    X = PVReport.niceAxis(xRange[0], xRange[1], xd),
    Y = PVReport.niceAxis(yRange[0], yRange[1], yd);
  const pw = W - m.l - m.r,
    ph = H - m.t - m.b,
    x = (v) => m.l + ((v - X.min) / (X.max - X.min)) * pw,
    y = (v) => H - m.b - ((v - Y.min) / (Y.max - Y.min)) * ph;
  const items = [{ k: 'rect', x: m.l, y: m.t, w: pw, h: ph, fill: '#ffffff' }];
  for (let i = 0; i <= xd * 5; i++) {
    const xx = m.l + (pw * i) / (xd * 5),
      major = i % 5 === 0;
    items.push({
      k: 'path',
      pts: [
        [xx, m.t],
        [xx, H - m.b],
      ],
      stroke: major ? '#dbe4df' : '#f1f5f3',
      w: major ? 1.2 : 0.6,
    });
  }
  for (let i = 0; i <= yd * 5; i++) {
    const yy = m.t + (ph * i) / (yd * 5),
      major = i % 5 === 0;
    items.push({
      k: 'path',
      pts: [
        [m.l, yy],
        [W - m.r, yy],
      ],
      stroke: major ? '#dbe4df' : '#f1f5f3',
      w: major ? 1.2 : 0.6,
    });
  }
  items.push({ k: 'rect', x: m.l, y: m.t, w: pw, h: ph, stroke: '#8191a4', sw: 1 });
  items.push({
    k: 'path',
    pts: [
      [m.l, m.t],
      [m.l, H - m.b],
      [W - m.r, H - m.b],
    ],
    stroke: '#34475c',
    w: 1.8,
  });
  for (let i = 0; i <= xd; i++) {
    const v = X.min + X.step * i;
    items.push(
      {
        k: 'path',
        pts: [
          [x(v), H - m.b],
          [x(v), H - m.b + 6],
        ],
        stroke: '#34475c',
        w: 1,
      },
      {
        k: 'text',
        x: x(v),
        y: H - m.b + 22,
        s: axisTick(v, X.step),
        size: 12,
        color: '#46596e',
        anchor: 'middle',
      },
    );
  }
  for (let i = 0; i <= yd; i++) {
    const v = Y.min + Y.step * i;
    items.push(
      {
        k: 'path',
        pts: [
          [m.l - 6, y(v)],
          [m.l, y(v)],
        ],
        stroke: '#34475c',
        w: 1,
      },
      {
        k: 'text',
        x: m.l - 11,
        y: y(v) + 4,
        s: axisTick(v, Y.step),
        size: 12,
        color: '#46596e',
        anchor: 'end',
      },
    );
  }
  items.push(
    {
      k: 'text',
      x: m.l + pw / 2,
      y: H - 12,
      s: xLabel,
      size: 13,
      color: '#52685b',
      anchor: 'middle',
    },
    {
      k: 'text',
      x: narrow ? 16 : 22,
      y: m.t + ph / 2,
      s: yLabel,
      size: 13,
      color: '#52685b',
      anchor: 'middle',
      rotate: true,
    },
  );
  return { items, x, y, m, X, Y, W, H, clip: { x: m.l, y: m.t, w: pw, h: ph } };
}
// Result label beside a marker, kept inside the plot frame.
function dewLabel(f, cx, cy, s, color = DEW_COLORS.result) {
  const width = dewTextWidth(s, 13),
    right = cx + 14 + width <= f.W - f.m.r - 4;
  return {
    k: 'text',
    x: right ? cx + 14 : Math.max(f.m.l + 6 + width, cx - 14),
    y: Math.max(f.m.t + 16, Math.min(f.H - f.m.b - 8, cy)),
    s,
    size: 13,
    color,
    anchor: right ? 'start' : 'end',
    halo: true,
  };
}
function dewRowLabel(row) {
  return dew.rows.find((q) => q.row === row)?.label || String(row);
}
// Graph 1: liquid condensate volume (Y) against pressure (X).
function dewScene1(W, H, view = dew.view1) {
  const g1 = dew.g1;
  if (!g1) return null;
  const numeric = g1.readings.filter(
      (r) => Number.isFinite(r.liquid) && r.liquid !== null,
    ),
    fitSet = new Set(g1.fitRows.map((r) => r.row)),
    visual = $('dewVisual').value === '' ? NaN : Number($('dewVisual').value),
    iv = g1.interval,
    showSens = $('dewShowSens').checked;
  if (!numeric.length) return null;
  let ps, ls;
  if (view === 'zoom' && (g1.fitRows.length || iv.firstPositive)) {
    const focus = g1.fitRows.length ? g1.fitRows : g1.eligible.slice(0, 4);
    const fp = focus.length ? focus : [iv.firstPositive];
    ps = [
      ...fp.map((r) => r.p),
      ...(iv.lastZero ? [iv.lastZero.p] : []),
      ...(g1.valid ? [g1.pdew] : []),
      ...(Number.isFinite(visual) ? [visual] : []),
      ...(showSens ? g1.sensitivity.filter((s) => s.valid).map((s) => s.pdew) : []),
    ];
    ls = [0, ...fp.map((r) => r.liquid)];
  } else {
    ps = [...numeric.map((r) => r.p), ...(g1.valid ? [g1.pdew] : [])];
    ls = [0, ...numeric.map((r) => r.liquid)];
  }
  const pLo = Math.min(...ps),
    pHi = Math.max(...ps),
    pPad = (pHi - pLo || Math.abs(pHi) || 1) * 0.1,
    lHi = Math.max(...ls) || 1;
  const lu = $('dewLiqUnit').value,
    f = dewFrame(
      W,
      H,
      [Math.max(0, pLo - pPad), pHi + pPad],
      [0, lHi * 1.18],
      dewPressureAxisLabel(),
      `Liquid volume (${lu}, ${$('dewLiqBasis').value})`,
    );
  const { x, y, m } = f,
    C = DEW_COLORS,
    items = f.items,
    plot = [];
  if (iv.lastZero && iv.firstPositive) {
    const a = x(iv.firstPositive.p),
      b = x(iv.lastZero.p);
    plot.push(
      {
        k: 'rect',
        x: Math.min(a, b),
        y: m.t,
        w: Math.abs(b - a),
        h: H - m.t - m.b,
        fill: C.band,
        clip: true,
        data: { dew: 'interval' },
        title: 'Observation interval: last zero to first positive reading',
      },
      {
        k: 'path',
        pts: [
          [a, m.t],
          [a, H - m.b],
        ],
        stroke: C.bandEdge,
        w: 1,
        dash: [2, 4],
        clip: true,
      },
      {
        k: 'path',
        pts: [
          [b, m.t],
          [b, H - m.b],
        ],
        stroke: C.bandEdge,
        w: 1,
        dash: [2, 4],
        clip: true,
      },
    );
  }
  if (g1.detectionLimit > 0)
    plot.push({
      k: 'path',
      pts: [
        [m.l, y(g1.detectionLimit)],
        [W - m.r, y(g1.detectionLimit)],
      ],
      stroke: '#64748b',
      w: 1.4,
      dash: [1, 4],
      clip: true,
      data: { dew: 'limit' },
      title: `Detection limit ${g1.detectionLimit} ${lu}`,
    });
  const line = (slope, intercept, p0, p1) => [
    [x(p0), y(slope * p0 + intercept)],
    [x(p1), y(slope * p1 + intercept)],
  ];
  if (showSens)
    for (const s of g1.sensitivity) {
      if (!s.valid || (!g1.manual && s.count === g1.fitRows.length)) continue;
      const color = dewSensColor(s.count);
      plot.push({
        k: 'path',
        pts: line(s.slope, s.intercept, Math.min(...s.pressures), s.pdew),
        stroke: color,
        w: 1.5,
        dash: [3, 3],
        clip: true,
        data: { dew: 'sens-' + s.count },
        title: `${s.count}-point fit · Psat ${dewFmtP(s.pdew)}`,
      });
    }
  if (g1.slope !== null && g1.fitRows.length) {
    const pmin = Math.min(...g1.fitRows.map((r) => r.p)),
      pmax = Math.max(...g1.fitRows.map((r) => r.p));
    plot.push({
      k: 'path',
      pts: line(g1.slope, g1.intercept, pmin, pmax),
      stroke: C.fit,
      w: 3.5,
      clip: true,
      data: { dew: 'fit' },
    });
    if (g1.valid)
      plot.push({
        k: 'path',
        pts: line(g1.slope, g1.intercept, pmax, g1.pdew),
        stroke: C.fit,
        w: 3,
        dash: [8, 6],
        clip: true,
        data: { dew: 'extrapolation' },
      });
  }
  if (Number.isFinite(visual))
    plot.push({
      k: 'path',
      pts: [
        [x(visual), m.t],
        [x(visual), H - m.b],
      ],
      stroke: C.visual,
      w: 1.8,
      dash: [6, 3],
      clip: true,
      data: { dew: 'visual' },
      title: `Visual dew point ${dewFmtP(visual)}`,
    });
  for (const r of g1.readings) {
    if (!Number.isFinite(r.p) || r.state === 'blank' || r.state === 'invalid') continue;
    const cx = x(r.p),
      cy = y(r.liquid),
      label = dewRowLabel(r.row),
      fit = fitSet.has(r.row);
    let mark;
    if (r.state === 'excluded')
      mark = [
        {
          k: 'path',
          pts: [
            [cx - 5, cy - 5],
            [cx + 5, cy + 5],
          ],
          stroke: C.none,
          w: 2,
          clip: true,
        },
        {
          k: 'path',
          pts: [
            [cx + 5, cy - 5],
            [cx - 5, cy + 5],
          ],
          stroke: C.none,
          w: 2,
          clip: true,
        },
      ];
    else if (r.state === 'zero' || r.state === 'belowLimit')
      mark = [
        {
          k: 'path',
          pts: [
            [cx, cy - 6.5],
            [cx + 6.5, cy],
            [cx, cy + 6.5],
            [cx - 6.5, cy],
          ],
          closed: true,
          fill: '#ffffff',
          stroke: C.zero,
          w: 2,
          clip: true,
        },
      ];
    else if (fit)
      mark = [
        {
          k: 'circle',
          x: cx,
          y: cy,
          r: 6,
          fill: C.fit,
          stroke: '#ffffff',
          w: 1.5,
          clip: true,
        },
      ];
    else
      mark = [
        {
          k: 'circle',
          x: cx,
          y: cy,
          r: 5.2,
          fill: '#ffffff',
          stroke: C.none,
          w: 2,
          clip: true,
        },
      ];
    plot.push({
      k: 'group',
      button: true,
      cls: 'dew-point',
      label: `Row ${label}, pressure ${r.p}, liquid ${r.liquid}${fit ? ', in fit' : ''}`,
      data: { 'dew-row': r.row, state: r.state + (fit ? ' fit' : '') },
      title: `${label} · P ${r.p} · liquid ${r.liquid} · ${DEW_STATE_TEXT[r.state] || ''}${fit ? ' · in fit' : ''}`,
      items: [
        { k: 'circle', x: cx, y: cy, r: 12, fill: 'transparent', clip: true },
        ...mark,
      ],
    });
  }
  items.push(...plot);
  if (g1.valid) {
    const cx = x(g1.pdew),
      cy = y(0),
      top = m.t + 36;
    items.push({
      k: 'group',
      data: { dew: 'intercept' },
      items: [
        {
          k: 'path',
          pts: [
            [cx, cy - 9],
            [cx, top + 6],
          ],
          stroke: C.guide,
          w: 1,
          dash: [4, 5],
          clip: true,
        },
        {
          k: 'circle',
          x: cx,
          y: cy,
          r: 7,
          fill: '#ffffff',
          stroke: C.result,
          w: 2.5,
          clip: true,
        },
      ],
    });
    items.push(dewLabel(f, cx, top, `Psat ${dewFmtP(g1.pdew)} ${dewPressureLabel()}`));
  }
  return {
    id: 'dewG1',
    w: W,
    h: H,
    clip: f.clip,
    label: 'Graph 1: liquid volume versus pressure with the zero-liquid intercept (Psat)',
    desc: 'Measured liquid readings, fit points, fitted line, dashed extrapolation to zero liquid and Psat.',
    items,
  };
}
// Graph 2: pressure (Y) against total cell volume (X).
function dewScene2(W, H, view = dew.view2) {
  const g2 = dew.g2,
    g1 = dew.g1;
  if (!g2 || !g1?.valid) return null;
  const all = g2.levels.filter((l) => l.volume !== null),
    windowLevels = [...g2.above, ...g2.below, ...(g2.exact ? [g2.exact] : [])].filter(
      (l) => l.volume !== null,
    ),
    shown = view === 'full' ? all : windowLevels;
  if (!shown.length) return null;
  const tu = $('dewTotUnit').value,
    vs = [...shown.map((l) => l.volume), ...(g2.valid ? [g2.vdew] : [])],
    ps = [...shown.map((l) => l.p), g1.pdew];
  const vLo = Math.min(...vs),
    vHi = Math.max(...vs),
    vPad = (vHi - vLo || Math.abs(vHi) || 1) * 0.08,
    pLo = Math.min(...ps),
    pHi = Math.max(...ps),
    pPad = (pHi - pLo || Math.abs(pHi) || 1) * 0.1;
  const f = dewFrame(
    W,
    H,
    [Math.max(0, vLo - vPad), vHi + vPad],
    [Math.max(0, pLo - pPad), pHi + pPad],
    dewTotalAxisLabel(),
    dewPressureAxisLabel(),
  );
  const { x, y, m } = f,
    C = DEW_COLORS,
    items = f.items;
  const sorted = shown.slice().sort((a, b) => b.p - a.p);
  if (sorted.length > 1)
    items.push({
      k: 'path',
      pts: sorted.map((l) => [x(l.volume), y(l.p)]),
      stroke: C.line,
      w: 1.6,
      clip: true,
      data: { dew: 'segments' },
    });
  if (g2.valid && g2.method === 'linear')
    items.push({
      k: 'path',
      pts: [
        [x(g2.hi.volume), y(g2.hi.p)],
        [x(g2.lo.volume), y(g2.lo.p)],
      ],
      stroke: C.segment,
      w: 4.5,
      clip: true,
      data: { dew: 'bracket' },
      title: 'Segment used for the cell volume at Psat',
    });
  if (g2.valid) {
    const cx = x(g2.vdew),
      cy = y(g1.pdew);
    items.push(
      {
        k: 'path',
        pts: [
          [m.l, cy],
          [cx, cy],
        ],
        stroke: C.guide,
        w: 1.2,
        dash: [4, 5],
        clip: true,
        data: { dew: 'pdew-guide' },
      },
      {
        k: 'path',
        pts: [
          [cx, cy],
          [cx, H - m.b],
        ],
        stroke: C.guide,
        w: 1.2,
        dash: [4, 5],
        clip: true,
        data: { dew: 'vdew-guide' },
      },
    );
  }
  const bracketRows = new Set([
    ...(g2.hi?.rows || []),
    ...(g2.lo?.rows || []),
    ...(g2.exact?.rows || []),
  ]);
  for (const l of shown) {
    const inBracket = l.rows.some((r) => bracketRows.has(r)),
      label = l.rows.map(dewRowLabel).join('+'),
      cx = x(l.volume),
      cy = y(l.p);
    items.push({
      k: 'group',
      data: { 'dew-level': l.p },
      title: `${label} · P ${l.p} · V ${l.volume}${l.duplicate ? ' · duplicate pressure (' + l.rule + ')' : ''}`,
      items: [
        inBracket
          ? {
              k: 'circle',
              x: cx,
              y: cy,
              r: 6.2,
              fill: C.segment,
              stroke: '#ffffff',
              w: 1.5,
              clip: true,
            }
          : {
              k: 'circle',
              x: cx,
              y: cy,
              r: 5.2,
              fill: '#ffffff',
              stroke: C.none,
              w: 2,
              clip: true,
            },
        ...(l.duplicate
          ? [
              {
                k: 'circle',
                x: cx,
                y: cy,
                r: 10,
                stroke: C.duplicate,
                w: 1.2,
                clip: true,
              },
            ]
          : []),
      ],
    });
  }
  if (g2.valid) {
    const cx = x(g2.vdew),
      cy = y(g1.pdew);
    items.push(
      {
        k: 'group',
        data: { dew: 'vdew' },
        items: [
          {
            k: 'circle',
            x: cx,
            y: cy,
            r: 7,
            fill: '#ffffff',
            stroke: C.result,
            w: 2.5,
            clip: true,
          },
        ],
      },
      dewLabel(f, cx, cy - 14, `${dewFmtV(g2.vdew)} ${tu} at Psat`),
      {
        k: 'text',
        x: m.l + 8,
        y: cy + 17,
        s: `Psat ${dewFmtP(g1.pdew)} ${dewPressureLabel()}`,
        size: 12,
        color: C.guide,
        halo: true,
      },
    );
  }
  return {
    id: 'dewG2',
    w: W,
    h: H,
    clip: f.clip,
    label: 'Graph 2: pressure versus total cell volume with the cell volume at Psat',
    desc: 'Measured readings joined by straight segments; the highlighted segment gives the cell volume at Psat.',
    items,
  };
}
// Legend symbols are scene primitives in a 26 × 14 box, shared with the report.
function dewLegend(graph) {
  const C = DEW_COLORS,
    L = (pts, stroke, w, dash) => ({ k: 'path', pts, stroke, w, dash }),
    H = [
      [1, 7],
      [25, 7],
    ];
  if (graph === 1) {
    const g1 = dew.g1;
    if (!g1) return [];
    return [
      { label: 'Fit point', sym: [{ k: 'circle', x: 13, y: 7, r: 5, fill: C.fit }] },
      {
        label: 'Other reading',
        sym: [
          { k: 'circle', x: 13, y: 7, r: 4.5, fill: '#ffffff', stroke: C.none, w: 1.8 },
        ],
      },
      {
        label: 'Zero / ≤ limit',
        sym: [
          {
            k: 'path',
            pts: [
              [13, 1.5],
              [18.5, 7],
              [13, 12.5],
              [7.5, 7],
            ],
            closed: true,
            fill: '#ffffff',
            stroke: C.zero,
            w: 1.8,
          },
        ],
      },
      { label: 'Fitted line', sym: [L(H, C.fit, 3.5)] },
      { label: 'Extrapolation to zero', sym: [L(H, C.fit, 3, [6, 4])] },
      {
        label: 'Psat',
        sym: [
          { k: 'circle', x: 13, y: 7, r: 5, fill: '#ffffff', stroke: C.result, w: 2.2 },
        ],
      },
      {
        label: 'Observation interval',
        sym: [
          {
            k: 'rect',
            x: 1,
            y: 1,
            w: 24,
            h: 12,
            fill: C.band,
            stroke: C.bandEdge,
            sw: 0.8,
          },
        ],
      },
      ...(g1.readings.some((r) => r.state === 'excluded')
        ? [
            {
              label: 'Flagged',
              sym: [
                L(
                  [
                    [8, 2],
                    [18, 12],
                  ],
                  C.none,
                  2,
                ),
                L(
                  [
                    [18, 2],
                    [8, 12],
                  ],
                  C.none,
                  2,
                ),
              ],
            },
          ]
        : []),
      // Same rule as the drawing: every valid window except the active one.
      ...($('dewShowSens').checked
        ? g1.sensitivity
            .filter((s) => s.valid && (g1.manual || s.count !== g1.fitRows.length))
            .map((s) => ({
              label: `${s.count}-point fit`,
              sym: [L(H, dewSensColor(s.count), 1.5, [3, 3])],
            }))
        : []),
      ...($('dewVisual').value !== ''
        ? [
            {
              label: 'Visual dew point',
              sym: [
                L(
                  [
                    [13, 1],
                    [13, 13],
                  ],
                  C.visual,
                  2,
                  [4, 2],
                ),
              ],
            },
          ]
        : []),
    ];
  }
  if (!dew.g2?.valid) return [];
  return [
    {
      label: 'Measured reading',
      sym: [
        { k: 'circle', x: 13, y: 7, r: 4.5, fill: '#ffffff', stroke: C.none, w: 1.8 },
      ],
    },
    { label: 'Straight segments', sym: [L(H, C.line, 1.6)] },
    {
      label: 'Interpolation segment',
      sym: [
        L(H, C.segment, 4.5),
        { k: 'circle', x: 4, y: 7, r: 3.2, fill: C.segment },
        { k: 'circle', x: 22, y: 7, r: 3.2, fill: C.segment },
      ],
    },
    { label: 'Guides to Psat / cell volume', sym: [L(H, C.guide, 1.2, [4, 3])] },
    {
      label: 'Cell volume at Psat',
      sym: [
        { k: 'circle', x: 13, y: 7, r: 5, fill: '#ffffff', stroke: C.result, w: 2.2 },
      ],
    },
    ...(dew.g2.duplicates.length
      ? [
          {
            label: 'Duplicate pressure',
            sym: [{ k: 'circle', x: 13, y: 7, r: 5.5, stroke: C.duplicate, w: 1.2 }],
          },
        ]
      : []),
  ];
}
function dewCaption(graph) {
  const g1 = dew.g1,
    g2 = dew.g2,
    pl = dewPressureLabel(),
    tu = $('dewTotUnit').value;
  if (graph === 1) {
    if (!g1) return dew.blocked ? dewWords(dew.blocked) : '';
    if (!g1.valid) return 'Psat not resolved: ' + dewWords(g1.reasons.join(' '));
    const ps = g1.fitRows.map((r) => r.p),
      iv = g1.interval;
    return (
      `Psat ${dewFmtP(g1.pdew)} ${pl} from ${g1.fitRows.length} fit points (${dewFmtP(Math.max(...ps))}–${dewFmtP(Math.min(...ps))} ${pl})` +
      (iv.lastZero && iv.firstPositive
        ? ` · observation interval ${dewFmtP(iv.firstPositive.p)}–${dewFmtP(iv.lastZero.p)} ${pl}`
        : ` · observation interval unavailable (missing ${iv.missing.join(' and ')})`)
    );
  }
  if (!g2 || !g1?.valid) return '';
  if (!g2.valid) return 'Cell volume unavailable: ' + dewWords(g2.reasons.join(' '));
  if (g2.method === 'exact')
    return `Measured at ${dewFmtP(g2.exact.p)} ${pl} (equal to Psat).`;
  return `Read between ${dewFmtP(g2.hi.p)} ${pl} (${dewFmtV(g2.hi.volume)} ${tu}) and ${dewFmtP(g2.lo.p)} ${pl} (${dewFmtV(g2.lo.volume)} ${tu}) · ${g2.above.length} level${g2.above.length === 1 ? '' : 's'} above Psat, ${g2.below.length} below`;
}
function dewDraw() {
  const empty = (text) =>
    `<div class="empty dew-empty"><div class="empty-chart-icon">⌁</div><p>${esc(text)}</p></div>`;
  const W1 = dewChartWidth('dewChart1'),
    s1 = dewScene1(W1, dewChartHeight(W1));
  $('dewChart1').innerHTML = s1
    ? PVReport.sceneSvg(s1)
    : empty(
        dew.blocked
          ? dewWords(dew.blocked)
          : dew.table
            ? 'No liquid readings to plot.'
            : 'Paste a table, then select Plot graphs.',
      );
  const W2 = dewChartWidth('dewChart2'),
    s2 = dewScene2(W2, dewChartHeight(W2));
  $('dewChart2').innerHTML = s2
    ? PVReport.sceneSvg(s2)
    : empty(
        dew.blocked
          ? dewWords(dew.blocked)
          : dew.g1 && !dew.g1.valid
            ? 'Graph 2 needs Psat from Graph 1.'
            : dew.table
              ? 'No total-volume readings to plot.'
              : 'Graph 2 follows Graph 1.',
      );
  $('dewLegend1').innerHTML = PVReport.legendSvg(dewLegend(1));
  $('dewLegend2').innerHTML = PVReport.legendSvg(dewLegend(2));
  $('dewG1Caption').textContent = dewCaption(1);
  $('dewG2Caption').textContent = dewCaption(2);
  $('dewChart1')
    .querySelectorAll('[data-dew-row]')
    .forEach((el) => {
      const row = Number(el.dataset.dewRow);
      el.onclick = () => dewToggleFit(row);
      el.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          dewToggleFit(row);
        }
      };
    });
}
function dewSetView(graph, view) {
  if (graph === 1) dew.view1 = view;
  else dew.view2 = view;
  const pairs =
    graph === 1
      ? [
          ['dewG1Zoom', 'zoom'],
          ['dewG1Full', 'full'],
        ]
      : [
          ['dewG2Zoom', 'window'],
          ['dewG2Full', 'full'],
        ];
  for (const [id, v] of pairs) {
    $(id).classList.toggle('active', v === view);
    $(id).setAttribute('aria-pressed', String(v === view));
  }
  dewDraw();
}
// ---------- report ----------
const DEW_PRINT_SIZE = { w: 608, h: 230 };
function dewReportModel() {
  if (!dew.table) throw new Error('Plot a dew-point table before creating the report.');
  const g1 = dew.g1,
    g2 = dew.g2,
    pl = dewPressureLabel(),
    lu = $('dewLiqUnit').value,
    tu = $('dewTotUnit').value;
  const s1 = dewScene1(DEW_PRINT_SIZE.w, DEW_PRINT_SIZE.h),
    s2 = dewScene2(DEW_PRINT_SIZE.w, DEW_PRINT_SIZE.h);
  if (s1) s1.id = 'reportG1';
  if (s2) s2.id = 'reportG2';
  const firstReason = (list) => dewWords(list.find(Boolean) || '');
  const psatReason = dew.blocked
    ? dewWords(dew.blocked)
    : g1 && !g1.valid
      ? firstReason(g1.reasons)
      : 'No liquid readings were available.';
  const vReason = !g1?.valid
    ? 'Psat is needed first.'
    : g2 && !g2.valid
      ? firstReason(g2.reasons)
      : 'No total-volume readings were available.';
  const graphs = [];
  if (s1)
    graphs.push({
      title: 'Graph 1 · Liquid volume vs pressure',
      note: g1?.valid
        ? `${g1.fitRows.length} fit points${g1.manual ? ' (manual)' : ''}`
        : '',
      explain:
        'A straight line through the first liquid readings is extended (dashed) to zero liquid; that pressure is Psat.',
      scene: s1,
      legend: dewLegend(1),
      caption: dewCaption(1),
    });
  if (s2)
    graphs.push({
      title: 'Graph 2 · Pressure vs total cell volume',
      note: g2?.valid ? `${g2.above.length} above · ${g2.below.length} below Psat` : '',
      explain:
        'Psat from Graph 1 is carried across; the cell volume is read on the straight segment between the two readings that bracket it.',
      scene: s2,
      legend: dewLegend(2),
      caption: dewCaption(2),
    });
  const column = (kind) => {
    const role = dewRole(kind);
    return `${dewColumnName(role) || 'not mapped'} · ${role.endsWith('Corrected') ? 'corrected' : 'raw'}`;
  };
  return {
    kind: 'dew',
    caseName: String(caseNameFor('dew').trim() || 'Untitled case'),
    date: new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Muscat',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date()),
    syntheticDemo: dew.demo,
    run: $('dewRun').value === 'All rows' ? '' : $('dewRun').value,
    temperature: dewTemperatureText() || null,
    pressureLabel: pl,
    pressureUnit: $('dewPUnit').value,
    pressureBasisText:
      $('dewPBasis').value === 'unconfirmed'
        ? `${pl} · not confirmed`
        : `${pl} · ${$('dewPBasis').value}`,
    liquidColumn: column('liquid'),
    totalColumn: column('total'),
    volumeUnit: tu,
    psat: g1?.valid ? g1.pdew : null,
    psatText: g1?.valid ? dewFmtP(g1.pdew) : null,
    psatReason: g1?.valid ? null : psatReason,
    vcell: g2?.valid ? g2.vdew : null,
    vcellText: g2?.valid ? dewFmtV(g2.vdew) : null,
    vcellReason: g2?.valid ? null : vReason,
    warnings: dew.notices
      .filter((n) => n.level === 'review' || (n.level === 'block' && g1?.valid))
      .map((n) => n.text),
    graphs,
    includeDetails: $('dewReportDetails').checked,
    details: dewReportDetails(pl, lu, tu),
  };
}
function dewReportDetails(pl, lu, tu) {
  const g1 = dew.g1,
    g2 = dew.g2,
    out = [];
  if (g1) {
    const lines = [];
    if (g1.valid)
      lines.push(
        `Vliq = m·P + b with m = ${g1.slope.toPrecision(6)} ${lu}/${pl}, b = ${g1.intercept.toPrecision(7)} ${lu}; Psat = −b/m = ${dewFmtP(g1.pdew)} ${pl}. Fit RMSE ${num(g1.rmse, 4)} ${lu}.`,
      );
    else lines.push('Psat not resolved: ' + dewWords(g1.reasons.join(' ')));
    lines.push(
      `Detection limit ${g1.detectionLimit} ${lu}. ${g1.manual ? 'Fit points chosen manually.' : 'Default: first eligible positive readings after onset.'}` +
        (dew.excluded.size
          ? ` Flagged rows: ${[...dew.excluded].map(dewRowLabel).join(', ')}.`
          : ''),
    );
    const iv = g1.interval;
    lines.push(
      iv.lastZero && iv.firstPositive
        ? `Observation interval: last zero ${dewFmtP(iv.lastZero.p)} ${pl} (row ${dewRowLabel(iv.lastZero.row)}), first positive ${dewFmtP(iv.firstPositive.p)} ${pl} (row ${dewRowLabel(iv.firstPositive.row)}).`
        : `Observation interval unavailable: missing ${iv.missing.join(' and ')}.`,
    );
    out.push({
      heading: 'Graph 1 · fit',
      lines,
      table: g1.fitRows.length
        ? {
            head: ['Row', `Pressure (${pl})`, `Liquid (${lu})`],
            rows: g1.fitRows.map((r) => [
              dewRowLabel(r.row),
              num(r.p, 6),
              num(r.liquid, 6),
            ]),
          }
        : null,
    });
    if (g1.sensitivity.length)
      out.push({
        heading: 'Fit sensitivity (not a confidence interval)',
        lines: g1.sensitivityRange
          ? [
              `Spread between fit windows: ${dewFmtP(g1.sensitivityRange.max - g1.sensitivityRange.min)} ${pl}.`,
            ]
          : ['Fewer than two valid fit windows.'],
        table: {
          head: ['Points', 'Rows used', `Psat (${pl})`],
          rows: g1.sensitivity.map((s) => [
            String(s.count),
            s.rows.map(dewRowLabel).join(', '),
            s.valid ? dewFmtP(s.pdew) : 'invalid fit',
          ]),
        },
      });
  }
  if (g2 && g1?.valid) {
    const lines = [];
    if (g2.valid && g2.method === 'linear')
      lines.push(
        `V = V_hi + (V_lo − V_hi)·(P_hi − Psat)/(P_hi − P_lo) = ${dewFmtV(g2.hi.volume)} + (${dewFmtV(g2.lo.volume)} − ${dewFmtV(g2.hi.volume)})·(${dewFmtP(g2.hi.p)} − ${dewFmtP(g1.pdew)})/(${dewFmtP(g2.hi.p)} − ${dewFmtP(g2.lo.p)}) = ${dewFmtV(g2.vdew)} ${tu}. Psat used at full precision.`,
      );
    else if (g2.valid) lines.push(`Measured volume at Psat: ${dewFmtV(g2.vdew)} ${tu}.`);
    else lines.push('Cell volume unavailable: ' + dewWords(g2.reasons.join(' ')));
    if (g2.smooth)
      lines.push(
        `Comparison only: a shape-preserving PCHIP curve through the displayed readings gives ${dewFmtV(g2.smooth.vdew)} ${tu} (difference ${g2.smooth.difference >= 0 ? '+' : '−'}${num(Math.abs(g2.smooth.difference), 5)} ${tu}).`,
      );
    const levels = [
      ...g2.above.map((l) => ['above', l]),
      ...(g2.exact ? [['at Psat', g2.exact]] : []),
      ...g2.below.map((l) => ['below', l]),
    ];
    out.push({
      heading: 'Graph 2 · cell volume',
      lines,
      table: {
        head: ['Side', `Pressure (${pl})`, `Volume (${tu})`, 'Rows'],
        rows: levels.map(([side, l]) => [
          side,
          num(l.p, 6),
          l.volume === null ? 'conflict' : num(l.volume, 6),
          l.rows.map(dewRowLabel).join('+'),
        ]),
      },
    });
  }
  const flags = [
    ...(g1?.flags || []),
    ...(g2?.flags || []),
    ...dew.notices.filter((n) => n.level === 'info').map((n) => n.text),
    ...(dew.scanConfirmed
      ? [
          'Scan type confirmed by the user as a constant-composition (CCE) saturation scan.',
        ]
      : []),
    ...(dew.unitsConfirmed
      ? [`Volume units confirmed by the user: liquid ${lu}, total ${tu}.`]
      : []),
  ].map(dewWords);
  if (flags.length) out.push({ heading: 'Flags and data checks', lines: flags });
  return out;
}
function dewPrintReport(print) {
  $('dewErrors').textContent = '';
  try {
    const m = dewReportModel();
    if (print) {
      if (!PVReport.open(m, { print: true }))
        $('dewErrors').textContent =
          'Allow pop-ups for this site to open the printable report.';
    } else PVReport.save(m);
  } catch (e) {
    $('dewErrors').textContent = e.message;
  }
}

function dewExportRecord() {
  const g1 = dew.g1,
    g2 = dew.g2,
    label = (row) => dew.rows.find((r) => r.row === row)?.label ?? row;
  const lRole = $('dewLiqBasis').value === 'corrected' ? 'liquidCorrected' : 'liquidRaw',
    tRole = $('dewTotBasis').value === 'corrected' ? 'totalCorrected' : 'totalRaw';
  return {
    application: 'Psat Curve Lab v20 · dew-point two-graph workflow',
    case: caseNameFor('dew'),
    syntheticDemo: dew.demo,
    run: $('dewRun').value,
    scanType: dew.scan,
    scanConfirmedByUser: dew.scanConfirmed,
    unitsFromHeader: dew.unitsFromHeader,
    unitsConfirmedByUser: dew.unitsConfirmed,
    temperatureSpread: dew.temperatureSpread,
    pressure: {
      column: dewColumnName('pressure'),
      unit: $('dewPUnit').value,
      basis: $('dewPBasis').value,
      label: dewPressureLabel(),
    },
    blocked: dew.blocked || null,
    notices: dew.notices.map((n) => ({ level: n.level, text: n.text })),
    graph1: g1 && {
      method: 'Local least-squares line Vliq = m·P + b; Psat = −b/m',
      liquidColumn: dewColumnName(lRole),
      liquidBasis: $('dewLiqBasis').value,
      liquidUnit: $('dewLiqUnit').value,
      detectionLimit: g1.detectionLimit,
      flaggedRows: [...dew.excluded].map(label),
      manualSelection: g1.manual,
      fitRows: g1.fitRows.map((r) => ({
        row: label(r.row),
        sourceLine: r.row,
        pressure: r.p,
        liquid: r.liquid,
      })),
      psat: g1.valid ? g1.pdew : null,
      slope: g1.slope,
      intercept: g1.intercept,
      rmse: g1.rmse,
      observationInterval: {
        lastZero: g1.interval.lastZero && {
          row: label(g1.interval.lastZero.row),
          pressure: g1.interval.lastZero.p,
        },
        firstPositive: g1.interval.firstPositive && {
          row: label(g1.interval.firstPositive.row),
          pressure: g1.interval.firstPositive.p,
        },
        missing: g1.interval.missing,
      },
      fitSensitivity: g1.sensitivity.map((s) => ({
        points: s.count,
        rows: s.rows.map(label),
        pdew: s.pdew,
        valid: s.valid,
      })),
      fitSensitivitySpread:
        g1.sensitivityRange && g1.sensitivityRange.max - g1.sensitivityRange.min,
      visualDewPoint: $('dewVisual').value === '' ? null : Number($('dewVisual').value),
      reasons: g1.reasons.map(dewWords),
      flags: g1.flags.map(dewWords),
    },
    graph2: g2 && {
      method:
        g2.method === 'exact'
          ? 'Measured volume at Psat'
          : 'Linear interpolation between nearest bracketing pressures',
      totalVolumeColumn: dewColumnName(tRole),
      totalVolumeBasis: $('dewTotBasis').value,
      totalVolumeUnit: $('dewTotUnit').value,
      duplicateRule: $('dewDup').value,
      cellVolumeAtPsat: g2.valid ? g2.vdew : null,
      interpolationRows: g2.exact
        ? [
            {
              rows: g2.exact.rows.map(label),
              pressure: g2.exact.p,
              volume: g2.exact.volume,
            },
          ]
        : [g2.hi, g2.lo]
            .filter(Boolean)
            .map((l) => ({ rows: l.rows.map(label), pressure: l.p, volume: l.volume })),
      pointsAbove: g2.above.length,
      pointsBelow: g2.below.length,
      shapePreservingComparison: g2.smooth,
      duplicates: g2.duplicates.map((d) => ({ ...d, rows: d.rows.map(label) })),
      reasons: g2.reasons.map(dewWords),
      flags: g2.flags.map(dewWords),
    },
    reported: {
      note: 'Entered from a report; shown separately and never used in the calculation.',
      pdew: $('dewReportedP').value === '' ? null : Number($('dewReportedP').value),
      vdew: $('dewReportedV').value === '' ? null : Number($('dewReportedV').value),
    },
    readings: dew.rows.map((r) => ({
      row: r.label,
      sourceLine: r.row,
      pressure: r.p,
      liquid: r.liquid,
      liquidCell: r.rawLiquid,
      totalVolume: r.volume,
      totalVolumeCell: r.rawVolume,
      temperature: r.temperature,
    })),
    note: 'Graphical estimate; not validated against laboratory references. Blank cells are null; explicit zeros are 0. Fit sensitivity is the spread between fit windows, not a confidence interval.',
  };
}
function dewSaveSvg(id, name) {
  const svg = $(id).querySelector('svg');
  if (svg)
    download(
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
        svg.outerHTML.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '),
      name,
      'image/svg+xml',
    );
}
function dewDemoTable() {
  // Synthetic, smooth demonstration data. Not a laboratory test.
  const pd = 4000,
    rows = [
      'Run,Test type,Point,Temperature (°F),Pressure (psia),Liquid raw (µL),Liquid corrected (µL),Total volume raw (mL),Total volume corrected (mL)',
    ];
  const pressures = [
    5000, 4800, 4600, 4400, 4250, 4100, 4020, 3920, 3820, 3700, 3600, 3480, 3350, 3200,
    3000, 2800,
  ];
  pressures.forEach((p, i) => {
    const liq = p >= pd ? 0 : 0.7 * (pd - p) + 0.0003 * (pd - p) ** 2,
      v = p >= pd ? 70 * (pd / p) ** 0.92 : 70 * (pd / p) ** 1.08,
      t = 250 + (i % 3 === 0 ? 0.1 : 0);
    rows.push(
      [
        'CCE-1',
        'CCE',
        i + 1,
        t.toFixed(1),
        p,
        i === 6 ? '' : (liq * 1.04 + (liq ? 3 : 0)).toFixed(3),
        liq.toFixed(3),
        (v * 1.002).toFixed(4),
        v.toFixed(4),
      ].join(','),
    );
  });
  return rows.join('\n');
}
// Called by app.js when the test type or boundary changes.
function dewOnPhase() {
  if (!dewActive()) return;
  if (dew.table) dewCompute();
  else dewRender();
}
for (const [role, id] of DEW_ROLES)
  $(id).onchange = () => {
    dew.roles[role] = $(id).value === '' ? null : Number($(id).value);
    if (role === 'pressure' || role.startsWith('liquid') || role.startsWith('total'))
      dewUnitsFromHeaders();
    if (role === 'run' || role === 'type') dewFillRuns($('dewRun').value);
    dewResetSelections();
    dewCompute();
  };
$('dewLoad').onclick = () => {
  dew.demo = false;
  $('dewDemoNote').textContent = '';
  dewRead();
  if (dew.table) $('dewMapping').open = dewNeedsMapping();
  if (dew.table)
    $('dewAnalysis').scrollIntoView?.({ block: 'start', behavior: 'smooth' });
};
$('dewDemo').onclick = () => {
  $('dewData').value = dewDemoTable();
  dew.demo = true;
  $('dewDemoNote').textContent = 'Synthetic example — not a laboratory test.';
  if (!$('case').value) $('case').value = 'DEMONSTRATION · dew-point two-graph workflow';
  dewRead();
  $('dewMapping').open = false;
};
$('dewFile').onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  if (f.size > 1e6) {
    $('dewErrors').textContent = 'Use a file smaller than 1 MB.';
    return;
  }
  $('dewData').value = await f.text();
  dew.demo = false;
  $('dewDemoNote').textContent = '';
  dewRead();
  if (dew.table) $('dewMapping').open = dewNeedsMapping();
  e.target.value = '';
};
$('dewData').oninput = () => {
  dew.table = null;
  dew.demo = false;
  $('dewDemoNote').textContent = '';
  dewFillMapping();
  dewCompute();
};
$('dewRun').onchange = () => {
  dewResetSelections();
  dewCompute();
};
$('dewLiqBasis').onchange = $('dewTotBasis').onchange = () => {
  dew.fitRows = null;
  if ($('dewFitCount').value === 'manual') $('dewFitCount').value = '4';
  dewCompute();
};
$('dewFitCount').onchange = () => {
  if ($('dewFitCount').value === 'manual')
    dew.fitRows = dew.g1?.fitRows.map((r) => r.row) || [];
  else dew.fitRows = null;
  dewCompute();
};
$('dewResetFit').onclick = () => {
  dew.excluded = new Set();
  dew.fitRows = null;
  $('dewFitCount').value = '4';
  dewCompute();
};
for (const id of ['dewLimit', 'dewDup', 'dewPBasis', 'dewPUnit'])
  $(id).onchange = () => dewCompute();
// Choosing a volume unit by hand counts as confirming the units.
for (const id of ['dewLiqUnit', 'dewTotUnit'])
  $(id).onchange = () => {
    dew.unitsConfirmed = true;
    dewCompute();
  };
$('dewVisual').oninput =
  $('dewReportedP').oninput =
  $('dewReportedV').oninput =
    () => dewRender();
$('dewShowSens').onchange = () => dewDraw();
$('dewG1Zoom').onclick = () => dewSetView(1, 'zoom');
$('dewG1Full').onclick = () => dewSetView(1, 'full');
$('dewG2Zoom').onclick = () => dewSetView(2, 'window');
$('dewG2Full').onclick = () => dewSetView(2, 'full');
$('dewSaveG1').onclick = () => dewSaveSvg('dewChart1', 'dew-graph1-liquid-volume.svg');
$('dewSaveG2').onclick = () => dewSaveSvg('dewChart2', 'dew-graph2-cell-volume.svg');
$('dewPrint').onclick = () => dewPrintReport(true);
$('dewSavePdf').onclick = () => dewPrintReport(false);
$('dewReportDetails').onchange = () => {};
$('dewExport').onclick = () => {
  if (!dew.table) return;
  download(
    JSON.stringify(dewExportRecord(), null, 2),
    'dew-point-two-graph-analysis.json',
    'application/json',
  );
};
window.addEventListener?.('resize', () => {
  if (dewActive() && dew.table) dewDraw();
});
dewFillMapping();
dewOnPhase();

// The case name is shared with the bubble workflow.
const dewCaseInput = $('case').oninput;
$('case').oninput = () => {
  dewCaseInput?.();
  if (dewActive()) dewRender();
};
