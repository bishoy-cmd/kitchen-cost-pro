/* المرحلة 7 (ب) | الجرد + التحليل (انحراف/تنبيهات/المنيو) + الموظفين والمرتبات + الأصول + النسخ الاحتياطي */
const whNm2 = id => nm(REF.warehouses.find(w => w.id === id) || {}) || '—';

/* =================== الجرد =================== */
let stView = null;
const STS = {draft: ['مسودة (جاري العد)', 'Draft (counting)', 'off'], submitted: ['مستني الاعتماد', 'Awaiting approval', 'demo'], approved: ['معتمد', 'Approved', ''], rejected: ['مرفوض', 'Rejected', 'off']};
const stTag = s => { const x = STS[s] || [s, s, '']; return `<span class="tag ${x[2]}">${L(x[0], x[1])}</span>`; };
async function pageStocktake(){
  if (stView) return stDetail(stView);
  const can = has('stocktake.count');
  const list = await fget('stocktake_list', {p_warehouse: null}); if (!list) return;
  $('#content').innerHTML = `<div class="bar"><h1>📋 ${L('الجرد الفعلي', 'Stocktake')}</h1>${can ? `<button class="btn" id="sNew">+ ${L('بدء جرد', 'Start stocktake')}</button>` : ''}</div>
    <p style="color:var(--mu);margin-top:0">${L('العدّاد بيشوف الأصناف من غير الكميات اللي النظام مسجلها (جرد أعمى). بعد الإرسال، حد غيره بيراجع الفروقات ويعتمد، وبعدها بس بتتعدّل أرصدة المخزون وتتسجّل الفروق.', 'The counter does not see system quantities (blind count). After submission a different person reviews differences and approves; only then is stock adjusted.')}</p>
    <div class="card tw"><table><thead><tr><th>#</th><th>${L('المخزن', 'Warehouse')}</th><th>${t('date')}</th><th>${L('الحالة', 'Status')}</th><th>${L('الأصناف', 'Lines')}</th><th>${L('اتعد', 'Counted')}</th><th>${L('قيمة الفروقات', 'Variance value')}</th><th></th></tr></thead><tbody>
    ${list.map(r => `<tr><td>${esc(r.st_no)}</td><td>${esc(whNm2(r.warehouse_id))}</td><td>${df(r.created_at)}<div style="color:var(--mu);font-size:12px">${esc(r.created_by_name || '')}</div></td><td>${stTag(r.status)}${r.reject_reason ? `<div style="color:var(--bad);font-size:12px">${esc(r.reject_reason)}</div>` : ''}</td><td>${r.lines}</td><td>${r.counted}</td><td>${r.status === 'approved' ? money(r.variance_cost) : '—'}</td><td><button class="btn s g" data-o="${r.id}">${L('فتح', 'Open')}</button></td></tr>`).join('') || `<tr><td colspan="8">${t('no_data')}</td></tr>`}</tbody></table></div>`;
  document.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { stView = b.dataset.o; pageStocktake(); });
  if (can) $('#sNew').onclick = () => fModal(L('بدء جرد', 'Start stocktake'), `<div class="fl"><label>${L('المخزن', 'Warehouse')}</label><select id="sW">${REF.warehouses.filter(w => w.is_active).map(w => `<option value="${w.id}">${esc(nm(w))}</option>`).join('')}</select></div>
    <div class="fl"><label>${L('النطاق', 'Scope')}</label><select id="sC"><option value="all">${L('كل الأصناف', 'All items')}</option><option value="stocked">${L('الأصناف اللي ليها رصيد بس', 'Only items with stock')}</option></select></div><div class="fl"><label>${t('notes')}</label><input id="sN"></div>`,
    async o => { const {data, error} = await frpc('stocktake_start', {p_warehouse: fv(o, 'sW'), p_scope: fv(o, 'sC'), p_notes: fv(o, 'sN') || null}); if (!error) { stView = data; pageStocktake(); } return !error; });
}
async function stDetail(id){
  const d = await fget('stocktake_get', {p_id: id}); if (!d) { stView = null; return pageStocktake(); }
  const canCount = has('stocktake.count'), canApp = has('stocktake.approve'); const editable = d.status === 'draft' && canCount;
  const showSys = canApp && (d.lines || []).some(l => l.system != null);
  const lines = d.lines || [];
  $('#content').innerHTML = `<div class="bar"><button class="btn g" id="sBack">←</button><h1>📋 ${esc(d.st_no)} — ${esc(whNm2(d.warehouse_id))}</h1>${stTag(d.status)}${exportBtns('stx')}</div>
    ${d.reject_reason ? `<div class="card" style="color:var(--bad)">${L('سبب الإرجاع', 'Returned because')}: ${esc(d.reject_reason)}</div>` : ''}
    ${editable ? `<div class="bar"><input id="sQ" placeholder="${t('search')}" style="max-width:240px"><button class="btn g" id="sSave">${L('حفظ العد', 'Save counts')}</button><button class="btn" id="sSub">${L('إرسال للاعتماد', 'Submit for approval')}</button></div>` : ''}
    ${d.status === 'submitted' && canApp ? `<div class="bar"><button class="btn" id="sApp">✅ ${L('اعتماد وتسوية المخزون', 'Approve & adjust stock')}</button><button class="btn g" id="sRej">↩️ ${L('إرجاع للعد', 'Send back')}</button></div>` : ''}
    ${d.status === 'approved' ? `<div class="grid">${tile(L('بنود اتسوّت', 'Lines posted'), d.lines_posted)}${tile(L('قيمة الفروقات', 'Variance value'), money(d.variance_cost), fNum(d.variance_cost) < 0 ? 'var(--bad)' : 'var(--ok)')}</div>` : ''}
    <div class="card tw"><table id="sT"><thead><tr><th>${L('الصنف', 'Item')}</th><th>${L('الوحدة', 'Unit')}</th>${showSys ? `<th>${L('رصيد النظام', 'System')}</th>` : ''}<th>${L('العدّ الفعلي', 'Counted')}</th>${showSys ? `<th>${L('الفرق', 'Diff')}</th><th>${L('قيمة الفرق', 'Value')}</th>` : ''}</tr></thead><tbody>
    ${lines.map(l => `<tr data-n="${esc((l.code || '') + ' ' + (l.name_ar || '') + ' ' + (l.name_en || '')).toLowerCase()}"><td>${l.emoji || ''} ${esc(lang === 'ar' ? l.name_ar : (l.name_en || l.name_ar))} <span style="color:var(--mu);font-size:12px">${esc(l.code || '')}</span>${l.post_note ? `<div style="color:var(--mu);font-size:12px">${esc(l.post_note)}</div>` : ''}</td><td>${esc(lang === 'ar' ? l.unit_ar : l.unit_en)}</td>
      ${showSys ? `<td>${nq(l.system)}</td>` : ''}<td>${editable ? `<input type="number" min="0" step="any" data-i="${l.item_id}" value="${l.counted ?? ''}" style="width:110px">` : (l.counted != null ? nq(l.counted) : '—')}</td>
      ${showSys ? `<td style="color:${fNum(l.diff) < 0 ? 'var(--bad)' : fNum(l.diff) > 0 ? 'var(--ok)' : 'inherit'}">${l.diff != null ? nq(l.diff) : ''}</td><td>${l.diff_cost != null ? money(l.diff_cost) : ''}</td>` : ''}</tr>`).join('')}</tbody></table></div>`;
  $('#sBack').onclick = () => { stView = null; pageStocktake(); };
  bindExport('stx', () => ({name: d.st_no, title: d.st_no + ' ' + whNm2(d.warehouse_id), head: [L('الكود', 'Code'), L('الصنف', 'Item'), L('الوحدة', 'Unit'), ...(showSys ? [L('رصيد النظام', 'System')] : []), L('العدّ', 'Counted'), ...(showSys ? [L('الفرق', 'Diff'), L('قيمة الفرق', 'Value')] : [])],
    rows: lines.map(l => [l.code, l.name_ar, l.unit_ar, ...(showSys ? [fNum(l.system)] : []), l.counted ?? '', ...(showSys ? [l.diff ?? '', l.diff_cost ?? ''] : [])])}));
  const collect = () => [...document.querySelectorAll('#sT [data-i]')].filter(i => i.value !== '').map(i => ({item_id: i.dataset.i, counted: Number(i.value)}));
  if (editable) {
    $('#sQ').oninput = e => { const q = e.target.value.trim().toLowerCase(); document.querySelectorAll('#sT tbody tr').forEach(r => r.style.display = !q || r.dataset.n.includes(q) ? '' : 'none'); };
    $('#sSave').onclick = async () => { await frpc('stocktake_save', {p_id: id, p_lines: collect()}, L('اتحفظ العد', 'Counts saved')); };
    $('#sSub').onclick = async () => { if (!confirm(L('بعد الإرسال مش هتقدر تعدّل. متأكد؟', 'You cannot edit after submitting. Sure?'))) return; const s = await frpc('stocktake_save', {p_id: id, p_lines: collect()}, ' '); if (s.error) return; const {error} = await frpc('stocktake_submit', {p_id: id}, L('اتبعت للاعتماد', 'Submitted')); if (!error) stDetail(id); };
  }
  if ($('#sApp')) { $('#sApp').onclick = async () => { if (!confirm(L('هيتم تعديل أرصدة المخزون حسب العد. متأكد؟', 'Stock will be adjusted to the count. Sure?'))) return; const {error} = await frpc('stocktake_approve', {p_id: id}, L('اتعتمد الجرد وتمت التسوية', 'Approved and adjusted')); if (!error) stDetail(id); };
    $('#sRej').onclick = async () => { const why = prompt(L('سبب الإرجاع؟', 'Reason?')); if (!why) return; const {error} = await frpc('stocktake_reject', {p_id: id, p_reason: why}); if (!error) stDetail(id); }; }
}

