(function (root) {
  function solve(A, b) {
    A = A.map((r, i) => [...r, b[i]]);
    const n = b.length;
    for (let k = 0; k < n; k++) {
      let p = k;
      for (let i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[p][k])) p = i;
      if (Math.abs(A[p][k]) < 1e-12) return null;
      [A[p], A[k]] = [A[k], A[p]];
      let d = A[k][k];
      for (let j = k; j <= n; j++) A[k][j] /= d;
      for (let i = 0; i < n; i++)
        if (i !== k) {
          d = A[i][k];
          for (let j = k; j <= n; j++) A[i][j] -= d * A[k][j];
        }
    }
    return A.map((r) => r[n]);
  }
  // Plain decimal numbers only: rejects hex (0x10), Infinity and other forms Number() accepts.
  const DECIMAL = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;
  function parse(text) {
    const points = [],
      errors = [];
    // Split the raw text so reported line numbers match what the user pasted.
    text.split(/\r?\n/).forEach((line, i) => {
      if (!line.trim()) return;
      const cells = line.trim().split(/[,;\t ]+/);
      // Before the first measurement, a line with words and no numbers is a header,
      // e.g. "Pressure,Volume", "P (psig), V (cc)" or "P\tV".
      if (
        points.length === 0 &&
        /[a-z]/i.test(line) &&
        !cells.some((s) => DECIMAL.test(s))
      )
        return;
      if (cells.length !== 2 || cells.some((s) => !DECIMAL.test(s))) {
        errors.push(`Line ${i + 1}: use two numbers, pressure then volume.`);
        return;
      }
      const [p, v] = cells.map(Number);
      if (v <= 0 || p < 0) {
        errors.push(`Line ${i + 1}: volume must be positive and pressure nonnegative.`);
        return;
      }
      points.push({ p, v, id: points.length, group: 'none' });
    });
    if (points.length > 500) errors.push('Use at most 500 points per case.');
    return { points, errors };
  }
  function fit(points, degree, origin, scale) {
    if (points.length < degree + 2 || new Set(points.map((p) => p.v)).size < degree + 1)
      throw Error(
        `Each ${degree === 2 ? 'curved' : 'straight'} branch needs at least ${degree + 2} points with distinct volumes.`,
      );
    let k = degree + 1,
      A = Array.from({ length: k }, () => Array(k).fill(0)),
      b = Array(k).fill(0);
    points.forEach((p) => {
      let x = (p.v - origin) / scale,
        r = Array.from({ length: k }, (_, j) => x ** j);
      r.forEach((a, i) => {
        b[i] += a * p.p;
        r.forEach((c, j) => (A[i][j] += a * c));
      });
    });
    let coeff = solve(A, b);
    if (!coeff)
      throw Error(
        'The selected branch cannot be fitted: select a wider range of distinct volumes.',
      );
    let predict = (v) =>
        coeff.reduce((s, c, j) => s + c * ((v - origin) / scale) ** j, 0),
      slope = (v) =>
        coeff
          .slice(1)
          .reduce((s, c, j) => s + (j + 1) * c * ((v - origin) / scale) ** j, 0) / scale;
    let rss = points.reduce((s, p) => s + (predict(p.v) - p.p) ** 2, 0);
    let mean = points.reduce((s, p) => s + p.p, 0) / points.length,
      sst = points.reduce((s, p) => s + (p.p - mean) ** 2, 0),
      r2 = sst > 1e-20 ? 1 - rss / sst : null;
    return {
      coeff,
      degree,
      predict,
      slope,
      rss,
      r2,
      rmse: Math.sqrt(rss / points.length),
      min: Math.min(...points.map((p) => p.v)),
      max: Math.max(...points.map((p) => p.v)),
      count: points.length,
    };
  }
  function roots(a, b, origin, scale) {
    let c = Array.from({ length: 3 }, (_, i) => (a.coeff[i] || 0) - (b.coeff[i] || 0)),
      [C, B, A] = c,
      eps = 1e-10 * Math.max(1, ...c.map(Math.abs)),
      rs = [];
    if (Math.abs(A) < eps) {
      if (Math.abs(B) > eps) rs = [-C / B];
    } else {
      let d = B * B - 4 * A * C;
      if (d >= 0) {
        let q = -0.5 * (B + (B >= 0 ? 1 : -1) * Math.sqrt(d));
        rs = q === 0 ? [-B / (2 * A)] : [q / A, C / q];
      }
    }
    return [...new Set(rs.filter(Number.isFinite).map((x) => origin + scale * x))].sort(
      (a, b) => a - b,
    );
  }
  // A degree is 1 (straight) or 2 (quadratic): one number for both branches, or {high, low}.
  function branchDegrees(degree) {
    const d = typeof degree === 'number' ? { high: degree, low: degree } : degree || {};
    if (![1, 2].includes(d.high) || ![1, 2].includes(d.low))
      throw Error('Choose straight or quadratic trends.');
    return { high: d.high, low: d.low };
  }
  function analyze(points, degree = 2) {
    const degrees = branchDegrees(degree);
    let used = points.filter((p) => p.group !== 'none'),
      high = used.filter((p) => p.group === 'high'),
      low = used.filter((p) => p.group === 'low');
    if (!used.length)
      throw Error('Assign points to the high-pressure and low-pressure branches first.');
    let min = Math.min(...used.map((p) => p.v)),
      max = Math.max(...used.map((p) => p.v)),
      scale = max - min;
    if (!scale) throw Error('Volumes must span a range.');
    let a = fit(high, degrees.high, min, scale),
      b = fit(low, degrees.low, min, scale);
    if (a.max >= b.min)
      throw Error(
        'Keep the two branch ranges separate: high-pressure points should have smaller volumes than low-pressure points.',
      );
    // Relative tolerance so a crossing exactly at a selected end point counts as in the gap.
    let gap = [a.max, b.min],
      tolerance = 1e-9 * scale,
      inGap = (v) => v >= gap[0] - tolerance && v <= gap[1] + tolerance,
      allRoots = roots(a, b, min, scale),
      candidates = allRoots.filter(
        (v) =>
          v >= gap[0] - scale * 0.08 && v <= gap[1] + scale * 0.08 && a.predict(v) >= 0,
      ),
      within = candidates.filter(inGap),
      valid = within.length ? within : candidates;
    let intersection = null,
      warning = '';
    if (valid.length === 1) {
      let v = valid[0],
        p = a.predict(v);
      let decreasing = [a, b].every((f) => {
        let start = Math.min(f.min, v),
          end = Math.max(f.max, v);
        return (
          f.slope(start) <= 0 &&
          f.slope(end) <= 0 &&
          f.predict(start) >= 0 &&
          f.predict(end) >= 0
        );
      });
      if (decreasing) intersection = { v, p };
      else
        warning =
          'A fitted trend reverses direction before the intersection. Adjust branch selections or use straight trends.';
    } else
      warning =
        valid.length > 1
          ? 'Multiple nearby intersections: adjust the selected regions to resolve the result.'
          : 'The two trends do not intersect near the selected branch ends. Adjust the branch selections.';
    // Both review conditions can apply together; report every one that does.
    const reviews = [];
    if (intersection && !inGap(intersection.v))
      reviews.push(
        'Intersection is outside the gap between the selected regions; check the extrapolation.',
      );
    if (
      intersection &&
      Math.abs(a.slope(intersection.v) - b.slope(intersection.v)) <
        0.05 *
          Math.max(
            Math.abs(a.slope(intersection.v)),
            Math.abs(b.slope(intersection.v)),
            1e-10,
          )
    )
      reviews.push(
        'Nearly parallel trends: the intersection is sensitive to small measurement changes.',
      );
    if (reviews.length) warning = reviews.join(' ');
    return {
      high: a,
      low: b,
      intersection,
      warning,
      gap,
      origin: min,
      scale,
      allRoots,
      used: used.length,
      omitted: points.length - used.length,
      degree: degrees.high === degrees.low ? degrees.high : null,
      degrees,
    };
  }
  function deepFit(points, degree = 2, progress = () => {}) {
    const degrees = branchDegrees(degree);
    if (
      !Array.isArray(points) ||
      points.length > 500 ||
      points.some(
        (p) => !Number.isFinite(p.p) || p.p < 0 || !Number.isFinite(p.v) || p.v <= 0,
      ) ||
      new Set(points.map((p) => p.id)).size !== points.length
    )
      throw Error('Use at most 500 finite measurements with unique point IDs.');
    const sorted = points
        .filter((p) => p.p !== 0)
        .sort((a, b) => a.v - b.v || a.id - b.id),
      n = sorted.length,
      minHigh = degrees.high + 3,
      minLow = degrees.low + 3,
      maxExcluded = Math.floor(0.25 * n);
    if (n < minHigh + minLow)
      throw Error(
        `Need at least ${minHigh + minLow} nonzero-pressure points for deep fitting. Zero readings remain unassigned for review.`,
      );
    const exhaustive = n <= 20,
      budget = 30000,
      beamWidth = 16;
    let examined = 0,
      valid = 0,
      best = null;
    const seen = new Set();
    function better(a, b) {
      if (!b) return true;
      if (Math.abs(a.minimumR2 - b.minimumR2) > 1e-12) return a.minimumR2 > b.minimumR2;
      if (Math.abs(a.meanR2 - b.meanR2) > 1e-12) return a.meanR2 > b.meanR2;
      if (a.used !== b.used) return a.used > b.used;
      return a.key < b.key;
    }
    function assignment(groups) {
      const byId = new Map(
        sorted.map((p, i) => [
          p.id,
          groups[i] === 1 ? 'high' : groups[i] === 2 ? 'low' : 'none',
        ]),
      );
      return points.map((p) => ({ ...p, group: byId.get(p.id) || 'none' }));
    }
    function evaluate(groups) {
      if (!exhaustive && examined >= budget) return null;
      const key = groups.join('');
      if (!exhaustive && seen.has(key)) return null;
      if (!exhaustive) seen.add(key);
      const high = groups.filter((g) => g === 1).length,
        low = groups.filter((g) => g === 2).length;
      if (high < minHigh || low < minLow || n - high - low > maxExcluded) return null;
      examined++;
      if (examined % 256 === 0)
        progress({ examined, valid, mode: exhaustive ? 'exhaustive' : 'bounded' });
      try {
        const r = analyze(assignment(groups), degrees);
        if (!Number.isFinite(r.high.r2) || !Number.isFinite(r.low.r2)) return null;
        const c = {
          groups,
          key,
          minimumR2: Math.min(r.high.r2, r.low.r2),
          meanR2: (r.high.r2 + r.low.r2) / 2,
          used: high + low,
          result: r,
        };
        if (r.intersection) {
          valid++;
          if (better(c, best)) best = c;
        }
        return c;
      } catch {
        return null;
      }
    }
    if (exhaustive) {
      // Every exclusion subset and every split of its retained points, once.
      const excluded = new Set();
      function visit(start) {
        const kept = sorted.map((_, i) => i).filter((i) => !excluded.has(i));
        for (let k = minHigh; k <= kept.length - minLow; k++) {
          const groups = Array(n).fill(0);
          kept.forEach((i, j) => (groups[i] = j < k ? 1 : 2));
          evaluate(groups);
        }
        if (excluded.size === maxExcluded) return;
        for (let i = start; i < n; i++) {
          excluded.add(i);
          visit(i + 1);
          excluded.delete(i);
        }
      }
      visit(0);
    } else {
      let beam = [];
      function keep(c, pool) {
        if (!c) return;
        pool.push(c);
        pool.sort((a, b) => (better(a, b) ? -1 : better(b, a) ? 1 : 0));
        if (pool.length > beamWidth) pool.length = beamWidth;
      }
      const gaps = [
        ...new Set(
          [0, 1, 2, 4, 8, 16, 32, 64, maxExcluded].filter((g) => g <= maxExcluded),
        ),
      ].sort((a, b) => a - b);
      for (let split = minHigh; split <= n - minLow; split++)
        for (const gap of gaps) {
          if (split + gap > n - minLow) continue;
          keep(
            evaluate(sorted.map((_, i) => (i < split ? 1 : i < split + gap ? 0 : 2))),
            beam,
          );
        }
      for (let pass = 0; pass < 24 && beam.length && examined < budget; pass++) {
        if (best && best.minimumR2 >= 1 - 1e-12) break;
        const next = [...beam];
        for (const state of beam) {
          const { groups, result: r } = state;
          let edits = [];
          if (n <= 80) edits = sorted.map((_, i) => i);
          else {
            // Explore residual outliers, boundary points and promising restorations.
            for (const [g, f] of [
              [1, r.high],
              [2, r.low],
            ]) {
              const indices = groups
                .map((value, i) => (value === g ? i : -1))
                .filter((i) => i >= 0);
              edits.push(
                ...[...indices]
                  .sort(
                    (a, b) =>
                      Math.abs(f.predict(sorted[b].v) - sorted[b].p) -
                        Math.abs(f.predict(sorted[a].v) - sorted[a].p) || a - b,
                  )
                  .slice(0, 12),
                ...indices.slice(0, 2),
                ...indices.slice(-2),
              );
              edits.push(
                ...groups
                  .map((value, i) => (value === 0 ? i : -1))
                  .filter((i) => i >= 0)
                  .sort(
                    (a, b) =>
                      Math.abs(f.predict(sorted[a].v) - sorted[a].p) -
                        Math.abs(f.predict(sorted[b].v) - sorted[b].p) || a - b,
                  )
                  .slice(0, 12),
              );
            }
          }
          for (const i of new Set(edits))
            for (const g of [0, 1, 2]) {
              if (groups[i] === g) continue;
              const trial = [...groups];
              trial[i] = g;
              keep(evaluate(trial), next);
            }
          if (examined >= budget) break;
        }
        next.sort((a, b) => (better(a, b) ? -1 : better(b, a) ? 1 : 0));
        if (next.map((c) => c.key).join('|') === beam.map((c) => c.key).join('|')) break;
        beam = next;
      }
    }
    // Recover compatible points from wide bend-gap seeds before returning.
    if (!exhaustive && best) {
      for (let pass = 0; pass < maxExcluded && examined < budget; pass++) {
        const previous = best.key,
          groups = [...best.groups];
        for (let i = 0; i < n; i++)
          if (groups[i] === 0)
            for (const g of [1, 2]) {
              const trial = [...best.groups];
              trial[i] = g;
              evaluate(trial);
            }
        if (best.key === previous) break;
      }
    }
    if (!best)
      throw Error(
        'No supported deep fit found within the search limits. Review the two regions manually.',
      );
    return {
      points: assignment(best.groups),
      search: {
        mode: exhaustive ? 'exhaustive' : 'bounded',
        complete: exhaustive,
        examined,
        valid,
        budget: exhaustive ? null : budget,
        minimumPerBranch: minHigh === minLow ? minHigh : { high: minHigh, low: minLow },
        maxExcluded,
        nonzeroPoints: n,
        zeroReadings: points.length - n,
        minimumR2: best.minimumR2,
        meanR2: best.meanR2,
        objective: 'Maximize the lower branch R²; then mean R²; then retained count',
        description: exhaustive
          ? 'All permitted selections compared'
          : 'Bounded multi-start beam search; global optimum not guaranteed',
      },
    };
  }
  // Bubble-point Y-function check: Y = (Pb − P) / (P_abs · (V/Vb − 1)) over the low-pressure
  // (two-phase) points. Y should be linear in pressure when Pb is right, so the Pb that makes
  // Y most linear is an independent cross-check of the graphical intersection.
  function yFunction(points, r, atmosphere = 0) {
    if (!r?.high || !r?.low)
      throw Error('Fit both branches before the Y-function check.');
    if (!Number.isFinite(atmosphere) || atmosphere < 0)
      throw Error('Atmospheric pressure must be finite and nonnegative.');
    const low = points.filter((p) => p.group === 'low'),
      high = points.filter((p) => p.group === 'high');
    if (low.length < 4)
      throw Error('The Y-function check needs at least 4 low-pressure points.');
    const lower = Math.max(...low.map((p) => p.p)),
      upper = Math.min(...high.map((p) => p.p));
    if (!(upper > lower))
      throw Error(
        'For the Y-function check, every high-pressure point must be above every low-pressure point.',
      );
    if (low.some((p) => p.p + atmosphere <= 0))
      throw Error('The Y-function check needs positive absolute pressures.');
    // Vb: volume on the high-pressure (liquid) trend at Pb, between its first point and the
    // first low-pressure volume, where analyze() has checked the trend is decreasing.
    function volumeAt(pb) {
      let a = r.high.min,
        b = r.low.min;
      if (r.high.predict(a) < pb || r.high.predict(b) > pb) return null;
      for (let i = 0; i < 200 && b - a > 1e-14 * Math.max(1, Math.abs(b)); i++) {
        const m = (a + b) / 2;
        if (r.high.predict(m) > pb) a = m;
        else b = m;
      }
      return (a + b) / 2;
    }
    function evaluate(pb) {
      const vb = volumeAt(pb);
      if (vb === null) return null;
      const rows = low.map((p) => ({
        id: p.id,
        p: p.p,
        y: (pb - p.p) / ((p.p + atmosphere) * (p.v / vb - 1)),
      }));
      if (rows.some((q) => !(q.y > 0) || !Number.isFinite(q.y))) return null;
      const n = rows.length,
        mp = rows.reduce((s, q) => s + q.p, 0) / n,
        my = rows.reduce((s, q) => s + q.y, 0) / n;
      let sxx = 0,
        sxy = 0;
      rows.forEach((q) => {
        sxx += (q.p - mp) ** 2;
        sxy += (q.p - mp) * (q.y - my);
      });
      if (!(sxx > 0)) return null;
      const slope = sxy / sxx,
        intercept = my - slope * mp,
        rss = rows.reduce((s, q) => s + (intercept + slope * q.p - q.y) ** 2, 0);
      // Scale-free linearity: RMSE of the straight Y line as a fraction of mean Y.
      return { pb, vb, rows, intercept, slope, relativeRmse: Math.sqrt(rss / n) / my };
    }
    const steps = 400;
    let best = null,
      bestIndex = -1;
    for (let i = 1; i <= steps; i++) {
      const c = evaluate(lower + ((upper - lower) * i) / steps);
      if (c && (!best || c.relativeRmse < best.relativeRmse)) {
        best = c;
        bestIndex = i;
      }
    }
    if (!best)
      throw Error(
        'No valid Y-function values: check that the low-pressure branch is the two-phase region.',
      );
    // Golden-section refinement between the neighbouring grid points.
    let a = lower + ((upper - lower) * (bestIndex - 1)) / steps,
      b = lower + ((upper - lower) * Math.min(steps, bestIndex + 1)) / steps;
    const g = (Math.sqrt(5) - 1) / 2,
      score = (pb) => evaluate(pb)?.relativeRmse ?? Infinity;
    for (let i = 0; i < 80; i++) {
      const c = b - g * (b - a),
        d = a + g * (b - a);
      if (score(c) < score(d)) b = d;
      else a = c;
    }
    const refined = evaluate((a + b) / 2);
    if (refined && refined.relativeRmse <= best.relativeRmse) best = refined;
    return {
      best,
      graphical: r.intersection ? evaluate(r.intersection.p) : null,
      bracket: [lower, upper],
      atEdge: bestIndex <= 1 || bestIndex >= steps,
      atmosphere,
    };
  }
  // ---------------------------------------------------------------------------
  // Gas-condensate dew point: two-graph workflow (Graph 1 liquid onset, Graph 2
  // total cell volume). Independent of the branch-intersection functions above.
  // ---------------------------------------------------------------------------

  // Reads a delimited table with an optional header row. Blank cells stay blank
  // (null) so they are never confused with an explicit zero reading.
  function parseTable(text) {
    const errors = [],
      lines = String(text || '').split(/\r?\n/),
      filled = [];
    lines.forEach((line, i) => {
      if (line.trim()) filled.push({ line: i + 1, text: line });
    });
    if (!filled.length)
      return { headers: [], rows: [], errors: ['Paste or upload a table first.'] };
    const first = filled[0].text;
    const delimiter = first.includes('\t')
      ? '\t'
      : first.includes(',')
        ? ','
        : first.includes(';')
          ? ';'
          : 'space';
    const split = (s) =>
      (delimiter === 'space' ? s.trim().split(/\s+/) : s.split(delimiter)).map((c) =>
        c.trim(),
      );
    const firstCells = split(first);
    const hasHeader = firstCells.some(
      (c) => c && !DECIMAL.test(c) && /[a-zµμ%#]/i.test(c),
    );
    const body = hasHeader ? filled.slice(1) : filled;
    const width = Math.max(firstCells.length, ...body.map((r) => split(r.text).length));
    const headers = Array.from(
      { length: width },
      (_, i) => (hasHeader ? firstCells[i] : '') || `Column ${i + 1}`,
    );
    const rows = body.map((r) => {
      const cells = split(r.text);
      while (cells.length < width) cells.push('');
      return { line: r.line, cells };
    });
    if (!rows.length) errors.push('The table has a header but no data rows.');
    if (rows.length > 2000) errors.push('Use at most 2,000 rows per table.');
    return { headers, rows, errors, delimiter, hasHeader };
  }
  // A cell is blank (null), a plain decimal number, or invalid text (NaN).
  function cellNumber(cell) {
    const s = String(cell ?? '').trim();
    if (!s) return null;
    return DECIMAL.test(s) ? Number(s) : NaN;
  }
  function headerUnit(header) {
    const h = String(header || '');
    const pressure = h.match(/\b(psia|psig|psi|bara|barg|bar|kpa|mpa)\b/i);
    const volume = h.match(/(µl|μl|\bul\b|\bml\b|\bcc\b|cm3|cm³|%)/i);
    return {
      pressure: pressure ? pressure[1] : null,
      volume: volume ? volume[1].replace(/μ|u/i, 'µ').replace(/^µl$/i, 'µL') : null,
    };
  }
  // Pressure basis from the column label: "psi" alone stays unconfirmed.
  function pressureBasisFromUnit(unit) {
    const u = String(unit || '').toLowerCase();
    if (u === 'psia' || u === 'bara') return 'absolute';
    if (u === 'psig' || u === 'barg') return 'gauge';
    return 'unconfirmed';
  }
  // Best-effort column roles from header words. The user can change every role.
  function detectColumns(headers) {
    const roles = {
      row: null,
      run: null,
      type: null,
      temperature: null,
      pressure: null,
      liquidRaw: null,
      liquidCorrected: null,
      totalRaw: null,
      totalCorrected: null,
    };
    const corrected = /corr(ected)?\b|adj(usted)?|\bcorr\./i,
      raw = /\braw\b|uncorr|measured|observed|\bobs\b/i;
    headers.forEach((h, i) => {
      const s = String(h);
      const set = (key) => roles[key] === null && (roles[key] = i);
      if (/liq|condensate|dropout/i.test(s)) {
        if (corrected.test(s) && !/uncorr/i.test(s)) set('liquidCorrected');
        else set('liquidRaw');
      } else if (
        /total|cell\s*vol|\bvt\b|\bv_?t\b|relative\s*vol|\bv_?tot\s*\/\s*v_?(sat|d)\b/i.test(
          s,
        )
      ) {
        if (corrected.test(s) && !/uncorr/i.test(s)) set('totalCorrected');
        else set('totalRaw');
      } else if (/temp|°c|°f|\bdeg/i.test(s)) set('temperature');
      else if (/press|^\s*p\s*(\(|$)|\bpsi|\bbar\b|\bkpa\b|\bmpa\b/i.test(s))
        set('pressure');
      else if (
        /\b(test|scan|experiment)\s*type\b|\bstage\b|procedure|^\s*type\b/i.test(s)
      )
        set('type');
      else if (/\brun\b|test\s*(id|no|#|name)|sample|series|^\s*test\s*$/i.test(s))
        set('run');
      else if (/^\s*(row|id|point|step|reading|no\.?|#)\b/i.test(s)) set('row');
    });
    return roles;
  }
  // Classifies a run or test-type label for this workflow.
  function scanType(label) {
    const s = String(label || '');
    if (
      /pre[- ]?depletion|original\s*(scan|cce)?|saturation\s*scan|\bcce\b|\bcme\b|constant\s*(composition|mass)/i.test(
        s,
      )
    )
      return 'cce';
    if (/\bcvd\b|depletion|constant\s*volume/i.test(s)) return 'depletion';
    return 'unknown';
  }
  function lineFit(rows) {
    const n = rows.length,
      mp = rows.reduce((s, r) => s + r.p, 0) / n,
      mv = rows.reduce((s, r) => s + r.liquid, 0) / n;
    let sxy = 0,
      sxx = 0;
    for (const r of rows) {
      sxy += (r.p - mp) * (r.liquid - mv);
      sxx += (r.p - mp) ** 2;
    }
    if (!(sxx > 0)) return null;
    const slope = sxy / sxx,
      intercept = mv - slope * mp,
      rss = rows.reduce((s, r) => s + (r.liquid - (slope * r.p + intercept)) ** 2, 0);
    return { slope, intercept, pdew: -intercept / slope, rmse: Math.sqrt(rss / n) };
  }
  // Graph 1: local least-squares line Vliq = m·P + b through the first reliable
  // positive readings after onset; Pdew = −b/m.
  // readings: [{row, p, liquid}] in source order; liquid null = blank cell.
  // options: {count (3–5, default 4), detectionLimit (default 0), excluded (row ids),
  //           fitRows (row ids chosen manually, overrides count)}
  function dewPointFit(readings, options = {}) {
    const limit = Math.max(0, Number(options.detectionLimit) || 0),
      excluded = new Set(options.excluded || []),
      requested = [3, 4, 5].includes(options.count) ? options.count : 4,
      reasons = [],
      flags = [];
    const usable = readings
      .map((r, order) => ({ ...r, order }))
      .filter((r) => Number.isFinite(r.p));
    // Depressurization order: highest pressure first; ties keep source order.
    usable.sort((a, b) => b.p - a.p || a.order - b.order);
    const state = (r) =>
      excluded.has(r.row)
        ? 'excluded'
        : r.liquid === null || r.liquid === undefined
          ? 'blank'
          : !Number.isFinite(r.liquid) || r.liquid < 0
            ? 'invalid'
            : r.liquid === 0
              ? 'zero'
              : r.liquid <= limit
                ? 'belowLimit'
                : 'positive';
    const classified = usable.map((r) => ({ ...r, state: state(r) }));
    const numeric = classified.filter((r) =>
      ['zero', 'belowLimit', 'positive'].includes(r.state),
    );
    // Onset: first positive reading followed by two more positive readings, so a
    // single noisy early reading does not start the liquid region.
    let onset = -1;
    for (let i = 0; i + 2 < numeric.length; i++)
      if (numeric.slice(i, i + 3).every((r) => r.state === 'positive')) {
        onset = i;
        break;
      }
    const result = {
      valid: false,
      pdew: null,
      slope: null,
      intercept: null,
      rmse: null,
      detectionLimit: limit,
      readings: classified,
      fitRows: [],
      eligible: [],
      interval: { lastZero: null, firstPositive: null, missing: [] },
      sensitivity: [],
      sensitivityRange: null,
      manual: false,
      requestedCount: requested,
      reasons,
      flags,
    };
    if (onset < 0) {
      reasons.push(
        'No sustained liquid onset found: at least three consecutive positive liquid readings above the detection limit are needed.',
      );
      const lastZero = numeric.filter((r) => r.state !== 'positive').at(-1);
      result.interval.lastZero = lastZero || null;
      result.interval.missing.push('first positive reading');
      if (!lastZero) result.interval.missing.push('last zero reading');
      return result;
    }
    const firstPositive = numeric[onset],
      lastZero = numeric
        .slice(0, onset)
        .filter((r) => r.state !== 'positive')
        .at(-1);
    result.interval = {
      lastZero: lastZero || null,
      firstPositive,
      missing: lastZero ? [] : ['last zero reading'],
    };
    numeric
      .slice(0, onset)
      .filter((r) => r.state === 'positive')
      .forEach((r) =>
        flags.push(
          `Isolated positive reading at ${r.p} (row ${r.row}) before the sustained onset was not used. Review it or flag it.`,
        ),
      );
    // Eligible fit readings: positive readings from onset down; stop at the first
    // later zero / below-limit reading so the fit stays in the onset region.
    const eligible = [];
    for (const r of numeric.slice(onset)) {
      if (r.state !== 'positive') {
        flags.push(
          `Reading at ${r.p} (row ${r.row}) is at or below the detection limit after onset; later readings were not considered for the default fit.`,
        );
        break;
      }
      eligible.push(r);
    }
    result.eligible = eligible;
    let chosen;
    if (Array.isArray(options.fitRows) && options.fitRows.length) {
      result.manual = true;
      const wanted = new Set(options.fitRows);
      chosen = classified.filter((r) => wanted.has(r.row));
      const bad = chosen.filter((r) => r.state !== 'positive');
      if (bad.length) {
        reasons.push(
          `Manual fit rows must be positive readings above the detection limit and not flagged (rows ${bad.map((r) => r.row).join(', ')}).`,
        );
        chosen = chosen.filter((r) => r.state === 'positive');
      }
    } else {
      chosen = eligible.slice(0, requested);
      if (eligible.length < requested && eligible.length >= 3)
        flags.push(
          `Only ${eligible.length} eligible positive readings after onset; the fit uses ${eligible.length}.`,
        );
    }
    result.fitRows = chosen;
    // Fit sensitivity: first 3, 4 and 5 eligible readings, where available.
    for (const k of [3, 4, 5]) {
      if (eligible.length < k) continue;
      const rows = eligible.slice(0, k),
        f = lineFit(rows);
      const ok = !!f && f.slope < 0 && f.pdew > Math.max(...rows.map((r) => r.p));
      result.sensitivity.push({
        count: k,
        rows: rows.map((r) => r.row),
        pressures: rows.map((r) => r.p),
        pdew: ok ? f.pdew : null,
        slope: f?.slope ?? null,
        intercept: f?.intercept ?? null,
        valid: ok,
      });
    }
    const sens = result.sensitivity.filter((s) => s.valid).map((s) => s.pdew);
    if (sens.length > 1)
      result.sensitivityRange = { min: Math.min(...sens), max: Math.max(...sens) };
    const distinct = new Set(chosen.map((r) => r.p)).size;
    if (chosen.length < 3 || distinct < 3) {
      reasons.push(
        `The fit needs at least three distinct pressure levels; ${distinct} selected.`,
      );
      return result;
    }
    const f = lineFit(chosen);
    if (!f) {
      reasons.push('The selected readings do not span a pressure range.');
      return result;
    }
    Object.assign(result, { slope: f.slope, intercept: f.intercept, rmse: f.rmse });
    const top = Math.max(...chosen.map((r) => r.p));
    if (!(f.slope < 0))
      reasons.push(
        'Liquid volume must increase as pressure decreases (negative slope). The selected readings do not show that.',
      );
    else if (!(f.pdew > top))
      reasons.push(
        `The zero-liquid intercept (${f.pdew.toFixed(1)}) is not above every fitted positive reading (highest ${top}).`,
      );
    if (reasons.length) return result;
    result.valid = true;
    result.pdew = f.pdew;
    const tol = 1e-9 * Math.max(1, Math.abs(f.pdew));
    if (lastZero && f.pdew > lastZero.p + tol)
      flags.push(
        `Estimated Pdew is above the last zero-liquid reading (${lastZero.p}). Review the fit window, detection limit and early readings.`,
      );
    if (f.pdew < firstPositive.p - tol)
      flags.push(
        `Estimated Pdew is below the first positive reading (${firstPositive.p}). Review the selection.`,
      );
    return result;
  }
  // Fritsch–Carlson / PCHIP: shape-preserving piecewise cubic through (x, y), x ascending.
  function pchip(xs, ys) {
    const n = xs.length,
      h = [],
      delta = [],
      d = Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) {
      h.push(xs[i + 1] - xs[i]);
      delta.push((ys[i + 1] - ys[i]) / h[i]);
    }
    if (n === 2) d[0] = d[1] = delta[0];
    else {
      for (let k = 1; k < n - 1; k++) {
        if (delta[k - 1] * delta[k] <= 0) d[k] = 0;
        else {
          const w1 = 2 * h[k] + h[k - 1],
            w2 = h[k] + 2 * h[k - 1];
          d[k] = (w1 + w2) / (w1 / delta[k - 1] + w2 / delta[k]);
        }
      }
      const edge = (h0, h1, m0, m1) => {
        let e = ((2 * h0 + h1) * m0 - h0 * m1) / (h0 + h1);
        if (Math.sign(e) !== Math.sign(m0)) e = 0;
        else if (Math.sign(m0) !== Math.sign(m1) && Math.abs(e) > Math.abs(3 * m0))
          e = 3 * m0;
        return e;
      };
      d[0] = edge(h[0], h[1], delta[0], delta[1]);
      d[n - 1] = edge(h[n - 2], h[n - 3], delta[n - 2], delta[n - 3]);
    }
    return (x) => {
      let i = 0;
      while (i < n - 2 && x > xs[i + 1]) i++;
      const t = (x - xs[i]) / h[i],
        t2 = t * t,
        t3 = t2 * t;
      return (
        (2 * t3 - 3 * t2 + 1) * ys[i] +
        (t3 - 2 * t2 + t) * h[i] * d[i] +
        (-2 * t3 + 3 * t2) * ys[i + 1] +
        (t3 - t2) * h[i] * d[i + 1]
      );
    };
  }
  // Graph 2: total cell volume at Pdew by linear interpolation between the two
  // nearest valid bracketing pressure levels (or the measured volume at an exact match).
  // readings: [{row, p, volume}]; options: {duplicates: 'require'|'first'|'last'|'mean', window}
  function dewVolume(readings, pdew, options = {}) {
    const mode = options.duplicates || 'require',
      span = options.window || 5,
      reasons = [],
      flags = [];
    const result = {
      valid: false,
      vdew: null,
      method: null,
      exact: null,
      hi: null,
      lo: null,
      above: [],
      below: [],
      levels: [],
      missing: [],
      duplicates: [],
      conflicts: [],
      smooth: null,
      reasons,
      flags,
    };
    if (!Number.isFinite(pdew)) {
      reasons.push('Cell volume needs a valid dew-point pressure from Graph 1.');
      return result;
    }
    const valid = [];
    readings.forEach((r, order) => {
      if (!Number.isFinite(r.p)) return;
      if (r.volume === null || r.volume === undefined) result.missing.push(r);
      else if (!Number.isFinite(r.volume) || r.volume <= 0) result.missing.push(r);
      else valid.push({ ...r, order });
    });
    const groups = new Map();
    valid.forEach((r) => groups.set(r.p, [...(groups.get(r.p) || []), r]));
    for (const [p, list] of groups) {
      if (list.length < 2) {
        result.levels.push({ p, volume: list[0].volume, rows: [list[0].row] });
        continue;
      }
      const vols = list.map((r) => r.volume),
        same = vols.every((v) => Math.abs(v - vols[0]) <= 1e-12 * Math.abs(vols[0]));
      const entry = { p, rows: list.map((r) => r.row), volumes: vols, conflict: !same };
      result.duplicates.push(entry);
      let volume = vols[0];
      if (!same) {
        if (mode === 'last') volume = vols.at(-1);
        else if (mode === 'mean') volume = vols.reduce((s, v) => s + v, 0) / vols.length;
        else if (mode !== 'first') volume = null;
        result.conflicts.push(entry);
      }
      result.levels.push({
        p,
        volume,
        rows: entry.rows,
        duplicate: true,
        rule: same ? 'identical' : mode,
      });
    }
    result.levels.sort((a, b) => b.p - a.p);
    const tol = 1e-9 * Math.max(1, Math.abs(pdew));
    const above = result.levels.filter((l) => l.p > pdew + tol).sort((a, b) => a.p - b.p),
      below = result.levels.filter((l) => l.p < pdew - tol).sort((a, b) => b.p - a.p),
      exact = result.levels.find((l) => Math.abs(l.p - pdew) <= tol) || null;
    result.above = above.slice(0, span);
    result.below = below.slice(0, span);
    result.exact = exact;
    const shown = [...result.above, ...result.below, ...(exact ? [exact] : [])];
    const unresolved = shown.filter((l) => l.volume === null);
    if (unresolved.length) {
      reasons.push(
        `Duplicate pressure levels have conflicting volumes (${unresolved.map((l) => l.p).join(', ')}). Choose how to treat duplicates.`,
      );
      return result;
    }
    if (exact) {
      Object.assign(result, { valid: true, vdew: exact.volume, method: 'exact' });
    } else if (result.above.length && result.below.length) {
      const hi = result.above[0],
        lo = result.below[0];
      result.hi = hi;
      result.lo = lo;
      result.vdew = hi.volume + ((lo.volume - hi.volume) * (hi.p - pdew)) / (hi.p - lo.p);
      result.method = 'linear';
      result.valid = true;
      if (!(lo.volume > hi.volume))
        flags.push(
          `Unexpected volume trend: cell volume at ${lo.p} is not larger than at ${hi.p} during expansion. Review the bracketing readings.`,
        );
    } else {
      reasons.push(
        `Cell volume at dew point is unavailable: no valid reading ${result.above.length ? 'below' : 'above'} Pdew${!result.above.length && !result.below.length ? ' or below it' : ''} and no exact pressure match.`,
      );
      return result;
    }
    // Shape-preserving comparison through the displayed window (comparison only).
    const win = shown.slice().sort((a, b) => a.p - b.p);
    if (result.method === 'linear' && win.length >= 3) {
      const v = pchip(
        win.map((l) => l.p),
        win.map((l) => l.volume),
      )(pdew);
      result.smooth = { vdew: v, difference: v - result.vdew, points: win.length };
    }
    // Non-monotone neighbours in the window are worth a review.
    for (let i = 1; i < win.length; i++)
      if (win[i].volume >= win[i - 1].volume && win[i].p > win[i - 1].p)
        flags.push(
          `Cell volume does not decrease from ${win[i - 1].p} to ${win[i].p}; review these readings.`,
        );
    return result;
  }
  function autoAssign(points, degree = 2) {
    return deepFit(points, degree).points;
  }
  root.PV = {
    parse,
    fit,
    analyze,
    autoAssign,
    deepFit,
    yFunction,
    parseTable,
    cellNumber,
    headerUnit,
    pressureBasisFromUnit,
    detectColumns,
    scanType,
    dewPointFit,
    dewVolume,
    pchip,
  };
  if (typeof module !== 'undefined') module.exports = root.PV;
})(typeof window !== 'undefined' ? window : globalThis);
