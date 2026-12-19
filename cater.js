/* المرحلة 8 | الكيترينج: عروض مخصصة + تكلفة وربحية + تنفيذ + دفعات + تقويم + تقارير */
FERR.push(
  ['Event is closed', 'المناسبة مقفولة ومبتتعدلش', 'The event is closed'], ['Client is required', 'اختار العميل', 'Choose a client'], ['Title is required', 'اكتب اسم المناسبة', 'Enter the event title'],
  ['Invalid quantity or price', 'كمية أو سعر غير صحيح', 'Invalid quantity or price'], ['Invalid installment', 'قسط غير صحيح (مبلغ وتاريخ)', 'Invalid installment'],
  ['Add at least one item first', 'ضيف صنف واحد على الأقل', 'Add at least one item first'], ['This status change is not allowed', 'مش مسموح بالتحويل ده من الحالة الحالية', 'Status change not allowed'],
  ['Stock is already issued', 'الخامات اتصرفت قبل كده', 'Stock already issued'], ['Choose the source warehouse first', 'اختار المخزن اللي هتتسحب منه الخامات الأول', 'Choose the source warehouse first'],
  ['Confirm the event first', 'أكّد المناسبة الأول', 'Confirm the event first'], ['No stock was issued', 'مفيش خامات اتصرفت للمناسبة دي', 'No stock was issued'],
  ['Returned quantity exceeds what was issued', 'الكمية المرتجعة أكبر من المصروفة', 'Returned quantity exceeds issued'], ['Refund exceeds the amount paid', 'المبلغ المرتد أكبر من المدفوع', 'Refund exceeds the amount paid'],
  ['Confirm the event before taking payments', 'أكّد المناسبة الأول (العربون بس مسموح قبل التأكيد)', 'Confirm the event first (only a deposit is allowed before)'],
  ['Balance must be settled before closing', 'لازم الرصيد يتسوّى قبل الإغلاق', 'Settle the balance before closing'], ['Event not found', 'المناسبة مش موجودة', 'Event not found'],
  ['Recipe not found', 'الوجبة مش موجودة', 'Recipe not found'], ['No access to this warehouse', 'مفيش صلاحية على المخزن ده', 'No access to this warehouse'], ['Payment not found', 'الدفعة مش موجودة', 'Payment not found']);
const CT_ST = {quote: ['عرض سعر', 'Quote', 'demo'], confirmed: ['مؤكدة', 'Confirmed', ''], in_prep: ['قيد التجهيز', 'In preparation', 'demo'], delivered: ['تم التسليم', 'Delivered', ''], closed: ['مقفولة', 'Closed', 'off'], cancelled: ['ملغاة', 'Cancelled', 'off']};
const ctTag = s => { const x = CT_ST[s] || [s, s, '']; return `<span class="tag ${x[2]}">${L(x[0], x[1])}</span>`; };
const CT_M = [['cash', '💵', 'كاش', 'Cash'], ['instapay', '⚡', 'إنستا باي', 'InstaPay'], ['wallet', '📱', 'محفظة إلكترونية', 'E-wallet'], ['transfer', '🏦', 'تحويل بنكي', 'Bank transfer'], ['cheque', '🧾', 'شيك', 'Cheque'], ['card', '💳', 'كارت', 'Card'], ['fawry', '🟡', 'فوري', 'Fawry']];
const ctMNm = m => { const x = CT_M.find(r => r[0] === m); return x ? x[1] + ' ' + L(x[2], x[3]) : m; };
const CT_CAT = {labor: ['👷 عمالة', '👷 Labor'], packaging: ['📦 تعبئة وأدوات', '📦 Packaging'], transport: ['🚚 نقل', '🚚 Transport'], equipment: ['🍽️ معدات / إيجار', '🍽️ Equipment'], other: ['➕ أخرى', '➕ Other']};
let catTab = 'events', catView = null, catSub = 'items', catEd = null, catFilter = '', catMonth = 0;
const catPer = {k: 'month', from: '', to: ''};

