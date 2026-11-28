// app.js — routing and views for Atlas Stats.
// One job: turn NS_DATA into pages. A tiny hash router swaps four views
// into <main id="view">: rankings, compare, one country, and charts.
// All figures come from data.js; charts are painted by charts.js.
(function () {
  'use strict';

  var DATA = window.NS_DATA;
  var ALL = DATA.countries;
  var viewEl = document.getElementById('view');
  var footerEl = document.getElementById('site-footer');

  /* ---------- derived values and formatting ---------- */

  function density(c) { return (c.pop * 1e6) / c.area; }

  var METRICS = {
    pop:          { label: 'Population',     get: function (c) { return c.pop; },          format: fmtPop },
    gdp:          { label: 'GDP',            get: function (c) { return c.gdp; },          format: fmtMoney },
    gdpPerCapita: { label: 'GDP per capita', get: function (c) { return c.gdpPerCapita; }, format: fmtPerCapita },
    life:         { label: 'Life expectancy', get: function (c) { return c.life; },        format: fmtLife },
    area:         { label: 'Land area',      get: function (c) { return c.area; },         format: fmtArea },
    density:      { label: 'Density',        get: density,                                 format: fmtDensity }
  };
  var METRIC_KEYS = ['pop', 'gdp', 'gdpPerCapita', 'life', 'area', 'density'];

  function fmtInt(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function fmtPop(m) {
    return m >= 1000 ? (m / 1000).toFixed(2) + ' B' : m.toFixed(1) + ' M';
  }
  function fmtMoney(b) {
    return b >= 1000 ? '$' + (b / 1000).toFixed(2) + ' T' : '$' + fmtInt(b) + ' B';
  }
  function fmtPerCapita(v) { return '$' + fmtInt(v); }
  function fmtLife(v) { return v.toFixed(1) + ' yrs'; }
  function fmtArea(v) { return fmtInt(v) + ' km²'; }
  function fmtDensity(v) { return fmtInt(v) + ' /km²'; }
  function fmtPct(x) { return (x * 100).toFixed(1) + '%'; }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function byName(name) {
    for (var i = 0; i < ALL.length; i++) if (ALL[i].name === name) return ALL[i];
    return null;
  }
  function sortedBy(key, desc) {
    var get = METRICS[key].get;
    return ALL.slice().sort(function (a, b) {
      var d = get(a) - get(b);
      return desc ? -d : d;
    });
  }
  function rankOf(name, key) {
    var list = sortedBy(key, true);
    for (var i = 0; i < list.length; i++) if (list[i].name === name) return i + 1;
    return 0;
  }
  function totalOf(key) {
    return ALL.reduce(function (s, c) { return s + METRICS[key].get(c); }, 0);
  }
  function sourceCaption(key) {
    var m = DATA.meta.metricYears[key];
    return m ? m.label + ' · ' + m.source + ', ' + m.year + '. Rounded approximations.' : '';
  }
  function countryHash(name) { return '#/country/' + encodeURIComponent(name); }

  /* ---------- shared chrome ---------- */

  function setActiveNav(route) {
    var links = document.querySelectorAll('[data-nav]');
    for (var i = 0; i < links.length; i++) {
      links[i].classList.toggle('active', links[i].getAttribute('data-nav') === route);
    }
  }

  function renderFooter() {
    footerEl.innerHTML =
      '<p>' + esc(DATA.meta.about) + '</p>' +
      '<p>' + esc(DATA.meta.sourceLine) + '</p>' +
      '<p>Atlas Stats is a self-contained page: no accounts, no tracking, works fully offline.</p>';
  }

  /* ---------- rankings view ---------- */

  var rankState = { q: '', region: 'All', sortKey: 'pop', sortDir: -1 };
  var REGIONS = ['All'];
  ALL.forEach(function (c) { if (REGIONS.indexOf(c.region) === -1) REGIONS.push(c.region); });

  function renderRankings() {
    var top10 = sortedBy('pop', true).slice(0, 10);
    var avgLife = totalOf('life') / ALL.length;

    viewEl.innerHTML =
      '<div class="rk">' +
      '<h1 class="view-title">National statistics, at a glance.</h1>' +
      '<p class="view-sub">The 30 most populous countries ranked and compared — population, economy, health and land, in one place.</p>' +
      '<div class="hero-grid">' +
        '<section class="card">' +
          '<div class="card-head"><h2 class="card-title">Population — Top 10</h2>' +
          '<p class="card-sub">Millions of people, ' + DATA.meta.metricYears.pop.year + '</p></div>' +
          '<canvas id="rankChart" class="chart chart-strip"></canvas>' +
          '<p class="caption">' + esc(sourceCaption('pop')) + '</p>' +
        '</section>' +
        '<div class="mini-tiles">' +
          '<div class="mini-tile"><div class="t-num num">30</div><div class="t-cap">countries tracked</div><div class="t-note">of ~195 countries worldwide</div></div>' +
          '<div class="mini-tile"><div class="t-num num">' + fmtPop(totalOf('pop')) + '</div><div class="t-cap">people combined</div><div class="t-note">of ~8.1 B people on Earth</div></div>' +
          '<div class="mini-tile"><div class="t-num num">' + fmtMoney(totalOf('gdp')) + '</div><div class="t-cap">combined GDP</div><div class="t-note">of ~$110 T world GDP</div></div>' +
          '<div class="mini-tile"><div class="t-num num">' + avgLife.toFixed(1) + ' yrs</div><div class="t-cap">average life expectancy</div><div class="t-note">Japan highest, at 84.0 yrs</div></div>' +
        '</div>' +
      '</div>' +
      '<div class="controls">' +
        '<input id="rankSearch" class="search" type="search" placeholder="Search country or capital" value="' + esc(rankState.q) + '" aria-label="Search country or capital">' +
        '<div class="chips" id="rankChips">' +
          REGIONS.map(function (r) {
            return '<button class="chip' + (rankState.region === r ? ' active' : '') + '" data-region="' + esc(r) + '">' + esc(r) + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<section class="card table-card"><table class="rank" id="rankTable"></table>' +
      '<p class="caption" id="rankCount"></p></section>' +
      '</div>';

    requestAnimationFrame(function () {
      var canvas = document.getElementById('rankChart');
      if (canvas) {
        window.NSCharts.barChart(canvas, top10.map(function (c) {
          return { label: c.name, value: c.pop };
        }), { format: function (v) { return fmtPop(v); }, labelWidth: 96 });
      }
    });

    document.getElementById('rankSearch').addEventListener('input', function (e) {
      rankState.q = e.target.value;
      updateRankTable();
    });
    document.getElementById('rankChips').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-region]');
      if (!btn) return;
      rankState.region = btn.getAttribute('data-region');
      var chips = this.querySelectorAll('.chip');
      for (var i = 0; i < chips.length; i++) chips[i].classList.toggle('active', chips[i] === btn);
      updateRankTable();
    });

    updateRankTable();
  }

  function updateRankTable() {
    var table = document.getElementById('rankTable');
    if (!table) return;
    var q = rankState.q.trim().toLowerCase();
    var rows = ALL.filter(function (c) {
      if (rankState.region !== 'All' && c.region !== rankState.region) return false;
      if (q && c.name.toLowerCase().indexOf(q) === -1 && c.capital.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    var key = rankState.sortKey;
    rows.sort(function (a, b) {
      var d = key === 'name' ? a.name.localeCompare(b.name) : METRICS[key].get(a) - METRICS[key].get(b);
      return rankState.sortDir * d;
    });

    function th(label, k, cls) {
      var active = rankState.sortKey === k;
      // SF-Symbols-style chevron (stroked, round caps) — points down for
      // descending, up for ascending; only the sorted column carries one.
      var chev = rankState.sortDir === -1
        ? '<svg viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="M1.2 1.2 5 4.8 8.8 1.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
        : '<svg viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="M1.2 4.8 5 1.2 8.8 4.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      var arrow = active ? ' <span class="arrow">' + chev + '</span>' : '';
      return '<th class="sortable' + (active ? ' sorted' : '') + ' ' + (cls || '') + '" data-sort="' + k + '">' + label + arrow + '</th>';
    }
    var head = '<thead><tr><th>#</th>' + th('Country', 'name', 'l') + '<th class="l">Capital</th>' +
      th('Population', 'pop') + th('GDP', 'gdp') + th('Per capita', 'gdpPerCapita') +
      th('Life exp.', 'life') + th('Density', 'density') + '</tr></thead>';

    var body = rows.map(function (c) {
      var place = rankOf(c.name, 'pop');
      return '<tr data-country="' + esc(c.name) + '">' +
        '<td><span class="rank-badge' + (place <= 3 ? ' r' + place : '') + '">' + place + '</span></td>' +
        '<td class="l country-name">' + esc(c.name) + '</td>' +
        '<td class="l capital">' + esc(c.capital) + '</td>' +
        '<td class="num">' + fmtPop(c.pop) + '</td>' +
        '<td class="num">' + fmtMoney(c.gdp) + '</td>' +
        '<td class="num">' + fmtPerCapita(c.gdpPerCapita) + '</td>' +
        '<td class="num">' + fmtLife(c.life) + '</td>' +
        '<td class="num">' + fmtDensity(density(c)) + '</td></tr>';
    }).join('');

    table.innerHTML = head + '<tbody>' + (body || '<tr><td colspan="8" class="l">No country matches that search.</td></tr>') + '</tbody>';
    document.getElementById('rankCount').textContent =
      rows.length + ' of 30 countries · ranked by population · ' + DATA.meta.metricYears.pop.source + ', ' + DATA.meta.metricYears.pop.year;

    table.querySelector('thead').addEventListener('click', function (e) {
      var cell = e.target.closest('[data-sort]');
      if (!cell) return;
      var k = cell.getAttribute('data-sort');
      if (rankState.sortKey === k) rankState.sortDir *= -1;
      else { rankState.sortKey = k; rankState.sortDir = k === 'name' ? 1 : -1; }
      updateRankTable();
    });
    table.querySelector('tbody').addEventListener('click', function (e) {
      var tr = e.target.closest('[data-country]');
      if (tr) location.hash = countryHash(tr.getAttribute('data-country'));
    });
  }

  /* ---------- compare view ---------- */

  var cmpState = { a: 'United States', b: 'China' };

  function countryOptions(selected) {
    return sortedBy('pop', true).map(function (c) {
      return '<option value="' + esc(c.name) + '"' + (c.name === selected ? ' selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');
  }

  function renderCompare() {
    var a = byName(cmpState.a) || ALL[0];
    var b = byName(cmpState.b) || ALL[1];
    var sameNote = a.name === b.name
      ? '<p class="caption" style="margin:-8px 0 16px">Same country on both sides — pick a different one to see a real comparison.</p>'
      : '';

    var rowsHtml = METRIC_KEYS.map(function (key) {
      var m = METRICS[key];
      var va = m.get(a), vb = m.get(b);
      var winA = va > vb, winB = vb > va;
      var gap;
      if (va === vb) gap = 'even';
      else {
        var hi = Math.max(va, vb), lo = Math.min(va, vb);
        gap = (winA ? a.name : b.name) + ' +' + ((hi - lo) / lo * 100).toFixed(0) + '%';
      }
      return '<div class="cmp-row">' +
        '<div class="side num">' + (winA ? '<span class="win-dot"></span>' : '') + '<span class="' + (winA ? 'win' : '') + '">' + m.format(va) + '</span></div>' +
        '<div class="metric"><div class="m-name">' + m.label + '</div><div class="m-gap">' + esc(gap) + '</div></div>' +
        '<div class="side right num"><span class="' + (winB ? 'win' : '') + '">' + m.format(vb) + '</span>' + (winB ? '<span class="win-dot"></span>' : '') + '</div>' +
      '</div>';
    }).join('');

    function shareRow(label, key) {
      var m = METRICS[key];
      var va = m.get(a), vb = m.get(b), sum = va + vb;
      var pa = (va / sum) * 100;
      return '<div class="share-row"><div class="s-head"><span>' + label + '</span>' +
        '<span class="s-val num">' + fmtPct(va / sum) + ' · ' + fmtPct(vb / sum) + '</span></div>' +
        '<div class="sharebar"><span class="seg-a" style="width:' + pa + '%"></span><span class="seg-b" style="width:' + (100 - pa) + '%"></span></div></div>';
    }

    viewEl.innerHTML =
      '<h1 class="view-title">Compare two countries.</h1>' +
      '<p class="view-sub">Pick any two of the 30 and see them side by side — the larger figure is marked in blue.</p>' +
      '<div class="versus">' +
        '<select id="cmpA" class="picker" aria-label="First country">' + countryOptions(a.name) + '</select>' +
        '<div class="vs-badge">VS</div>' +
        '<select id="cmpB" class="picker" aria-label="Second country">' + countryOptions(b.name) + '</select>' +
      '</div>' +
      sameNote +
      '<section class="card">' + rowsHtml +
        '<div class="share-block"><div class="share-head"><h2 class="card-title">Share of the pair</h2>' +
          '<div class="share-key"><span><span class="dot seg-a"></span>' + esc(a.name) + '</span>' +
          '<span><span class="dot seg-b"></span>' + esc(b.name) + '</span></div></div>' +
          shareRow('Population', 'pop') + shareRow('GDP', 'gdp') +
          '<p class="caption">' + esc(sourceCaption('gdp')) + '</p></div></section>';

    document.getElementById('cmpA').addEventListener('change', function (e) { cmpState.a = e.target.value; renderCompare(); });
    document.getElementById('cmpB').addEventListener('change', function (e) { cmpState.b = e.target.value; renderCompare(); });
  }

  /* ---------- country view ---------- */

  function renderCountry(name) {
    var c = byName(name) || byName('India');
    var popOrder = sortedBy('pop', true);
    var idx = 0;
    popOrder.forEach(function (x, i) { if (x.name === c.name) idx = i; });
    var prev = popOrder[idx - 1], next = popOrder[idx + 1];
    var totPop = totalOf('pop'), totGdp = totalOf('gdp');

    function tile(value, cap, key) {
      return '<div class="tile"><div class="t-num num">' + value + '</div><div class="t-cap">' + cap + '</div>' +
        '<div class="t-note">Rank #' + rankOf(c.name, key) + ' of 30</div></div>';
    }
    var chips = METRIC_KEYS.map(function (key) {
      var place = rankOf(c.name, key);
      var pct = ((ALL.length - place + 1) / ALL.length) * 100;
      return '<div class="rank-chip"><div class="rc-place num">#' + place + ' <small>of 30</small></div>' +
        '<div class="rc-name">' + METRICS[key].label + ' — ' + METRICS[key].format(METRICS[key].get(c)) + '</div>' +
        '<div class="rank-track"><span style="width:' + pct + '%"></span></div></div>';
    }).join('');

    function shareRow(label, value, total, formatted) {
      var p = (value / total) * 100;
      return '<div class="share-row"><div class="s-head"><span>' + label + '</span><span class="s-val num">' + formatted + ' · ' + p.toFixed(1) + '%</span></div>' +
        '<div class="sharebar"><span class="seg-a" style="width:' + Math.max(p, 1.5) + '%"></span><span class="seg-rest" style="width:' + (100 - Math.max(p, 1.5)) + '%"></span></div></div>';
    }

    viewEl.innerHTML =
      '<h1 class="view-title">' + esc(c.name) + '</h1>' +
      '<p class="view-sub">' + esc(c.capital) + ' · ' + esc(c.region) + ' · #' + (idx + 1) + ' of the 30 most populous countries on Earth.</p>' +
      '<div class="tiles">' +
        tile(fmtPop(c.pop), 'Population', 'pop') +
        tile(fmtMoney(c.gdp), 'GDP (nominal)', 'gdp') +
        tile(fmtPerCapita(c.gdpPerCapita), 'GDP per capita', 'gdpPerCapita') +
        tile(fmtLife(c.life), 'Life expectancy', 'life') +
      '</div>' +
      '<section class="card"><h2 class="card-title">Population, 2000–2024</h2>' +
        '<p class="card-sub">Millions of people at five-year steps</p>' +
        '<canvas id="trendChart" class="chart chart-trend"></canvas>' +
        '<p class="caption">' + esc(sourceCaption('pop')) + '</p></section>' +
      '<section class="card"><h2 class="card-title">Standing among the 30</h2>' +
        '<p class="card-sub">Where ' + esc(c.name) + ' places on every measure in this dataset.</p>' +
        '<div class="rank-chips">' + chips + '</div></section>' +
      '<section class="card"><h2 class="card-title">Share of the 30-country totals</h2>' +
        '<p class="card-sub">The slice of the combined figures that is ' + esc(c.name) + ' alone.</p>' +
        shareRow('Population', c.pop, totPop, fmtPop(c.pop)) +
        shareRow('GDP', c.gdp, totGdp, fmtMoney(c.gdp)) +
      '</section>' +
      '<div class="prevnext">' +
        (prev ? '<a class="btn ghost" href="' + countryHash(prev.name) + '">← ' + esc(prev.name) + '</a>' : '<span></span>') +
        '<button class="btn" id="cmpThis">Compare ' + esc(c.name) + '</button>' +
        (next ? '<a class="btn ghost" href="' + countryHash(next.name) + '">' + esc(next.name) + ' →</a>' : '<span></span>') +
      '</div>';

    requestAnimationFrame(function () {
      var canvas = document.getElementById('trendChart');
      if (canvas) {
        window.NSCharts.lineChart(canvas, c.hist.map(function (v, i) {
          return { x: String(DATA.meta.histYears[i]), y: v };
        }), { format: function (v) { return fmtPop(v); } });
      }
    });

    document.getElementById('cmpThis').addEventListener('click', function () {
      cmpState.a = c.name;
      cmpState.b = (next || prev).name;
      location.hash = '#/compare';
    });
  }

  /* ---------- charts view ---------- */

  var chartMetric = 'pop';

  function renderCharts() {
    var m = METRICS[chartMetric];
    var top10 = sortedBy(chartMetric, true).slice(0, 10);
    var full = sortedBy(chartMetric, true);

    viewEl.innerHTML =
      '<h1 class="view-title">Charts.</h1>' +
      '<p class="view-sub">The top 10 of the 30 on one measure at a time — switch the measure, the chart and the full table follow.</p>' +
      '<div class="chips" id="metricChips" style="margin-bottom:16px">' +
        METRIC_KEYS.map(function (k) {
          return '<button class="chip' + (k === chartMetric ? ' active' : '') + '" data-metric="' + k + '">' + METRICS[k].label + '</button>';
        }).join('') +
      '</div>' +
      '<section class="card"><h2 class="card-title">' + m.label + ' — Top 10</h2>' +
        '<p class="card-sub">Out of the 30 most populous countries</p>' +
        '<canvas id="bigChart" class="chart chart-main"></canvas>' +
        '<p class="caption">' + esc(sourceCaption(chartMetric)) + '</p></section>' +
      '<section class="card table-card"><table class="rank"><thead><tr><th>#</th><th class="l">Country</th><th>' + m.label + '</th></tr></thead><tbody>' +
        full.map(function (c, i) {
          return '<tr data-country="' + esc(c.name) + '"><td><span class="rank-badge' + (i < 3 ? ' r' + (i + 1) : '') + '">' + (i + 1) + '</span></td>' +
            '<td class="l country-name">' + esc(c.name) + '</td><td class="num">' + m.format(m.get(c)) + '</td></tr>';
        }).join('') +
      '</tbody></table></section>';

    requestAnimationFrame(function () {
      var canvas = document.getElementById('bigChart');
      if (canvas) {
        window.NSCharts.barChart(canvas, top10.map(function (c) {
          return { label: c.name, value: m.get(c) };
        }), { format: m.format, labelWidth: 108 });
      }
    });

    document.getElementById('metricChips').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-metric]');
      if (!btn) return;
      chartMetric = btn.getAttribute('data-metric');
      renderCharts();
    });
    viewEl.querySelector('tbody').addEventListener('click', function (e) {
      var tr = e.target.closest('[data-country]');
      if (tr) location.hash = countryHash(tr.getAttribute('data-country'));
    });
  }

  /* ---------- router ---------- */

  function route() {
    var parts = (location.hash || '#/rankings').replace(/^#\//, '').split('/');
    var name = parts[0];
    if (name === 'compare') { setActiveNav('compare'); renderCompare(); }
    else if (name === 'country') { setActiveNav('country'); renderCountry(decodeURIComponent(parts[1] || 'India')); }
    else if (name === 'charts') { setActiveNav('charts'); renderCharts(); }
    else { setActiveNav('rankings'); renderRankings(); }
    window.scrollTo(0, 0);
  }

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(route, 200);
  });
  window.addEventListener('hashchange', route);

  renderFooter();
  route();
})();
