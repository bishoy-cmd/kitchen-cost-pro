/* =================== المرحلة 9: التحليلات =================== */
let anTab = 'sales', anBr = '';
const anPer = {k: 'month', from: '', to: ''};
const AN_DOW = () => [L('الأحد', 'Sun'), L('الاثنين', 'Mon'), L('الثلاثاء', 'Tue'), L('الأربعاء', 'Wed'), L('الخميس', 'Thu'), L('الجمعة', 'Fri'), L('السبت', 'Sat')];
const AN_PM = m => ({cash: L('كاش', 'Cash'), card: L('فيزا', 'Card'), instapay: L('إنستا باي', 'InstaPay'), wallet: L('محفظة', 'Wallet'), fawry: L('فوري', 'Fawry'), credit: L('رصيد', 'Credit')}[m] || m);
const anEmpty = () => `<tr><td colspan="9" style="color:var(--mu)">${t('no_data')}</td></tr>`;
let anSecs = [];
/* جدول تحليلي: cols = [{h, k, t:'s|m|n|p', bar:true}] — بيرسم شريط نسبي على العمود اللي عليه bar، وبيدعم التصدير */
function anSec(id, title, cols, rows, opt) {
  opt = opt || {};
  anSecs.push({id, title, cols, rows});
  const bc = cols.findIndex(c => c.bar); const mx = bc >= 0 ? Math.max(1, ...rows.map(r => Math.abs(fNum(r[cols[bc].k])))) : 1;
  const fmt = (c, v) => v == null || v === '' ? '—' : c.t === 'm' ? money(v) : c.t === 'p' ? pct(v) : c.t === 'n' ? nf(v) : esc(String(v));
  return `<div class="card tw" style="margin-bottom:12px"><div class="bar" style="margin-bottom:6px"><b style="flex:1">${title}</b>${rows.length ? exportBtns('an_' + id) : ''}</div>
    <table><thead><tr><th>#</th>${cols.map(c => `<th>${c.h}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr><td>${i + 1}</td>${cols.map((c, ci) => {
      const bar = ci === bc ? `<div style="height:5px;border-radius:3px;background:var(--pri,#0a7);opacity:.55;width:${Math.round(Math.abs(fNum(r[c.k])) / mx * 100)}%;margin-top:3px"></div>` : '';
      const col = opt.warn && opt.warn(c, r) ? ' style="color:var(--bad)"' : '';
      return `<td${col}>${fmt(c, r[c.k])}${bar}</td>`;
    }).join('')}</tr>`).join('') || anEmpty()}</tbody></table></div>`;
}
function anBindAll(d) {
  anSecs.forEach(s => bindExport('an_' + s.id, () => ({name: 'analytics-' + s.id, title: s.title + ' ' + d.from + ' → ' + d.to, head: s.cols.map(c => c.h),
    rows: s.rows.map(r => s.cols.map(c => c.t === 's' ? (r[c.k] == null ? '' : String(r[c.k])) : fNum(r[c.k])))})));
}
/* أعمدة بيانية بسيطة (CSS) لتوزيع الساعات/الأيام */
function anBars(title, pts) {
  const mx = Math.max(1, ...pts.map(p => p.v));
  return `<div class="card" style="margin-bottom:12px"><b>${title}</b><div style="display:flex;align-items:flex-end;gap:4px;height:130px;margin-top:10px;overflow-x:auto">${pts.map(p => `<div style="flex:1;min-width:22px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%" title="${esc(p.l)}: ${money(p.v)}">
    <div style="width:100%;background:var(--pri,#0a7);opacity:${p.v === mx && p.v > 0 ? 1 : .55};border-radius:4px 4px 0 0;height:${Math.round(p.v / mx * 100)}%;min-height:${p.v > 0 ? 2 : 0}px"></div><span style="font-size:11px;color:var(--mu)">${esc(p.l)}</span></div>`).join('')}</div></div>`;
}

