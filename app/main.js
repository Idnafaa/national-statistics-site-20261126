// Kavaria Statistics — hash router, SVG charts and page views.
// All charts are drawn as inline SVG from the dataset in data.js.
// No network requests, no libraries.
(function () {
  var K = window.KAV;
  var view = document.getElementById('view');
  var fmt = new Intl.NumberFormat('en-GB');
  var fmt1 = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function svgOpen(w, h) { return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" xmlns="http://www.w3.org/2000/svg">'; }

  // Generic line chart. series: [{values:[...], color, label}]
  function lineChart(labels, series, opts) {
    var W = 640, H = 300, padL = 52, padR = 14, padT = 16, padB = 34;
    var all = [];
    series.forEach(function (s) { s.values.forEach(function (v) { all.push(v); }); });
    var min = Math.min.apply(null, all), max = Math.max.apply(null, all);
    if (opts && opts.floor !== undefined) min = Math.min(min, opts.floor);
    if (opts && opts.ceil !== undefined) max = Math.max(max, opts.ceil);
    var span = (max - min) || 1;
    min -= span * 0.08; max += span * 0.08; span = max - min;
    var x = function (i) { return padL + i * (W - padL - padR) / (labels.length - 1); };
    var y = function (v) { return padT + (1 - (v - min) / span) * (H - padT - padB); };
    var out = svgOpen(W, H);
    var grid = 4, gi;
    for (gi = 0; gi <= grid; gi++) {
      var gv = min + span * gi / grid, gy = y(gv);
      out += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + gy.toFixed(1) + '" stroke="#e3e9ee" stroke-width="1"/>';
      out += '<text x="' + (padL - 8) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#5b6b7a">' + fmt1.format(gv) + '</text>';
    }
    labels.forEach(function (lab, i) {
      out += '<text x="' + x(i).toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="11" fill="#5b6b7a">' + lab + '</text>';
    });
    series.forEach(function (s) {
      var pts = s.values.map(function (v, i) { return x(i).toFixed(1) + ',' + y(v).toFixed(1); }).join(' ');
      out += '<polyline points="' + pts + '" fill="none" stroke="' + s.color + '" stroke-width="2.5" stroke-linejoin="round"/>';
      s.values.forEach(function (v, i) {
        out += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="3.5" fill="' + s.color + '"/>';
        if (opts && opts.showValues) out += '<text x="' + x(i).toFixed(1) + '" y="' + (y(v) - 9).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="bold" fill="' + s.color + '">' + fmt1.format(v) + '</text>';
      });
    });
    return out + '</svg>';
  }

  function barChart(labels, values, opts) {
    var W = 640, H = 300, padL = 52, padR = 14, padT = 16, padB = 34;
    var min = Math.min(0, Math.min.apply(null, values)), max = Math.max.apply(null, values);
    var span = (max - min) || 1; min -= span * 0.06; max += span * 0.06; span = max - min;
    var slot = (W - padL - padR) / labels.length;
    var bw = Math.min(46, slot * 0.62);
    var y = function (v) { return padT + (1 - (v - min) / span) * (H - padT - padB); };
    var out = svgOpen(W, H);
    var gi;
    for (gi = 0; gi <= 4; gi++) {
      var gv = min + span * gi / 4, gy = y(gv);
      out += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + gy.toFixed(1) + '" stroke="#e3e9ee"/>';
      out += '<text x="' + (padL - 8) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#5b6b7a">' + fmt1.format(gv) + '</text>';
    }
    values.forEach(function (v, i) {
      var bx = padL + i * slot + (slot - bw) / 2;
      var color = v < 0 ? '#b23b2e' : (opts && opts.color) || '#0e6b6b';
      out += '<rect x="' + bx.toFixed(1) + '" y="' + y(Math.max(v, 0)).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.abs(y(v) - y(0)).toFixed(1) + '" rx="3" fill="' + color + '"/>';
      out += '<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (y(v) - 6).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="bold" fill="#1c2733">' + fmt1.format(v) + '</text>';
      out += '<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (H - 12) + '" text-anchor="middle" font-size="11" fill="#5b6b7a">' + labels[i] + '</text>';
    });
    return out + '</svg>';
  }

  function donut(segments) {
    var size = 260, cx = 130, cy = 130, r = 95, ir = 58, total = 0;
    segments.forEach(function (s) { total += s.share; });
    var out = svgOpen(size, size), a0 = -Math.PI / 2;
    segments.forEach(function (s) {
      var a1 = a0 + (s.share / total) * Math.PI * 2;
      var large = (a1 - a0) > Math.PI ? 1 : 0;
      var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      var xi1 = cx + ir * Math.cos(a1), yi1 = cy + ir * Math.sin(a1);
      var xi0 = cx + ir * Math.cos(a0), yi0 = cy + ir * Math.sin(a0);
      out += '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
        ' L ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1) + ' A ' + ir + ' ' + ir + ' 0 ' + large + ' 0 ' + xi0.toFixed(1) + ' ' + yi0.toFixed(1) + ' Z" fill="' + s.color + '"/>';
      a0 = a1;
    });
    out += '<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" font-size="22" font-weight="bold" fill="#1c2733">612</text>';
    out += '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" font-size="12" fill="#5b6b7a">bn kavar, 2025</text>';
    return out + '</svg>';
  }

  function pyramidChart() {
    var W = 640, H = 560, midX = 320, top = 14, rowH = (H - top - 24) / K.pyramid.length;
    var maxV = 320, barMax = 250;
    var out = svgOpen(W, H);
    out += '<text x="170" y="12" text-anchor="middle" font-size="12" font-weight="bold" fill="#2f6fb2">Male</text>';
    out += '<text x="470" y="12" text-anchor="middle" font-size="12" font-weight="bold" fill="#b23b2e">Female</text>';
    K.pyramid.forEach(function (row, i) {
      var yPos = top + 14 + i * rowH;
      var mw = row.m / maxV * barMax, fw = row.f / maxV * barMax;
      out += '<rect x="' + (midX - mw).toFixed(1) + '" y="' + yPos.toFixed(1) + '" width="' + mw.toFixed(1) + '" height="' + (rowH - 5).toFixed(1) + '" fill="#2f6fb2"/>';
      out += '<rect x="' + midX.toFixed(1) + '" y="' + yPos.toFixed(1) + '" width="' + fw.toFixed(1) + '" height="' + (rowH - 5).toFixed(1) + '" fill="#b23b2e"/>';
      out += '<text x="' + midX + '" y="' + (yPos + rowH / 2 - 1).toFixed(1) + '" text-anchor="middle" font-size="11" fill="#1c2733" font-weight="bold">' + row.band + '</text>';
      out += '<text x="' + (midX - mw - 6).toFixed(1) + '" y="' + (yPos + rowH / 2 - 1).toFixed(1) + '" text-anchor="end" font-size="10" fill="#5b6b7a">' + row.m + '</text>';
      out += '<text x="' + (midX + fw + 6).toFixed(1) + '" y="' + (yPos + rowH / 2 - 1).toFixed(1) + '" font-size="10" fill="#5b6b7a">' + row.f + '</text>';
    });
    out += '<text x="' + midX + '" y="' + (H - 6) + '" text-anchor="middle" font-size="11" fill="#5b6b7a">Thousands of people, 2025</text>';
    return out + '</svg>';
  }

  function kpi(label, value, note) {
    return '<div class="kpi"><div class="k-label">' + label + '</div><div class="k-value">' + value + '</div><div class="k-note">' + note + '</div></div>';
  }
  function regionRows(sortKey, dir) {
    var rows = K.regions.slice();
    rows.sort(function (a, b) { return (a[sortKey] - b[sortKey]) * dir; });
    return rows.map(function (r) {
      return '<tr><td><a href="#/regions/' + r.id + '">' + esc(r.name) + '</a></td>' +
        '<td class="num">' + fmt.format(r.pop) + '</td><td class="num">' + fmt.format(r.area) + '</td>' +
        '<td class="num">' + fmt.format(r.gdpPc) + '</td><td class="num">' + fmt1.format(r.unemp) + '%</td>' +
        '<td class="num">' + fmt1.format(r.medianAge) + '</td></tr>';
    }).join('');
  }

  var sortState = { key: 'pop', dir: -1 };

  function renderHome() {
    var news = K.headlines.map(function (h) {
      return '<li><a href="' + h.route + '">' + esc(h.title) + '</a><div class="n-detail">' + esc(h.detail) + '</div></li>';
    }).join('');
    var rels = K.releases.slice(0, 4).map(function (r) {
      return '<div class="statline"><span>' + esc(r.date) + ' — ' + esc(r.title) + '</span><span class="badge">' + esc(r.section) + '</span></div>';
    }).join('');
    return '<section class="hero"><span class="updated">Updated ' + K.updated + '</span>' +
      '<h1>Statistics for the Republic of Kavaria</h1>' +
      '<p>Population 8.42 million · GDP 612 billion kavar · Capital ' + K.capital + '. ' +
      'Explore the country in numbers: how many people live here, how the economy is doing, what prices and jobs look like, and how the eight regions compare.</p></section>' +
      '<div class="kpis">' +
      kpi('Population', '8.42m', '+0.6% on 2024') +
      kpi('GDP', '612 bn KVR', '+3.9% in 2025') +
      kpi('GDP per capita', '72,700 KVR', '2025') +
      kpi('Inflation (CPI)', '2.7%', 'year to Oct 2026') +
      kpi('Unemployment', '5.4%', 'lowest in a decade') +
      '</div>' +
      '<div class="grid2">' +
      '<div class="card"><h3>Population, 2015–2025</h3><div class="sub">Millions of people, 1 January each year</div>' +
      lineChart(K.popYears, [{ values: K.popTotal, color: '#0e6b6b' }], { floor: 7.5 }) +
      '<p><a href="#/population">Explore population &raquo;</a></p></div>' +
      '<div class="card"><h3>GDP growth by year</h3><div class="sub">Real growth, % per year (2020: the pandemic year)</div>' +
      barChart(K.gdpGrowthYears, K.gdpGrowth) +
      '<p><a href="#/economy">Explore the economy &raquo;</a></p></div>' +
      '</div>' +
      '<div class="grid2">' +
      '<div class="card"><h3>Latest headlines</h3><ul class="news">' + news + '</ul></div>' +
      '<div class="card"><h3>Release calendar</h3>' + rels +
      '<p style="margin-top:12px"><a href="#/about">Full calendar &amp; methodology &raquo;</a></p></div>' +
      '</div>';
  }

  function renderPopulation() {
    var rows = K.regions.slice().sort(function (a, b) { return b.pop - a.pop; }).map(function (r) {
      return '<tr><td><a href="#/regions/' + r.id + '">' + esc(r.name) + '</a></td><td class="num">' + fmt.format(r.pop) + '</td><td class="num">' + fmt1.format(r.pop / 8420 * 100) + '%</td></tr>';
    }).join('');
    var ageRows = K.ageGroups.map(function (g) {
      return '<tr><td>' + g.label + ' years</td><td class="num">' + fmt.format(g.value) + '</td><td class="num">' + fmt1.format(g.value / 8420 * 100) + '%</td></tr>';
    }).join('');
    return '<h1>Population</h1><p class="lede">8.42 million people on 1 January 2026, up 0.6% on the year before. ' +
      'Median age 39.1 years; 17.6% are under 15 and 16.5% are 65 or older.</p>' +
      '<div class="grid2">' +
      '<div class="card"><h3>Population trend</h3><div class="sub">Millions, 2015–2025</div>' +
      lineChart(K.popYears, [{ values: K.popTotal, color: '#0e6b6b' }], { floor: 7.5 }) + '</div>' +
      '<div class="card"><h3>Age structure, 2025</h3><div class="sub">Thousands of people by age group</div>' +
      '<table><tr><th>Age group</th><th class="num">People (000s)</th><th class="num">Share</th></tr>' + ageRows + '</table></div>' +
      '</div>' +
      '<div class="card"><h3>Population pyramid, 2025</h3><div class="sub">Thousands of men and women by five-year age band</div>' +
      pyramidChart() +
      '<div class="legend"><span><i style="background:#2f6fb2"></i>Male — 4.18m</span><span><i style="background:#b23b2e"></i>Female — 4.25m</span></div></div>' +
      '<div class="card"><h3>Population by region</h3><div class="sub">Click a column heading to sort the table</div>' +
      '<table id="region-table"><thead><tr>' +
      '<th><button data-sort="name">Region</button></th>' +
      '<th class="num"><button data-sort="pop">People (000s)</button></th>' +
      '<th class="num"><button data-sort="area">Area (km²)</button></th>' +
      '<th class="num"><button data-sort="gdpPc">GDP per capita (KVR)</button></th>' +
      '<th class="num"><button data-sort="unemp">Unemployment</button></th>' +
      '<th class="num"><button data-sort="medianAge">Median age</button></th>' +
      '</tr></thead><tbody id="region-tbody">' + regionRows('pop', -1) + '</tbody></table></div>' +
      '<div class="card"><h3>Region detail</h3><div class="sub">Choose a region to see its key figures</div>' +
      '<div class="controls"><label for="region-select">Region</label><select id="region-select">' +
      K.regions.map(function (r) { return '<option value="' + r.id + '">' + esc(r.name) + '</option>'; }).join('') +
      '</select></div><div id="region-detail"></div></div>';
  }

  function regionDetailHtml(r) {
    return '<div class="statline"><span>Capital</span><span>' + esc(r.capital) + '</span></div>' +
      '<div class="statline"><span>Population (2025)</span><span>' + fmt.format(r.pop * 1000) + '</span></div>' +
      '<div class="statline"><span>Share of Kavaria</span><span>' + fmt1.format(r.pop / 8420 * 100) + '%</span></div>' +
      '<div class="statline"><span>Area</span><span>' + fmt.format(r.area) + ' km²</span></div>' +
      '<div class="statline"><span>GDP per capita</span><span>' + fmt.format(r.gdpPc) + ' KVR</span></div>' +
      '<div class="statline"><span>Unemployment</span><span>' + fmt1.format(r.unemp) + '%</span></div>' +
      '<div class="statline"><span>Median age</span><span>' + fmt1.format(r.medianAge) + ' years</span></div>' +
      '<p style="margin-top:12px"><a class="btn" href="#/regions/' + r.id + '">Open the full region page &raquo;</a></p>';
  }

  function renderEconomy() {
    var secRows = K.sectors.map(function (s) {
      return '<tr><td>' + esc(s.name) + '</td><td class="num">' + fmt1.format(s.share) + '%</td><td class="num">' + fmt1.format(s.value) + '</td></tr>';
    }).join('');
    var tradeRows = K.tradeYears.map(function (y, i) {
      var bal = (K.exports[i] - K.imports[i]);
      return '<tr><td>' + y + '</td><td class="num">' + fmt1.format(K.exports[i]) + '</td><td class="num">' + fmt1.format(K.imports[i]) + '</td><td class="num">' + (bal >= 0 ? '+' : '') + fmt1.format(bal) + '</td></tr>';
    }).join('');
    var colors = ['#0e6b6b', '#2f6fb2', '#c08a1e', '#2e7d4f'];
    var legend = K.sectors.map(function (s, i) {
      return '<span><i style="background:' + colors[i] + '"></i>' + esc(s.name) + ' ' + fmt1.format(s.share) + '%</span>';
    }).join('');
    return '<h1>Economy</h1><p class="lede">GDP of 612 billion kavar in 2025, up 3.9% in real terms. ' +
      'GDP per capita is 72,700 kavar. The public deficit is 2.6% of GDP and public debt 48.7% of GDP.</p>' +
      '<div class="kpis">' +
      kpi('GDP 2025', '612 bn KVR', '+3.9% real growth') +
      kpi('GDP per capita', '72,700 KVR', '2025') +
      kpi('Exports', '148.6 bn KVR', 'trade surplus +7.4 bn') +
      kpi('Public debt', '48.7% of GDP', 'deficit 2.6% of GDP') +
      '</div>' +
      '<div class="grid2">' +
      '<div class="card"><h3>GDP by sector, 2025</h3><div class="sub">Share of total output</div>' +
      donut(K.sectors.map(function (s, i) { return { share: s.share, color: colors[i] }; })) +
      '<div class="legend">' + legend + '</div>' +
      '<table style="margin-top:10px"><tr><th>Sector</th><th class="num">Share</th><th class="num">Value (bn KVR)</th></tr>' + secRows + '</table></div>' +
      '<div class="card"><h3>Real GDP growth</h3><div class="sub">% change per year, 2016–2025</div>' +
      barChart(K.gdpGrowthYears, K.gdpGrowth) +
      '<p>Growth dipped to −3.5% in 2020, then rebounded to 7.8% in 2022 as trade and services recovered.</p></div>' +
      '</div>' +
      '<div class="card"><h3>Trade in goods and services</h3><div class="sub">Billion kavar</div>' +
      lineChart(K.tradeYears, [
        { values: K.exports, color: '#0e6b6b' },
        { values: K.imports, color: '#b23b2e' }
      ], { floor: 110 }) +
      '<div class="legend"><span><i style="background:#0e6b6b"></i>Exports</span><span><i style="background:#b23b2e"></i>Imports</span></div>' +
      '<table style="margin-top:12px"><tr><th>Year</th><th class="num">Exports</th><th class="num">Imports</th><th class="num">Balance</th></tr>' + tradeRows + '</table></div>';
  }

  function renderPrices(range) {
    var from = range === '2020' ? 2020 : range === '2022' ? 2022 : 2015;
    var idx = K.cpiYears.map(function (y, i) { return y >= from ? i : -1; }).filter(function (i) { return i >= 0; });
    var years = idx.map(function (i) { return K.cpiYears[i]; });
    var vals = idx.map(function (i) { return K.cpi[i]; });
    var basketRows = K.basket.map(function (b) {
      return '<tr><td>' + esc(b.item) + '</td><td class="num">' + fmt1.format(b.weight) + '%</td><td class="num">+' + fmt1.format(b.change) + '%</td></tr>';
    }).join('');
    return '<h1>Prices</h1><p class="lede">Consumer prices rose 2.7% in the year to October 2026, down from a peak of 6.8% in 2022. ' +
      'Food is the largest basket item at 24.5% of household spending.</p>' +
      '<div class="card"><h3>Consumer price inflation</h3><div class="sub">Annual change in the consumer price index, %</div>' +
      '<div class="controls"><label for="range-select">Show years</label><select id="range-select">' +
      '<option value="2015"' + (from === 2015 ? ' selected' : '') + '>2015–2025 (all)</option>' +
      '<option value="2020"' + (from === 2020 ? ' selected' : '') + '>2020–2025</option>' +
      '<option value="2022"' + (from === 2022 ? ' selected' : '') + '>2022–2025</option>' +
      '</select></div>' +
      lineChart(years, [{ values: vals, color: '#b23b2e' }], { showValues: true, floor: 0 }) + '</div>' +
      '<div class="card"><h3>What households buy — the CPI basket</h3><div class="sub">Weights and price change in the year to October 2026</div>' +
      '<table><tr><th>Item</th><th class="num">Weight in basket</th><th class="num">Price change</th></tr>' + basketRows +
      '<tr><td><strong>All items</strong></td><td class="num"><strong>100.0%</strong></td><td class="num"><strong>+2.7%</strong></td></tr></table></div>' +
      '<div class="note">The basket is re-weighted every January from the household spending survey. ' +
      'Communication prices barely moved (+0.4%) while food (+3.4%) pulled the headline rate up.</div>';
  }

  function renderLabour() {
    var ageRows = K.unempByAge.map(function (a) {
      return '<tr><td>' + a.group + ' years</td><td class="num">' + fmt1.format(a.rate) + '%</td></tr>';
    }).join('');
    var secRows = K.employmentBySector.map(function (s) {
      return '<tr><td>' + esc(s.sector) + '</td><td class="num">' + fmt.format(s.jobs) + '</td><td class="num">' + fmt1.format(s.jobs / 4460 * 100) + '%</td></tr>';
    }).join('');
    return '<h1>Labour</h1><p class="lede">4.72 million people in the labour force; 4.46 million employed and 255,000 unemployed. ' +
      'The unemployment rate is 5.4% — the lowest in a decade — but 12.8% for people aged 15–24.</p>' +
      '<div class="kpis">' +
      kpi('Labour force', '4.72m', '2025') +
      kpi('Employed', '4.46m', '94.6% of the labour force') +
      kpi('Unemployed', '255,000', 'rate 5.4%') +
      kpi('Youth unemployment', '12.8%', 'ages 15–24') +
      '</div>' +
      '<div class="grid2">' +
      '<div class="card"><h3>Unemployment rate, 2015–2025</h3><div class="sub">% of the labour force</div>' +
      lineChart(K.unempYears, [{ values: K.unemp, color: '#2f6fb2' }], { floor: 0 }) +
      '<p>The rate jumped to 8.9% in 2020 and has fallen every year since.</p></div>' +
      '<div class="card"><h3>Unemployment by age group, 2025</h3><div class="sub">% of the age group\'s labour force</div>' +
      barChart(K.unempByAge.map(function (a) { return a.group; }), K.unempByAge.map(function (a) { return a.rate; }), { color: '#2f6fb2' }) +
      '<table><tr><th>Age group</th><th class="num">Rate</th></tr>' + ageRows + '</table></div>' +
      '</div>' +
      '<div class="card"><h3>Employment by sector, 2025</h3><div class="sub">Thousands of jobs; services employ more than half of all workers</div>' +
      '<table><tr><th>Sector</th><th class="num">Jobs (000s)</th><th class="num">Share</th></tr>' + secRows + '</table></div>';
  }

  function renderRegions() {
    var cards = K.regions.map(function (r) {
      return '<div class="card region-card" data-region="' + r.id + '"><h3><a href="#/regions/' + r.id + '">' + esc(r.name) + '</a></h3>' +
        '<div class="sub">Capital: ' + esc(r.capital) + '</div>' +
        '<div class="statline"><span>Population</span><span>' + fmt.format(r.pop * 1000) + '</span></div>' +
        '<div class="statline"><span>GDP per capita</span><span>' + fmt.format(r.gdpPc) + ' KVR</span></div>' +
        '<div class="statline"><span>Unemployment</span><span>' + fmt1.format(r.unemp) + '%</span></div>' +
        '<div class="statline"><span>Median age</span><span>' + fmt1.format(r.medianAge) + '</span></div></div>';
    }).join('');
    return '<h1>Regions</h1><p class="lede">Kavaria has eight regions. Meridia City holds 23.0% of the population; ' +
      'Highland is the largest by area (9,120 km²) and the oldest, with a median age of 41.3. Click any region for its full page.</p>' +
      '<div class="grid3">' + cards + '</div>';
  }

  function renderRegionDetail(id) {
    var r = K.regions.filter(function (x) { return x.id === id; })[0];
    if (!r) return '<h1>Region not found</h1><p>No region with that name exists. <a href="#/regions">Back to all regions</a>.</p>';
    var others = K.regions.filter(function (x) { return x.id !== id; }).map(function (x) {
      return '<li><a href="#/regions/' + x.id + '">' + esc(x.name) + '</a></li>';
    }).join('');
    return '<p><a href="#/regions">&laquo; All regions</a></p>' +
      '<h1>' + esc(r.name) + '</h1><p class="lede">Capital ' + esc(r.capital) + ' · ' + fmt.format(r.area) + ' km² · ' +
      fmt.format(r.pop * 1000) + ' people (' + fmt1.format(r.pop / 8420 * 100) + '% of Kavaria).</p>' +
      '<div class="kpis">' +
      kpi('Population', fmt.format(r.pop) + 'k', fmt1.format(r.pop / 8420 * 100) + '% of Kavaria') +
      kpi('GDP per capita', fmt.format(r.gdpPc) + ' KVR', 'national average 72,700') +
      kpi('Unemployment', fmt1.format(r.unemp) + '%', 'national average 5.4%') +
      kpi('Median age', fmt1.format(r.medianAge), 'national median 39.1') +
      '</div>' +
      '<div class="grid2"><div class="card"><h3>At a glance</h3>' + regionDetailHtml(r).replace(/<p style="margin-top:12px">.*<\/p>/, '') + '</div>' +
      '<div class="card"><h3>Other regions</h3><ul>' + others + '</ul>' +
      '<p>Population density here is ' + fmt.format(Math.round(r.pop * 1000 / r.area)) + ' people per km².</p></div></div>';
  }

  function renderAbout() {
    var cal = K.releases.map(function (r) {
      return '<tr><td>' + esc(r.date) + '</td><td>' + esc(r.title) + '</td><td>' + esc(r.section) + '</td></tr>';
    }).join('');
    return '<h1>About the Office</h1><p class="lede">The National Statistics Office of Kavaria publishes the country\'s official statistics: ' +
      'population, national accounts, prices, labour and regional data — free for everyone, in one place.</p>' +
      '<div class="card"><h3>What we do</h3><p>We run the census, the labour force survey and the household spending survey, ' +
      'compile the national accounts, and publish every release on the date announced in the calendar below. ' +
      'Our figures are used by the government, businesses, researchers and the public.</p>' +
      '<h3>Methodology in brief</h3><p>Population figures are 1 January estimates from the civil register, ' +
      'adjusted by the 2024 census. GDP follows the national accounts framework: output is valued at market prices ' +
      'and growth is shown in real terms. The consumer price index tracks a fixed basket of goods and services, ' +
      're-weighted each January. Unemployment follows the labour force survey definition: people without work who are ' +
      'available to start within two weeks and have looked for work in the last four.</p>' +
      '<h3>About these figures</h3><p>Kavaria is a fictional country created for this site, and every figure here is ' +
      'part of the site\'s own invented dataset. The numbers are internally consistent across pages — the same ' +
      'population, GDP and unemployment figures appear in the tables, charts and headline cards.</p></div>' +
      '<div class="card"><h3>Release calendar</h3><table><tr><th>Date</th><th>Release</th><th>Section</th></tr>' + cal + '</table></div>' +
      '<div class="grid2"><div class="card"><h3>People &amp; society, 2025</h3>' +
      '<div class="statline"><span>Life expectancy</span><span>78.9 years</span></div>' +
      '<div class="statline"><span>Life expectancy, men / women</span><span>76.4 / 81.5</span></div>' +
      '<div class="statline"><span>Infant mortality</span><span>4.2 per 1,000 births</span></div>' +
      '<div class="statline"><span>Adult literacy</span><span>98.7%</span></div>' +
      '<div class="statline"><span>Primary school enrolment</span><span>99.1%</span></div>' +
      '<div class="statline"><span>Tertiary enrolment</span><span>54.2%</span></div></div>' +
      '<div class="card"><h3>Energy &amp; government, 2025</h3>' +
      '<div class="statline"><span>Electricity generated</span><span>28.4 TWh</span></div>' +
      '<div class="statline"><span>Renewable share of electricity</span><span>41.3%</span></div>' +
      '<div class="statline"><span>Government revenue</span><span>31.2% of GDP</span></div>' +
      '<div class="statline"><span>Government spending</span><span>33.8% of GDP</span></div>' +
      '<div class="statline"><span>Public debt</span><span>48.7% of GDP</span></div></div></div>';
  }

  function route() {
    window.__shotReady = false;
    var hash = location.hash || '#/';
    var parts = hash.replace(/^#\//, '').split('/');
    var page = parts[0] || '';
    var html;
    if (page === '') html = renderHome();
    else if (page === 'population') html = renderPopulation();
    else if (page === 'economy') html = renderEconomy();
    else if (page === 'prices') html = renderPrices('2015');
    else if (page === 'labour') html = renderLabour();
    else if (page === 'regions' && parts[1]) html = renderRegionDetail(parts[1]);
    else if (page === 'regions') html = renderRegions();
    else if (page === 'about') html = renderAbout();
    else html = '<h1>Page not found</h1><p>That section does not exist. <a href="#/">Back to the home page</a>.</p>';
    view.innerHTML = html;
    document.querySelectorAll('.mainnav a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-nav') === (page || 'home'));
    });
    wireControls();
    window.scrollTo(0, 0);
    setTimeout(function () { window.__shotReady = true; }, 50);
  }

  function wireControls() {
    var sel = document.getElementById('region-select');
    if (sel) {
      var detail = document.getElementById('region-detail');
      var show = function () {
        var r = K.regions.filter(function (x) { return x.id === sel.value; })[0];
        detail.innerHTML = regionDetailHtml(r);
      };
      sel.addEventListener('change', show);
      show();
    }
    var range = document.getElementById('range-select');
    if (range) {
      range.addEventListener('change', function () {
        // Re-render only this page's chart block with the chosen range.
        var keep = range.value;
        view.innerHTML = renderPrices(keep);
        wireControls();
        window.__shotReady = true;
      });
    }
    document.querySelectorAll('#region-table th button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-sort');
        if (sortState.key === key) sortState.dir = -sortState.dir;
        else { sortState.key = key; sortState.dir = key === 'name' ? 1 : -1; }
        var body = document.getElementById('region-tbody');
        if (key === 'name') {
          var rows = K.regions.slice().sort(function (a, b) { return a.name.localeCompare(b.name) * sortState.dir; });
          body.innerHTML = rows.map(function (r) {
            return '<tr><td><a href="#/regions/' + r.id + '">' + esc(r.name) + '</a></td>' +
              '<td class="num">' + fmt.format(r.pop) + '</td><td class="num">' + fmt.format(r.area) + '</td>' +
              '<td class="num">' + fmt.format(r.gdpPc) + '</td><td class="num">' + fmt1.format(r.unemp) + '%</td>' +
              '<td class="num">' + fmt1.format(r.medianAge) + '</td></tr>';
          }).join('');
        } else {
          body.innerHTML = regionRows(key, sortState.dir);
        }
      });
    });
    document.querySelectorAll('.region-card').forEach(function (card) {
      card.addEventListener('click', function (e) {
        if (e.target.tagName !== 'A') location.hash = '#/regions/' + card.getAttribute('data-region');
      });
    });
  }

  window.addEventListener('hashchange', route);
  route();
})();