function pageCatering(){
  if (catEd) return catEditor();
  if (catView) return catDetail();
  const tabs = [['events', '🍽️', L('المناسبات', 'Events')], ['cal', '📅', L('التقويم', 'Calendar')], ['clients', '🏢', L('العملاء', 'Clients')]];
  if (has('catering.cost')) tabs.push(['rep', '📊', L('التقارير', 'Reports')]);
  if (has('catering.manage')) tabs.push(['set', '⚙️', L('الإعدادات', 'Settings')]);
  if (!tabs.some(x => x[0] === catTab)) catTab = 'events';
  $('#content').innerHTML = `<div class="bar"><h1>🍽️ ${L('الكيترينج', 'Catering')}</h1>${has('catering.manage') ? `<button class="btn" id="cNew">+ ${L('عرض سعر / مناسبة', 'New quote / event')}</button>` : ''}</div>${tabsHtml(tabs, catTab)}<div id="cBody"></div>`;
  document.querySelectorAll('[data-ft]').forEach(b => b.onclick = () => { catTab = b.dataset.ft; pageCatering(); });
  if ($('#cNew')) $('#cNew').onclick = () => catNew();
  ({events: ctEvents, cal: ctCal, clients: ctClients, rep: ctReport, set: ctSettings})[catTab]();
}
async function ctEvents(){
  const rows = await fget('catering_list', {p_status: catFilter || null, p_from: null, p_to: null, p_client: null}); if (!rows) return;
  const cost = has('catering.cost'); const act = rows.filter(r => ['confirmed', 'in_prep'].includes(r.status));
  $('#cBody').innerHTML = `<div class="grid">${tile(L('مناسبات قادمة', 'Upcoming'), act.length)}${tile(L('قيمة المؤكد', 'Confirmed value'), money(act.reduce((s, r) => s + fNum(r.calc.total), 0)))}${tile(L('مستحق التحصيل', 'To collect'), money(rows.filter(r => r.status !== 'quote').reduce((s, r) => s + Math.max(fNum(r.calc.balance), 0), 0)), 'var(--bad)')}</div>
    <div class="bar"><select id="cF" style="max-width:200px"><option value="">${L('كل الحالات', 'All statuses')}</option>${Object.keys(CT_ST).map(k => `<option value="${k}" ${catFilter === k ? 'selected' : ''}>${L(CT_ST[k][0], CT_ST[k][1])}</option>`).join('')}</select>${exportBtns('cex')}</div>
    <div class="card tw"><table><thead><tr><th>#</th><th>${L('المناسبة', 'Event')}</th><th>${L('العميل', 'Client')}</th><th>${t('date')}</th><th>${L('أفراد', 'Guests')}</th><th>${L('الحالة', 'Status')}</th><th>${L('الإجمالي', 'Total')}</th><th>${L('المتبقي', 'Balance')}</th>${cost ? `<th>${L('الربح', 'Profit')}</th>` : ''}<th></th></tr></thead><tbody>
    ${rows.map(r => `<tr><td>${esc(r.ev_no)}</td><td><b>${esc(r.title)}</b><div style="color:var(--mu);font-size:12px">${esc(r.event_type || '')}</div></td><td>${esc(r.client_name)}</td><td>${dOnly(r.event_date)}${r.start_time ? ' ' + esc(r.start_time) : ''}</td><td>${r.guests}</td><td>${ctTag(r.status)}</td>
      <td>${money(r.calc.total)}</td><td style="color:${fNum(r.calc.balance) > 0.005 ? 'var(--bad)' : 'inherit'}">${money(r.calc.balance)}</td>${cost ? `<td>${r.calc.profit != null ? money(r.calc.profit) + ` <span style="color:var(--mu);font-size:12px">${pct(r.calc.margin_pct)}</span>` : ''}</td>` : ''}<td><button class="btn s g" data-o="${r.id}">${L('فتح', 'Open')}</button></td></tr>`).join('') || `<tr><td colspan="10">${t('no_data')}</td></tr>`}</tbody></table></div>`;
  $('#cF').onchange = e => { catFilter = e.target.value; ctEvents(); };
  document.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { catView = b.dataset.o; catSub = 'items'; pageCatering(); });
  bindExport('cex', () => ({name: 'catering-events', title: L('مناسبات الكيترينج', 'Catering events'), head: ['#', L('المناسبة', 'Event'), L('العميل', 'Client'), t('date'), L('أفراد', 'Guests'), L('الحالة', 'Status'), L('الإجمالي', 'Total'), L('المتبقي', 'Balance')],
    rows: rows.map(r => [r.ev_no, r.title, r.client_name, r.event_date, r.guests, r.status, fNum(r.calc.total), fNum(r.calc.balance)])}));
}
async function ctCal(){
  const d0 = new Date(); const first = new Date(d0.getFullYear(), d0.getMonth() + catMonth, 1), last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
  const data = await fget('catering_calendar', {p_from: lcl(first), p_to: lcl(last)}); if (!data) return;
  const by = {}; (data.events || []).forEach(e => (by[e.event_date] = by[e.event_date] || []).push(e));
  const mx = fNum(data.max_guests); const lead = (first.getDay() + 1) % 7; const days = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'];
  let cells = ''; for (let i = 0; i < lead; i++) cells += '<div></div>';
  for (let d = 1; d <= last.getDate(); d++) { const key = lcl(new Date(first.getFullYear(), first.getMonth(), d)), ev = by[key] || [], g = ev.reduce((s, e) => s + e.guests, 0), over = mx > 0 && g > mx;
    cells += `<div class="card" style="padding:6px;min-height:78px;${over ? 'outline:2px solid var(--bad)' : ''}"><b>${d}</b>${g ? `<span style="font-size:11px;color:${over ? 'var(--bad)' : 'var(--mu)'}"> · ${g} ${L('فرد', 'pax')}${over ? ' ⚠️' : ''}</span>` : ''}${ev.map(e => `<div class="tag ${CT_ST[e.status][2]}" style="display:block;margin-top:3px;cursor:pointer;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" data-o="${e.id}">${esc(e.start_time || '')} ${esc(e.title)}</div>`).join('')}</div>`; }
  $('#cBody').innerHTML = `<div class="bar"><button class="btn g" id="cP">→</button><b>${first.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', {month: 'long', year: 'numeric'})}</b><button class="btn g" id="cN">←</button></div>
    ${mx ? `<p style="color:var(--mu);margin:0 0 8px">${L('أقصى عدد أفراد في اليوم', 'Max guests per day')}: ${mx} (${L('التعارض بيتعلّم بالأحمر', 'conflicts are red')})</p>` : ''}
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;direction:rtl">${days.map(x => `<div style="text-align:center;color:var(--mu)">${x}</div>`).join('')}${cells}</div>`;
  $('#cP').onclick = () => { catMonth--; ctCal(); }; $('#cN').onclick = () => { catMonth++; ctCal(); };
  document.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { catView = b.dataset.o; catSub = 'items'; pageCatering(); });
}
async function ctClients(){
  const c = await fget('catering_clients_list'); if (!c) return; const can = has('catering.manage');
  $('#cBody').innerHTML = `<div class="bar">${can ? `<button class="btn g" id="clN">+ ${L('عميل', 'Client')}</button>` : ''}</div><div class="card tw"><table><thead><tr><th>${t('name')}</th><th>${L('النوع', 'Type')}</th><th>${L('التليفون', 'Phone')}</th><th>${L('مناسبات', 'Events')}</th><th>${L('إجمالي التعامل', 'Billed')}</th><th>${L('مستحق', 'Balance')}</th><th></th></tr></thead><tbody>
    ${c.map(x => `<tr style="${x.is_active ? '' : 'opacity:.5'}"><td><b>${esc(x.name)}</b><div style="color:var(--mu);font-size:12px">${esc(x.contact_name || '')}</div></td><td>${x.kind === 'company' ? L('شركة', 'Company') : L('فرد', 'Individual')}</td><td>${esc(x.phone || '')}</td><td>${x.events}</td><td>${money(x.billed)}</td><td style="color:${fNum(x.balance) > 0 ? 'var(--bad)' : 'inherit'}">${money(x.balance)}</td><td>${can ? `<button class="btn s g" data-c="${x.id}">✎</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="7">${t('no_data')}</td></tr>`}</tbody></table></div>`;
  if (can) { $('#clN').onclick = () => clientModal(null, ctClients); document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => clientModal(c.find(x => x.id === b.dataset.c), ctClients)); }
}
function clientModal(c, after){
  const f = (id, l, v) => `<div class="fl"><label>${l}</label><input id="${id}" value="${esc(v || '')}"></div>`;
  fModal(c ? L('تعديل عميل', 'Edit client') : L('عميل جديد', 'New client'), `${f('kN', L('الاسم *', 'Name *'), c && c.name)}<div class="fl"><label>${L('النوع', 'Type')}</label><select id="kK"><option value="company">${L('شركة', 'Company')}</option><option value="individual" ${c && c.kind === 'individual' ? 'selected' : ''}>${L('فرد', 'Individual')}</option></select></div>
    ${f('kC', L('اسم المسؤول', 'Contact person'), c && c.contact_name)}${f('kP', L('التليفون / واتساب', 'Phone / WhatsApp'), c && c.phone)}${f('kE', L('البريد', 'Email'), c && c.email)}${f('kA', L('العنوان', 'Address'), c && c.address)}${f('kT', L('الرقم الضريبي', 'Tax no.'), c && c.tax_id)}${f('kO', t('notes'), c && c.notes)}`,
    async o => { const {data, error} = await frpc('catering_client_save', {p: {id: c ? c.id : null, name: fv(o, 'kN'), kind: fv(o, 'kK'), contact_name: fv(o, 'kC'), phone: fv(o, 'kP'), email: fv(o, 'kE'), address: fv(o, 'kA'), tax_id: fv(o, 'kT'), notes: fv(o, 'kO')}}); if (!error) after(data); return !error; });
}
async function ctReport(){
  const d = perDates(catPer); const r = await fget('catering_report', {p_from: d.from, p_to: d.to}); if (!r) return;
  const dn = r.done || {}; const mg = fNum(dn.revenue) > 0 ? fNum(dn.profit) / fNum(dn.revenue) * 100 : null;
  $('#cBody').innerHTML = `<div class="bar">${periodSel(catPer, 'cp')}${exportBtns('crx')}</div><div class="grid">${tile(L('مناسبات منفّذة', 'Delivered events'), fNum(dn.events))}${tile(L('الإيراد (بدون ضريبة)', 'Revenue (ex-VAT)'), money(dn.revenue))}${tile(L('التكلفة', 'Cost'), money(dn.cost))}${tile(L('صافي الربح', 'Net profit'), money(dn.profit) + (mg != null ? ` (${pct(mg)})` : ''), fNum(dn.profit) < 0 ? 'var(--bad)' : 'var(--ok)')}${tile(L('مؤكد ولسه', 'Pipeline'), money((r.pipeline || {}).value))}${tile(L('مستحق التحصيل', 'Receivable'), money(r.receivable), 'var(--bad)')}</div>
    <div class="card tw"><table><thead><tr><th>#</th><th>${L('المناسبة', 'Event')}</th><th>${L('العميل', 'Client')}</th><th>${t('date')}</th><th>${L('أفراد', 'Guests')}</th><th>${L('الإيراد', 'Revenue')}</th><th>${L('التكلفة', 'Cost')}</th><th>${L('الربح', 'Profit')}</th><th>%</th><th>${L('ربح/فرد', 'Profit/guest')}</th></tr></thead><tbody>
    ${(r.rows || []).filter(x => x.status !== 'cancelled').map(x => `<tr><td>${esc(x.ev_no)}</td><td>${esc(x.title)} ${ctTag(x.status)}</td><td>${esc(x.client_name)}</td><td>${dOnly(x.event_date)}</td><td>${x.guests}</td><td>${money(x.taxable)}</td><td>${money(x.cost_act)}</td><td style="color:${fNum(x.profit) < 0 ? 'var(--bad)' : 'var(--ok)'}"><b>${money(x.profit)}</b></td><td>${pct(x.margin_pct)}</td><td>${x.guests > 0 ? money(fNum(x.profit) / x.guests) : '—'}</td></tr>`).join('') || `<tr><td colspan="10">${t('no_data')}</td></tr>`}</tbody></table></div>
    <div class="grid" style="margin-top:12px"><div class="card tw"><b>${L('حسب العميل', 'By client')}</b><table><tbody>${(r.by_client || []).map(x => `<tr><td>${esc(x.client)}</td><td>${x.events}</td><td>${money(x.revenue)}</td><td>${money(x.profit)}</td></tr>`).join('') || `<tr><td>${t('no_data')}</td></tr>`}</tbody></table></div>
    <div class="card tw"><b>${L('حسب الشهر', 'By month')}</b><table><tbody>${(r.by_month || []).map(x => `<tr><td>${x.month}</td><td>${x.events}</td><td>${money(x.revenue)}</td><td>${money(x.profit)}</td></tr>`).join('') || `<tr><td>${t('no_data')}</td></tr>`}</tbody></table></div></div>`;
  bindPer(catPer, 'cp', ctReport);
  bindExport('crx', () => ({name: 'catering-report', title: L('تقرير الكيترينج', 'Catering report') + ' ' + d.from + ' → ' + d.to, head: ['#', L('المناسبة', 'Event'), L('العميل', 'Client'), t('date'), L('أفراد', 'Guests'), L('الإيراد', 'Revenue'), L('التكلفة', 'Cost'), L('الربح', 'Profit')],
    rows: (r.rows || []).filter(x => x.status !== 'cancelled').map(x => [x.ev_no, x.title, x.client_name, x.event_date, x.guests, fNum(x.taxable), fNum(x.cost_act), fNum(x.profit)])}));
}
async function ctSettings(){
  const s = await fget('catering_settings_get'); if (!s) return;
  const n = (id, l, v, h) => `<div class="fl"><label>${l}</label><input id="${id}" type="number" min="0" step="any" value="${v ?? 0}" style="max-width:160px">${h ? `<small style="color:var(--mu)">${h}</small>` : ''}</div>`;
  $('#cBody').innerHTML = `<div class="card">${n('sW', L('نسبة الهالك والزيادة في الخامات % (افتراضي للمناسبات الجديدة)', 'Default waste / safety margin %'), s.waste_pct)}${n('sO', L('نسبة تحميل تكاليف التشغيل % على المناسبة', 'Default overhead allocation %'), s.overhead_pct)}${n('sM', L('هامش الربح المستهدف %', 'Target margin %'), s.target_margin, L('بيستخدم في السعر المقترح', 'Used for the suggested price'))}
    ${n('sD', L('نسبة العربون % المقترحة', 'Suggested deposit %'), s.deposit_pct)}${n('sV', L('مدة صلاحية العرض بالأيام', 'Quote validity (days)'), s.validity_days)}${n('sG', L('أقصى عدد أفراد في اليوم (0 = بدون حد)', 'Max guests per day (0 = none)'), s.max_guests_per_day)}
    <div class="fl"><label>${L('بيانات الدفع (تظهر في عرض السعر): حساب بنكي، إنستا باي، أرقام المحافظ', 'Payment details (shown on the quote)')}</label><textarea id="sP" rows="4" placeholder="${L('مثال: إنستا باي: name@instapay\nفودافون كاش: 010xxxxxxxx\nبنك ... حساب رقم ...', '')}">${esc(s.payment_info || '')}</textarea></div>
    <div class="fl"><label>${L('الشروط والأحكام الافتراضية', 'Default terms')}</label><textarea id="sT" rows="6">${esc(s.terms || '')}</textarea></div><button class="btn" id="sSv">${t('save')}</button></div>`;
  $('#sSv').onclick = async () => { const {error} = await frpc('catering_settings_save', {p: {waste_pct: +$('#sW').value, overhead_pct: +$('#sO').value, target_margin: +$('#sM').value, deposit_pct: +$('#sD').value, validity_days: +$('#sV').value, max_guests_per_day: +$('#sG').value, payment_info: $('#sP').value, terms: $('#sT').value}}); if (!error) ctSettings(); };
}

/* ================= المحرر ================= */
let CT_REC = [], CT_CLIENTS = [], CT_SET = {};
async function catNew(id){
  const [rec, cl, set] = await Promise.all([fget('catering_recipes_pick'), fget('catering_clients_list'), fget('catering_settings_get')]); if (!rec || !cl) return;
  CT_REC = rec; CT_CLIENTS = cl.filter(c => c.is_active); CT_SET = set || {};
  if (id) { const g = await fget('catering_get', {p_id: id}); if (!g) return; const e = g.event;
    catEd = {id, e: {...e}, full: ['quote', 'confirmed'].includes(e.status), lines: g.lines.map(l => ({kind: l.kind, recipe_id: l.recipe_id, name: l.name, unit: l.unit, qty: l.qty, unit_price: l.unit_price, unit_cost: l.custom_cost, notes: l.notes, emoji: l.emoji})),
      costs: (g.costs || []).map(c => ({...c})), inst: (g.calc.installments || []).map(i => ({label: i.label, due_date: i.due_date, amount: i.amount}))}; }
  else catEd = {id: null, full: true, e: {client_id: CT_CLIENTS[0] ? CT_CLIENTS[0].id : '', title: '', event_type: '', event_date: lcl(new Date(Date.now() + 7 * 864e5)), start_time: '', end_time: '', venue: '', guests: 50, branch_id: (myBrs()[0] || {}).id || '', warehouse_id: '',
      waste_pct: CT_SET.waste_pct ?? 5, overhead_pct: CT_SET.overhead_pct ?? 0, discount: 0, service_pct: 0, vat_on: false, deposit_required: 0, valid_until: '', notes: '', terms: CT_SET.terms || '', payment_info: CT_SET.payment_info || ''}, lines: [], costs: [], inst: []};
  pageCatering();
}
function ctTotals(){
  const E = catEd, e = E.e, N = x => Number(x) || 0, R = id => CT_REC.find(r => r.id === id) || {};
  const rev = E.lines.reduce((s, l) => s + N(l.qty) * N(l.unit_price), 0);
  const food = E.lines.reduce((s, l) => s + (l.kind === 'recipe' ? N(l.qty) * N(R(l.recipe_id).ing_cost) : 0), 0), pack = E.lines.reduce((s, l) => s + (l.kind === 'recipe' ? N(l.qty) * N(R(l.recipe_id).pack_cost) : 0), 0);
  const custom = E.lines.reduce((s, l) => s + (l.kind === 'custom' ? N(l.qty) * N(l.unit_cost) : 0), 0), extra = E.costs.reduce((s, c) => s + N(c.qty) * N(c.unit_cost), 0);
  const foodw = food * (1 + N(e.waste_pct) / 100), over = (foodw + custom + pack) * N(e.overhead_pct) / 100, cost = foodw + pack + custom + extra + over;
  const srv = Math.max(rev - N(e.discount), 0) * N(e.service_pct) / 100, taxable = Math.max(rev - N(e.discount), 0) + srv, vat = e.vat_on ? taxable * N(e.vat_rate || 14) / 100 : 0, total = taxable + vat;
  return {rev, food: foodw, pack, custom, extra, over, cost, srv, taxable, vat, total, profit: taxable - cost, margin: taxable > 0 ? (taxable - cost) / taxable * 100 : null};
}
function ctPanel(){
  const T = ctTotals(), g = Number(catEd.e.guests) || 0, c = catEd.can_cost !== false && has('catering.cost'), tm = Number(CT_SET.target_margin) || 30;
  const sug = c && T.cost > 0 ? T.cost / (1 - tm / 100) : 0;
  return `<div class="card"><div class="kv"><span>${L('إجمالي الأصناف', 'Items')}</span><b>${money(T.rev)}</b></div><div class="kv"><span>${L('− خصم', '− Discount')}</span><b>${money(catEd.e.discount)}</b></div><div class="kv"><span>${L('+ رسوم خدمة', '+ Service')}</span><b>${money(T.srv)}</b></div>${catEd.e.vat_on ? `<div class="kv"><span>${L('+ ضريبة', '+ VAT')}</span><b>${money(T.vat)}</b></div>` : ''}
    <div class="kv" style="border-top:1px solid var(--bd);padding-top:6px"><span><b>${L('الإجمالي للعميل', 'Client total')}</b></span><b style="font-size:18px">${money(T.total)}</b></div>${g ? `<div class="kv"><span>${L('سعر الفرد', 'Per guest')}</span><b>${money(T.total / g)}</b></div>` : ''}
    ${c ? `<hr><div class="kv"><span>${L('خامات (بالهالك)', 'Food (incl. waste)')}</span><span>${money(T.food)}</span></div><div class="kv"><span>${L('تعبئة', 'Packaging')}</span><span>${money(T.pack)}</span></div><div class="kv"><span>${L('أصناف مخصصة', 'Custom items')}</span><span>${money(T.custom)}</span></div><div class="kv"><span>${L('عمالة ونقل ومعدات وأخرى', 'Labor, transport, other')}</span><span>${money(T.extra)}</span></div><div class="kv"><span>${L('تحميل تشغيل', 'Overhead')}</span><span>${money(T.over)}</span></div>
      <div class="kv"><span><b>${L('إجمالي التكلفة', 'Total cost')}</b></span><b>${money(T.cost)}</b></div><div class="kv"><span><b>${L('الربح المتوقع', 'Expected profit')}</b></span><b style="color:${T.profit < 0 ? 'var(--bad)' : 'var(--ok)'}">${money(T.profit)} (${pct(T.margin)})</b></div>
      ${sug ? `<div class="kv"><span>${L('السعر المقترح لهامش', 'Suggested price for margin')} ${tm}%</span><b>${money(sug)}${g ? ` · ${money(sug / g)} ${L('للفرد', '/guest')}` : ''}</b></div><button class="btn s g" id="eApply" style="margin-top:6px">${L('طبّق السعر المقترح على الأصناف', 'Apply suggested price to items')}</button>` : ''}` : ''}</div>`;
}
function catEditor(){
  const E = catEd, e = E.e, full = E.full, dis = full ? '' : 'disabled', cost = has('catering.cost');
  const inp = (k, l, type, extra) => `<div class="fl"><label>${l}</label><input data-g="e" data-k="${k}" type="${type || 'text'}" value="${esc(e[k] ?? '')}" ${dis} ${extra || ''}></div>`;
  const whs = REF.warehouses.filter(w => w.is_active);
  $('#content').innerHTML = `<div class="bar"><button class="btn g" id="eBack">←</button><h1>${E.id ? esc(e.ev_no || '') + ' — ' : ''}${L('عرض سعر / مناسبة', 'Quote / event')}</h1><button class="btn" id="eSave">${t('save')}</button></div>
    ${full ? '' : `<div class="card" style="background:var(--wb);color:var(--wt)">${L('المناسبة بدأ تجهيزها: متاح تعديل التكاليف الفعلية والدفعات المخططة بس.', 'Preparation started: only costs and installment plan can be edited.')}</div>`}
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;align-items:start"><div>
    <div class="card"><b>${L('بيانات المناسبة', 'Event details')}</b>
      <div class="fl"><label>${L('العميل *', 'Client *')}</label><div style="display:flex;gap:6px"><select data-g="e" data-k="client_id" ${dis}>${CT_CLIENTS.map(c => `<option value="${c.id}" ${e.client_id === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>${full ? `<button class="btn s g" id="eCl">+</button>` : ''}</div></div>
      ${inp('title', L('اسم المناسبة *', 'Title *'))}${inp('event_type', L('نوع المناسبة (حفلة، مؤتمر، عزومة...)', 'Type'))}${inp('event_date', L('التاريخ *', 'Date *'), 'date')}
      <div style="display:flex;gap:8px">${inp('start_time', L('من', 'From'), 'time')}${inp('end_time', L('إلى', 'To'), 'time')}</div>${inp('venue', L('المكان', 'Venue'))}${inp('guests', L('عدد الأفراد', 'Guests'), 'number', 'min="0"')}
      <div class="fl"><label>${L('الفرع (مركز التكلفة)', 'Branch (cost center)')}</label><select data-g="e" data-k="branch_id" ${dis}>${myBrs().map(b => `<option value="${b.id}" ${e.branch_id === b.id ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}</select></div>
      <div class="fl"><label>${L('مخزن سحب الخامات', 'Source warehouse')}</label><select data-g="e" data-k="warehouse_id" ${dis}><option value="">— ${L('بدون (مشتريات مباشرة)', 'None (direct purchase)')} —</option>${whs.map(w => `<option value="${w.id}" ${e.warehouse_id === w.id ? 'selected' : ''}>${esc(nm(w))}</option>`).join('')}</select></div></div>
    <div class="card" style="margin-top:12px"><b>${L('التسعير', 'Pricing')}</b>${inp('discount', L('خصم (مبلغ)', 'Discount'), 'number', 'min="0"')}${inp('service_pct', L('رسوم خدمة %', 'Service %'), 'number', 'min="0"')}
      <label style="display:flex;gap:8px;margin:6px 0"><input type="checkbox" data-g="e" data-k="vat_on" ${e.vat_on ? 'checked' : ''} ${dis}> ${L('إضافة ضريبة القيمة المضافة على العرض', 'Add VAT on top')}</label>${inp('deposit_required', L('العربون المطلوب', 'Deposit required'), 'number', 'min="0"')}${inp('valid_until', L('العرض ساري حتى', 'Valid until'), 'date')}
      ${cost ? `<div style="display:flex;gap:8px">${inp('waste_pct', L('هالك وزيادة %', 'Waste %'), 'number', 'min="0"')}${inp('overhead_pct', L('تحميل تشغيل %', 'Overhead %'), 'number', 'min="0"')}</div>` : ''}</div>
    <div class="card" style="margin-top:12px"><div class="fl"><label>${t('notes')}</label><textarea data-g="e" data-k="notes" rows="2" ${dis}>${esc(e.notes || '')}</textarea></div><div class="fl"><label>${L('الشروط', 'Terms')}</label><textarea data-g="e" data-k="terms" rows="4" ${dis}>${esc(e.terms || '')}</textarea></div>
      <div class="fl"><label>${L('بيانات الدفع (تظهر في العرض)', 'Payment details')}</label><textarea data-g="e" data-k="payment_info" rows="3" ${dis}>${esc(e.payment_info || '')}</textarea></div></div></div>
    <div><div id="ePanel" style="position:sticky;top:8px">${ctPanel()}</div></div></div>
    <div class="card tw" style="margin-top:12px"><div class="bar"><b>${L('الأصناف والأسعار', 'Items & prices')}</b>${full ? `<select id="eRec" style="max-width:240px"><option value="">+ ${L('إضافة وجبة من المنيو', 'Add a menu dish')}</option>${CT_REC.map(r => `<option value="${r.id}">${r.emoji || ''} ${esc(r.name_ar)}</option>`).join('')}</select><button class="btn s g" id="eCus">+ ${L('صنف مخصص', 'Custom item')}</button><button class="btn s g" id="eGst">${L('الكمية = عدد الأفراد', 'Qty = guests')}</button>` : ''}</div>
      <table><thead><tr><th>${L('الصنف', 'Item')}</th><th>${L('الكمية', 'Qty')}</th><th>${L('سعر الوحدة', 'Unit price')}</th>${cost ? `<th>${L('تكلفة الوحدة', 'Unit cost')}</th>` : ''}<th>${L('الإجمالي', 'Total')}</th><th></th></tr></thead><tbody>
      ${E.lines.map((l, i) => { const r = CT_REC.find(x => x.id === l.recipe_id) || {}, uc = l.kind === 'recipe' ? (Number(r.ing_cost || 0) + Number(r.pack_cost || 0)) : l.unit_cost;
        return `<tr><td>${l.kind === 'recipe' ? `${l.emoji || r.emoji || ''} ${esc(l.name)}` : `<input data-g="lines" data-i="${i}" data-k="name" value="${esc(l.name || '')}" placeholder="${L('اسم الصنف', 'Item name')}" ${dis}>`}</td>
        <td><input type="number" min="0" step="any" data-g="lines" data-i="${i}" data-k="qty" value="${l.qty}" style="width:90px" ${dis}></td><td><input type="number" min="0" step="any" data-g="lines" data-i="${i}" data-k="unit_price" value="${l.unit_price}" style="width:100px" ${dis}></td>
        ${cost ? `<td>${l.kind === 'recipe' ? money(uc) : `<input type="number" min="0" step="any" data-g="lines" data-i="${i}" data-k="unit_cost" value="${l.unit_cost ?? 0}" style="width:90px" ${dis}>`}</td>` : ''}<td data-t="${i}"><b>${money(l.qty * l.unit_price)}</b></td><td>${full ? `<button class="btn s g" data-rm="lines:${i}">✕</button>` : ''}</td></tr>`; }).join('') || `<tr><td colspan="6">${L('ضيف أصناف من المنيو أو أصناف مخصصة', 'Add menu dishes or custom items')}</td></tr>`}</tbody></table></div>
    ${cost ? `<div class="card tw" style="margin-top:12px"><div class="bar"><b>${L('تكاليف المناسبة (عمالة، نقل، تعبئة، معدات)', 'Event costs')}</b><button class="btn s g" id="eCost">+ ${L('بند تكلفة', 'Add cost')}</button></div>
      <table><thead><tr><th>${L('النوع', 'Type')}</th><th>${L('البيان', 'Description')}</th><th>${L('كمية/ساعات', 'Qty / hours')}</th><th>${L('سعر الوحدة', 'Unit cost')}</th><th>${L('الفعلي (بعد التنفيذ)', 'Actual')}</th><th title="${L('مصروف فعلي إضافي بيدخل في الأرباح والخسائر (مش مرتبات ثابتة)', '')}">${L('مصروف فعلي؟', 'Cash cost?')}</th><th></th></tr></thead><tbody>
      ${E.costs.map((c, i) => `<tr><td><select data-g="costs" data-i="${i}" data-k="category">${Object.keys(CT_CAT).map(k => `<option value="${k}" ${c.category === k ? 'selected' : ''}>${L(...CT_CAT[k])}</option>`).join('')}</select></td><td><input data-g="costs" data-i="${i}" data-k="description" value="${esc(c.description || '')}"></td>
        <td><input type="number" min="0" step="any" data-g="costs" data-i="${i}" data-k="qty" value="${c.qty}" style="width:80px"></td><td><input type="number" min="0" step="any" data-g="costs" data-i="${i}" data-k="unit_cost" value="${c.unit_cost}" style="width:90px"></td>
        <td><input type="number" min="0" step="any" data-g="costs" data-i="${i}" data-k="actual_amount" value="${c.actual_amount ?? ''}" style="width:100px" placeholder="—"></td><td><input type="checkbox" data-g="costs" data-i="${i}" data-k="cash_cost" ${c.cash_cost ? 'checked' : ''}></td><td><button class="btn s g" data-rm="costs:${i}">✕</button></td></tr>`).join('') || `<tr><td colspan="7">${t('no_data')}</td></tr>`}</tbody></table>
      <p style="color:var(--mu);font-size:12px">${L('عمالة المرتبات الثابتة اتركها «مصروف فعلي» غير مفعّل عشان متتحسبش مرتين في الأرباح والخسائر. العمالة اليومية الإضافية فعّلها.', 'Leave "cash cost" off for salaried staff to avoid double counting in the P&L; turn it on for extra daily labor.')}</p></div>` : ''}
    <div class="card tw" style="margin-top:12px"><div class="bar"><b>${L('خطة الدفع (دفعات)', 'Payment plan')}</b><button class="btn s g" id="eIns">+ ${L('دفعة', 'Installment')}</button><button class="btn s g" id="eDep">${L('عربون ' + (CT_SET.deposit_pct || 50) + '% + الباقي عند التسليم', 'Deposit + balance on delivery')}</button></div>
      <table><tbody>${E.inst.map((x, i) => `<tr><td><input data-g="inst" data-i="${i}" data-k="label" value="${esc(x.label || '')}" placeholder="${L('اسم الدفعة', 'Label')}"></td><td><input type="date" data-g="inst" data-i="${i}" data-k="due_date" value="${x.due_date || ''}"></td><td><input type="number" min="0" step="any" data-g="inst" data-i="${i}" data-k="amount" value="${x.amount}" style="width:110px"></td><td><button class="btn s g" data-rm="inst:${i}">✕</button></td></tr>`).join('') || `<tr><td>${t('no_data')}</td></tr>`}</tbody></table></div>`;
  const upd = () => { $('#ePanel').innerHTML = ctPanel(); bindApply(); E.lines.forEach((l, i) => { const c = document.querySelector(`[data-t="${i}"]`); if (c) c.innerHTML = `<b>${money(l.qty * l.unit_price)}</b>`; }); };
  document.querySelectorAll('[data-g]').forEach(el => { const h = () => { const g = el.dataset.g, k = el.dataset.k, v = el.type === 'checkbox' ? el.checked : el.value; (g === 'e' ? E.e : E[g][+el.dataset.i])[k] = (el.type === 'number' && v !== '') ? Number(v) : v; if (g !== 'e' || ['discount', 'service_pct', 'vat_on', 'waste_pct', 'overhead_pct', 'guests'].includes(k)) upd(); }; el.oninput = h; if (el.tagName === 'SELECT' || el.type === 'checkbox') el.onchange = h; });
  const bindApply = () => { const b = $('#eApply'); if (b) b.onclick = () => { const T = ctTotals(), tm = Number(CT_SET.target_margin) || 30, want = T.cost / (1 - tm / 100), f = T.taxable > 0 ? want / T.taxable : 1; E.lines.forEach(l => { l.unit_price = Math.round(l.unit_price * f * 100) / 100; }); catEditor(); }; }; bindApply();
  document.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { const [g, i] = b.dataset.rm.split(':'); E[g].splice(+i, 1); catEditor(); });
  $('#eBack').onclick = () => { const id = E.id; catEd = null; if (id) catView = id; pageCatering(); };
  if (full) {
    $('#eRec').onchange = ev => { const r = CT_REC.find(x => x.id === ev.target.value); if (!r) return; E.lines.push({kind: 'recipe', recipe_id: r.id, name: r.name_ar, emoji: r.emoji, qty: Number(E.e.guests) || 1, unit_price: Number(r.selling_price) || 0}); catEditor(); };
    $('#eCus').onclick = () => { E.lines.push({kind: 'custom', name: '', qty: 1, unit_price: 0, unit_cost: 0}); catEditor(); };
    $('#eGst').onclick = () => { E.lines.forEach(l => { l.qty = Number(E.e.guests) || 1; }); catEditor(); };
    $('#eCl').onclick = () => clientModal(null, async id => { const cl = await fget('catering_clients_list'); CT_CLIENTS = (cl || []).filter(c => c.is_active); E.e.client_id = id; catEditor(); });
  }
  if ($('#eCost')) $('#eCost').onclick = () => { E.costs.push({category: 'labor', description: '', qty: 1, unit_cost: 0, actual_amount: null, cash_cost: false}); catEditor(); };
  $('#eIns').onclick = () => { E.inst.push({label: '', due_date: E.e.event_date, amount: 0}); catEditor(); };
  $('#eDep').onclick = () => { const T = ctTotals(), p = Number(CT_SET.deposit_pct) || 50, d = Math.round(T.total * p) / 100; E.inst = [{label: L('عربون', 'Deposit'), due_date: lcl(new Date()), amount: d}, {label: L('الباقي عند التسليم', 'Balance on delivery'), due_date: E.e.event_date, amount: Math.round((T.total - d) * 100) / 100}]; E.e.deposit_required = d; catEditor(); };
  $('#eSave').onclick = async () => {
    const x = E.e, p = {id: E.id, installments: E.inst.map(i => ({label: i.label, due_date: i.due_date, amount: Number(i.amount) || 0})).filter(i => i.amount > 0)};
    if (cost) p.costs = E.costs.map(c => ({category: c.category, description: c.description, qty: Number(c.qty) || 1, unit_cost: Number(c.unit_cost) || 0, actual_amount: c.actual_amount === '' || c.actual_amount == null ? null : Number(c.actual_amount), cash_cost: !!c.cash_cost, employee_id: c.employee_id || null}));
    if (full) Object.assign(p, {client_id: x.client_id, title: x.title, event_type: x.event_type, event_date: x.event_date, start_time: x.start_time || null, end_time: x.end_time || null, venue: x.venue, guests: Number(x.guests) || 0, branch_id: x.branch_id, warehouse_id: x.warehouse_id || null,
      waste_pct: cost ? Number(x.waste_pct) : undefined, overhead_pct: cost ? Number(x.overhead_pct) : undefined, discount: Number(x.discount) || 0, service_pct: Number(x.service_pct) || 0, vat_on: !!x.vat_on, deposit_required: Number(x.deposit_required) || 0, valid_until: x.valid_until || null, notes: x.notes, terms: x.terms, payment_info: x.payment_info,
      lines: E.lines.map(l => ({kind: l.kind, recipe_id: l.recipe_id || null, name: l.name, unit: l.unit || null, qty: Number(l.qty), unit_price: Number(l.unit_price) || 0, unit_cost: l.kind === 'custom' ? Number(l.unit_cost) || 0 : null, notes: l.notes || null}))});
    const {data, error} = await frpc('catering_event_save', {p}); if (error) return; catEd = null; catView = data; catSub = 'items'; pageCatering();
  };
}

/* ================= تفاصيل المناسبة ================= */
async function catDetail(){
  const g = await fget('catering_get', {p_id: catView}); if (!g) { catView = null; return pageCatering(); }
  const e = g.event, c = g.calc, cl = g.client || {}, cm = g.can_manage, cost = g.can_cost, st = e.status, bal = fNum(c.balance);
  const sub = [['items', L('الأصناف', 'Items')], ['pay', L('الدفعات', 'Payments')], ['stock', L('المشتريات والمخزون', 'Shopping & stock')], ...(cost ? [['cost', L('التكلفة والربحية', 'Costs & profit')]] : [])];
  if (!sub.some(x => x[0] === catSub)) catSub = 'items';
  const acts = [];
  if (cm && ['quote', 'confirmed', 'in_prep', 'delivered'].includes(st)) acts.push(`<button class="btn g" id="dEdit">✎ ${L('تعديل', 'Edit')}</button>`);
  if (cm && st === 'quote') acts.push(`<button class="btn" id="dConf">✅ ${L('تأكيد المناسبة', 'Confirm')}</button>`);
  if (cm && st === 'confirmed') acts.push(`<button class="btn" id="dIssue">📦 ${L('بدء التجهيز وصرف الخامات', 'Start prep & issue stock')}</button>`);
  if (cm && ['confirmed', 'in_prep'].includes(st)) acts.push(`<button class="btn" id="dDel">🚚 ${L('تم التسليم', 'Delivered')}</button>`);
  if (cm && st === 'delivered') acts.push(`<button class="btn" id="dClose">🔒 ${L('إقفال المناسبة', 'Close event')}</button>`);
  if (cm && ['quote', 'confirmed', 'in_prep'].includes(st)) acts.push(`<button class="btn g" id="dCan">✖ ${L('إلغاء', 'Cancel')}</button>`);
  $('#content').innerHTML = `<div class="bar"><button class="btn g" id="dBack">←</button><h1>${esc(e.ev_no)} — ${esc(e.title)}</h1>${ctTag(st)}</div>
    <p style="color:var(--mu);margin:0 0 8px">${esc(cl.name || '')} · ${dOnly(e.event_date)} ${esc(e.start_time || '')}${e.end_time ? '-' + esc(e.end_time) : ''} · ${e.guests} ${L('فرد', 'guests')}${e.venue ? ' · ' + esc(e.venue) : ''}${cl.phone ? ' · ' + esc(cl.phone) : ''}</p>
    <div class="bar">${acts.join('')}<button class="btn g" id="dPrint">🖨️ ${L('طباعة العرض', 'Print quote')}</button><button class="btn g" id="dWa">💬 ${L('واتساب', 'WhatsApp')}</button></div>
    <div class="grid">${tile(L('الإجمالي', 'Total'), money(c.total))}${tile(L('المدفوع', 'Paid'), money(c.net_paid), 'var(--ok)')}${tile(L('المتبقي', 'Balance'), money(bal), bal > 0.005 ? 'var(--bad)' : bal < -0.005 ? 'var(--warn,#b45309)' : 'var(--ok)')}${cost ? tile(L('الربح', 'Profit'), money(c.profit) + (c.margin_pct != null ? ` (${pct(c.margin_pct)})` : ''), fNum(c.profit) < 0 ? 'var(--bad)' : 'var(--ok)') : ''}</div>
    ${bal < -0.005 ? `<div class="card" style="color:var(--bad)">${L('فيه مبلغ مستحق ردّه للعميل: ', 'Refund due to client: ')}${money(-bal)}</div>` : ''}
    ${tabsHtml(sub.map(x => [x[0], '', x[1]]), catSub)}<div id="dBody"></div>`;
  document.querySelectorAll('[data-ft]').forEach(b => b.onclick = () => { catSub = b.dataset.ft; catDetail(); });
  $('#dBack').onclick = () => { catView = null; pageCatering(); };
  const body = $('#dBody');
  const stat = async (s, reason, fee, msg) => { const {error} = await frpc('catering_status', {p_id: e.id, p_status: s, p_reason: reason || null, p_fee: fee || 0}, msg); if (!error) catDetail(); };
  if ($('#dEdit')) $('#dEdit').onclick = () => { catView = null; catNew(e.id); };
  if ($('#dConf')) $('#dConf').onclick = () => stat('confirmed', null, 0, L('اتأكدت المناسبة', 'Confirmed'));
  if ($('#dIssue')) $('#dIssue').onclick = async () => { if (!e.warehouse_id) return toast(L('اختار مخزن السحب من تعديل المناسبة الأول', 'Choose the source warehouse via Edit first'), true); if (!confirm(L('هيتم خصم الخامات من المخزن. متأكد؟', 'Stock will be issued from the warehouse. Sure?'))) return; const {error} = await frpc('catering_issue_stock', {p_id: e.id}, L('اتصرفت الخامات', 'Stock issued')); if (!error) catDetail(); };
  if ($('#dDel')) $('#dDel').onclick = () => { if (confirm(L('تأكيد التسليم؟', 'Confirm delivery?'))) stat('delivered', null, 0, L('تم التسليم', 'Delivered')); };
  if ($('#dClose')) $('#dClose').onclick = () => { if (confirm(L('بعد الإقفال مفيش تعديل. متأكد؟', 'No edits after closing. Sure?'))) stat('closed', null, 0, L('اتقفلت', 'Closed')); };
  if ($('#dCan')) $('#dCan').onclick = () => { const r = prompt(L('سبب الإلغاء؟', 'Reason?')); if (!r) return; const fee = prompt(L('غرامة الإلغاء المخصومة من العميل (0 = بدون)', 'Cancellation fee (0 = none)'), '0'); if (fee === null) return; stat('cancelled', r, Number(fee) || 0, L('اتلغت', 'Cancelled')); };
  $('#dPrint').onclick = () => ctPrint(g); $('#dWa').onclick = () => ctWa(g);
  if (catSub === 'items') {
    body.innerHTML = `<div class="card tw"><table><thead><tr><th>${L('الصنف', 'Item')}</th><th>${L('الكمية', 'Qty')}</th><th>${L('سعر الوحدة', 'Unit price')}</th><th>${L('الإجمالي', 'Total')}</th></tr></thead><tbody>
      ${g.lines.map(l => `<tr><td>${l.emoji || ''} ${esc(l.name)}${l.notes ? `<div style="color:var(--mu);font-size:12px">${esc(l.notes)}</div>` : ''}</td><td>${nq(l.qty)}</td><td>${money(l.unit_price)}</td><td>${money(l.qty * l.unit_price)}</td></tr>`).join('')}
      <tr><td colspan="3">${L('إجمالي الأصناف', 'Items total')}</td><td><b>${money(c.revenue)}</b></td></tr>${fNum(c.discount) ? `<tr><td colspan="3">${L('خصم', 'Discount')}</td><td>− ${money(c.discount)}</td></tr>` : ''}${fNum(c.service) ? `<tr><td colspan="3">${L('رسوم خدمة', 'Service')}</td><td>${money(c.service)}</td></tr>` : ''}${fNum(c.vat) ? `<tr><td colspan="3">${L('ضريبة القيمة المضافة', 'VAT')}</td><td>${money(c.vat)}</td></tr>` : ''}
      <tr><td colspan="3"><b>${L('الإجمالي', 'Total')}</b></td><td><b>${money(c.total)}</b></td></tr></tbody></table></div>${e.notes ? `<div class="card" style="margin-top:12px">${esc(e.notes)}</div>` : ''}`;
  } else if (catSub === 'pay') {
    const canP = g.can_pay && st !== 'closed';
    body.innerHTML = `<div class="bar">${canP ? `<button class="btn" id="pNew">+ ${L('تسجيل دفعة', 'Record payment')}</button>` : ''}</div>
      <div class="card tw"><b>${L('خطة الدفع', 'Payment plan')}</b><table><tbody>${(c.installments || []).map(i => `<tr><td>${esc(i.label || '')}</td><td>${dOnly(i.due_date)}</td><td>${money(i.amount)}</td><td>${fNum(i.paid_part) >= fNum(i.amount) - 0.005 ? '✅' : `${money(i.paid_part)} ${L('مدفوع', 'paid')}`}</td></tr>`).join('') || `<tr><td>${L('مفيش خطة دفع. العربون المطلوب: ', 'No plan. Deposit required: ')}${money(e.deposit_required)}</td></tr>`}</tbody></table></div>
      <div class="card tw" style="margin-top:12px"><table><thead><tr><th>#</th><th>${t('date')}</th><th>${L('النوع', 'Kind')}</th><th>${L('الطريقة', 'Method')}</th><th>${L('المرجع', 'Ref')}</th><th>${L('المبلغ', 'Amount')}</th><th></th></tr></thead><tbody>
      ${g.payments.map(p => `<tr style="${p.status === 'void' ? 'opacity:.5;text-decoration:line-through' : ''}"><td>${esc(p.pay_no)}</td><td>${dOnly(p.pay_date)}</td><td>${({deposit: L('عربون', 'Deposit'), installment: L('دفعة', 'Installment'), final: L('تسوية نهائية', 'Final'), refund: L('رد مبلغ', 'Refund')})[p.kind]}</td><td>${ctMNm(p.method)}</td><td>${esc(p.reference || '')}</td><td><b>${p.kind === 'refund' ? '−' : ''}${money(p.amount)}</b></td>
        <td style="white-space:nowrap">${p.status === 'active' ? `<button class="btn s g" data-pr="${p.id}">🖨️</button> ` : ''}${canP && p.status === 'active' ? `<button class="btn s g" data-pv="${p.id}">${L('إلغاء', 'Void')}</button>` : p.status === 'void' ? esc(p.void_reason || '') : ''}</td></tr>`).join('') || `<tr><td colspan="7">${t('no_data')}</td></tr>`}</tbody></table></div>
      ${e.payment_info ? `<div class="card" style="margin-top:12px"><b>${L('بيانات الدفع', 'Payment details')}</b><pre style="white-space:pre-wrap;margin:6px 0 0;font-family:inherit">${esc(e.payment_info)}</pre></div>` : ''}`;
    if ($('#pNew')) $('#pNew').onclick = () => payCatModal(g);
    document.querySelectorAll('[data-pv]').forEach(b => b.onclick = async () => { const r = prompt(L('سبب الإلغاء؟', 'Reason?')); if (!r) return; const {error} = await frpc('catering_pay_void', {p_id: b.dataset.pv, p_reason: r}); if (!error) catDetail(); });
    document.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => ctReceipt(g, g.payments.find(p => p.id === b.dataset.pr)));
  } else if (catSub === 'stock') {
    const s = await fget('catering_shopping', {p_id: e.id}); if (!s) return;
    body.innerHTML = `<div class="bar">${!e.warehouse_id ? `<span class="tag off">${L('مفيش مخزن محدد: عدّل المناسبة واختار المخزن', 'No warehouse selected')}</span>` : ''}${cm && e.stock_issued && ['in_prep', 'delivered'].includes(st) ? `<button class="btn g" id="sRet">↩️ ${L('إرجاع متبقي للمخزن', 'Return leftovers')}</button>` : ''}${exportBtns('sx')}</div>
      <p style="color:var(--mu)">${L('الاحتياج محسوب من وصفات المنيو × الكمية × الهالك. العجز = اللي لازم يتشرى.', 'Need = recipes × qty × waste. Shortage = what must be purchased.')} ${e.stock_issued ? '✅ ' + L('الخامات اتصرفت من المخزن', 'Stock was issued') : ''}</p>
      <div class="card tw"><table><thead><tr><th>${L('الخامة', 'Item')}</th><th>${L('الاحتياج', 'Need')}</th><th>${L('في المخزن', 'In stock')}</th><th>${L('العجز', 'Shortage')}</th>${cost ? `<th>${L('تكلفة تقديرية', 'Est. cost')}</th>` : ''}</tr></thead><tbody>
      ${s.map(x => `<tr><td>${x.emoji || ''} ${esc(lang === 'ar' ? x.name_ar : (x.name_en || x.name_ar))}</td><td>${nq(x.need)} ${esc(lang === 'ar' ? x.unit_ar : x.unit_en)}</td><td>${nq(x.in_stock)}</td><td style="color:${fNum(x.shortage) > 0 ? 'var(--bad)' : 'inherit'}"><b>${nq(x.shortage)}</b></td>${cost ? `<td>${money(x.est_cost)}</td>` : ''}</tr>`).join('') || `<tr><td colspan="5">${L('مفيش وجبات من المنيو في المناسبة', 'No menu dishes in this event')}</td></tr>`}</tbody></table></div>`;
    bindExport('sx', () => ({name: e.ev_no + '-shopping', title: L('احتياج المناسبة ', 'Event needs ') + e.ev_no, head: [L('الخامة', 'Item'), L('الاحتياج', 'Need'), L('الوحدة', 'Unit'), L('في المخزن', 'In stock'), L('العجز', 'Shortage')], rows: s.map(x => [x.name_ar, fNum(x.need), x.unit_ar, fNum(x.in_stock), fNum(x.shortage)])}));
    if ($('#sRet')) $('#sRet').onclick = () => fModal(L('إرجاع متبقي للمخزن', 'Return leftovers'), `<p style="color:var(--mu)">${L('اكتب الكمية المرتجعة لكل خامة (سيبه فاضي لو مفيش).', 'Enter returned quantities.')}</p>${s.map(x => `<div class="fl"><label>${esc(x.name_ar)} (${esc(x.unit_ar)})</label><input type="number" min="0" step="any" data-ret="${x.item_id}"></div>`).join('')}`,
      async o => { const items = [...o.querySelectorAll('[data-ret]')].filter(i => Number(i.value) > 0).map(i => ({item_id: i.dataset.ret, qty: Number(i.value)})); if (!items.length) { toast(L('اكتب كمية واحدة على الأقل', 'Enter at least one'), true); return false; } const {error} = await frpc('catering_return_stock', {p_id: e.id, p_items: items}); if (!error) catDetail(); return !error; });
  } else {
    const cc = c.costs_by_cat || {}, act = c.actual_food != null;
    body.innerHTML = `<div class="grid">${tile(L('الإيراد (بدون ضريبة)', 'Revenue (ex-VAT)'), money(c.taxable))}${tile(L('التكلفة ' + (act ? 'الفعلية' : 'التقديرية'), act ? 'Actual cost' : 'Est. cost'), money(c.cost_act))}${tile(L('صافي الربح', 'Net profit'), money(c.profit) + ` (${pct(c.margin_pct)})`, fNum(c.profit) < 0 ? 'var(--bad)' : 'var(--ok)')}${c.per_guest_price != null ? tile(L('سعر الفرد / تكلفة الفرد', 'Price / cost per guest'), money(c.per_guest_price) + ' / ' + money(c.per_guest_cost)) : ''}</div>
      <div class="card"><div class="kv"><span>${L('خامات (تقدير بالهالك)', 'Food estimate (incl. waste)')}</span><b>${money(c.food_cost_w)}</b></div>${act ? `<div class="kv"><span>${L('خامات (فعلي من المخزن، بعد المرتجع)', 'Food actual (from stock)')}</span><b>${money(c.actual_food)}</b></div>` : ''}<div class="kv"><span>${L('تعبئة', 'Packaging')}</span><b>${money(c.pack_cost)}</b></div><div class="kv"><span>${L('أصناف مخصصة', 'Custom items')}</span><b>${money(c.custom_cost)}</b></div>
        ${Object.keys(cc).map(k => `<div class="kv"><span>${L(...CT_CAT[k])}</span><b>${money(cc[k])}</b></div>`).join('')}<div class="kv"><span>${L('تحميل تكاليف التشغيل', 'Overhead')}</span><b>${money(c.overhead)}</b></div>
        <div class="kv" style="border-top:1px solid var(--bd);padding-top:6px"><span><b>${L('إجمالي التكلفة', 'Total cost')}</b></span><b>${money(c.cost_act)}</b></div><div class="kv"><span>${L('التقدير الأصلي قبل التنفيذ', 'Original estimate')}</span><b>${money(c.cost_est)}</b></div><div class="kv"><span>${L('الربح المتوقع وقت العرض', 'Quoted profit')}</span><b>${money(c.profit_est)}</b></div></div>`;
  }
}
async function payCatModal(g){
  const e = g.event, c = g.calc, accs = await accOptions(); const bal = Math.max(fNum(c.balance), 0);
  const due = (c.installments || []).find(i => fNum(i.paid_part) < fNum(i.amount) - 0.005); const def = due ? Math.round((fNum(due.amount) - fNum(due.paid_part)) * 100) / 100 : bal;
  fModal(L('تسجيل دفعة', 'Record payment'), `<p style="color:var(--mu);margin-top:0">${L('المتبقي', 'Balance')}: <b>${money(c.balance)}</b></p>
    <div class="fl"><label>${L('النوع', 'Kind')}</label><select id="yK"><option value="${e.status === 'quote' || !g.payments.some(p => p.status === 'active') ? 'deposit' : 'installment'}">${e.status === 'quote' || !g.payments.some(p => p.status === 'active') ? L('عربون', 'Deposit') : L('دفعة', 'Installment')}</option><option value="final">${L('تسوية نهائية', 'Final settlement')}</option><option value="refund">${L('رد مبلغ للعميل', 'Refund to client')}</option></select></div>
    <div class="fl"><label>${L('المبلغ', 'Amount')} *</label><input id="yA" type="number" min="0" step="any" value="${def || ''}"></div>
    <div class="fl"><label>${L('طريقة الدفع', 'Method')}</label><select id="yM">${CT_M.map(m => `<option value="${m[0]}">${m[1]} ${L(m[2], m[3])}</option>`).join('')}</select></div>
    <div class="fl"><label>${L('رقم العملية / الشيك / المرجع', 'Reference / cheque no.')}</label><input id="yR"></div><div class="fl"><label>${t('date')}</label><input id="yD" type="date" value="${lcl(new Date())}"></div>
    <div class="fl"><label>${L('تُسجَّل في حساب (اختياري)', 'Post to account (optional)')}</label><select id="yC"><option value="">— ${L('بدون تسجيل في الخزينة', 'No treasury posting')} —</option>${accs.map(a => `<option value="${a.id}">${esc(lang === 'ar' ? a.name_ar : (a.name_en || a.name_ar))}</option>`).join('')}</select></div>
    <div class="fl"><label>${t('notes')}</label><input id="yN"></div>${e.payment_info ? `<p style="color:var(--mu);font-size:12px;white-space:pre-wrap">${esc(e.payment_info)}</p>` : ''}
    <p style="color:var(--mu);font-size:12px">${L('اتأكد إن التحويل / الدفع الإلكتروني وصل فعلًا قبل التسجيل.', 'Make sure electronic payments have actually arrived.')}</p>`,
    async o => { const a = Number(fv(o, 'yA')); if (!(a > 0)) { toast(L('اكتب المبلغ', 'Enter amount'), true); return false; } const {error} = await frpc('catering_pay', {p: {event_id: e.id, kind: fv(o, 'yK'), amount: a, method: fv(o, 'yM'), reference: fv(o, 'yR') || null, pay_date: fv(o, 'yD'), account_id: fv(o, 'yC') || null, note: fv(o, 'yN') || null}}); if (!error) catDetail(); return !error; });
}

/* ================= طباعة ومشاركة ================= */
async function ctCompany(){ const {data} = await sb.from('app_settings').select('value').eq('key', 'company').maybeSingle(); return (data && data.value) || {}; }
function ctWin(title, body){
  const w = window.open('', '_blank'); if (!w) return toast(L('اسمح بالنوافذ المنبثقة للطباعة', 'Allow pop-ups to print'), true);
  w.document.write(`<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:Tahoma,Arial,sans-serif;margin:24px;color:#111}h1,h2{margin:0}table{width:100%;border-collapse:collapse;margin:12px 0}th,td{border:1px solid #ccc;padding:6px 8px;text-align:right}th{background:#f3f4f6}.r{display:flex;justify-content:space-between;gap:12px}.t{font-size:18px;font-weight:700}.m{color:#555;font-size:13px}pre{white-space:pre-wrap;font-family:inherit}@media print{button{display:none}}</style></head><body>${body}<p><button onclick="print()">طباعة</button></p></body></html>`); w.document.close();
}
async function ctPrint(g){
  const co = await ctCompany(), e = g.event, c = g.calc, cl = g.client || {}, m = x => nf(x) + ' ج.م';
  ctWin(e.ev_no, `<div class="r"><div><h1>${esc(co.name_ar || 'عرض سعر')}</h1><div class="m">${esc(co.legal_form || '')} ${co.tax_id ? '· الرقم الضريبي ' + esc(co.tax_id) : ''} ${co.cr_no ? '· س.ت ' + esc(co.cr_no) : ''}<br>${esc(co.address || '')} ${esc(co.phone || '')}</div></div><div><h2>${e.status === 'quote' ? 'عرض سعر' : 'تأكيد حجز'}</h2><div class="m">رقم: ${esc(e.ev_no)}<br>التاريخ: ${new Date().toLocaleDateString('ar-EG')}${e.valid_until && e.status === 'quote' ? '<br>ساري حتى: ' + dOnly(e.valid_until) : ''}</div></div></div><hr>
    <p><b>العميل:</b> ${esc(cl.name || '')} ${cl.contact_name ? '— ' + esc(cl.contact_name) : ''} ${cl.phone ? '· ' + esc(cl.phone) : ''}<br><b>المناسبة:</b> ${esc(e.title)} ${e.event_type ? '(' + esc(e.event_type) + ')' : ''}<br><b>الموعد:</b> ${dOnly(e.event_date)} ${esc(e.start_time || '')} ${e.end_time ? 'إلى ' + esc(e.end_time) : ''} <b>· عدد الأفراد:</b> ${e.guests} ${e.venue ? '<br><b>المكان:</b> ' + esc(e.venue) : ''}</p>
    <table><thead><tr><th>البند</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead><tbody>${g.lines.map(l => `<tr><td>${esc(l.name)}${l.notes ? '<br><span class="m">' + esc(l.notes) + '</span>' : ''}</td><td>${nq(l.qty)}</td><td>${m(l.unit_price)}</td><td>${m(l.qty * l.unit_price)}</td></tr>`).join('')}</tbody></table>
    <table style="width:50%;margin-right:0"><tr><td>إجمالي البنود</td><td>${m(c.revenue)}</td></tr>${fNum(c.discount) ? `<tr><td>خصم</td><td>− ${m(c.discount)}</td></tr>` : ''}${fNum(c.service) ? `<tr><td>رسوم خدمة</td><td>${m(c.service)}</td></tr>` : ''}${fNum(c.vat) ? `<tr><td>ضريبة القيمة المضافة ${e.vat_rate}%</td><td>${m(c.vat)}</td></tr>` : ''}<tr><td class="t">الإجمالي</td><td class="t">${m(c.total)}</td></tr>${e.guests ? `<tr><td>سعر الفرد</td><td>${m(c.total / e.guests)}</td></tr>` : ''}${fNum(c.net_paid) ? `<tr><td>المدفوع</td><td>${m(c.net_paid)}</td></tr><tr><td>المتبقي</td><td>${m(c.balance)}</td></tr>` : ''}</table>
    ${fNum(e.deposit_required) ? `<p><b>العربون المطلوب:</b> ${m(e.deposit_required)}</p>` : ''}${(c.installments || []).length ? `<p><b>خطة الدفع:</b></p><table><tbody>${c.installments.map(i => `<tr><td>${esc(i.label || '')}</td><td>${dOnly(i.due_date)}</td><td>${m(i.amount)}</td></tr>`).join('')}</tbody></table>` : ''}
    ${e.payment_info ? `<p><b>بيانات الدفع:</b></p><pre>${esc(e.payment_info)}</pre>` : ''}${e.terms ? `<p><b>الشروط والأحكام:</b></p><pre>${esc(e.terms)}</pre>` : ''}`);
}
async function ctReceipt(g, p){
  const co = await ctCompany(), e = g.event, cl = g.client || {};
  ctWin(p.pay_no, `<h1>${esc(co.name_ar || '')}</h1><div class="m">${co.tax_id ? 'الرقم الضريبي ' + esc(co.tax_id) : ''}</div><h2>${p.kind === 'refund' ? 'إيصال رد مبلغ' : 'إيصال استلام نقدية'}</h2><p>رقم: ${esc(p.pay_no)} · التاريخ: ${dOnly(p.pay_date)}</p>
    <p>${p.kind === 'refund' ? 'تم رد' : 'استلمنا من'} السيد/ة: <b>${esc(cl.name || '')}</b><br>مبلغ وقدره: <b class="t">${nf(p.amount)} ج.م</b><br>طريقة الدفع: ${esc(ctMNm(p.method))} ${p.reference ? '· مرجع: ' + esc(p.reference) : ''}<br>عن: ${esc(e.ev_no)} — ${esc(e.title)} (${({deposit: 'عربون', installment: 'دفعة', final: 'تسوية نهائية', refund: 'رد'})[p.kind]})<br>المتبقي على المناسبة: ${nf(g.calc.balance)} ج.م</p><p>المستلم: ${esc(p.user_name || '')}</p>`);
}
function ctWa(g){
  const e = g.event, c = g.calc, cl = g.client || {}; let ph = String(cl.phone || '').replace(/[^\d]/g, ''); if (ph.startsWith('0')) ph = '20' + ph.slice(1);
  const txt = `${L('عرض سعر', 'Quote')} ${e.ev_no}\n${e.title} — ${dOnly(e.event_date)} ${e.start_time || ''}\n${L('عدد الأفراد', 'Guests')}: ${e.guests}\n\n` + g.lines.map(l => `• ${l.name} × ${nq(l.qty)} = ${nf(l.qty * l.unit_price)}`).join('\n') + `\n\n${L('الإجمالي', 'Total')}: ${nf(c.total)} ${t('currency_sym')}` + (fNum(e.deposit_required) ? `\n${L('العربون المطلوب', 'Deposit')}: ${nf(e.deposit_required)}` : '') + (e.payment_info ? `\n\n${e.payment_info}` : '');
  window.open(`https://wa.me/${ph}?text=${encodeURIComponent(txt)}`, '_blank');
}