/* ===== رسوم بيانية SVG خفيفة (من غير مكتبات) + تلميحات تفاعلية ===== */
const AN_COL = ['#0a9d78', '#e8a317', '#3b82f6', '#e5484d', '#8b5cf6', '#14b8a6', '#f97316', '#64748b', '#ec4899', '#84cc16'];
function anTipInit() {
  let tip = document.getElementById('anTip');
  if (!tip) { tip = document.createElement('div'); tip.id = 'anTip'; tip.style.cssText = 'position:fixed;z-index:9999;pointer-events:none;background:#111c;color:#fff;backdrop-filter:blur(4px);padding:6px 10px;border-radius:8px;font-size:12.5px;display:none;max-width:240px;box-shadow:0 4px 14px #0004'; document.body.appendChild(tip); }
  document.querySelectorAll('[data-tip]').forEach(el => {
    el.onmousemove = e => { tip.style.display = 'block'; tip.innerHTML = el.dataset.tip; const w = tip.offsetWidth; tip.style.left = Math.max(6, Math.min(innerWidth - w - 6, e.clientX + 12)) + 'px'; tip.style.top = (e.clientY + 14) + 'px'; };
    el.onmouseleave = () => { tip.style.display = 'none'; };
    el.ontouchstart = e => { const t0 = e.touches[0]; tip.style.display = 'block'; tip.innerHTML = el.dataset.tip; tip.style.left = Math.max(6, Math.min(innerWidth - 200, t0.clientX)) + 'px'; tip.style.top = (t0.clientY - 50) + 'px'; setTimeout(() => tip.style.display = 'none', 1800); };
  });
}
/* خط/مساحة: pts = [{l, v}] */
let anGid = 0;
function anLine(title, pts, opt) {
  opt = opt || {}; const fm = opt.count ? nf : money, gid = 'g' + (++anGid); const W = 640, H = 190, pl = 8, pr = 8, pt = 14, pb = 24;
  if (!pts.length) return `<div class="card" style="margin-bottom:12px"><b>${title}</b><div style="color:var(--mu);padding:20px 0">${t('no_data')}</div></div>`;
  const mx = Math.max(1, ...pts.map(p => p.v)), n = pts.length, step = n > 1 ? (W - pl - pr) / (n - 1) : 0;
  const X = i => n > 1 ? pl + i * step : W / 2, Y = v => pt + (H - pt - pb) * (1 - v / mx);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join(' ');
  const area = line + ` L${X(n - 1).toFixed(1)} ${H - pb} L${X(0).toFixed(1)} ${H - pb} Z`;
  const c = opt.color || AN_COL[0], lab = Math.max(1, Math.ceil(n / 8));
  const grid = [0.25, 0.5, 0.75, 1].map(f => `<line x1="${pl}" x2="${W - pr}" y1="${Y(mx * f).toFixed(1)}" y2="${Y(mx * f).toFixed(1)}" stroke="currentColor" opacity=".08"/>`).join('');
  return `<div class="card" style="margin-bottom:12px"><div class="bar" style="margin-bottom:4px"><b style="flex:1">${title}</b><span style="color:var(--mu);font-size:12px">${L('الأعلى', 'Peak')}: ${fm(mx)}</span></div>
    <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;color:var(--tx,#222)" preserveAspectRatio="none"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>${grid}
    <path d="${area}" fill="url(#${gid})"/><path d="${line}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
    ${pts.map((p, i) => `<g data-tip="<b>${esc(p.l)}</b><br>${fm(p.v)}${p.x ? '<br>' + esc(p.x) : ''}"><rect x="${(X(i) - Math.max(step / 2, 8)).toFixed(1)}" y="0" width="${Math.max(step, 16).toFixed(1)}" height="${H - pb}" fill="transparent"/><circle cx="${X(i).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="${n > 40 ? 0 : 3.2}" fill="${c}"/></g>`).join('')}
    ${pts.map((p, i) => i % lab === 0 ? `<text x="${X(i).toFixed(1)}" y="${H - 7}" font-size="10" text-anchor="middle" fill="currentColor" opacity=".55">${esc(String(p.l).slice(-5))}</text>` : '').join('')}</svg></div>`;
}
/* دونات: sl = [{l, v}] */
function anDonut(title, sl, opt) {
  opt = opt || {}; sl = sl.filter(x => fNum(x.v) > 0).slice(0, 8); const tot = sl.reduce((s, x) => s + fNum(x.v), 0);
  if (!tot) return `<div class="card" style="margin-bottom:12px"><b>${title}</b><div style="color:var(--mu);padding:20px 0">${t('no_data')}</div></div>`;
  let off = 0;
  const arcs = sl.map((x, i) => { const p = fNum(x.v) / tot * 100, a = `<circle r="15.9155" cx="21" cy="21" fill="none" stroke="${AN_COL[i % AN_COL.length]}" stroke-width="6" stroke-dasharray="${p.toFixed(2)} ${(100 - p).toFixed(2)}" stroke-dashoffset="${(25 - off).toFixed(2)}" data-tip="<b>${esc(x.l)}</b><br>${opt.count ? nf(x.v) : money(x.v)} · ${p.toFixed(1)}%" style="cursor:pointer;transition:stroke-width .15s" onmouseover="this.setAttribute('stroke-width',7.5)" onmouseout="this.setAttribute('stroke-width',6)"/>`; off += p; return a; }).join('');
  return `<div class="card" style="margin-bottom:12px"><b>${title}</b><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-top:8px">
    <svg viewBox="0 0 42 42" style="width:150px;height:150px;flex:none"><circle r="15.9155" cx="21" cy="21" fill="none" stroke="currentColor" opacity=".07" stroke-width="6"/>${arcs}<text x="21" y="22.4" font-size="4.6" font-weight="700" text-anchor="middle" fill="currentColor">${opt.count ? nf(tot) : (tot >= 1000 ? Math.round(tot / 100) / 10 + 'k' : Math.round(tot))}</text></svg>
    <div style="flex:1;min-width:140px;font-size:13px">${sl.map((x, i) => `<div style="display:flex;gap:6px;align-items:center;padding:2px 0"><i style="width:10px;height:10px;border-radius:3px;background:${AN_COL[i % AN_COL.length]};flex:none"></i><span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.l)}</span><b>${(fNum(x.v) / tot * 100).toFixed(0)}%</b></div>`).join('')}</div></div></div>`;
}
/* أعمدة أفقية للمقارنة: rows = [{l, v}] */
function anHBars(title, rows, opt) {
  opt = opt || {}; rows = rows.slice(0, 10); const mx = Math.max(1, ...rows.map(r => fNum(r.v)));
  return `<div class="card" style="margin-bottom:12px"><b>${title}</b><div style="margin-top:8px">${rows.map((r, i) => `<div data-tip="<b>${esc(r.l)}</b><br>${opt.count ? nf(r.v) : money(r.v)}" style="margin:6px 0;cursor:default"><div style="display:flex;justify-content:space-between;font-size:12.5px"><span>${esc(r.l)}</span><b>${opt.count ? nf(r.v) : money(r.v)}</b></div>
    <div style="height:9px;background:currentColor;opacity:.08;border-radius:5px;position:relative"></div><div style="height:9px;margin-top:-9px;border-radius:5px;background:${AN_COL[i % AN_COL.length]};width:${Math.max(2, fNum(r.v) / mx * 100).toFixed(1)}%;transition:width .5s"></div></div>`).join('') || `<div style="color:var(--mu)">${t('no_data')}</div>`}</div></div>`;
}
async function pageAnalytics() {
  anSecs = [];
  const tabs = [['sales', '🧾', L('المبيعات والكاشير', 'Sales & cashiers')], ['items', '🍽️', L('الأصناف المباعة', 'Menu items')]];
  if (has('costs.view')) tabs.push(['ops', '📦', L('مشتريات وهدر وإنتاج', 'Purchases, waste, production')]);
  if (has('page.catering') && has('catering.cost')) tabs.push(['cat', '🎉', L('الكيترينج', 'Catering')]);
  if (has('audit.view')) tabs.push(['staff', '👥', L('نشاط الموظفين', 'Staff activity')]);
  if (!tabs.some(x => x[0] === anTab)) anTab = tabs[0][0];
  $('#content').innerHTML = `<div class="bar"><h1>📊 ${L('التحليلات', 'Analytics')}</h1></div>${tabsHtml(tabs, anTab)}
    <div class="bar"><select id="anB" style="max-width:200px"><option value="">${L('كل الفروع', 'All branches')}</option>${myBrs().map(b => `<option value="${b.id}" ${anBr === b.id ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}</select>${periodSel(anPer, 'ap')}</div><div id="anBody"><div class="card">…</div></div>`;
  document.querySelectorAll('[data-ft]').forEach(b => b.onclick = () => { anTab = b.dataset.ft; pageAnalytics(); });
  $('#anB').onchange = e => { anBr = e.target.value; pageAnalytics(); }; bindPer(anPer, 'ap', pageAnalytics);
  const d = perDates(anPer), a = {p_from: d.from, p_to: d.to, p_branch: anBr || null}, body = $('#anBody');
  const bad = 'var(--bad)', ok = 'var(--ok)';
  if (anTab === 'sales') {
    const r = await fget('an_sales', a); if (!r) return body.innerHTML = '';
    const k = r.kpi || {}, cs = r.by_cashier || [], top = cs[0];
    const hrs = (r.by_hour || []).slice().sort((x, y) => fNum(y.total) - fNum(x.total))[0];
    const dows = AN_DOW();
    const dowPts = dows.map((l, i) => ({l, v: fNum((r.by_dow || []).find(x => x.dow === i)?.total)}));
    const hourPts = Array.from({length: 24}, (_, h) => ({l: String(h), v: fNum((r.by_hour || []).find(x => x.hour === h)?.total)}));
    body.innerHTML = `<div class="grid">${tile(L('إجمالي المبيعات', 'Total sales'), money(k.total))}${tile(L('عدد الفواتير', 'Invoices'), nf(k.invoices))}${tile(L('متوسط الفاتورة', 'Avg ticket'), money(k.avg_ticket))}${tile(L('الخصومات', 'Discounts'), money(k.discount))}
      ${tile(L('المرتجعات', 'Returns'), `${nf((r.returns || {}).count)} (${money((r.returns || {}).amount)})`, fNum((r.returns || {}).count) ? bad : '')}${k.profit != null ? tile(L('الربح الإجمالي', 'Gross profit'), money(k.profit), fNum(k.profit) < 0 ? bad : ok) : ''}
      ${top ? tile('🏆 ' + L('أعلى كاشير', 'Top cashier'), esc(top.name) + ' · ' + money(top.total)) : ''}${hrs ? tile('⏰ ' + L('ساعة الذروة', 'Peak hour'), hrs.hour + ':00 · ' + money(hrs.total)) : ''}</div><div style="height:12px"></div>
      ${anSec('cashier', L('أداء الكاشير', 'Cashier performance'), [{h: L('الكاشير', 'Cashier'), k: 'name', t: 's'}, {h: L('المبيعات', 'Sales'), k: 'total', t: 'm', bar: true}, {h: L('فواتير', 'Invoices'), k: 'invoices', t: 'n'}, {h: L('متوسط الفاتورة', 'Avg'), k: 'avg_ticket', t: 'm'}, {h: L('خصم', 'Discount'), k: 'discount', t: 'm'}, {h: L('نسبة الخصم %', 'Disc %'), k: 'discount_pct', t: 'p'}, {h: L('مرتجعات (عدد)', 'Returns #'), k: 'returns_n', t: 'n'}, {h: L('مرتجعات (قيمة)', 'Returns amt'), k: 'returns_amt', t: 'm'}, ...(k.profit != null ? [{h: L('الربح', 'Profit'), k: 'profit', t: 'm'}] : [])], cs, {warn: (c, x) => c.k === 'discount_pct' && fNum(x.discount_pct) > 10})}
      <p style="color:var(--mu);margin:-6px 0 12px">${L('نسبة الخصم بتتلوّن بالأحمر لما تعدّي 10% من قيمة المبيعات قبل الخصم. المرتجعات المنسوبة للكاشير بتتحسب باسم اللي سجّلها.', 'Discount % turns red above 10%.')}</p>
      ${anLine(L('اتجاه المبيعات اليومية', 'Daily sales trend'), (r.by_day || []).map(x => ({l: x.day, v: fNum(x.total), x: nf(x.invoices) + ' ' + L('فاتورة', 'invoices')})))}
      <div class="grid">${anHBars(L('مقارنة الكاشير (المبيعات)', 'Cashier comparison'), cs.map(x => ({l: x.name, v: fNum(x.total)})))}${anDonut(L('طرق الدفع', 'Payment mix'), (r.by_method || []).map(x => ({l: AN_PM(x.method), v: fNum(x.total)})))}</div>
      ${anBars(L('المبيعات حسب الساعة', 'Sales by hour'), hourPts)}${anBars(L('المبيعات حسب اليوم في الأسبوع', 'Sales by weekday'), dowPts)}
      ${(r.return_reasons || []).length ? anDonut(L('أسباب المرتجعات (بالعدد)', 'Return reasons'), (r.return_reasons || []).map(x => ({l: x.reason, v: fNum(x.count)})), {count: 1}) : ''}
      <div class="grid">${anSec('method', L('طرق الدفع', 'Payment methods'), [{h: L('الطريقة', 'Method'), k: 'm', t: 's'}, {h: L('المبيعات', 'Sales'), k: 'total', t: 'm', bar: true}, {h: L('فواتير', 'Invoices'), k: 'invoices', t: 'n'}], (r.by_method || []).map(x => ({...x, m: AN_PM(x.method)})))}
      ${anSec('reasons', L('أسباب المرتجعات', 'Return reasons'), [{h: L('السبب', 'Reason'), k: 'reason', t: 's'}, {h: L('عدد', 'Count'), k: 'count', t: 'n', bar: true}, {h: L('القيمة', 'Amount'), k: 'amount', t: 'm'}], r.return_reasons || [])}</div>
      ${(r.by_branch || []).length > 1 ? anSec('branch', L('الفروع', 'Branches'), [{h: L('الفرع', 'Branch'), k: 'name', t: 's'}, {h: L('المبيعات', 'Sales'), k: 'total', t: 'm', bar: true}, {h: L('فواتير', 'Invoices'), k: 'invoices', t: 'n'}], r.by_branch) : ''}
      ${anSec('day', L('المبيعات اليومية', 'Daily sales'), [{h: L('اليوم', 'Day'), k: 'day', t: 's'}, {h: L('المبيعات', 'Sales'), k: 'total', t: 'm', bar: true}, {h: L('فواتير', 'Invoices'), k: 'invoices', t: 'n'}], (r.by_day || []).slice().reverse())}`;
  } else if (anTab === 'items') {
    const r = await fget('an_items', a); if (!r) return body.innerHTML = '';
    const its = (r.items || []).map(x => { const rev = fNum(x.revenue), c = x.cost == null ? null : fNum(x.cost); return {...x, profit: c == null ? null : rev - c, margin: c == null || rev <= 0 ? null : (rev - c) / rev * 100}; });
    const avgQ = its.length ? its.reduce((s, x) => s + fNum(x.qty), 0) / its.length : 0;
    const wm = its.filter(x => x.margin != null); const avgM = wm.length ? wm.reduce((s, x) => s + x.margin, 0) / wm.length : 0;
    const cls = x => x.margin == null ? '' : (fNum(x.qty) >= avgQ ? (x.margin >= avgM ? '⭐ ' + L('نجم', 'Star') : '🐴 ' + L('مبيعات عالية وهامش ضعيف', 'Popular, low margin')) : (x.margin >= avgM ? '❓ ' + L('هامش عالي ومبيعات قليلة', 'High margin, low sales') : '🐕 ' + L('ضعيف', 'Weak')));
    const withCls = its.map(x => ({...x, cls: cls(x)}));
    const byQ = withCls.slice().sort((x, y) => fNum(y.qty) - fNum(x.qty));
    const cols = [{h: L('الصنف', 'Item'), k: 'name', t: 's'}, {h: L('الكمية', 'Qty'), k: 'qty', t: 'n', bar: true}, {h: L('الإيراد', 'Revenue'), k: 'revenue', t: 'm'}, {h: L('متوسط السعر', 'Avg price'), k: 'avg_price', t: 'm'}, {h: L('مرتجع', 'Returned'), k: 'returned', t: 'n'}];
    const pc = has('costs.view') ? [{h: L('الربح', 'Profit'), k: 'profit', t: 'm'}, {h: L('الهامش %', 'Margin %'), k: 'margin', t: 'p'}, {h: L('التصنيف', 'Class'), k: 'cls', t: 's'}] : [];
    body.innerHTML = `<div class="grid">${tile(L('عدد الأصناف المباعة', 'Items sold'), nf(its.length))}${byQ[0] ? tile('🥇 ' + L('الأكثر مبيعًا', 'Best seller'), esc(byQ[0].name) + ' · ' + nf(byQ[0].qty)) : ''}${byQ.length > 1 ? tile('🐢 ' + L('الأقل مبيعًا', 'Slowest'), esc(byQ[byQ.length - 1].name) + ' · ' + nf(byQ[byQ.length - 1].qty)) : ''}</div><div style="height:12px"></div>
      <div class="grid">${anDonut(L('حصة الأصناف من الإيراد', 'Revenue share'), withCls.slice().sort((x, y) => fNum(y.revenue) - fNum(x.revenue)).map(x => ({l: x.name, v: fNum(x.revenue)})))}${anHBars(L('أكتر 8 أصناف بالكمية', 'Top 8 by qty'), byQ.slice(0, 8).map(x => ({l: x.name, v: fNum(x.qty)})), {count: 1})}</div>
      ${anSec('topq', L('الأكثر مبيعًا (بالكمية)', 'Top by quantity'), [...cols, ...pc], byQ.slice(0, 30))}
      ${anSec('topr', L('الأعلى إيرادًا', 'Top by revenue'), [...cols, ...pc], withCls.slice().sort((x, y) => fNum(y.revenue) - fNum(x.revenue)).slice(0, 30))}
      ${has('costs.view') ? anSec('topp', L('الأعلى ربحًا', 'Top by profit'), [...cols, ...pc], withCls.filter(x => x.profit != null).sort((x, y) => y.profit - x.profit).slice(0, 30)) : ''}
      ${anSec('slow', L('الأقل مبيعًا (محتاج قرار: ترويج أو حذف)', 'Slow movers'), [...cols, ...pc], byQ.slice(-15).reverse())}
      ${has('costs.view') ? `<p style="color:var(--mu)">${L('التصنيف: ⭐ نجم (مبيعات وهامش فوق المتوسط) · 🐴 مبيعات عالية وهامش ضعيف (راجع السعر أو التكلفة) · ❓ هامش عالي ومبيعات قليلة (روّج له) · 🐕 ضعيف (فكّر تشيله).', 'Menu engineering classes.')}</p>` : ''}`;
  } else if (anTab === 'ops') {
    const r = await fget('an_ops', a); if (!r) return body.innerHTML = '';
    const sum = (arr, k) => (arr || []).reduce((s, x) => s + fNum(x[k]), 0);
    body.innerHTML = `<div class="grid">${tile(L('مشتريات مستلمة', 'Purchases received'), money(sum(r.suppliers, 'spend')))}${tile(L('تكلفة الهدر', 'Waste cost'), money(sum(r.waste_reasons, 'cost')), sum(r.waste_reasons, 'cost') > 0 ? bad : '')}${tile(L('هالك الإنتاج', 'Production waste'), money(sum(r.production, 'waste_cost')))}${tile(L('المصروفات', 'Expenses'), money(sum(r.expenses, 'amount')))}</div><div style="height:12px"></div>
      <div class="grid">${anDonut(L('الهدر حسب السبب', 'Waste by reason'), (r.waste_reasons || []).map(x => ({l: x.reason, v: fNum(x.cost)})))}${anHBars(L('أكبر الموردين', 'Top suppliers'), (r.suppliers || []).map(x => ({l: x.name, v: fNum(x.spend)})))}</div>
      ${anDonut(L('المصروفات حسب البند', 'Expenses mix'), (r.expenses || []).map(x => ({l: x.name, v: fNum(x.amount)})))}
      ${anSec('sup', L('الموردين (حسب قيمة المشتريات)', 'Suppliers by spend'), [{h: L('المورد', 'Supplier'), k: 'name', t: 's'}, {h: L('القيمة', 'Spend'), k: 'spend', t: 'm', bar: true}, {h: L('أوامر', 'Orders'), k: 'orders', t: 'n'}], r.suppliers || [])}
      ${anSec('buy', L('أكتر الخامات شراءً', 'Top purchased items'), [{h: L('الخامة', 'Item'), k: 'name', t: 's'}, {h: L('القيمة', 'Spend'), k: 'spend', t: 'm', bar: true}], r.buy_items || [])}
      <div class="grid">${anSec('wr', L('الهدر حسب السبب', 'Waste by reason'), [{h: L('السبب', 'Reason'), k: 'reason', t: 's'}, {h: L('التكلفة', 'Cost'), k: 'cost', t: 'm', bar: true}, {h: L('مرات', 'Times'), k: 'count', t: 'n'}], r.waste_reasons || [])}
      ${anSec('wi', L('الهدر حسب الصنف', 'Waste by item'), [{h: L('الصنف', 'Item'), k: 'name', t: 's'}, {h: L('التكلفة', 'Cost'), k: 'cost', t: 'm', bar: true}, {h: L('مرات', 'Times'), k: 'count', t: 'n'}], r.waste_items || [])}</div>
      ${anSec('prod', L('الإنتاج وهالك التصنيع', 'Production & yield'), [{h: L('الوصفة', 'Recipe'), k: 'name', t: 's'}, {h: L('دفعات', 'Batches'), k: 'batches', t: 'n'}, {h: L('منتَج', 'Produced'), k: 'produced', t: 'n', bar: true}, {h: L('هالك', 'Wasted'), k: 'wasted', t: 'n'}, {h: L('هالك %', 'Waste %'), k: 'waste_pct', t: 'p'}, {h: L('تكلفة الهالك', 'Waste cost'), k: 'waste_cost', t: 'm'}], r.production || [], {warn: (c, x) => c.k === 'waste_pct' && fNum(x.waste_pct) > 8})}
      ${anSec('exp', L('المصروفات حسب البند', 'Expenses by category'), [{h: L('البند', 'Category'), k: 'name', t: 's'}, {h: L('المبلغ', 'Amount'), k: 'amount', t: 'm', bar: true}, {h: L('عدد', 'Count'), k: 'count', t: 'n'}], r.expenses || [])}`;
  } else if (anTab === 'cat') {
    const r = await fget('catering_report', {p_from: d.from, p_to: d.to}); if (!r) return body.innerHTML = '';
    const dn = r.done || {};
    body.innerHTML = `<div class="grid">${tile(L('مناسبات منفّذة', 'Delivered'), nf(dn.events))}${tile(L('الإيراد', 'Revenue'), money(dn.revenue))}${tile(L('الربح', 'Profit'), money(dn.profit), fNum(dn.profit) < 0 ? bad : ok)}${tile(L('أفراد', 'Guests'), nf(dn.guests))}${tile(L('مستحق على العملاء', 'Receivable'), money(r.receivable), fNum(r.receivable) > 0 ? bad : '')}</div><div style="height:12px"></div>
      ${anLine(L('إيراد الكيترينج بالشهر', 'Catering revenue by month'), (r.by_month || []).map(x => ({l: x.month, v: fNum(x.revenue), x: nf(x.events) + ' ' + L('مناسبة', 'events')})))}
      ${anSec('cc', L('العملاء', 'Clients'), [{h: L('العميل', 'Client'), k: 'client', t: 's'}, {h: L('مناسبات', 'Events'), k: 'events', t: 'n'}, {h: L('الإيراد', 'Revenue'), k: 'revenue', t: 'm', bar: true}, {h: L('الربح', 'Profit'), k: 'profit', t: 'm'}], r.by_client || [])}
      ${anSec('cm', L('الشهور', 'Months'), [{h: L('الشهر', 'Month'), k: 'month', t: 's'}, {h: L('مناسبات', 'Events'), k: 'events', t: 'n'}, {h: L('الإيراد', 'Revenue'), k: 'revenue', t: 'm', bar: true}, {h: L('الربح', 'Profit'), k: 'profit', t: 'm'}], r.by_month || [])}`;
  } else {
    const r = await fget('an_staff', a); if (!r) return body.innerHTML = '';
    const MOD = {sales: 'مبيعات', sale_returns: 'مرتجعات', items: 'خامات', recipes: 'وصفات', purchase_orders: 'مشتريات', expenses: 'مصروفات', waste_log: 'هدر', production_batches: 'إنتاج', profiles: 'مستخدمين', inventory_transactions: 'حركات مخزون', catering_events: 'كيترينج', catering_payments: 'دفعات كيترينج', cash_txns: 'خزينة'};
    const us = (r.by_user || []).map(x => ({...x, last: x.last ? df(x.last) : ''}));
    body.innerHTML = `<div class="grid">${tile(L('إجمالي العمليات', 'Total actions'), nf((r.by_user || []).reduce((s, x) => s + fNum(x.actions), 0)))}${tile(L('عدد الموظفين النشطين', 'Active users'), nf(us.length))}</div><div style="height:12px"></div>
      <div class="grid">${anHBars(L('عمليات كل موظف', 'Actions per user'), (r.by_user || []).map(x => ({l: x.name, v: fNum(x.actions)})), {count: 1})}${anLine(L('النشاط اليومي', 'Daily activity'), (r.by_day || []).map(x => ({l: x.day, v: fNum(x.actions)})), {count: 1})}</div>
      ${anSec('usr', L('نشاط كل موظف', 'Activity by user'), [{h: L('الموظف', 'User'), k: 'name', t: 's'}, {h: L('عمليات', 'Actions'), k: 'actions', t: 'n', bar: true}, {h: L('إضافة', 'Inserts'), k: 'inserts', t: 'n'}, {h: L('تعديل', 'Updates'), k: 'updates', t: 'n'}, {h: L('حذف', 'Deletes'), k: 'deletes', t: 'n'}, {h: L('آخر نشاط', 'Last'), k: 'last', t: 's'}], us, {warn: (c, x) => c.k === 'deletes' && fNum(x.deletes) > 10})}
      ${anSec('mod', L('النشاط حسب القسم', 'Activity by module'), [{h: L('القسم', 'Module'), k: 'm', t: 's'}, {h: L('عمليات', 'Actions'), k: 'actions', t: 'n', bar: true}], (r.by_module || []).map(x => ({...x, m: lang === 'ar' ? (MOD[x.module] || x.module) : x.module})))}`;
  }
  anBindAll(d); anTipInit();
}
