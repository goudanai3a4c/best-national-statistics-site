// charts.js — the drawing layer for Atlas Stats.
// One job: paint charts onto <canvas> elements. It knows nothing about
// countries; callers pass plain {label, value} items or {x, y} points.
//
// Style follows the page: near-invisible grid lines, small grey labels,
// Apple blue bars with rounded ends, tabular numbers.
window.NSCharts = (function () {
  var INK = '#1d1d1f';
  var GREY = '#6e6e73';
  var FAINT = '#86868b';
  var GRID = 'rgba(0, 0, 0, 0.06)';
  var BLUE = '#0071e3';
  var FONT = '11px -apple-system, "SF Pro Text", Inter, "Helvetica Neue", Arial, sans-serif';
  var FONT_VALUE = '600 11px -apple-system, "SF Pro Text", Inter, "Helvetica Neue", Arial, sans-serif';

  // Size the canvas for the display's pixel ratio and return a context
  // already scaled so callers draw in CSS pixels.
  function prepare(canvas) {
    var dpr = window.devicePixelRatio || 1;
    var w = canvas.clientWidth;
    var h = canvas.clientHeight;
    if (!w || !h) return null;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.font = FONT;
    ctx.textBaseline = 'middle';
    return { ctx: ctx, w: w, h: h };
  }

  function roundBarPath(ctx, x, y, w, h, r) {
    r = Math.min(r, h / 2, w);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
  }

  // Horizontal bars: label on the left, bar in the middle, value at the end.
  // items: [{label, value, color?}] — drawn in the order given.
  function barChart(canvas, items, opts) {
    opts = opts || {};
    var box = prepare(canvas);
    if (!box || !items.length) return;
    var ctx = box.ctx;
    var format = opts.format || function (v) { return String(v); };
    var labelW = opts.labelWidth || 92;
    var valueW = 64;
    var top = 6, bottom = 6;
    var plotW = box.w - labelW - valueW;
    var max = opts.max || Math.max.apply(null, items.map(function (i) { return i.value; }));
    var rowH = (box.h - top - bottom) / items.length;
    var barH = Math.min(18, rowH * 0.58);

    items.forEach(function (item, i) {
      var cy = top + rowH * i + rowH / 2;
      // label
      ctx.fillStyle = GREY;
      ctx.textAlign = 'right';
      ctx.font = FONT;
      ctx.fillText(item.label, labelW - 10, cy, labelW - 14);
      // track
      ctx.fillStyle = 'rgba(0, 0, 0, 0.045)';
      roundBarPath(ctx, labelW, cy - barH / 2, plotW, barH, barH / 2);
      ctx.fill();
      // bar
      var bw = Math.max(3, (item.value / max) * plotW);
      ctx.fillStyle = item.color || opts.color || BLUE;
      roundBarPath(ctx, labelW, cy - barH / 2, bw, barH, barH / 2);
      ctx.fill();
      // value
      ctx.fillStyle = INK;
      ctx.textAlign = 'left';
      ctx.font = FONT_VALUE;
      ctx.fillText(format(item.value), labelW + bw + 8, cy, valueW + 40);
    });
  }

  // A single-series line over evenly spaced x labels (years).
  // points: [{x: '2000', y: 1057}, ...]
  function lineChart(canvas, points, opts) {
    opts = opts || {};
    var box = prepare(canvas);
    if (!box || points.length < 2) return;
    var ctx = box.ctx;
    var format = opts.format || function (v) { return String(v); };
    var padL = 8, padR = 14, padT = 16, padB = 22;
    var plotW = box.w - padL - padR;
    var plotH = box.h - padT - padB;
    var ys = points.map(function (p) { return p.y; });
    var min = Math.min.apply(null, ys);
    var max = Math.max.apply(null, ys);
    var span = (max - min) || 1;
    min -= span * 0.12;
    max += span * 0.18;

    function px(i) { return padL + (plotW * i) / (points.length - 1); }
    function py(v) { return padT + plotH - ((v - min) / (max - min)) * plotH; }

    // horizontal grid lines: min, mid, max
    ctx.strokeStyle = GRID;
    ctx.lineWidth = 1;
    ctx.fillStyle = FAINT;
    ctx.font = FONT;
    [min, (min + max) / 2, max].forEach(function (v) {
      var y = Math.round(py(v)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
    });

    // the curve, smoothed through midpoints; traced once, used for the
    // area fill under the line and for the line itself
    function tracePath() {
      ctx.beginPath();
      ctx.moveTo(px(0), py(points[0].y));
      for (var i = 1; i < points.length - 1; i++) {
        var xc = (px(i) + px(i + 1)) / 2;
        var yc = (py(points[i].y) + py(points[i + 1].y)) / 2;
        ctx.quadraticCurveTo(px(i), py(points[i].y), xc, yc);
      }
      ctx.lineTo(px(points.length - 1), py(points[points.length - 1].y));
    }

    // soft gradient wash under the curve, Apple-style: present, not loud
    tracePath();
    ctx.lineTo(px(points.length - 1), padT + plotH);
    ctx.lineTo(px(0), padT + plotH);
    ctx.closePath();
    var wash = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    var base = opts.color || BLUE;
    wash.addColorStop(0, 'rgba(0, 113, 227, 0.16)');
    wash.addColorStop(1, 'rgba(0, 113, 227, 0)');
    ctx.fillStyle = wash;
    ctx.fill();

    tracePath();
    ctx.strokeStyle = base;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    // points and labels; the latest point gets a larger ringed dot so the
    // eye lands on "where things stand now"
    points.forEach(function (p, i) {
      var isLast = i === points.length - 1;
      ctx.beginPath();
      ctx.arc(px(i), py(p.y), isLast ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = opts.color || BLUE;
      ctx.lineWidth = isLast ? 2.5 : 2;
      ctx.stroke();
      // year labels: keep the first and last inside the canvas edges
      ctx.fillStyle = FAINT;
      ctx.font = FONT;
      if (i === 0) { ctx.textAlign = 'left'; ctx.fillText(p.x, px(i) - 2, box.h - 10); }
      else if (i === points.length - 1) { ctx.textAlign = 'right'; ctx.fillText(p.x, px(i) + 2, box.h - 10); }
      else { ctx.textAlign = 'center'; ctx.fillText(p.x, px(i), box.h - 10); }
    });

    // first and last values, called out above their points
    ctx.fillStyle = INK;
    ctx.font = FONT_VALUE;
    ctx.textAlign = 'left';
    ctx.fillText(format(points[0].y), px(0), py(points[0].y) - 12);
    ctx.textAlign = 'right';
    ctx.fillText(format(points[points.length - 1].y), px(points.length - 1), py(points[points.length - 1].y) - 12);
  }

  return { barChart: barChart, lineChart: lineChart };
})();