/* =================== التحليل: الانحراف + تنبيهات + هندسة المنيو =================== */
let inTab = 'var', inBr = '';
const inPer = {k: 'week', from: '', to: ''};
async function pageInsights(){
  const tabs = [['var', '⚖️', L('الاستهلاك الفعلي vs النظري', 'Actual vs theoretical')], ['alr', '🔔', L('تنبيهات', 'Alerts')], ['mnu', '⭐', L('هندسة المنيو', 'Menu engineering')]];
  $('#content').innerHTML = `<div class="bar"><h1>🔎 ${L('التحليل والرقابة', 'Insights & control')}</h1></div>${tabsHtml(tabs, inTab)}<div id="iBody"></div>`;
  document.querySelectorAll('[data-ft]').forEach(b => b.onclick = () => { inTab = b.dataset.ft; pageInsights(); });
  const body = $('#iBody'), d = perDates(inPer);
  const ctl = `<div class="bar"><select id="iB" style="max-width:200px"><option value="">${L('كل الفروع', 'All branches')}</option>${myBrs().map(b => `<option value="${b.id}" ${inBr === b.id ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}</select>${periodSel(inPer, 'ip')}`;
  const wire = () => { $('#iB').onchange = e => { inBr = e.target.value; pageInsights(); }; bindPer(inPer, 'ip', pageInsights); };
  if (inTab === 'var') {
    const v = await fget('variance_report', {p_branch: inBr || null, p_from: d.from, p_to: d.to}); if (!v) return;
    const rows = (v.rows || []).filter(r => fNum(r.variance) !== 0 || fNum(r.sold) !== 0 || fNum(r.wasted) !== 0);
    body.innerHTML = ctl + exportBtns('ivx') + `</div><p style="color:var(--mu)">${L('الفرق = حركات الجرد والتسويات. الأصناف اللي نسبة فرقها أكبر من الحد المسموح بتتعلّم 🚩. لو بتحمّل رصيد افتتاحي بتسوية إضافة فهو هيظهر كفرق، فاعمله بتاريخ قبل الفترة.', 'Variance = stocktake and adjustment movements. Items above the allowed percentage are flagged 🚩.')}</p>
      <div class="grid">${tile(L('عجز', 'Shortage'), money(v.shortage_cost), 'var(--bad)')}${tile(L('زيادة', 'Surplus'), money(v.surplus_cost), 'var(--ok)')}${tile(L('صافي الفرق', 'Net variance'), money(v.variance_cost))}${tile(L('الحد المسموح', 'Allowed'), nf(v.threshold) + '%')}</div>
      <div class="card tw"><table><thead><tr><th>${L('الصنف', 'Item')}</th><th>${L('افتتاحي', 'Opening')}</th><th>${L('مشتريات', 'Purchases')}</th><th>${L('تحويلات', 'Transfers')}</th><th>${L('مبيع', 'Sold')}</th><th>${L('هدر', 'Waste')}</th><th>${L('فرق الجرد', 'Variance')}</th><th>${L('ختامي', 'Closing')}</th><th>${L('قيمة الفرق', 'Value')}</th><th>%</th></tr></thead><tbody>
      ${rows.map(r => `<tr><td>${r.emoji || ''} ${esc(lang === 'ar' ? r.name_ar : (r.name_en || r.name_ar))}${r.flag ? ' 🚩' : ''}</td><td>${nq(r.opening)}</td><td>${nq(r.purchases)}</td><td>${nq(r.transfers)}</td><td>${nq(r.sold)}</td><td>${nq(r.wasted)}</td><td style="color:${fNum(r.variance) < 0 ? 'var(--bad)' : 'inherit'}"><b>${nq(r.variance)}</b></td><td>${nq(r.closing)}</td><td>${money(r.variance_cost)}</td><td>${r.pct == null ? '' : nf(r.pct) + '%'}</td></tr>`).join('') || `<tr><td colspan="10">${t('no_data')}</td></tr>`}</tbody></table></div>`;
    wire(); bindExport('ivx', () => ({name: 'variance', title: L('الاستهلاك الفعلي والنظري', 'Variance'), head: [L('الصنف', 'Item'), L('افتتاحي', 'Opening'), L('مشتريات', 'Purchases'), L('تحويلات', 'Transfers'), L('مبيع', 'Sold'), L('هدر', 'Waste'), L('فرق', 'Variance'), L('ختامي', 'Closing'), L('قيمة الفرق', 'Value')], rows: rows.map(r => [r.name_ar, fNum(r.opening), fNum(r.purchases), fNum(r.transfers), fNum(r.sold), fNum(r.wasted), fNum(r.variance), fNum(r.closing), fNum(r.variance_cost)])}));
  } else if (inTab === 'alr') {
    const a = await fget('cost_alerts'); if (!a) return; const T = a.targets || {}; const can = has('settings.manage');
    const sec = (title, arr, cols, row) => `<div class="card tw" style="margin-bottom:12px"><b>${title} (${arr.length})</b><table><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${arr.map(row).join('') || `<tr><td colspan="${cols.length}">✅ ${L('مفيش تنبيهات', 'No alerts')}</td></tr>`}</tbody></table></div>`;
    body.innerHTML = `<div class="card" style="margin-bottom:12px"><b>${L('حدود التنبيه', 'Alert thresholds')}</b><div class="bar" style="margin-top:8px">
      <label>${L('تكلفة الخامات % (أقصى)', 'Max food cost %')} <input id="tF" type="number" value="${T.food_cost_pct}" style="width:80px" ${can ? '' : 'disabled'}></label><label>${L('ارتفاع سعر خامة %', 'Price rise %')} <input id="tP" type="number" value="${T.price_rise_pct}" style="width:80px" ${can ? '' : 'disabled'}></label>
      <label>${L('انحراف جرد %', 'Variance %')} <input id="tV" type="number" value="${T.variance_pct}" style="width:80px" ${can ? '' : 'disabled'}></label><label>${L('خصم كبير %', 'Large discount %')} <input id="tD" type="number" value="${T.discount_pct}" style="width:80px" ${can ? '' : 'disabled'}></label>${can ? `<button class="btn s" id="tSv">${t('save')}</button>` : ''}</div></div>
      ${sec('🍲 ' + L('وصفات تكلفتها أعلى من الحد', 'Recipes over the food-cost limit'), a.recipes_over || [], [L('الوجبة', 'Dish'), L('السعر', 'Price'), L('التكلفة', 'Cost'), '%'], r => `<tr><td>${r.emoji || ''} ${esc(lang === 'ar' ? r.name_ar : (r.name_en || r.name_ar))}</td><td>${money(r.price)}</td><td>${money(r.cost)}</td><td style="color:var(--bad)"><b>${nf(r.pct)}%</b></td></tr>`)}
      ${sec('📈 ' + L('خامات سعرها زاد', 'Ingredient price rises'), a.price_rises || [], [L('الخامة', 'Ingredient'), L('قبل', 'Before'), L('بعد', 'After'), '%'], r => `<tr><td>${esc(r.name_ar || r.name || '')}</td><td>${money(r.old)}</td><td>${money(r.new)}</td><td style="color:var(--bad)"><b>${nf(r.pct)}%</b></td></tr>`)}
      ${sec('🏷️ ' + L('خصومات كبيرة', 'Large discounts'), a.discounts || [], [L('فاتورة', 'Sale'), L('الكاشير', 'Cashier'), L('الخصم', 'Discount'), '%', L('السبب', 'Reason')], r => `<tr><td>${esc(r.sale_no || '')}</td><td>${esc(r.cashier || r.user_name || '')}</td><td>${money(r.discount)}</td><td>${nf(r.pct)}%</td><td>${esc(r.reason || '')}</td></tr>`)}`;
    if (can) $('#tSv').onclick = async () => { const {error} = await frpc('targets_save', {p: {food_cost_pct: Number($('#tF').value), price_rise_pct: Number($('#tP').value), variance_pct: Number($('#tV').value), discount_pct: Number($('#tD').value)}}); if (!error) pageInsights(); };
  } else {
    const m = await fget('menu_analysis', {p_branch: inBr || null, p_from: d.from, p_to: d.to}); if (!m) return;
    const CL = {star: ['⭐ نجمة', '⭐ Star', 'ربحها عالي ومبيعها عالي: حافظ عليها وروّج لها'], plowhorse: ['🐎 حصان شغل', '🐎 Plowhorse', 'مبيعها عالي وربحها قليل: ارفع سعرها أو قلّل تكلفتها'], puzzle: ['🧩 لغز', '🧩 Puzzle', 'ربحها عالي ومبيعها قليل: حطها في مكان أبرز وروّج لها'], dog: ['🐕 ضعيفة', '🐕 Dog', 'ربحها ومبيعها قليل: فكّر تشيلها أو تغيّرها']};
    body.innerHTML = ctl + exportBtns('imx') + `</div><div class="card tw"><table><thead><tr><th>${L('الوجبة', 'Dish')}</th><th>${L('مبيع', 'Qty')}</th><th>${L('إيراد', 'Revenue')}</th><th>${L('تكلفة', 'Cost')}</th><th>${L('ربح الوحدة', 'Unit margin')}</th><th>${L('التصنيف', 'Class')}</th><th>${L('توصية', 'Advice')}</th></tr></thead><tbody>
      ${m.map(r => { const c = CL[r.class] || [r.class, r.class, '']; return `<tr><td>${esc(lang === 'ar' ? r.name_ar : (r.name_en || r.name_ar))}</td><td>${nf(r.qty)}</td><td>${money(r.revenue)}</td><td>${money(r.cost)}</td><td>${money(r.unit_margin)}</td><td><b>${L(c[0], c[1])}</b></td><td style="font-size:12px;color:var(--mu)">${lang === 'ar' ? c[2] : ''}</td></tr>`; }).join('') || `<tr><td colspan="7">${t('no_data')}</td></tr>`}</tbody></table></div>`;
    wire(); bindExport('imx', () => ({name: 'menu-analysis', title: L('هندسة المنيو', 'Menu engineering'), head: [L('الوجبة', 'Dish'), L('مبيع', 'Qty'), L('إيراد', 'Revenue'), L('تكلفة', 'Cost'), L('ربح الوحدة', 'Unit margin'), L('التصنيف', 'Class')], rows: m.map(r => [r.name_ar, fNum(r.qty), fNum(r.revenue), fNum(r.cost), fNum(r.unit_margin), r.class])}));
  }
}

/* =================== الموظفين والمرتبات =================== */
let hrTab = 'att', hrBr = '', hrDate = '';
async function pageHR(){
  const can = has('hr.manage');
  const tabs = [['att', '🗓️', L('الحضور', 'Attendance')], ...(can ? [['emp', '👥', L('الموظفين', 'Employees')], ['pay', '💰', L('المرتبات', 'Payroll')]] : [])];
  if (!tabs.some(x => x[0] === hrTab)) hrTab = 'att';
  $('#content').innerHTML = `<div class="bar"><h1>👥 ${L('الموظفين والمرتبات', 'Staff & payroll')}</h1></div>${tabsHtml(tabs, hrTab)}<div id="hBody"></div>`;
  document.querySelectorAll('[data-ft]').forEach(b => b.onclick = () => { hrTab = b.dataset.ft; pageHR(); });
  const body = $('#hBody'), brs = myBrs();
  if (!hrBr && brs[0]) hrBr = brs[0].id; if (!hrDate) hrDate = lcl(new Date());
  if (hrTab === 'att') {
    const rows = await fget('attendance_get', {p_branch: hrBr, p_date: hrDate}); if (!rows) return;
    const ST = [['present', '✅', 'حاضر', 'Present'], ['late', '⏰', 'متأخر', 'Late'], ['absent', '❌', 'غائب', 'Absent'], ['leave', '🌴', 'إجازة', 'Leave'], ['off', '😴', 'راحة', 'Day off']];
    body.innerHTML = `<div class="bar"><select id="hB" style="max-width:200px">${brs.map(b => `<option value="${b.id}" ${hrBr === b.id ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}</select><input type="date" id="hD" value="${hrDate}" max="${lcl(new Date())}" style="max-width:160px"><button class="btn" id="hSv">${t('save')}</button></div>
      <p style="color:var(--mu)">${L('التعديل متاح لآخر 7 أيام. الغياب بيتخصم من المرتب (المرتب ÷ 30 لكل يوم).', 'Editable for the last 7 days. Absence is deducted (salary ÷ 30 per day).')}</p>
      <div class="card tw"><table id="hT"><thead><tr><th>${L('الموظف', 'Employee')}</th><th>${L('الحالة', 'Status')}</th><th>${L('دقائق تأخير', 'Late min')}</th><th>${t('notes')}</th></tr></thead><tbody>
      ${rows.map(r => `<tr data-e="${r.employee_id}"><td><b>${esc(r.name)}</b><div style="color:var(--mu);font-size:12px">${esc(r.job_title || '')}</div></td><td><select class="hs">${ST.map(([k, i, a, e]) => `<option value="${k}" ${(r.status || 'present') === k ? 'selected' : ''}>${i} ${L(a, e)}</option>`).join('')}</select></td><td><input type="number" min="0" class="hl" value="${r.late_minutes || 0}" style="width:80px"></td><td><input class="hn" value="${esc(r.note || '')}"></td></tr>`).join('') || `<tr><td colspan="4">${L('مفيش موظفين في الفرع ده', 'No employees in this branch')}</td></tr>`}</tbody></table></div>`;
    $('#hB').onchange = e => { hrBr = e.target.value; pageHR(); }; $('#hD').onchange = e => { hrDate = e.target.value; pageHR(); };
    $('#hSv').onclick = async () => { const p = [...document.querySelectorAll('#hT tbody tr[data-e]')].map(tr => ({employee_id: tr.dataset.e, status: tr.querySelector('.hs').value, late_minutes: Number(tr.querySelector('.hl').value) || 0, note: tr.querySelector('.hn').value || null})); await frpc('attendance_set', {p_date: hrDate, p_rows: p}); };
  } else if (hrTab === 'emp') {
    const e = await fget('hr_employee_list', {p_branch: null}); if (!e) return;
    body.innerHTML = `<div class="bar"><button class="btn" id="hNew">+ ${L('موظف', 'Employee')}</button>${exportBtns('hex')}</div><div class="card tw"><table><thead><tr><th>#</th><th>${t('name')}</th><th>${L('الوظيفة', 'Job')}</th><th>${L('الفرع', 'Branch')}</th><th>${L('المرتب الأساسي', 'Base salary')}</th><th></th></tr></thead><tbody>
      ${e.map(r => `<tr style="${r.is_active ? '' : 'opacity:.5'}"><td>${esc(r.emp_no)}</td><td><b>${esc(r.name)}</b><div style="color:var(--mu);font-size:12px">${esc(r.phone || '')}</div></td><td>${esc(r.job_title || '')}</td><td>${r.branch_id ? esc(brName(r.branch_id)) : '—'}</td><td>${money(r.base_salary)}</td><td><button class="btn s g" data-e="${r.id}">✎</button></td></tr>`).join('') || `<tr><td colspan="6">${t('no_data')}</td></tr>`}</tbody></table></div>`;
    bindExport('hex', () => ({name: 'employees', title: L('الموظفين', 'Employees'), head: ['#', t('name'), L('الوظيفة', 'Job'), L('المرتب', 'Salary')], rows: e.map(r => [r.emp_no, r.name, r.job_title || '', fNum(r.base_salary)])}));
    const edit = r => { fModal(r ? L('تعديل موظف', 'Edit employee') : L('موظف جديد', 'New employee'), `<div class="fl"><label>${t('name')} *</label><input id="eN" value="${esc(r ? r.name : '')}"></div><div class="fl"><label>${L('الوظيفة', 'Job title')}</label><input id="eJ" value="${esc(r && r.job_title || '')}"></div>
      <div class="fl"><label>${L('الفرع', 'Branch')}</label><select id="eB"><option value="">—</option>${brs.map(b => `<option value="${b.id}" ${r && r.branch_id === b.id ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}</select></div>
      <div class="fl"><label>${L('المرتب الأساسي الشهري', 'Monthly base salary')} *</label><input id="eS" type="number" min="0" step="any" value="${r ? r.base_salary : ''}"></div><div class="fl"><label>${L('تاريخ التعيين', 'Hire date')}</label><input id="eH" type="date" value="${r && r.hire_date || ''}"></div>
      <div class="fl"><label>${L('التليفون', 'Phone')}</label><input id="eP" value="${esc(r && r.phone || '')}"></div><label style="display:flex;gap:8px"><input type="checkbox" id="eA" ${!r || r.is_active ? 'checked' : ''}> ${L('على رأس العمل', 'Active')}</label>`,
      async o => { const {error} = await frpc('hr_employee_save', {p: {id: r ? r.id : null, name: fv(o, 'eN'), job_title: fv(o, 'eJ') || null, branch_id: fv(o, 'eB') || null, base_salary: Number(fv(o, 'eS')), hire_date: fv(o, 'eH') || null, phone: fv(o, 'eP') || null, is_active: o.querySelector('#eA').checked}}); if (!error) pageHR(); return !error; }); };
    $('#hNew').onclick = () => edit(null); document.querySelectorAll('[data-e]').forEach(b => b.onclick = () => edit(e.find(x => x.id === b.dataset.e)));
  } else {
    const runs = await fget('payroll_list'); if (!runs) return;
    const mths = fMonths(3);
    body.innerHTML = `<div class="bar"><select id="pM" style="max-width:160px">${mths.map(m => `<option value="${m}">${m.slice(0, 7)}</option>`).join('')}</select><button class="btn" id="pGo">📝 ${L('تجهيز / تحديث مرتبات الشهر', 'Prepare / refresh payroll')}</button></div>
      <p style="color:var(--mu)">${L('بيحسب المرتب الصافي = الأساسي − خصم الغياب + مكافآت − خصومات أخرى. التأمينات الاجتماعية وضريبة كسب العمل مش محسوبة تلقائيًا: اكتبها في خانة «خصومات أخرى» حسب محاسبك.', 'Net = base − absence deduction + bonus − other deductions. Social insurance and payroll tax are not automatic: enter them under other deductions as advised by your accountant.')}</p>
      <div class="card tw"><table><thead><tr><th>${L('الشهر', 'Month')}</th><th>${L('الموظفين', 'Staff')}</th><th>${L('الصافي', 'Net')}</th><th>${L('الحالة', 'Status')}</th><th></th></tr></thead><tbody>
      ${runs.map(r => `<tr><td><b>${String(r.month).slice(0, 7)}</b></td><td>${r.employees}</td><td>${money(r.total_net)}</td><td>${r.status === 'final' ? `<span class="tag">${L('معتمد', 'Final')}</span>` : `<span class="tag demo">${L('مسودة', 'Draft')}</span>`}</td><td><button class="btn s g" data-r="${r.id}">${L('فتح', 'Open')}</button></td></tr>`).join('') || `<tr><td colspan="5">${t('no_data')}</td></tr>`}</tbody></table></div><div id="pRun"></div>`;
    $('#pGo').onclick = async () => { const {data, error} = await frpc('payroll_prepare', {p_month: $('#pM').value}); if (!error) runDetail(data); };
    document.querySelectorAll('[data-r]').forEach(b => b.onclick = () => runDetail(b.dataset.r));
  }
}
async function runDetail(id){
  const r = await fget('payroll_get', {p_run: id}); if (!r) return; const fin = r.status === 'final', can = has('hr.manage');
  const accs = fin ? [] : await accOptions(); const box = $('#pRun'); if (!box) return pageHR();
  box.innerHTML = `<div class="card" style="margin-top:12px"><div class="bar"><h3 style="margin:0">${String(r.month).slice(0, 7)} — ${fin ? L('معتمد', 'Final') : L('مسودة', 'Draft')}</h3>${exportBtns('prx')}</div>
    <div class="tw"><table><thead><tr><th>${L('الموظف', 'Employee')}</th><th>${L('الأساسي', 'Base')}</th><th>${L('غياب', 'Absent')}</th><th>${L('خصم غياب', 'Abs. ded.')}</th><th>${L('مكافأة', 'Bonus')}</th><th>${L('خصومات أخرى', 'Other ded.')}</th><th>${L('الصافي', 'Net')}</th></tr></thead><tbody>
    ${(r.items || []).map(i => `<tr><td><b>${esc(i.name)}</b><div style="color:var(--mu);font-size:12px">${L('تأخير', 'Late')}: ${i.late_days}</div></td><td>${money(i.base)}</td><td>${i.absent_days}</td><td>${money(i.absence_deduction)}</td>
      <td>${fin || !can ? money(i.bonus) : `<input type="number" min="0" step="any" value="${i.bonus}" data-b="${i.id}" style="width:90px">`}</td><td>${fin || !can ? money(i.other_deduction) : `<input type="number" min="0" step="any" value="${i.other_deduction}" data-d="${i.id}" style="width:90px">`}</td><td><b>${money(i.net)}</b></td></tr>`).join('')}
    <tr><td colspan="6"><b>${L('الإجمالي', 'Total')}</b></td><td><b>${money(r.total_net)}</b></td></tr></tbody></table></div>
    ${!fin && can ? `<div class="bar" style="margin-top:10px"><button class="btn g" id="prSv">${L('حفظ التعديلات', 'Save edits')}</button><select id="prA" style="max-width:240px"><option value="">— ${L('سجّل كمصروف بدون خزينة', 'Expense only, no treasury')} —</option>${accs.map(a => `<option value="${a.id}">${L('صرف من: ', 'Pay from: ')}${esc(lang === 'ar' ? a.name_ar : (a.name_en || a.name_ar))}</option>`).join('')}</select><button class="btn" id="prFin">✅ ${L('اعتماد وصرف', 'Finalize')}</button></div>` : ''}
    ${fin && can ? `<div class="bar" style="margin-top:10px"><button class="btn g" id="prCan">↩️ ${L('إلغاء الاعتماد', 'Cancel final')}</button></div>` : ''}</div>`;
  bindExport('prx', () => ({name: 'payroll-' + String(r.month).slice(0, 7), title: L('كشف المرتبات ', 'Payroll ') + String(r.month).slice(0, 7), head: [L('الموظف', 'Employee'), L('الأساسي', 'Base'), L('غياب', 'Absent'), L('خصم غياب', 'Abs. ded.'), L('مكافأة', 'Bonus'), L('خصومات أخرى', 'Other'), L('الصافي', 'Net')], rows: (r.items || []).map(i => [i.name, fNum(i.base), i.absent_days, fNum(i.absence_deduction), fNum(i.bonus), fNum(i.other_deduction), fNum(i.net)])}));
  const save = async () => { for (const i of r.items) { const b = document.querySelector(`[data-b="${i.id}"]`), d = document.querySelector(`[data-d="${i.id}"]`); if (!b) continue;
      if (Number(b.value) !== Number(i.bonus) || Number(d.value) !== Number(i.other_deduction)) { const {error} = await frpc('payroll_item_set', {p_item: i.id, p_bonus: Number(b.value) || 0, p_deduction: Number(d.value) || 0, p_note: i.note || null}, ' '); if (error) return false; } } return true; };
  if ($('#prSv')) { $('#prSv').onclick = async () => { if (await save()) { toast(t('saved')); runDetail(id); } };
    $('#prFin').onclick = async () => { if (!(await save())) return; if (!confirm(L('هيتسجل مصروف مرتبات لكل فرع. متأكد؟', 'A payroll expense will be created per branch. Sure?'))) return; const {error} = await frpc('payroll_finalize', {p_run: id, p_account: $('#prA').value || null, p_date: null}); if (!error) pageHR(); }; }
  if ($('#prCan')) $('#prCan').onclick = async () => { const why = prompt(L('سبب إلغاء الاعتماد؟', 'Reason?')); if (!why) return; const {error} = await frpc('payroll_cancel', {p_run: id, p_reason: why}); if (!error) pageHR(); };
}

/* =================== الأصول الثابتة =================== */
async function pageAssets(){
  const can = has('assets.manage'); const a = await fget('assets_report', {p_as_of: null}); if (!a) return;
  const act = a.filter(x => x.status === 'active'); const sum = k => act.reduce((s, x) => s + fNum(x[k]), 0);
  $('#content').innerHTML = `<div class="bar"><h1>🏗️ ${L('الأصول الثابتة', 'Fixed assets')}</h1>${exportBtns('asx')}${can ? `<button class="btn" id="aNew">+ ${L('أصل', 'Asset')}</button>` : ''}</div>
    <p style="color:var(--mu);margin-top:0">${L('الإهلاك بطريقة القسط الثابت شهريًا من شهر الشراء، وبيدخل تلقائيًا في تقرير الأرباح والخسائر.', 'Straight-line monthly depreciation from the purchase month; it feeds the P&L automatically.')}</p>
    <div class="grid">${tile(L('تكلفة الأصول', 'Cost'), money(sum('cost')))}${tile(L('مجمع الإهلاك', 'Accumulated'), money(sum('accumulated')))}${tile(L('القيمة الدفترية', 'Book value'), money(sum('book_value')), 'var(--ok)')}${tile(L('إهلاك شهري', 'Monthly depreciation'), money(sum('monthly')))}</div>
    <div class="card tw"><table><thead><tr><th>#</th><th>${t('name')}</th><th>${L('الفئة', 'Category')}</th><th>${L('الفرع', 'Branch')}</th><th>${L('الشراء', 'Purchased')}</th><th>${L('التكلفة', 'Cost')}</th><th>${L('العمر', 'Life')}</th><th>${L('إهلاك شهري', 'Monthly')}</th><th>${L('مجمع', 'Accum.')}</th><th>${L('دفترية', 'Book')}</th><th></th></tr></thead><tbody>
    ${a.map(x => `<tr style="${x.status === 'active' ? '' : 'opacity:.55'}"><td>${esc(x.asset_no)}</td><td><b>${esc(lang === 'ar' ? x.name_ar : (x.name_en || x.name_ar))}</b></td><td>${esc(x.category || '')}</td><td>${x.branch_id ? esc(brName(x.branch_id)) : '—'}</td><td>${dOnly(x.purchase_date)}</td><td>${money(x.cost)}</td><td>${x.life_months} ${L('شهر', 'm')}</td><td>${money(x.monthly)}</td><td>${money(x.accumulated)}</td><td><b>${money(x.book_value)}</b></td>
      <td>${x.status !== 'active' ? `<span class="tag off">${L('اتباع', 'Disposed')} ${x.disposed_date ? dOnly(x.disposed_date) : ''}</span>` : can ? `<button class="btn s g" data-x="${x.id}">${L('بيع / استبعاد', 'Dispose')}</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="11">${t('no_data')}</td></tr>`}</tbody></table></div>`;
  bindExport('asx', () => ({name: 'assets', title: L('الأصول الثابتة', 'Fixed assets'), head: ['#', t('name'), L('الفئة', 'Category'), L('الشراء', 'Purchased'), L('التكلفة', 'Cost'), L('العمر بالشهور', 'Life (m)'), L('مجمع الإهلاك', 'Accum.'), L('القيمة الدفترية', 'Book')], rows: a.map(x => [x.asset_no, x.name_ar, x.category || '', x.purchase_date, fNum(x.cost), x.life_months, fNum(x.accumulated), fNum(x.book_value)])}));
  if (!can) return;
  $('#aNew').onclick = () => fModal(L('أصل جديد', 'New asset'), `<div class="fl"><label>${L('الاسم بالعربي *', 'Name (Arabic) *')}</label><input id="aN"></div><div class="fl"><label>${L('الفئة (معدات، أثاث، ديكور...)', 'Category')}</label><input id="aC"></div>
    <div class="fl"><label>${L('الفرع', 'Branch')}</label><select id="aB"><option value="">—</option>${myBrs().map(b => `<option value="${b.id}">${esc(nm(b))}</option>`).join('')}</select></div><div class="fl"><label>${L('التكلفة *', 'Cost *')}</label><input id="aK" type="number" min="0" step="any"></div>
    <div class="fl"><label>${L('تاريخ الشراء *', 'Purchase date *')}</label><input id="aP" type="date" value="${lcl(new Date())}"></div><div class="fl"><label>${L('العمر الافتراضي بالشهور * (مثلًا 60 = 5 سنين)', 'Useful life in months *')}</label><input id="aL" type="number" min="1" value="60"></div><div class="fl"><label>${L('قيمة الخردة', 'Salvage value')}</label><input id="aS" type="number" min="0" step="any" value="0"></div>`,
    async o => { const {error} = await frpc('asset_save', {p: {name_ar: fv(o, 'aN'), category: fv(o, 'aC') || null, branch_id: fv(o, 'aB') || null, cost: Number(fv(o, 'aK')), purchase_date: fv(o, 'aP'), life_months: Number(fv(o, 'aL')), salvage: Number(fv(o, 'aS')) || 0}}); if (!error) pageAssets(); return !error; });
  document.querySelectorAll('[data-x]').forEach(b => b.onclick = () => fModal(L('بيع / استبعاد أصل', 'Dispose asset'), `<div class="fl"><label>${t('date')}</label><input id="xD" type="date" value="${lcl(new Date())}"></div><div class="fl"><label>${L('قيمة البيع (0 لو اتشال)', 'Sale value (0 if scrapped)')}</label><input id="xV" type="number" min="0" step="any" value="0"></div>`,
    async o => { const {error} = await frpc('asset_dispose', {p_id: b.dataset.x, p_date: fv(o, 'xD'), p_value: Number(fv(o, 'xV')) || 0}); if (!error) pageAssets(); return !error; }));
}

/* =================== النسخ الاحتياطي =================== */
async function pageBackup(){
  const {data: lb} = await sb.from('app_settings').select('value').eq('key', 'last_backup').maybeSingle();
  const last = lb && lb.value ? new Date(String(lb.value).replace(/"/g, '')) : null;
  const days = last && !isNaN(last) ? Math.floor((Date.now() - +last) / 864e5) : null;
  $('#content').innerHTML = `<div class="bar"><h1>💾 ${L('النسخ الاحتياطي', 'Backup')}</h1></div>
    <div class="card"><p style="margin-top:0">${last && !isNaN(last) ? `${L('آخر نسخة', 'Last backup')}: <b>${df(last)}</b> (${days} ${L('يوم', 'days ago')})` : `<b style="color:var(--bad)">${L('لسه ماعملتش نسخة احتياطية', 'No backup yet')}</b>`}</p>
      <p style="color:var(--mu)">${L('بينزّل ملف ZIP فيه كل بيانات النظام كملفات CSV (بتفتح في Excel). احفظه على جوجل درايف أو فلاشة. الخطة المجانية في Supabase مبتعملش نسخ احتياطية تلقائية، فاعمل نسخة أسبوعيًا على الأقل.', 'Downloads a ZIP of all system data as CSV files (opens in Excel). Keep it on Drive or a USB stick. Supabase free tier has no automatic backups, so do this at least weekly.')}</p>
      <button class="btn" id="bGo">⬇️ ${L('تنزيل نسخة احتياطية كاملة', 'Download full backup')}</button><div id="bProg" style="margin-top:10px;color:var(--mu)"></div></div>`;
  $('#bGo').onclick = async () => {
    const btn = $('#bGo'); btn.disabled = true; const pr = $('#bProg');
    try {
      const tabs = await fget('backup_tables'); if (!tabs) { btn.disabled = false; return; }
      const files = [], enc = new TextEncoder(); let i = 0;
      const cell = v => { if (v === null || v === undefined) return ''; if (typeof v === 'object') v = JSON.stringify(v); return '"' + String(v).replace(/"/g, '""') + '"'; };
      for (const tb of tabs) {
        i++; pr.textContent = `${i}/${tabs.length} — ${tb.table}`;
        let rows = [], off = 0;
        while (true) { const {data, error} = await sb.rpc('backup_dump', {p_table: tb.table, p_offset: off, p_limit: 1000}); if (error) throw new Error(fErr(error.message)); rows = rows.concat(data || []); if (!data || data.length < 1000) break; off += 1000; }
        const cols = [...new Set(rows.flatMap(r => Object.keys(r)))];
        const csv = '﻿' + [cols.map(cell).join(',')].concat(rows.map(r => cols.map(c => cell(r[c])).join(','))).join('\r\n');
        files.push({name: tb.table + '.csv', data: enc.encode(csv)});
      }
      const blob = XL.zip(files);
      exFile(new Blob([blob], {type: 'application/zip'}), 'kitchen-cost-backup-' + lcl(new Date()) + '.zip');
      await sb.rpc('backup_mark'); toast(L('تم تنزيل النسخة الاحتياطية', 'Backup downloaded')); pageBackup();
    } catch (e) { toast(e.message, true); btn.disabled = false; }
  };
}
async function checkBackupReminder(){
  if (!has('backup.export')) return;
  const {data} = await sb.from('app_settings').select('value').eq('key', 'last_backup').maybeSingle();
  const last = data && data.value ? new Date(String(data.value).replace(/"/g, '')) : null;
  if (!last || isNaN(last) || Date.now() - +last > 7 * 864e5) setTimeout(() => toast(L('💾 فاكر النسخة الاحتياطية؟ عدّى أكتر من أسبوع. من قائمة «النسخ الاحتياطي».', '💾 Backup reminder: more than a week since the last one.')), 1500);
}
