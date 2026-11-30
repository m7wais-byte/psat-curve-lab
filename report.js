(function (root) {
  const REPORT_CSS =
    '\n      body {\n        margin: 0;\n        padding: 20px;\n        background: #f1f5f2;\n        font:\n          13px/1.5 Arial,\n          Helvetica,\n          sans-serif;\n        color: #29443a;\n      }\n      .preview-toolbar {\n        max-width: 680px;\n        margin: 0 auto 16px;\n        display: flex;\n        justify-content: space-between;\n        align-items: center;\n        gap: 16px;\n      }\n      .preview-toolbar h1 {\n        font-size: 16px;\n        font-weight: 500;\n        margin: 0;\n      }\n      .preview-toolbar p {\n        font-size: 12px;\n        color: #687e70;\n        margin: 4px 0 0;\n      }\n      .preview-toolbar button,\n      .preview-toolbar a {\n        background: #0f766e;\n        color: white;\n        border: 0;\n        border-radius: 6px;\n        padding: 10px 14px;\n        font:\n          13px Arial,\n          sans-serif;\n        cursor: pointer;\n        white-space: nowrap;\n      }\n      .preview-toolbar button:focus-visible,\n      .preview-toolbar a:focus-visible {\n        outline: 3px solid #8dbca4;\n        outline-offset: 3px;\n      }\n      .preview-actions {\n        display: flex;\n        gap: 8px;\n        flex-wrap: wrap;\n      }\n      .preview-toolbar a {\n        display: inline-block;\n        text-decoration: none;\n        background: white;\n        color: #0f766e;\n        box-shadow: inset 0 0 0 1px #a7cbbb;\n      }\n      @media (max-width: 480px) {\n        body {\n          padding: 12px;\n        }\n        .preview-toolbar {\n          align-items: flex-start;\n        }\n        .preview-toolbar button,\n        .preview-toolbar a {\n          font-size: 11px;\n          padding: 9px 10px;\n        }\n      }\n      @media print {\n        body {\n          padding: 0;\n          margin: 0;\n          background: white;\n        }\n        .preview-toolbar {\n          display: none !important;\n        }\n      }\n    \n\n        #case-a4-report {\n          --paper: #fff;\n          --ink: #223b35;\n          --quiet: #66796f;\n          --rule: #d8e3dc;\n          --high: #0f766e;\n          --low: #c05a13;\n          max-width: 680px;\n          margin: 0 auto;\n          font:\n            13px/1.5 Arial,\n            Helvetica,\n            sans-serif;\n          color: var(--ink);\n        }\n        #case-a4-report * {\n          box-sizing: border-box;\n        }\n        #case-a4-report .paper {\n          background: var(--paper);\n          border: 1px solid var(--rule);\n          padding: 23px 34px 20px;\n          aspect-ratio: 210/297;\n          display: flex;\n          flex-direction: column;\n          gap: 9px;\n        }\n        #case-a4-report .report-header {\n          display: flex;\n          align-items: center;\n          justify-content: space-between;\n          gap: 20px;\n          padding-bottom: 16px;\n          border-bottom: 2px solid var(--high);\n        }\n        #case-a4-report .logo {\n          width: 128px;\n          min-width: 128px;\n          height: 76px;\n          display: flex;\n          align-items: center;\n          border: 0;\n        }\n        #case-a4-report .logo svg {\n          display: block;\n          width: 128px;\n          height: 76px;\n        }\n\n        #case-a4-report .heading {\n          text-align: right;\n        }\n        #case-a4-report h1 {\n          margin: 0;\n          font-size: 20px;\n          line-height: 1.25;\n          font-weight: 500;\n          letter-spacing: -0.35px;\n        }\n        #case-a4-report .subtitle {\n          margin-top: 5px;\n          font-size: 12px;\n          color: var(--quiet);\n        }\n        #case-a4-report .draft {\n          display: inline-block;\n          margin-top: 7px;\n          font-size: 11px;\n          color: #927039;\n        }\n        #case-a4-report .details {\n          display: grid;\n          grid-template-columns: 1fr 1fr;\n          column-gap: 25px;\n          row-gap: 7px;\n        }\n        #case-a4-report .detail {\n          display: flex;\n          gap: 10px;\n          justify-content: space-between;\n          border-bottom: 1px solid #edf1ed;\n          padding-bottom: 5px;\n          font-size: 12px;\n        }\n        #case-a4-report .label {\n          color: var(--quiet);\n        }\n        #case-a4-report .value {\n          text-align: right;\n          font-weight: 500;\n        }\n        #case-a4-report .results {\n          display: grid;\n          grid-template-columns: 1fr 1fr;\n          gap: 23px;\n          padding: 13px 0 14px;\n          border-top: 1px solid var(--rule);\n          border-bottom: 1px solid var(--rule);\n        }\n        #case-a4-report .result-label {\n          font-size: 12px;\n          color: var(--quiet);\n        }\n        #case-a4-report .result-number {\n          font-size: 30px;\n          font-weight: 500;\n          letter-spacing: -0.8px;\n          margin-top: 4px;\n          font-variant-numeric: tabular-nums;\n        }\n        #case-a4-report .result-number span {\n          font-size: 13px;\n          letter-spacing: 0;\n          margin-left: 5px;\n          color: var(--quiet);\n        }\n        #case-a4-report .plot-heading {\n          display: flex;\n          align-items: center;\n          justify-content: space-between;\n          gap: 10px;\n          font-size: 12px;\n          padding-top: 1px;\n        }\n        #case-a4-report .plot-heading strong {\n          font-weight: 500;\n        }\n        #case-a4-report .plot-heading span {\n          color: var(--quiet);\n          font-size: 11px;\n        }\n        #case-a4-report .plot {\n          width: 100%;\n        }\n        #case-a4-report .plot svg {\n          display: block;\n          width: 100%;\n          height: auto;\n          overflow: visible;\n          font-family: Arial, Helvetica, sans-serif;\n        }\n        #case-a4-report .legend {\n          display: flex;\n          justify-content: center;\n          gap: 18px;\n          flex-wrap: wrap;\n          font-size: 11px;\n          color: var(--quiet);\n          margin-top: 1px;\n        }\n        #case-a4-report .legend span {\n          display: flex;\n          align-items: center;\n          gap: 6px;\n        }\n        #case-a4-report .swatch {\n          display: inline-block;\n          width: 20px;\n          height: 0;\n          border-top: 2px solid var(--high);\n        }\n        #case-a4-report .swatch.low {\n          border-color: var(--low);\n        }\n        #case-a4-report .swatch.extension {\n          border-color: #7e8d84;\n          border-top-style: dashed;\n        }\n\n        #case-a4-report .swatch.excluded {\n          width: 7px;\n          height: 7px;\n          border: 1.3px solid #8b9790;\n          border-radius: 50%;\n          background: white;\n        }\n        #case-a4-report .y-check-report {\n          border-top: 1px solid var(--rule);\n          padding-top: 10px;\n          margin-top: 12px;\n          font-size: 11px;\n          line-height: 1.45;\n        }\n        #case-a4-report .y-check-report p {\n          margin: 3px 0 0;\n        }\n        #case-a4-report .y-check-report .quiet {\n          color: var(--quiet);\n        }\n        #case-a4-report .fit-summary {\n          display: grid;\n          grid-template-columns: 1fr 1fr;\n          gap: 22px;\n          border-top: 1px solid var(--rule);\n          padding-top: 13px;\n        }\n        #case-a4-report .fit-label {\n          display: flex;\n          align-items: center;\n          gap: 7px;\n          font-size: 12px;\n        }\n        #case-a4-report .fit-label i {\n          width: 7px;\n          height: 7px;\n          background: var(--high);\n          border-radius: 50%;\n        }\n        #case-a4-report .fit-label .low {\n          background: var(--low);\n        }\n        #case-a4-report .r2 {\n          margin-top: 5px;\n          font-size: 20px;\n          font-weight: 500;\n          font-variant-numeric: tabular-nums;\n        }\n        #case-a4-report .report-footer {\n          margin-top: auto;\n          padding-top: 12px;\n          border-top: 1px solid var(--rule);\n          display: flex;\n          gap: 12px;\n          justify-content: space-between;\n          color: var(--quiet);\n          font-size: 11px;\n        }\n        @media (max-width: 480px) {\n          #case-a4-report .paper {\n            padding: 19px 15px;\n            gap: 13px;\n            aspect-ratio: auto;\n          }\n          #case-a4-report .report-header {\n            gap: 12px;\n          }\n          #case-a4-report .logo {\n            width: 96px;\n            min-width: 96px;\n            height: 60px;\n          }\n          #case-a4-report .logo svg {\n            width: 96px;\n            height: 60px;\n          }\n          #case-a4-report h1 {\n            font-size: 17px;\n          }\n          #case-a4-report .details {\n            gap: 7px 15px;\n          }\n          #case-a4-report .detail {\n            flex-direction: column;\n            gap: 2px;\n            font-size: 11px;\n          }\n          #case-a4-report .value {\n            text-align: left;\n          }\n          #case-a4-report .result-number {\n            font-size: 24px;\n          }\n          #case-a4-report .result-number span {\n            font-size: 11px;\n          }\n          #case-a4-report .plot-heading {\n            align-items: flex-start;\n          }\n          #case-a4-report .plot-heading span {\n            max-width: 100px;\n            text-align: right;\n          }\n          #case-a4-report .legend {\n            gap: 10px;\n          }\n          #case-a4-report .r2 {\n            font-size: 18px;\n          }\n          #case-a4-report .report-footer {\n            flex-wrap: wrap;\n          }\n        }\n        @media print {\n          @page {\n            size: A4 portrait;\n            margin: 0;\n          }\n          #case-a4-report {\n            max-width: none;\n            width: 210mm;\n          }\n          #case-a4-report .paper {\n            width: 210mm;\n            min-height: 297mm;\n            padding: 12mm;\n            border: 0;\n          }\n        }\n      \n#case-a4-report .report-warning, #case-a4-report #reportError {font-size:12px;line-height:1.7;color:#94602e;background:#fff7ec;padding:10px 12px;border-radius:4px;} #case-a4-report #reportError:empty {display:none;}\n#case-a4-report .method-note {font-size:10.5px;line-height:1.45;color:var(--quiet);margin:6px 0 0;}\n#case-a4-report .paper.with-details {gap:6px;}\n#case-a4-report .with-details .fit-summary {padding-top:8px;}\n#case-a4-report .with-details .r2 {font-size:17px;margin-top:2px;}\n#case-a4-report .with-details .y-check-report {margin-top:4px;padding-top:7px;}\n#case-a4-report .with-details .method-note {margin-top:3px;}\n#case-a4-report .graph-block {break-inside:avoid;page-break-inside:avoid;}\n#case-a4-report .graph-explain {font-size:11px;line-height:1.45;color:var(--quiet);margin:1px 0 3px;}\n#case-a4-report .graph-caption {font-size:10.5px;color:var(--ink);margin:2px 0 0;text-align:center;}\n#case-a4-report .legend svg {display:block;flex:none;}\n#case-a4-report .result-missing {font-size:13px;line-height:1.45;color:#94602e;margin-top:6px;}\n#case-a4-report .details-page {margin-top:20px;break-before:page;page-break-before:always;aspect-ratio:auto;}\n#case-a4-report .details-page h2 {font-size:15px;font-weight:500;margin:0 0 4px;}\n#case-a4-report .details-page h3 {font-size:12.5px;font-weight:600;margin:10px 0 2px;}\n#case-a4-report .details-page p {font-size:11px;margin:2px 0;}\n#case-a4-report .details-page table {width:100%;border-collapse:collapse;font-size:10.5px;margin:4px 0;}\n#case-a4-report .details-page th, #case-a4-report .details-page td {text-align:left;padding:3px 6px;border-bottom:1px solid #edf1ed;}\n#case-a4-report .details-page th {color:var(--quiet);font-weight:500;}\n#case-a4-report .dew-paper {aspect-ratio:auto;min-height:0;}\n#case-a4-report .dew-paper .plot {max-width:520px;margin:0 auto;}\n#case-a4-report .dew-paper .legend {gap:3px 14px;font-size:10.5px;}\n#case-a4-report .dew-paper .details {row-gap:5px;}\n#case-a4-report .dew-paper .results {padding:10px 0 11px;}\n@media print {#case-a4-report .dew-paper {height:297mm;overflow:hidden;} #case-a4-report .details-page {height:auto;min-height:297mm;margin-top:0;}}\n';
  const LOGO_SVG =
    '<svg\n              xmlns="http://www.w3.org/2000/svg"\n              viewBox="0 0 200 118"\n              role="img"\n              aria-label="VAPS logo, recreated vector draft"\n            >\n              <path\n                d="M7 8C33 5 47 12 54 35L69 85L111 30L61 109L39 50C31 25 25 12 7 8Z"\n                fill="#2d7db8"\n              />\n              <path d="M62 104L112 28" fill="none" stroke="#2d7db8" stroke-width="1.6" />\n              <path d="M66 108L116 30" fill="none" stroke="#25ad68" stroke-width="2.1" />\n              <g transform="translate(31 49)">\n                <circle r="16" fill="#fff" />\n                <g fill="#2d7db8">\n                  <rect x="-1.8" y="-16.1" width="3.6" height="5.5" rx=".5" />\n                  <rect\n                    x="-1.8"\n                    y="-16.1"\n                    width="3.6"\n                    height="5.5"\n                    rx=".5"\n                    transform="rotate(30)"\n                  />\n                  <rect\n                    x="-1.8"\n                    y="-16.1"\n                    width="3.6"\n                    height="5.5"\n                    rx=".5"\n                    transform="rotate(60)"\n                  />\n                  <rect\n                    x="-1.8"\n                    y="-16.1"\n                    width="3.6"\n                    height="5.5"\n                    rx=".5"\n                    transform="rotate(90)"\n                  />\n                  <rect\n                    x="-1.8"\n                    y="-16.1"\n                    width="3.6"\n                    height="5.5"\n                    rx=".5"\n                    transform="rotate(120)"\n                  />\n                  <rect\n                    x="-1.8"\n                    y="-16.1"\n                    width="3.6"\n                    height="5.5"\n                    rx=".5"\n                    transform="rotate(150)"\n                  />\n                  <rect\n                    x="-1.8"\n                    y="-16.1"\n                    width="3.6"\n                    height="5.5"\n                    rx=".5"\n                    transform="rotate(180)"\n                  />\n                  <rect\n                    x="-1.8"\n                    y="-16.1"\n                    width="3.6"\n                    height="5.5"\n                    rx=".5"\n                    transform="rotate(210)"\n                  />\n                  <rect\n                    x="-1.8"\n                    y="-16.1"\n                    width="3.6"\n                    height="5.5"\n                    rx=".5"\n                    transform="rotate(240)"\n                  />\n                  <rect\n                    x="-1.8"\n                    y="-16.1"\n                    width="3.6"\n                    height="5.5"\n                    rx=".5"\n                    transform="rotate(270)"\n                  />\n                  <rect\n                    x="-1.8"\n                    y="-16.1"\n                    width="3.6"\n                    height="5.5"\n                    rx=".5"\n                    transform="rotate(300)"\n                  />\n                  <rect\n                    x="-1.8"\n                    y="-16.1"\n                    width="3.6"\n                    height="5.5"\n                    rx=".5"\n                    transform="rotate(330)"\n                  />\n                </g>\n                <circle r="12.2" fill="#fff" stroke="#2d7db8" stroke-width="2.1" />\n                <circle r="8.7" fill="#28bf74" />\n              </g>\n              <text\n                x="94"\n                y="85"\n                font-family="Arial,Helvetica,sans-serif"\n                font-size="38"\n                font-weight="700"\n                letter-spacing=".1"\n                fill="#2d7db8"\n              >\n                APS\n              </text>\n            </svg>';
  const COLOR = {
    ink: '#223b35',
    quiet: '#66796f',
    rule: '#d8e3dc',
    high: '#0f766e',
    low: '#c05a13',
    excluded: '#8b9790',
  };
  const esc = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const fmt = (value, digits) =>
    Number(value).toLocaleString('en-US', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  // Round axis steps: 1, 1.5, 2, 2.5, 3, 4, 5, 6 or 8 × 10^k (at most 1.5× apart, so the
  // data keeps most of the plot). Grid squares stay square because each
  // major division keeps its size on the page; only the values the divisions carry change.
  const STEPS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8];
  const clean = (value) => Number(value.toPrecision(12));
  function niceStep(raw, mode = 'atLeast') {
    if (!(raw > 0) || !Number.isFinite(raw)) return 1;
    const e = Math.floor(Math.log10(raw)),
      steps = [e - 1, e, e + 1].flatMap((k) => STEPS.map((s) => clean(s * 10 ** k)));
    if (mode === 'below') return steps.filter((s) => s < raw * (1 - 1e-9)).at(-1);
    if (mode === 'above') return steps.find((s) => s > raw * (1 + 1e-9));
    return steps.find((s) => s >= raw * (1 - 1e-9));
  }
  // Nonnegative axis of `divisions` round steps starting at a multiple of the step.
  function alignedAxis(start, step, divisions) {
    const min = Math.max(0, clean(Math.floor(start / step + 1e-9) * step));
    return { min, max: clean(min + divisions * step), step };
  }
  // Smallest round axis covering [min, max] with exactly `divisions` steps.
  function niceAxis(min, max, divisions) {
    let step = niceStep((max - min || Math.abs(max) || 1) / divisions);
    for (let i = 0; i < 20; i++) {
      const axis = alignedAxis(min, step, divisions);
      if (axis.max >= max - 1e-9 * step) return axis;
      step = niceStep(step, 'above');
    }
    return { min, max, step: (max - min) / divisions };
  }
  // Report precision gives similar resolution (about 0.01–0.15 psi) in every unit.
  const PRESSURE_DIGITS = { psi: 2, bar: 2, MPa: 3, kPa: 1 };
  const pressureDigits = (m) => PRESSURE_DIGITS[m.pressureUnit] ?? 2;
  // Shared screen and report number formats.
  const formatPressure = (value, pressureUnit) =>
    fmt(value, PRESSURE_DIGITS[pressureUnit] ?? 2);
  const formatVolume = (value) => fmt(value, 4);
  const symbol = () => 'Psat';
  function resultTitle(m, separator) {
    return (
      'Psat' +
      separator +
      (m.phase === 'bubble'
        ? 'Bubble point'
        : m.phase === 'dew'
          ? 'Dew point'
          : 'Saturation pressure')
    );
  }
  const BUBBLE_METHOD =
    'Method: independent least-squares trends are fitted to the selected high- and low-pressure readings; Psat is the pressure where the two trends intersect. Graphical estimate, not validated against laboratory references.';
  function trendName(m) {
    const d = m.degrees,
      name = (degree) => (degree === 1 ? 'straight' : 'quadratic');
    if (!d || ![1, 2].includes(d.high) || ![1, 2].includes(d.low)) return 'Not recorded';
    if (d.high === d.low) return d.high === 1 ? 'Straight lines' : 'Quadratic curves';
    return `High ${name(d.high)} · low ${name(d.low)}`;
  }
  function pointsUsed(m) {
    const used = m.points.filter((p) => p.group !== 'none').length;
    return used + ' of ' + m.points.length;
  }
  // Plain Latin-1 text (PDF-safe) summarising the Y-function cross-check.
  function yCheckLines(m) {
    const y = m.yCheck;
    if (!y) return null;
    const d = pressureDigits(m),
      u = unit(m),
      diff = y.pb - m.intersection.p,
      sign = diff >= 0 ? '+' : '-',
      pct = (v) => (100 * v).toFixed(2) + '%';
    return [
      `Most-linear Pb ${fmt(y.pb, d)} ${u} (Vb ${fmt(y.vb, 4)} ${m.volumeUnit}); ` +
        `difference from the graphical Pb ${sign}${fmt(Math.abs(diff), d)} ${u} ` +
        `(${sign}${pct(Math.abs(diff) / m.intersection.p)}).`,
      `Y line scatter ${pct(y.relativeRmse)} at the most-linear Pb; ` +
        (y.graphicalRelativeRmse === null
          ? 'not evaluated at the graphical Pb (outside the range between branches).'
          : `${pct(y.graphicalRelativeRmse)} at the graphical Pb.`) +
        (y.atEdge ? ' Minimum at the edge of the allowed range: not resolved.' : ''),
      'Cross-check only; the reported Pb is the graphical intersection. ' +
        (y.atmosphere > 0
          ? `Gauge readings converted with one standard atmosphere (${y.atmosphere} ${m.pressureUnit}).`
          : 'Pressures treated as absolute.'),
    ];
  }
  function buildModel(input) {
    const r = input.result;
    if (!r?.intersection || !input.points?.length)
      throw new Error(
        'Fit both branches and find an intersection before creating the report.',
      );
    const model = {
      caseName: String(input.caseName || 'Untitled case'),
      phase: input.phase || 'unknown',
      pressureUnit: String(input.pressureUnit || 'psi'),
      pressureBasis: String(input.pressureBasis || 'Gauge'),
      volumeUnit: String(input.volumeUnit || 'cc'),
      temperature:
        input.temperature === '' || input.temperature == null
          ? null
          : String(input.temperature),
      temperatureUnit: String(input.temperatureUnit || '°C'),
      boundary: input.boundary || 'unknown',
      date:
        input.date ||
        new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Muscat',
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }).format(new Date()),
      syntheticDemo: !!input.syntheticDemo,
      includeDetails: !!input.includeDetails,
      warning: String(r.warning || ''),
      showPointNumbers: input.showPointNumbers !== false,
      grid: ['paper', 'major', 'none'].includes(input.grid) ? input.grid : 'paper',
      degrees: r.degrees ? { high: r.degrees.high, low: r.degrees.low } : null,
      // Bubble-point Y-function cross-check, when the app computed one.
      yCheck:
        input.phase === 'bubble' && input.yCheck
          ? {
              pb: Number(input.yCheck.pb),
              vb: Number(input.yCheck.vb),
              relativeRmse: Number(input.yCheck.relativeRmse),
              graphicalRelativeRmse:
                input.yCheck.graphicalRelativeRmse == null
                  ? null
                  : Number(input.yCheck.graphicalRelativeRmse),
              atEdge: !!input.yCheck.atEdge,
              atmosphere: Number(input.yCheck.atmosphere) || 0,
            }
          : null,
      origin: r.origin,
      scale: r.scale,
      intersection: { p: r.intersection.p, v: r.intersection.v },
      points: input.points.map((p, i) => ({ id: i, p: p.p, v: p.v, group: p.group })),
      high: {
        coefficients: [...r.high.coeff],
        rSquared: r.high.r2,
        min: r.high.min,
        max: r.high.max,
      },
      low: {
        coefficients: [...r.low.coeff],
        rSquared: r.low.r2,
        min: r.low.min,
        max: r.low.max,
      },
    };
    validate(model);
    return model;
  }
  function validate(m) {
    if (
      !m ||
      !Array.isArray(m.points) ||
      !m.points.length ||
      !Number.isFinite(m.origin) ||
      !Number.isFinite(m.scale) ||
      m.scale <= 0 ||
      !Number.isFinite(m.intersection?.p) ||
      !Number.isFinite(m.intersection?.v)
    )
      throw new Error('The report needs a valid fitted case.');
    for (const p of m.points)
      if (
        !Number.isFinite(p.p) ||
        !Number.isFinite(p.v) ||
        !['high', 'low', 'none'].includes(p.group)
      )
        throw new Error('Invalid report measurement.');
    for (const f of [m.high, m.low])
      if (
        !f ||
        !Array.isArray(f.coefficients) ||
        f.coefficients.length < 2 ||
        !f.coefficients.every(Number.isFinite) ||
        !Number.isFinite(f.min) ||
        !Number.isFinite(f.max)
      )
        throw new Error('Invalid fitted branch in report.');
    const y = m.yCheck;
    if (
      y &&
      (![y.pb, y.vb, y.relativeRmse, y.atmosphere].every(Number.isFinite) ||
        (y.graphicalRelativeRmse !== null && !Number.isFinite(y.graphicalRelativeRmse)))
    )
      throw new Error('Invalid Y-function check in report.');
  }
  function unit(m, compact = false) {
    const suffix = m.pressureBasis === 'Gauge' ? 'g' : 'a';
    return m.pressureUnit === 'psi' ? 'psi' + suffix : m.pressureUnit + ' ' + suffix;
  }
  function phaseName(m) {
    return m.phase === 'bubble'
      ? 'Bubble point'
      : m.phase === 'dew'
        ? 'Dew point' +
          (m.boundary === 'upper' ? ' - upper' : m.boundary === 'lower' ? ' - lower' : '')
        : 'Unconfirmed';
  }
  function label(m) {
    return (
      symbol(m) +
      ': ' +
      fmt(m.intersection.p, pressureDigits(m)) +
      ' ' +
      unit(m, true) +
      ' @ ' +
      fmt(m.intersection.v, 3) +
      ' ' +
      m.volumeUnit
    );
  }
  function rSquared(f) {
    return f.rSquared == null || !Number.isFinite(f.rSquared)
      ? 'Undefined'
      : f.rSquared.toFixed(6);
  }
  function predict(m, f, v) {
    const z = (v - m.origin) / m.scale;
    return f.coefficients.reduce((sum, c, i) => sum + c * z ** i, 0);
  }
  function bounds(m, cols, rows) {
    const volumes = [...m.points.map((p) => p.v), m.intersection.v],
      pressures = [...m.points.map((p) => p.p), m.intersection.p];
    for (const f of [m.high, m.low])
      for (let i = 0; i <= 80; i++) {
        const v =
          Math.min(f.min, m.intersection.v) +
          ((Math.max(f.max, m.intersection.v) - Math.min(f.min, m.intersection.v)) * i) /
            80;
        const p = predict(m, f, v);
        if (Number.isFinite(p)) pressures.push(p);
      }
    let vmin = Math.min(...volumes),
      vmax = Math.max(...volumes),
      pmin = Math.min(...pressures),
      pmax = Math.max(...pressures);
    const vs = vmax - vmin || 1,
      ps = pmax - pmin || 1;
    const v = niceAxis(Math.max(0, vmin - vs * 0.045), vmax + vs * 0.045, cols),
      p = niceAxis(Math.max(0, pmin - ps * 0.07), pmax + ps * 0.1, rows);
    return { vmin: v.min, vmax: v.max, pmin: p.min, pmax: p.max };
  }
  function tick(v, step) {
    const d = Math.max(0, Math.ceil(-Math.log10(step)) + 1);
    return d > 7 || Math.abs(v) >= 1e9
      ? v.toExponential(Math.min(12, Math.max(3, d)))
      : v.toLocaleString('en-US', { maximumFractionDigits: d });
  }
  function detailBounds(m) {
    validate(m);
    const c = m.intersection,
      full = bounds(m, 8, 3),
      span = full.vmax - full.vmin;
    const extent = Math.max(m.low.max - c.v, span * 0.12);
    const vmin = Math.max(0, c.v - extent * 0.14),
      vmax = Math.max(c.v + extent * 0.2, m.low.max) + extent * 0.04;
    const values = [
      c.p,
      ...m.points.filter((p) => p.v >= vmin && p.v <= vmax).map((p) => p.p),
    ];
    for (const [f, a, b] of [
      [m.high, Math.max(vmin, m.high.min), c.v],
      [m.low, c.v, Math.min(vmax, m.low.max)],
    ])
      for (let i = 0; i <= 40; i++) values.push(predict(m, f, a + ((b - a) * i) / 40));
    let pmin = Math.min(...values),
      pmax = Math.max(...values),
      ps = pmax - pmin || Math.max(Math.abs(c.p) * 0.02, 1);
    // Tight bounds on purpose: rounding them to whole steps would undo the magnification.
    return { vmin, vmax, pmin: Math.max(0, pmin - ps * 0.14), pmax: pmax + ps * 0.16 };
  }
  function detailScene(m, w = 608, h = 150) {
    const B = detailBounds(m),
      l = 56,
      r = 12,
      t = 28,
      b = 30;
    const x = (v) => l + ((v - B.vmin) / (B.vmax - B.vmin)) * (w - l - r),
      y = (p) => h - b - ((p - B.pmin) / (B.pmax - B.pmin)) * (h - t - b);
    const curves = [];
    for (const [f, color] of [
      [m.high, COLOR.high],
      [m.low, COLOR.low],
    ]) {
      for (const [a, b, dashed] of [
        [f.min, f.max, false],
        [Math.min(m.intersection.v, f.max), Math.max(m.intersection.v, f.min), true],
      ]) {
        if (dashed && m.intersection.v >= f.min && m.intersection.v <= f.max) continue;
        const lo = Math.max(B.vmin, a),
          hi = Math.min(B.vmax, b);
        if (hi <= lo) continue;
        curves.push({
          color,
          dashed,
          points: Array.from({ length: 81 }, (_, i) => {
            const v = lo + ((hi - lo) * i) / 80;
            return [x(v), y(predict(m, f, v))];
          }),
        });
      }
    }
    return { B, l, r, t, b, w, h, x, y, curves };
  }
  function pointMarkerSvg(p, xx, yy, tag, B) {
    const color =
      p.group === 'high' ? COLOR.high : p.group === 'low' ? COLOR.low : COLOR.excluded;
    let s = `<circle cx="${xx}" cy="${yy}" r="5.1" fill="white"/><circle data-${tag}-point="${p.id}" ${tag === 'report' ? `data-group="${p.group}"` : `data-detail-group="${p.group}"`} cx="${xx}" cy="${yy}" r="3.8" fill="${p.group === 'none' ? 'white' : color}" stroke="${color}" stroke-width="1.5"/>`;
    if (p.group === 'none')
      s += `<path d="M${xx - 2} ${yy - 2}l4 4m-4 0l4-4" fill="none" stroke="${color}" stroke-width="1.2"/>`;
    let labelY = yy + (p.id % 2 ? 15 : -10);
    if (labelY > B.bottom - 5) labelY = yy - 10;
    if (labelY < B.top + 9) labelY = yy + 15;
    if (B.numbered)
      s += `<text data-point-number="${p.id + 1}" x="${Math.max(B.left + 8, Math.min(B.right - 8, xx))}" y="${Math.max(B.top + 9, Math.min(B.bottom - 5, labelY))}" text-anchor="middle" font-size="9" font-weight="bold" fill="${COLOR.ink}" stroke="white" stroke-width="3" paint-order="stroke">${p.id + 1}</text>`;
    return s;
  }
  function detailSvg(m, w = 608, h = 150) {
    const S = detailScene(m, w, h),
      { B, l, r, t, b, x, y, curves } = S;
    let s = `<svg data-fit-detail="true" width="${w}" height="${h}" style="width:${w}px;height:${h}px" viewBox="0 0 ${w} ${h}" role="img" aria-label="Intersection detail, zoomed pressure and volume axes; same fitted curves"><defs><clipPath id="detail-area"><rect x="${l}" y="${t}" width="${w - l - r}" height="${h - t - b}"/></clipPath></defs><rect width="${w}" height="${h}" fill="white"/><text x="${l}" y="14" font-size="11" fill="${COLOR.ink}" font-weight="bold">Intersection detail · zoomed axes</text>`;
    for (let i = 0; i <= 4; i++) {
      const xx = l + ((w - l - r) * i) / 4,
        v = B.vmin + ((B.vmax - B.vmin) * i) / 4;
      s += `<path d="M${xx} ${t}V${h - b}" stroke="#e5ece8"/><text x="${xx}" y="${h - b + 14}" text-anchor="middle" font-size="9" fill="#52685b">${tick(v, (B.vmax - B.vmin) / 4)}</text>`;
    }
    for (let i = 0; i <= 2; i++) {
      const p = B.pmin + ((B.pmax - B.pmin) * i) / 2,
        yy = y(p);
      s += `<path d="M${l} ${yy}H${w - r}" stroke="#e5ece8"/><text x="${l - 7}" y="${yy + 3}" text-anchor="end" font-size="9" fill="#52685b">${tick(p, (B.pmax - B.pmin) / 2)}</text>`;
    }
    s += `<rect x="${l}" y="${t}" width="${w - l - r}" height="${h - t - b}" fill="none" stroke="#9db3a4"/><g clip-path="url(#detail-area)">`;
    for (const f of curves)
      s += `<path d="${f.points.map(([x, y], i) => (i ? 'L' : 'M') + x + ',' + y).join('')}" fill="none" stroke="${f.color}" stroke-width="2.8"${f.dashed ? ' stroke-dasharray="5 4"' : ''}/>`;
    for (const p of m.points)
      if (p.v >= B.vmin && p.v <= B.vmax)
        s += pointMarkerSvg(p, x(p.v), y(p.p), 'detail', {
          left: l,
          right: w - r,
          top: t,
          bottom: h - b,
          numbered: m.showPointNumbers !== false && m.points.length <= 32,
        });
    s += `<circle cx="${x(m.intersection.v)}" cy="${y(m.intersection.p)}" r="4" fill="white" stroke="${COLOR.ink}" stroke-width="1.7"/></g><text x="${(l + w - r) / 2}" y="${h - 2}" text-anchor="middle" font-size="9" fill="${COLOR.ink}">Volume (${esc(m.volumeUnit)})</text><text transform="translate(11 ${(t + h - b) / 2}) rotate(-90)" text-anchor="middle" font-size="9" fill="${COLOR.ink}">Pressure (${esc(unit(m, true))})</text></svg>`;
    return s;
  }
  function svg(m, width = 608) {
    validate(m);
    const w = Math.max(240, Math.round(width)),
      l = 57,
      r = 12,
      t = 16,
      b = 46,
      cols = w >= 480 ? 8 : 4,
      rows = w >= 480 ? 3 : 4;
    const cell = (w - l - r) / cols,
      ph = cell * rows,
      mainHeight = t + ph + b,
      detailHeight = w >= 480 ? 130 : 180,
      h = mainHeight + detailHeight + 10,
      B = bounds(m, cols, rows),
      C = m.intersection;
    const x = (v) => l + ((v - B.vmin) / (B.vmax - B.vmin)) * (w - l - r),
      y = (p) => t + ph - ((p - B.pmin) / (B.pmax - B.pmin)) * ph;
    let s = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Final pressure-volume report graph; all measurements shown, including points excluded from both fits"><defs><clipPath id="final-report-area"><rect x="${l}" y="${t}" width="${w - l - r}" height="${ph}"/></clipPath></defs>`;
    if (m.grid !== 'none') {
      for (let i = 0; i <= cols * 5; i++) {
        if (i % 5 && m.grid !== 'paper') continue;
        const xx = l + (i * cell) / 5;
        s += `<line x1="${xx}" y1="${t}" x2="${xx}" y2="${t + ph}" stroke="${i % 5 ? '#f1f5f3' : '#dbe4df'}" stroke-width="${i % 5 ? 0.45 : 0.8}"/>`;
      }
      for (let i = 0; i <= rows * 5; i++) {
        if (i % 5 && m.grid !== 'paper') continue;
        const yy = t + (i * cell) / 5;
        s += `<line x1="${l}" y1="${yy}" x2="${w - r}" y2="${yy}" stroke="${i % 5 ? '#f1f5f3' : '#dbe4df'}" stroke-width="${i % 5 ? 0.45 : 0.8}"/>`;
      }
    }
    s += `<rect x="${l}" y="${t}" width="${w - l - r}" height="${ph}" fill="none" stroke="#9db3a4" stroke-width=".8"/>`;
    for (let i = 0; i <= cols; i++) {
      const v = B.vmin + ((B.vmax - B.vmin) * i) / cols;
      s += `<text x="${x(v)}" y="${t + ph + 19}" text-anchor="middle" font-size="11" fill="#546e5c">${tick(v, (B.vmax - B.vmin) / cols)}</text>`;
    }
    for (let i = 0; i <= rows; i++) {
      const p = B.pmin + ((B.pmax - B.pmin) * i) / rows;
      s += `<text x="${l - 9}" y="${y(p) + 4}" text-anchor="end" font-size="11" fill="#546e5c">${tick(p, (B.pmax - B.pmin) / rows)}</text>`;
    }
    function curve(f, a, b, color, dash) {
      let d = '';
      for (let i = 0; i <= 100; i++) {
        const v = a + ((b - a) * i) / 100;
        d += (i ? 'L' : 'M') + x(v) + ',' + y(predict(m, f, v));
      }
      return `<path d="${d}" fill="none" stroke="${color}" stroke-width="3"${dash ? ' stroke-dasharray="5 4"' : ''}/>`;
    }
    s +=
      `<g clip-path="url(#final-report-area)">` +
      curve(m.high, m.high.min, m.high.max, COLOR.high, false) +
      curve(m.high, m.high.max, C.v, COLOR.high, true) +
      curve(m.low, m.low.min, m.low.max, COLOR.low, false) +
      curve(m.low, C.v, m.low.min, COLOR.low, true);
    s += `<path d="M${l},${y(C.p)}H${x(C.v)}V${t + ph}" fill="none" stroke="#6b8272" stroke-width=".9" stroke-dasharray="3 4"/>`;
    m.points.forEach((p) => {
      s += pointMarkerSvg(p, x(p.v), y(p.p), 'report', {
        left: l,
        right: w - r,
        top: t,
        bottom: t + ph,
        numbered: m.showPointNumbers !== false && m.points.length <= 32,
      });
    });
    s += `<circle cx="${x(C.v)}" cy="${y(C.p)}" r="4.7" fill="white" stroke="${COLOR.ink}" stroke-width="1.6"/></g>`;
    const ax = w - r - 7,
      ay = Math.max(t + 14, Math.min(t + ph - 22, y(C.p) - 20));
    s += `<text data-report-annotation="psat" x="${ax}" y="${ay}" text-anchor="end" font-size="11" fill="${COLOR.ink}" stroke="white" stroke-width="4" paint-order="stroke">${w >= 360 ? esc(label(m)) : `<tspan x="${ax}">${symbol(m)}: ${fmt(C.p, pressureDigits(m))} ${esc(unit(m, true))}</tspan><tspan x="${ax}" dy="15">@ ${fmt(C.v, 3)} ${esc(m.volumeUnit)}</tspan>`}</text>`;
    return (
      s +
      `<text x="${l + (w - l - r) / 2}" y="${mainHeight - 6}" text-anchor="middle" font-size="12" fill="#344f3d">Volume (${esc(m.volumeUnit)})</text><text transform="translate(13 ${t + ph / 2}) rotate(-90)" text-anchor="middle" font-size="12" fill="#344f3d">Pressure (${esc(unit(m, true))})</text>${detailSvg(m, w, detailHeight).replace('<svg ', `<svg x="0" y="${mainHeight + 10}" `)}</svg>`
    );
  }
  function html(m, base = '') {
    if (m?.kind === 'dew') return dewHtml(m, base);
    validate(m);
    const excluded = m.points.filter((p) => p.group === 'none').length;
    const row = (a, b) =>
      `<div class="detail"><span class="label">${esc(a)}</span><span class="value">${esc(b)}</span></div>`;
    const payload = JSON.stringify(m)
      .replace(/</g, '\\u003c')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="${esc(base)}"><title>${esc(m.caseName)} - saturation pressure report</title><style>${REPORT_CSS}</style></head><body><header class="preview-toolbar"><div><h1>A4 report</h1><p>${esc(m.caseName)}</p></div><div class="preview-actions"><button onclick="window.print()">Print</button><button id="downloadCasePdf" disabled>Save as PDF</button></div></header><div id="case-a4-report"><article class="paper${m.includeDetails ? ' with-details' : ''}"><div class="report-header"><div class="logo">${LOGO_SVG}</div><div class="heading"><h1>Saturation pressure report</h1><div class="subtitle">Final pressure–volume plot</div><div class="draft">${m.syntheticDemo ? 'EXAMPLE DATA' : 'GRAPHICAL ESTIMATE'}</div></div></div><div class="details">${row('Sample / case', m.caseName)}${row('Date', m.date)}${row('Test type', phaseName(m))}${row('Temperature', m.temperature === null ? 'Not recorded' : m.temperature + ' ' + m.temperatureUnit)}${row('Pressure unit', unit(m))}${row('Volume unit', m.volumeUnit)}${row('Trend shape', trendName(m))}${row('Points used', pointsUsed(m))}</div><div class="results"><div><div class="result-label">${esc(resultTitle(m, ' · '))}</div><div class="result-number">${fmt(m.intersection.p, pressureDigits(m))}<span>${esc(unit(m))}</span></div></div><div><div class="result-label">Volume at Psat</div><div class="result-number">${fmt(m.intersection.v, 4)}<span>${esc(m.volumeUnit)}</span></div></div></div>${m.warning ? `<div class="report-warning">Review: ${esc(m.warning)}</div>` : ''}<div><div class="plot-heading"><strong>Pressure–volume graph</strong><span>${m.points.length - excluded} points used · ${excluded} excluded</span></div><div class="plot" id="finalGraph">${svg(m)}</div><div class="legend"><span><i class="swatch"></i>High-pressure fit</span><span><i class="swatch low"></i>Low-pressure fit</span><span><i class="swatch extension"></i>Extended trend</span><span><i class="swatch excluded"></i>Excluded points</span></div><p class="method-note">${esc(BUBBLE_METHOD)}</p></div>${m.includeDetails ? `<div class="fit-summary"><div><div class="fit-label"><i></i>High-pressure fit</div><div class="r2">R² = ${rSquared(m.high)}</div></div><div><div class="fit-label"><i class="low"></i>Low-pressure fit</div><div class="r2">R² = ${rSquared(m.low)}</div></div></div>` : ''}${
      m.includeDetails && yCheckLines(m)
        ? `<div class="y-check-report"><div class="fit-label">Y-function check · bubble point</div>${yCheckLines(
            m,
          )
            .map((t, i) => `<p${i === 2 ? ' class="quiet"' : ''}>${esc(t)}</p>`)
            .join('')}</div>`
        : ''
    }<div class="report-footer"><span>${m.showPointNumbers !== false && m.points.length <= 32 ? 'Point numbers = input rows; crossed points excluded from fits' : 'Excluded points shown; not used in either fit'}</span><span>A4 portrait · Page 1 of 1</span></div></article><div id="reportError" role="alert"></div></div><script src="vendor/jspdf.umd.min.js?v=4.2.1"><\/script><script src="report.js?v=11"><\/script><script>const caseReport=${payload};const plot=document.getElementById('finalGraph');function redraw(){plot.innerHTML=PVReport.svg(caseReport,plot.getBoundingClientRect().width||608);}redraw();if(window.ResizeObserver)new ResizeObserver(redraw).observe(plot);const pdfButton=document.getElementById('downloadCasePdf');pdfButton.disabled=false;pdfButton.onclick=()=>{try{PVReport.save(caseReport);}catch(e){document.getElementById('reportError').textContent=e.message;}};<\/script></body></html>`;
  }
  function open(m, options = {}) {
    const target = root.open('', '_blank');
    if (!target) return null;
    target.document.open();
    if (options.print)
      target.addEventListener('load', () => target.print(), { once: true });
    target.document.write(html(m, root.location?.href || ''));
    target.document.close();
    return target;
  }
  function filename(m) {
    return (
      (m.caseName
        .replace(/[^a-zA-Z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 70) || 'psat-report') + '-report.pdf'
    );
  }
  function save(m) {
    const doc = createPdf(m);
    doc.save(filename(m));
    return doc;
  }
  // Native PDF drawing: curves, logo and text remain vector objects.
  function clippedPaths(points, frame) {
    const { left, top, right, bottom } = frame,
      paths = [];
    for (let i = 1; i < points.length; i++) {
      let [x0, y0] = points[i - 1],
        [x1, y1] = points[i];
      if (![x0, y0, x1, y1].every(Number.isFinite)) continue;
      const dx = x1 - x0,
        dy = y1 - y0;
      let a = 0,
        b = 1,
        ok = true;
      for (const [p, q] of [
        [-dx, x0 - left],
        [dx, right - x0],
        [-dy, y0 - top],
        [dy, bottom - y0],
      ]) {
        if (p === 0) {
          if (q < 0) {
            ok = false;
            break;
          }
        } else {
          const t = q / p;
          if (p < 0) a = Math.max(a, t);
          else b = Math.min(b, t);
          if (a > b) {
            ok = false;
            break;
          }
        }
      }
      if (ok) {
        const first = [x0 + a * dx, y0 + a * dy],
          last = [x0 + b * dx, y0 + b * dy],
          previous = paths.at(-1),
          end = previous?.at(-1).c;
        if (end && Math.abs(end[0] - first[0]) + Math.abs(end[1] - first[1]) < 1e-8)
          previous.push({ op: 'l', c: last });
        else
          paths.push([
            { op: 'm', c: first },
            { op: 'l', c: last },
          ]);
      }
    }
    return paths;
  }
  // Native PDF helpers shared by the bubble-point and dew-point reports.
  function pdfTools(doc) {
    function text(
      x,
      y,
      value,
      size = 10,
      color = COLOR.ink,
      align = 'left',
      bold = false,
    ) {
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      doc.setFontSize(size);
      doc.setTextColor(color);
      doc.text(Array.isArray(value) ? value : String(value), x, y, { align });
    }
    function line(x1, y1, x2, y2, color = COLOR.rule, width = 0.6) {
      doc.setDrawColor(color);
      doc.setLineWidth(width);
      doc.line(x1, y1, x2, y2);
    }
    function polygon(points, color) {
      doc.setFillColor(color);
      doc
        .path(
          points
            .map((p, i) => ({ op: i ? 'l' : 'm', c: p }))
            .concat([{ op: 'h', c: [] }]),
        )
        .fill();
    }
    function logo(x, y, width) {
      const s = width / 200,
        P = (a, b) => [x + a * s, y + b * s];
      doc.setFillColor('#2d7db8');
      doc
        .path([
          { op: 'm', c: P(7, 8) },
          { op: 'c', c: [...P(33, 5), ...P(47, 12), ...P(54, 35)] },
          { op: 'l', c: P(69, 85) },
          { op: 'l', c: P(111, 30) },
          { op: 'l', c: P(61, 109) },
          { op: 'l', c: P(39, 50) },
          { op: 'c', c: [...P(31, 25), ...P(25, 12), ...P(7, 8)] },
          { op: 'h', c: [] },
        ])
        .fill();
      line(...P(62, 104), ...P(112, 28), '#2d7db8', 1.6 * s);
      line(...P(66, 108), ...P(116, 30), '#25ad68', 2.1 * s);
      doc.setFillColor('#ffffff');
      doc.circle(...P(31, 49), 16 * s, 'F');
      for (let angle = 0; angle < 360; angle += 30) {
        const a = (angle * Math.PI) / 180;
        polygon(
          [
            [-1.8, -16.1],
            [1.8, -16.1],
            [1.8, -10.6],
            [-1.8, -10.6],
          ].map(([u, v]) =>
            P(
              31 + u * Math.cos(a) - v * Math.sin(a),
              49 + u * Math.sin(a) + v * Math.cos(a),
            ),
          ),
          '#2d7db8',
        );
      }
      doc.setFillColor('#ffffff');
      doc.setDrawColor('#2d7db8');
      doc.setLineWidth(2.1 * s);
      doc.circle(...P(31, 49), 12.2 * s, 'FD');
      doc.setFillColor('#28bf74');
      doc.circle(...P(31, 49), 8.7 * s, 'F');
      text(...P(94, 85), 'APS', 38 * s, '#2d7db8', 'left', true);
    }
    return { text, line, polygon, logo };
  }
  function createPdf(m, Constructor = root.jspdf?.jsPDF) {
    if (m?.kind === 'dew') return createDewPdf(m, Constructor);
    validate(m);
    if (!Constructor)
      throw new Error('PDF tools have not loaded. Refresh the page and try again.');
    if (/[^\u0000-\u00ff]/.test(m.caseName))
      throw new Error(
        'For this case name, use Print and choose Save as PDF to preserve all characters.',
      );
    const doc = new Constructor({
      orientation: 'portrait',
      unit: 'pt',
      format: 'a4',
      compress: false,
    });
    doc.setProperties({
      title: m.caseName + ' - saturation pressure report',
      author: 'Psat Curve Lab',
    });
    const W = doc.internal.pageSize.getWidth(),
      H = doc.internal.pageSize.getHeight(),
      M = 36,
      mid = W / 2 + 10;
    const { text, line, polygon, logo } = pdfTools(doc);
    logo(M, 20, 88);
    text(W - M, 35, 'Saturation pressure report', 17, COLOR.ink, 'right');
    text(W - M, 51, 'Final pressure-volume plot', 10, COLOR.quiet, 'right');
    text(
      W - M,
      67,
      m.syntheticDemo ? 'EXAMPLE DATA' : 'GRAPHICAL ESTIMATE',
      9,
      '#927039',
      'right',
    );
    line(M, 84, W - M, 84, COLOR.high, 1.3);
    const rows = [
      ['Sample / case', m.caseName, 'Date', m.date],
      [
        'Test type',
        phaseName(m),
        'Temperature',
        m.temperature === null ? 'Not recorded' : m.temperature + ' ' + m.temperatureUnit,
      ],
      ['Pressure unit', unit(m), 'Volume unit', m.volumeUnit],
      ['Trend shape', trendName(m), 'Points used', pointsUsed(m)],
    ];
    let rowY = 104;
    for (const [a, b, d, e] of rows) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      const left = doc.splitTextToSize(String(b), mid - M - 95),
        right = doc.splitTextToSize(String(e), W - M - mid - 85);
      const lines = Math.max(left.length, right.length);
      text(M, rowY, a, 9, COLOR.quiet);
      text(mid - 24, rowY, left, 9, COLOR.ink, 'right');
      text(mid, rowY, d, 9, COLOR.quiet);
      text(W - M, rowY, right, 9, COLOR.ink, 'right');
      const rowHeight = Math.max(18, lines * 11 + 5);
      line(M, rowY + rowHeight - 14, mid - 24, rowY + rowHeight - 14, '#edf1ed', 0.4);
      line(mid, rowY + rowHeight - 14, W - M, rowY + rowHeight - 14, '#edf1ed', 0.4);
      rowY += rowHeight;
    }
    const offset = Math.max(0, rowY - 176);
    line(M, 184 + offset, W - M, 184 + offset);
    text(M, 200 + offset, resultTitle(m, ' - '), 9, COLOR.quiet);
    text(mid, 200 + offset, 'Volume at Psat', 9, COLOR.quiet);
    // Units follow the measured number so large values never overlap them.
    const pressureText = fmt(m.intersection.p, pressureDigits(m)),
      volumeText = fmt(m.intersection.v, 4);
    text(M, 228 + offset, pressureText, 25);
    text(M + doc.getTextWidth(pressureText) + 6, 228 + offset, unit(m), 10, COLOR.quiet);
    text(mid, 228 + offset, volumeText, 25);
    text(
      mid + doc.getTextWidth(volumeText) + 6,
      228 + offset,
      m.volumeUnit,
      10,
      COLOR.quiet,
    );
    line(M, 242 + offset, W - M, 242 + offset);
    let warningHeight = 0;
    if (m.warning) {
      doc.setFontSize(9);
      const lines = doc.splitTextToSize('Review: ' + m.warning, W - 2 * M);
      doc.setTextColor('#94602e');
      doc.text(lines, M, 258 + offset);
      warningHeight = lines.length * 11 + 10;
    }
    function drawPoint(p, xx, yy, frame) {
      const color =
        p.group === 'high' ? COLOR.high : p.group === 'low' ? COLOR.low : COLOR.excluded;
      doc.setFillColor('#ffffff');
      doc.setDrawColor('#ffffff');
      doc.setLineWidth(1);
      doc.circle(xx, yy, 4.1, 'FD');
      doc.setDrawColor(color);
      doc.setFillColor(p.group === 'none' ? '#ffffff' : color);
      doc.setLineWidth(1.1);
      doc.circle(xx, yy, 3.1, 'FD');
      if (p.group === 'none') {
        line(xx - 1.7, yy - 1.7, xx + 1.7, yy + 1.7, color, 0.9);
        line(xx - 1.7, yy + 1.7, xx + 1.7, yy - 1.7, color, 0.9);
      }
      if (m.showPointNumbers !== false && m.points.length <= 32) {
        let labelY = yy + (p.id % 2 ? 12 : -8);
        if (labelY > frame.bottom - 4) labelY = yy - 8;
        if (labelY < frame.top + 8) labelY = yy + 12;
        const tx = Math.max(frame.left + 6, Math.min(frame.right - 6, xx)),
          ty = Math.max(frame.top + 8, Math.min(frame.bottom - 4, labelY));
        const number = String(p.id + 1);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7);
        const tw = doc.getTextWidth(number);
        doc.setFillColor('#ffffff');
        doc.rect(tx - tw / 2 - 1, ty - 6, tw + 2, 8, 'F');
        text(tx, ty, number, 7, COLOR.ink, 'center', true);
      }
    }
    doc.setFontSize(8);
    const methodLines = doc.splitTextToSize(BUBBLE_METHOD, W - 2 * M),
      methodHeight = methodLines.length * 10 + 6;
    const top = 284 + offset + warningHeight,
      yLines = m.includeDetails ? yCheckLines(m) : null,
      // Bubble-point reports also carry the Y-function section: the detail panel is a little
      // shorter and the main plot shrinks just enough to keep everything above the footer.
      detailHeight = yLines ? 96 : 112,
      cell = Math.min(
        (W - 2 * M - 48) / 8,
        ((yLines ? H - 363 : H - 319) - methodHeight - top) / 3,
      ),
      left = M + 45 + (W - 2 * M - 48 - cell * 8) / 2,
      right = left + cell * 8,
      bottom = top + cell * 3,
      B = bounds(m, 8, 3),
      C = m.intersection;
    if (cell < 30)
      throw new Error(
        'The case details are too long for a one-page report. Shorten the case name.',
      );
    const x = (v) => left + ((v - B.vmin) / (B.vmax - B.vmin)) * (right - left),
      y = (p) => bottom - ((p - B.pmin) / (B.pmax - B.pmin)) * (bottom - top);
    const excluded = m.points.filter((p) => p.group === 'none').length;
    text(M, 265 + offset + warningHeight, 'Pressure-volume graph', 11);
    text(
      W - M,
      265 + offset + warningHeight,
      `${m.points.length - excluded} points used - ${excluded} excluded`,
      9,
      COLOR.quiet,
      'right',
    );
    if (m.grid !== 'none') {
      for (let i = 0; i <= 40; i++) {
        if (i % 5 && m.grid !== 'paper') continue;
        line(
          left + (i * cell) / 5,
          top,
          left + (i * cell) / 5,
          bottom,
          i % 5 ? '#f1f5f3' : '#dbe4df',
          i % 5 ? 0.3 : 0.55,
        );
      }
      for (let i = 0; i <= 15; i++) {
        if (i % 5 && m.grid !== 'paper') continue;
        line(
          left,
          top + (i * cell) / 5,
          right,
          top + (i * cell) / 5,
          i % 5 ? '#f1f5f3' : '#dbe4df',
          i % 5 ? 0.3 : 0.55,
        );
      }
    }
    doc.setDrawColor('#9db3a4');
    doc.setLineWidth(0.6);
    doc.rect(left, top, right - left, bottom - top);
    for (let i = 0; i <= 8; i++)
      text(
        left + i * cell,
        bottom + 15,
        tick(B.vmin + ((B.vmax - B.vmin) * i) / 8, (B.vmax - B.vmin) / 8),
        8,
        '#546e5c',
        'center',
      );
    for (let i = 0; i <= 3; i++)
      text(
        left - 8,
        bottom - i * cell + 3,
        tick(B.pmin + ((B.pmax - B.pmin) * i) / 3, (B.pmax - B.pmin) / 3),
        8,
        '#546e5c',
        'right',
      );
    text(
      (left + right) / 2,
      bottom + 32,
      'Volume (' + m.volumeUnit + ')',
      9,
      '#344f3d',
      'center',
    );
    doc.setFontSize(9);
    doc.setTextColor('#344f3d');
    // jsPDF centres rotated text along the page x axis, so centre it manually on the plot.
    const pressureTitle = 'Pressure (' + unit(m, true) + ')';
    doc.text(
      pressureTitle,
      M + 9,
      (top + bottom) / 2 + doc.getTextWidth(pressureTitle) / 2,
      {
        angle: 90,
      },
    );
    doc.saveGraphicsState();
    doc.rect(left, top, right - left, bottom - top);
    doc.clip();
    doc.discardPath();
    function curve(f, a, b, color, dashed) {
      doc.setDrawColor(color);
      doc.setLineWidth(2.2);
      doc.setLineDashPattern(dashed ? [4, 3] : [], 0);
      const samples = [];
      for (let i = 0; i <= 100; i++) {
        const v = a + ((b - a) * i) / 100;
        samples.push([x(v), y(predict(m, f, v))]);
      }
      for (const path of clippedPaths(samples, { left, top, right, bottom }))
        doc.path(path).stroke();
      doc.setLineDashPattern([], 0);
    }
    doc.setLineDashPattern([2, 3], 0);
    line(left, y(C.p), x(C.v), y(C.p), '#6b8272', 0.65);
    line(x(C.v), y(C.p), x(C.v), bottom, '#6b8272', 0.65);
    doc.setLineDashPattern([], 0);
    m.points.forEach((p) => {
      doc.setDrawColor(
        p.group === 'high' ? COLOR.high : p.group === 'low' ? COLOR.low : COLOR.excluded,
      );
      doc.setFillColor(
        p.group === 'none' ? '#ffffff' : p.group === 'high' ? COLOR.high : COLOR.low,
      );
      doc.setLineWidth(0.9);
      doc.circle(x(p.v), y(p.p), 2.1, 'FD');
    });
    doc.setFillColor('#ffffff');
    doc.setDrawColor(COLOR.ink);
    doc.setLineWidth(1.2);
    doc.circle(x(C.v), y(C.p), 3.5, 'FD');
    doc.restoreGraphicsState();
    curve(m.high, m.high.min, m.high.max, COLOR.high, false);
    curve(m.high, m.high.max, C.v, COLOR.high, true);
    curve(m.low, m.low.min, m.low.max, COLOR.low, false);
    curve(m.low, C.v, m.low.min, COLOR.low, true);
    m.points.forEach((p) => drawPoint(p, x(p.v), y(p.p), { left, top, right, bottom }));
    doc.setFillColor('#ffffff');
    doc.setDrawColor(COLOR.ink);
    doc.setLineWidth(1.2);
    doc.circle(x(C.v), y(C.p), 3.5, 'FD');
    text(right - 4, Math.max(top + 14, y(C.p) - 16), label(m), 9, COLOR.ink, 'right');
    const D = detailScene(m, W - 2 * M, detailHeight),
      ox = M,
      oy = bottom + 43;
    text(
      ox + D.l,
      oy + 14,
      'Intersection detail - zoomed axes',
      9,
      COLOR.ink,
      'left',
      true,
    );
    for (let i = 0; i <= 4; i++) {
      const xx = D.l + ((D.w - D.l - D.r) * i) / 4,
        v = D.B.vmin + ((D.B.vmax - D.B.vmin) * i) / 4;
      line(ox + xx, oy + D.t, ox + xx, oy + D.h - D.b, '#e5ece8', 0.4);
      text(
        ox + xx,
        oy + D.h - D.b + 12,
        tick(v, (D.B.vmax - D.B.vmin) / 4),
        7,
        COLOR.quiet,
        'center',
      );
    }
    for (let i = 0; i <= 2; i++) {
      const p = D.B.pmin + ((D.B.pmax - D.B.pmin) * i) / 2,
        yy = D.y(p);
      line(ox + D.l, oy + yy, ox + D.w - D.r, oy + yy, '#e5ece8', 0.4);
      text(
        ox + D.l - 6,
        oy + yy + 2,
        tick(p, (D.B.pmax - D.B.pmin) / 2),
        7,
        COLOR.quiet,
        'right',
      );
    }
    doc.setDrawColor('#9db3a4');
    doc.setLineWidth(0.5);
    doc.rect(ox + D.l, oy + D.t, D.w - D.l - D.r, D.h - D.t - D.b);
    doc.saveGraphicsState();
    doc.rect(ox + D.l, oy + D.t, D.w - D.l - D.r, D.h - D.t - D.b);
    doc.clip();
    doc.discardPath();
    doc.setLineDashPattern([], 0);
    for (const p of m.points)
      if (p.v >= D.B.vmin && p.v <= D.B.vmax) {
        const color =
          p.group === 'high'
            ? COLOR.high
            : p.group === 'low'
              ? COLOR.low
              : COLOR.excluded;
        doc.setDrawColor(color);
        doc.setFillColor(p.group === 'none' ? '#ffffff' : color);
        doc.setLineWidth(0.8);
        doc.circle(ox + D.x(p.v), oy + D.y(p.p), 2, 'FD');
      }
    doc.setDrawColor(COLOR.ink);
    doc.setFillColor('#ffffff');
    doc.setLineWidth(1);
    doc.circle(ox + D.x(C.v), oy + D.y(C.p), 3, 'FD');
    doc.restoreGraphicsState();
    for (const f of D.curves) {
      doc.setDrawColor(f.color);
      doc.setLineWidth(2);
      doc.setLineDashPattern(f.dashed ? [4, 3] : [], 0);
      for (const path of clippedPaths(
        f.points.map(([x, y]) => [ox + x, oy + y]),
        { left: ox + D.l, top: oy + D.t, right: ox + D.w - D.r, bottom: oy + D.h - D.b },
      ))
        doc.path(path).stroke();
    }
    doc.setLineDashPattern([], 0);
    for (const p of m.points)
      if (p.v >= D.B.vmin && p.v <= D.B.vmax && p.p >= D.B.pmin && p.p <= D.B.pmax)
        drawPoint(p, ox + D.x(p.v), oy + D.y(p.p), {
          left: ox + D.l,
          top: oy + D.t,
          right: ox + D.w - D.r,
          bottom: oy + D.h - D.b,
        });
    doc.setFillColor('#ffffff');
    doc.setDrawColor(COLOR.ink);
    doc.circle(ox + D.x(C.v), oy + D.y(C.p), 3, 'FD');
    text(ox + D.w - D.r, oy + 14, 'Low-pressure fit', 9, COLOR.low, 'right', true);
    text(
      ox + (D.l + D.w - D.r) / 2,
      oy + D.h - 1,
      'Volume (' + m.volumeUnit + ')',
      7,
      COLOR.ink,
      'center',
    );
    doc.setFontSize(7);
    doc.setTextColor(COLOR.ink);
    // Centre the rotated title manually (jsPDF centres rotated text along page x).
    const detailTitle = 'Pressure (' + unit(m, true) + ')';
    doc.text(
      detailTitle,
      ox + 18,
      oy + (D.t + D.h - D.b) / 2 + doc.getTextWidth(detailTitle) / 2,
      { angle: 90 },
    );
    const detailShift = detailHeight + 8;
    const ly = bottom + 51 + detailShift;
    for (const [xx, name, color, dashed] of [
      [M + 18, 'High-pressure fit', COLOR.high, false],
      [M + 146, 'Low-pressure fit', COLOR.low, false],
      [M + 271, 'Extended trend', '#7e8d84', true],
    ]) {
      doc.setLineDashPattern(dashed ? [3, 2] : [], 0);
      line(xx, ly - 2, xx + 15, ly - 2, color, 1.2);
      doc.setLineDashPattern([], 0);
      text(xx + 20, ly + 1, name, 8, COLOR.quiet);
    }
    doc.setDrawColor(COLOR.excluded);
    doc.setFillColor('#ffffff');
    doc.circle(W - M - 92, ly - 2, 2.5, 'FD');
    line(W - M - 93.5, ly - 3.5, W - M - 90.5, ly - 0.5, COLOR.excluded, 0.8);
    line(W - M - 93.5, ly - 0.5, W - M - 90.5, ly - 3.5, COLOR.excluded, 0.8);
    text(W - M - 84, ly + 1, 'Excluded points', 8, COLOR.quiet);
    text(M, ly + 16, methodLines, 8, COLOR.quiet);
    const fitTop = bottom + detailShift + methodHeight;
    if (m.includeDetails) {
      line(M, fitTop + 70, W - M, fitTop + 70);
      text(M, fitTop + 91, 'High-pressure fit', 10);
      text(mid, fitTop + 91, 'Low-pressure fit', 10);
      text(M, fitTop + 116, 'R² = ' + rSquared(m.high), 17);
      text(mid, fitTop + 116, 'R² = ' + rSquared(m.low), 17);
    }
    if (yLines) {
      const yTop = fitTop + 116;
      line(M, yTop + 14, W - M, yTop + 14);
      text(M, yTop + 28, 'Y-function check - bubble point', 9.5);
      let ty = yTop + 40;
      yLines.forEach((t, i) => {
        const wrapped = (doc.setFontSize(8), doc.splitTextToSize(t, W - 2 * M));
        text(M, ty, wrapped, 8, i === 2 ? COLOR.quiet : COLOR.ink);
        ty += wrapped.length * 10;
      });
      if (ty - 10 > H - 70)
        throw new Error('The Y-function section does not fit on the page.');
    }
    line(M, H - 63, W - M, H - 63);
    text(
      M,
      H - 48,
      m.showPointNumbers !== false && m.points.length <= 32
        ? 'Point numbers = input rows; crossed points excluded from fits'
        : 'Excluded points shown; not used in either fit',
      8,
      COLOR.quiet,
    );
    text(W - M, H - 48, 'A4 portrait - Page 1 of 1', 8, COLOR.quiet, 'right');
    return doc;
  }
  // ---------------------------------------------------------------------------
  // Chart scenes: plain drawing primitives in pixel coordinates. One scene is rendered as
  // SVG (screen and HTML report) and as native PDF vectors, so a chart is drawn the same
  // way everywhere. Primitives: path {pts, stroke, w, dash, fill, closed}, circle {x, y, r},
  // rect {x, y, w, h}, text {x, y, s, size, color, anchor, bold, rotate, halo} and group
  // {items}. `clip: true` clips to scene.clip; `data` becomes data-* attributes in SVG.
  // ---------------------------------------------------------------------------
  const r2 = (v) => Math.round(v * 100) / 100;
  const dataAttrs = (data) =>
    data
      ? Object.entries(data)
          .map(([k, v]) => ` data-${k}="${esc(v)}"`)
          .join('')
      : '';
  function primitiveSvg(p, clipId) {
    const clip = p.clip ? ` clip-path="url(#${clipId})"` : '',
      title = p.title ? `<title>${esc(p.title)}</title>` : '',
      stroke = (fallback = 'none') =>
        ` stroke="${p.stroke || fallback}" stroke-width="${p.w ?? 1}"${p.dash ? ` stroke-dasharray="${p.dash.join(' ')}"` : ''}`;
    if (p.k === 'path')
      return `<path${dataAttrs(p.data)} d="${p.pts.map(([x, y], i) => (i ? 'L' : 'M') + r2(x) + ' ' + r2(y)).join('')}${p.closed ? 'Z' : ''}" fill="${p.fill || 'none'}"${stroke()}${clip}>${title}</path>`;
    if (p.k === 'circle')
      return `<circle${dataAttrs(p.data)} cx="${r2(p.x)}" cy="${r2(p.y)}" r="${p.r}" fill="${p.fill || 'none'}"${stroke()}${clip}>${title}</circle>`;
    if (p.k === 'rect')
      return `<rect${dataAttrs(p.data)} x="${r2(p.x)}" y="${r2(p.y)}" width="${r2(Math.max(0, p.w))}" height="${r2(Math.max(0, p.h))}" fill="${p.fill || 'none'}"${p.stroke ? ` stroke="${p.stroke}" stroke-width="${p.sw ?? 1}"` : ''}${clip}>${title}</rect>`;
    if (p.k === 'text')
      return `<text${dataAttrs(p.data)} x="${r2(p.x)}" y="${r2(p.y)}"${p.rotate ? ` transform="rotate(-90 ${r2(p.x)} ${r2(p.y)})"` : ''} text-anchor="${p.anchor || 'start'}" font-size="${p.size || 12}"${p.bold ? ' font-weight="bold"' : ''} fill="${p.color || COLOR.ink}"${p.halo ? ' stroke="white" stroke-width="4" paint-order="stroke"' : ''}>${esc(p.s)}</text>`;
    if (p.k === 'group')
      return `<g${dataAttrs(p.data)}${p.button ? ` class="${esc(p.cls || '')}" tabindex="0" role="button" aria-label="${esc(p.label || '')}"` : ''}>${p.items.map((q) => primitiveSvg(q, clipId)).join('')}${title}</g>`;
    return '';
  }
  function sceneSvg(scene) {
    const id = (scene.id || 'scene') + 'Clip',
      c = scene.clip;
    return `<svg viewBox="0 0 ${scene.w} ${scene.h}" width="100%" role="img" aria-label="${esc(scene.label || '')}"${dataAttrs(scene.data)}>${scene.desc ? `<desc>${esc(scene.desc)}</desc>` : ''}${c ? `<defs><clipPath id="${id}"><rect x="${r2(c.x)}" y="${r2(c.y)}" width="${r2(c.w)}" height="${r2(c.h)}"/></clipPath></defs>` : ''}${scene.items.map((p) => primitiveSvg(p, id)).join('')}</svg>`;
  }
  // Helvetica in jsPDF covers Latin-1 only.
  function pdfSafe(value) {
    return String(value ?? '')
      .replace(/[−–—]/g, '-')
      .replace(/≤/g, '<=')
      .replace(/≥/g, '>=')
      .replace(/→/g, '->')
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")
      .replace(/…/g, '...')
      .replace(/₍|₎/g, '')
      .replace(/[^\u0000-ÿ]/g, '?');
  }
  function scenePdf(doc, scene, ox, oy, k) {
    const X = (x) => ox + x * k,
      Y = (y) => oy + y * k,
      c = scene.clip || { x: 0, y: 0, w: scene.w, h: scene.h },
      frame = { left: X(c.x), top: Y(c.y), right: X(c.x + c.w), bottom: Y(c.y + c.h) },
      inside = (x, y) =>
        x >= frame.left - 0.01 &&
        x <= frame.right + 0.01 &&
        y >= frame.top - 0.01 &&
        y <= frame.bottom + 0.01;
    const color = (v) => (v === 'white' ? '#ffffff' : v);
    function draw(p) {
      if (p.k === 'group') return p.items.forEach(draw);
      doc.setLineDashPattern(p.dash ? p.dash.map((d) => d * k) : [], 0);
      if (p.k === 'path') {
        const pts = p.pts.map(([x, y]) => [X(x), Y(y)]);
        if (p.fill && p.fill !== 'none' && p.fill !== 'transparent') {
          doc.setFillColor(color(p.fill));
          doc
            .path(
              pts
                .map((q, i) => ({ op: i ? 'l' : 'm', c: q }))
                .concat([{ op: 'h', c: [] }]),
            )
            .fill();
        }
        if (p.stroke && p.stroke !== 'none') {
          doc.setDrawColor(color(p.stroke));
          doc.setLineWidth((p.w ?? 1) * k);
          const line = p.closed ? [...pts, pts[0]] : pts;
          const paths = p.clip
            ? clippedPaths(line, frame)
            : [line.map((q, i) => ({ op: i ? 'l' : 'm', c: q }))];
          for (const path of paths) doc.path(path).stroke();
        }
      } else if (p.k === 'circle') {
        const x = X(p.x),
          y = Y(p.y);
        if (p.clip && !inside(x, y)) return;
        const fill = p.fill && p.fill !== 'none' && p.fill !== 'transparent',
          stroke = p.stroke && p.stroke !== 'none';
        if (!fill && !stroke) return;
        if (fill) doc.setFillColor(color(p.fill));
        if (stroke) {
          doc.setDrawColor(color(p.stroke));
          doc.setLineWidth((p.w ?? 1) * k);
        }
        doc.circle(x, y, p.r * k, fill && stroke ? 'FD' : fill ? 'F' : 'S');
      } else if (p.k === 'rect') {
        let x0 = X(p.x),
          y0 = Y(p.y),
          x1 = X(p.x + p.w),
          y1 = Y(p.y + p.h);
        if (p.clip) {
          x0 = Math.max(x0, frame.left);
          y0 = Math.max(y0, frame.top);
          x1 = Math.min(x1, frame.right);
          y1 = Math.min(y1, frame.bottom);
        }
        if (x1 <= x0 || y1 <= y0) return;
        const fill = p.fill && p.fill !== 'none' && p.fill !== 'transparent';
        if (fill) doc.setFillColor(color(p.fill));
        if (p.stroke) {
          doc.setDrawColor(color(p.stroke));
          doc.setLineWidth((p.sw ?? 1) * k);
        }
        doc.rect(x0, y0, x1 - x0, y1 - y0, fill && p.stroke ? 'FD' : fill ? 'F' : 'S');
      } else if (p.k === 'text') {
        const s = pdfSafe(p.s),
          size = (p.size || 12) * k;
        doc.setFont('helvetica', p.bold ? 'bold' : 'normal');
        doc.setFontSize(size);
        const tw = doc.getTextWidth(s);
        let x = X(p.x),
          y = Y(p.y);
        if (p.rotate) {
          // jsPDF rotates about the start point; centre the rotated title manually.
          doc.setTextColor(color(p.color || COLOR.ink));
          doc.text(s, x, y + (p.anchor === 'middle' ? tw / 2 : 0), { angle: 90 });
          return;
        }
        const align =
          p.anchor === 'middle' ? 'center' : p.anchor === 'end' ? 'right' : 'left';
        if (p.halo) {
          const left = align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x;
          doc.setFillColor('#ffffff');
          doc.rect(left - 1.5, y - size * 0.8, tw + 3, size * 1.05, 'F');
        }
        doc.setTextColor(color(p.color || COLOR.ink));
        doc.text(s, x, y, { align });
      }
    }
    scene.items.forEach(draw);
    doc.setLineDashPattern([], 0);
  }
  // Legend symbols share the scene primitives (26 × 14 px box).
  function legendSvg(items) {
    return items
      .map(
        (it) =>
          `<span><svg viewBox="0 0 26 14" width="26" height="14" aria-hidden="true">${it.sym.map((p) => primitiveSvg(p, '')).join('')}</svg>${esc(it.label)}</span>`,
      )
      .join('');
  }

  // ---------------------------------------------------------------------------
  // Dew-point report: same A4 layout, header and typography as the bubble-point report.
  // The model is built by dew.js (charts as scenes) and only rendered here.
  // ---------------------------------------------------------------------------
  const DEW_METHOD =
    'Method: Graph 1 fits a least-squares line Vliq = m·P + b to the first liquid readings after onset; Psat = −b/m, the pressure at zero liquid. Graph 2 interpolates the total cell volume linearly between the two readings that bracket Psat, using Psat at full precision. Graphical estimate, not validated against laboratory references.';
  function validateDew(m) {
    const finiteOrNull = (v) => v === null || Number.isFinite(v);
    if (
      !m ||
      m.kind !== 'dew' ||
      !finiteOrNull(m.psat) ||
      !finiteOrNull(m.vcell) ||
      (m.psat === null && !m.psatReason) ||
      (m.vcell === null && !m.vcellReason) ||
      !Array.isArray(m.graphs) ||
      !Array.isArray(m.warnings) ||
      !Array.isArray(m.details)
    )
      throw new Error('The dew-point report needs a calculated case.');
    for (const g of m.graphs)
      if (
        !g.scene ||
        !Array.isArray(g.scene.items) ||
        !(g.scene.w > 0) ||
        !(g.scene.h > 0)
      )
        throw new Error('Invalid dew-point graph in report.');
  }
  function dewRows(m) {
    return [
      ['Sample / case', m.caseName, 'Date', m.date],
      ['Test type', 'Dew point - upper', 'Run', m.run || 'Not identified'],
      [
        'Temperature',
        m.temperature || 'Not recorded',
        'Pressure basis',
        m.pressureBasisText,
      ],
      ['Liquid column', m.liquidColumn, 'Total column', m.totalColumn],
    ];
  }
  function dewHtml(m, base = '') {
    validateDew(m);
    const row = (a, b) =>
      `<div class="detail"><span class="label">${esc(a)}</span><span class="value">${esc(b)}</span></div>`;
    const payload = JSON.stringify(m)
      .replace(/</g, '\\u003c')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
    const result = (labelText, value, unitText, reason) =>
      `<div><div class="result-label">${esc(labelText)}</div>${
        value === null
          ? `<div class="result-missing">Not available. ${esc(reason)}</div>`
          : `<div class="result-number">${esc(value)}<span>${esc(unitText)}</span></div>`
      }</div>`;
    const graphs = m.graphs
      .map(
        (g, i) =>
          `<div class="graph-block"><div class="plot-heading"><strong>${esc(g.title)}</strong><span>${esc(g.note || '')}</span></div><p class="graph-explain">${esc(g.explain)}</p><div class="plot" id="dewGraph${i + 1}">${sceneSvg(g.scene)}</div><div class="legend">${legendSvg(g.legend || [])}</div>${g.caption ? `<p class="graph-caption">${esc(g.caption)}</p>` : ''}</div>`,
      )
      .join('');
    const details = m.includeDetails
      ? `<article class="paper details-page"><h2>Analysis details</h2><p class="graph-explain">${esc(m.caseName)} · ${esc(m.run || '')}</p>${m.details
          .map(
            (d) =>
              `<h3>${esc(d.heading)}</h3>${(d.lines || []).map((t) => `<p>${esc(t)}</p>`).join('')}${
                d.table
                  ? `<table><thead><tr>${d.table.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${d.table.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
                  : ''
              }`,
          )
          .join(
            '',
          )}<div class="report-footer"><span>Analysis details</span><span>A4 portrait · Page 2 of 2</span></div></article>`
      : '';
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="${esc(base)}"><title>${esc(m.caseName)} - saturation pressure report</title><style>${REPORT_CSS}</style></head><body><header class="preview-toolbar"><div><h1>A4 report</h1><p>${esc(m.caseName)}</p></div><div class="preview-actions"><button onclick="window.print()">Print</button><button id="downloadCasePdf" disabled>Save as PDF</button></div></header><div id="case-a4-report"><article class="paper dew-paper"><div class="report-header"><div class="logo">${LOGO_SVG}</div><div class="heading"><h1>Saturation pressure report</h1><div class="subtitle">Dew point · liquid onset and cell volume</div><div class="draft">${m.syntheticDemo ? 'EXAMPLE DATA' : 'GRAPHICAL ESTIMATE'}</div></div></div><div class="details">${dewRows(
      m,
    )
      .map(([a, b, c, d]) => row(a, b) + row(c, d))
      .join('')}</div><div class="results">${result(
      resultTitle({ phase: 'dew' }, ' · '),
      m.psat === null ? null : m.psatText,
      m.pressureLabel,
      m.psatReason,
    )}${result('Cell volume at Psat', m.vcell === null ? null : m.vcellText, m.volumeUnit, m.vcellReason)}</div>${m.warnings
      .map((w) => `<div class="report-warning">Review: ${esc(w)}</div>`)
      .join(
        '',
      )}${graphs}<p class="method-note">${esc(DEW_METHOD)}</p><div class="report-footer"><span>Graph 1 gives Psat; Graph 2 reads the cell volume at that Psat</span><span>A4 portrait · Page 1 of ${m.includeDetails ? 2 : 1}</span></div></article>${details}<div id="reportError" role="alert"></div></div><script src="vendor/jspdf.umd.min.js?v=4.2.1"><\/script><script src="report.js?v=11"><\/script><script>const caseReport=${payload};const pdfButton=document.getElementById('downloadCasePdf');pdfButton.disabled=false;pdfButton.onclick=()=>{try{PVReport.save(caseReport);}catch(e){document.getElementById('reportError').textContent=e.message;}};<\/script></body></html>`;
  }
  function createDewPdf(m, Constructor = root.jspdf?.jsPDF) {
    validateDew(m);
    if (!Constructor)
      throw new Error('PDF tools have not loaded. Refresh the page and try again.');
    if (/[^\u0000-ÿ]/.test(m.caseName))
      throw new Error(
        'For this case name, use Print and choose Save as PDF to preserve all characters.',
      );
    const doc = new Constructor({
      orientation: 'portrait',
      unit: 'pt',
      format: 'a4',
      compress: false,
    });
    doc.setProperties({
      title: m.caseName + ' - saturation pressure report',
      author: 'Psat Curve Lab',
    });
    const W = doc.internal.pageSize.getWidth(),
      H = doc.internal.pageSize.getHeight(),
      M = 36,
      mid = W / 2 + 10,
      { text, line, logo } = pdfTools(doc);
    function header(subtitle) {
      logo(M, 20, 88);
      text(W - M, 35, 'Saturation pressure report', 17, COLOR.ink, 'right');
      text(W - M, 51, subtitle, 10, COLOR.quiet, 'right');
      text(
        W - M,
        67,
        m.syntheticDemo ? 'EXAMPLE DATA' : 'GRAPHICAL ESTIMATE',
        9,
        '#927039',
        'right',
      );
      line(M, 84, W - M, 84, COLOR.high, 1.3);
    }
    function footer(left, page) {
      line(M, H - 63, W - M, H - 63);
      text(M, H - 48, left, 8, COLOR.quiet);
      text(
        W - M,
        H - 48,
        `A4 portrait - Page ${page} of ${m.includeDetails ? 2 : 1}`,
        8,
        COLOR.quiet,
        'right',
      );
    }
    header('Dew point - liquid onset and cell volume');
    let rowY = 104;
    for (const [a, b, d, e] of dewRows(m)) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      const left = doc.splitTextToSize(pdfSafe(b), mid - M - 100),
        right = doc.splitTextToSize(pdfSafe(e), W - M - mid - 95);
      const lines = Math.max(left.length, right.length);
      text(M, rowY, a, 9, COLOR.quiet);
      text(mid - 24, rowY, left, 9, COLOR.ink, 'right');
      text(mid, rowY, d, 9, COLOR.quiet);
      text(W - M, rowY, right, 9, COLOR.ink, 'right');
      const rowHeight = Math.max(18, lines * 11 + 5);
      line(M, rowY + rowHeight - 14, mid - 24, rowY + rowHeight - 14, '#edf1ed', 0.4);
      line(mid, rowY + rowHeight - 14, W - M, rowY + rowHeight - 14, '#edf1ed', 0.4);
      rowY += rowHeight;
    }
    let y = Math.max(184, rowY + 8);
    line(M, y, W - M, y);
    text(M, y + 16, resultTitle({ phase: 'dew' }, ' - '), 9, COLOR.quiet);
    text(mid, y + 16, 'Cell volume at Psat', 9, COLOR.quiet);
    function resultValue(x, value, unitText, reason, width) {
      if (value === null) {
        doc.setFontSize(9);
        text(
          x,
          y + 34,
          doc.splitTextToSize(pdfSafe('Not available. ' + reason), width),
          9,
          '#94602e',
        );
        return;
      }
      text(x, y + 44, value, 25);
      text(x + doc.getTextWidth(value) + 6, y + 44, pdfSafe(unitText), 10, COLOR.quiet);
    }
    resultValue(
      M,
      m.psat === null ? null : m.psatText,
      m.pressureLabel,
      m.psatReason,
      mid - M - 20,
    );
    resultValue(
      mid,
      m.vcell === null ? null : m.vcellText,
      m.volumeUnit,
      m.vcellReason,
      W - M - mid,
    );
    y += 58;
    line(M, y, W - M, y);
    y += 14;
    for (const w of m.warnings) {
      doc.setFontSize(8.5);
      const lines = doc.splitTextToSize(pdfSafe('Review: ' + w), W - 2 * M);
      text(M, y, lines, 8.5, '#94602e');
      y += lines.length * 10.5 + 3;
    }
    doc.setFontSize(8);
    const methodLines = doc.splitTextToSize(pdfSafe(DEW_METHOD), W - 2 * M);
    // Both graphs share one scale so their typography matches.
    const fixed = m.graphs.length * 74 + methodLines.length * 10 + 8,
      available = H - 70 - y - fixed,
      sceneHeight = m.graphs.reduce((s, g) => s + g.scene.h, 0),
      k = Math.min(
        (W - 2 * M) / Math.max(...m.graphs.map((g) => g.scene.w)),
        available / sceneHeight,
      );
    if (!(k > 0.45))
      throw new Error(
        'The dew-point report does not fit on one page. Shorten the case name or warnings.',
      );
    for (const g of m.graphs) {
      y += 6;
      text(M, y, pdfSafe(g.title), 11);
      if (g.note) text(W - M, y, pdfSafe(g.note), 8.5, COLOR.quiet, 'right');
      doc.setFontSize(8.5);
      const explain = doc.splitTextToSize(pdfSafe(g.explain), W - 2 * M);
      text(M, y + 12, explain, 8.5, COLOR.quiet);
      y += 8 + explain.length * 10;
      const sw = g.scene.w * k,
        ox = M + (W - 2 * M - sw) / 2;
      scenePdf(doc, g.scene, ox, y, k);
      y += g.scene.h * k + 4;
      // Legend: symbol scenes of 26 × 14 px, centred, wrapped into rows.
      doc.setFontSize(7.5);
      const items = (g.legend || []).map((it) => ({
          it,
          label: pdfSafe(it.label),
          width: 18 + doc.getTextWidth(pdfSafe(it.label)) + 12,
        })),
        rows = [[]];
      for (const item of items) {
        const row = rows.at(-1),
          used = row.reduce((sum, r) => sum + r.width, 0);
        if (row.length && used + item.width > W - 2 * M) rows.push([item]);
        else row.push(item);
      }
      rows.forEach((row, i) => {
        let lx =
          M + Math.max(0, (W - 2 * M - row.reduce((sum, r) => sum + r.width, 0)) / 2);
        for (const { it, label, width } of row) {
          scenePdf(doc, { w: 26, h: 14, items: it.sym }, lx, y + i * 11, 0.62);
          text(lx + 18, y + i * 11 + 7, label, 7.5, COLOR.quiet);
          lx += width;
        }
      });
      y += (rows.length - 1) * 11;
      y += 17;
      if (g.caption) {
        text(W / 2, y + 2, pdfSafe(g.caption), 8, COLOR.ink, 'center');
        y += 10;
      }
    }
    text(M, y + 10, methodLines, 8, COLOR.quiet);
    footer('Graph 1 gives Psat; Graph 2 reads the cell volume at that Psat', 1);
    if (m.includeDetails) {
      doc.addPage();
      header('Analysis details');
      let ty = 108;
      const need = (h) => {
        if (ty + h > H - 72)
          throw new Error('The analysis details do not fit on one page.');
      };
      for (const d of m.details) {
        need(16);
        text(M, ty, pdfSafe(d.heading), 10.5, COLOR.ink, 'left', true);
        ty += 14;
        for (const t of d.lines || []) {
          doc.setFontSize(8.5);
          const lines = doc.splitTextToSize(pdfSafe(t), W - 2 * M);
          need(lines.length * 10.5);
          text(M, ty, lines, 8.5);
          ty += lines.length * 10.5 + 1;
        }
        if (d.table) {
          const cols = d.table.head.length,
            colW = (W - 2 * M) / cols;
          need(12 * (d.table.rows.length + 1));
          d.table.head.forEach((h, i) =>
            text(M + i * colW, ty, pdfSafe(h), 8, COLOR.quiet),
          );
          ty += 4;
          line(M, ty, W - M, ty, '#edf1ed', 0.4);
          ty += 9;
          for (const r of d.table.rows) {
            r.forEach((c, i) =>
              text(
                M + i * colW,
                ty,
                doc.splitTextToSize(pdfSafe(c), colW - 6)[0],
                8,
                COLOR.ink,
              ),
            );
            ty += 11;
          }
        }
        ty += 6;
      }
      footer('Analysis details', 2);
    }
    return doc;
  }
  root.PVReport = {
    buildModel,
    svg,
    html,
    open,
    createPdf,
    save,
    label,
    filename,
    niceStep,
    niceAxis,
    alignedAxis,
    detailSvg,
    detailBounds,
    clippedPaths,
    formatPressure,
    formatVolume,
    sceneSvg,
    scenePdf,
    legendSvg,
    pdfSafe,
    BUBBLE_METHOD,
    DEW_METHOD,
  };
  if (typeof module !== 'undefined') module.exports = root.PVReport;
})(typeof window !== 'undefined' ? window : globalThis);
