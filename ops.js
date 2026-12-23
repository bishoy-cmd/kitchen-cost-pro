/* المرحلة 5 | التحويلات بين الفروع + الإنتاج + المصروفات + الكومبو */
const OERR = [
  ['Source and destination must be different', 'المصدر والوجهة لازم يكونوا مختلفين', 'Source and destination must differ'],
  ['No access to this branch', 'مفيش صلاحية على الفرع ده', 'No access to this branch'],
  ['already closed', 'العملية دي اتقفلت قبل كده', 'Already closed'],
  ['A note is required when received less', 'اكتب ملاحظة لأن المستلم أقل من المرسل', 'A note is required when received less than sent'],
  ['A reason is required', 'اكتب السبب', 'A reason is required'],
  ['A waste reason is required', 'اكتب سبب الهالك', 'A waste reason is required'],
  ['Wasted quantity cannot exceed', 'الهالك مينفعش يزيد عن المنتج', 'Wasted cannot exceed produced'],
  ['Invalid amount', 'المبلغ غير صحيح', 'Invalid amount'], ['Invalid quantity', 'الكمية غير صحيحة', 'Invalid quantity'],
  ['Not allowed to add general', 'مش مسموح لك بمصروف عام', 'Not allowed to add general expenses'],
  ['Not allowed', 'غير مسموح', 'Not allowed'], ['Add at least one', 'ضيف بند واحد على الأقل', 'Add at least one line'],
  ['Duplicate meal', 'وجبة مكررة في الكومبو', 'Duplicate meal in combo'], ['Name is required', 'الاسم مطلوب', 'Name is required'],
  ['Ingredient added twice', 'الخامة متضافة مرتين', 'Ingredient added twice'], ['Invalid unit conversion', 'الوحدة مش مناسبة للخامة دي', 'Unit does not fit this ingredient'],
  ['Dish name is required', 'اسم الطبق مطلوب', 'Dish name is required'], ['Ingredient name is required', 'اسم الخامة مطلوب', 'Ingredient name is required'],
  ['Invalid yield', 'نسبة الناتج لازم تكون بين 1 و 500', 'Yield must be 1-500'], ['Received quantity', 'الكمية المستلمة غير صحيحة', 'Received quantity is invalid']];
function oErr(msg){
  msg = String(msg || '');
  if (msg.includes('Not enough stock of')) return sErr(msg);
  const f = OERR.find(([k]) => msg.includes(k));
  return f ? (lang === 'ar' ? f[1] : f[2]) : (typeof rpcErr === 'function' ? rpcErr(msg) : msg);
}
async function orpc(name, args, ok){
  const {data, error} = await sb.rpc(name, args);
  if (error) { toast(oErr(error.message), true); return {error}; }
  toast(ok || t('saved')); return {data};
}
const lcl = d => { const x = d instanceof Date ? d : new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const dOnly = d => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {dateStyle: 'medium'}).format(new Date(d + (String(d).length <= 10 ? 'T00:00:00' : '')));
const unitsFor = it => { const b = REF.units.find(u => u.id === it.base_unit_id); if (!b) return REF.units;
  return b.kind === 'count' ? REF.units.filter(u => u.id === it.base_unit_id || u.id === it.purchase_unit_id) : REF.units.filter(u => u.kind === b.kind); };
const unitNm = id => nm(REF.units.find(u => u.id === id)) || '';
const myBrs = () => REF.branches.filter(b => b.is_active);
async function loadItemsLite(){ const {data} = await sb.from('items').select('id,code,name_ar,name_en,emoji,base_unit_id,purchase_unit_id,is_active').order('name_ar'); return data || []; }
const iNm = it => it ? ((it.emoji || '') + ' ' + nm(it)).trim() : '—';
const periodSel = (st, id) => `<select id="${id}k" style="max-width:150px">${[['today', 'اليوم', 'Today'], ['week', 'آخر 7 أيام', 'Last 7 days'], ['month', 'الشهر ده', 'This month'], ['custom', 'فترة محددة', 'Custom']].map(([k, a, e]) => `<option value="${k}" ${st.k === k ? 'selected' : ''}>${L(a, e)}</option>`).join('')}</select>
  ${st.k === 'custom' ? `<input type="date" id="${id}f" value="${st.from}" style="max-width:150px"><input type="date" id="${id}t" value="${st.to}" style="max-width:150px">` : ''}`;
function bindPer(st, id, reload){
  $('#' + id + 'k').onchange = e => { st.k = e.target.value; if (st.k === 'custom' && !st.from) st.from = st.to = lcl(new Date()); reload(); };
  if ($('#' + id + 'f')) { $('#' + id + 'f').onchange = e => { st.from = e.target.value; reload(); }; $('#' + id + 't').onchange = e => { st.to = e.target.value; reload(); }; }
}
function perDates(st){ const [a, b] = rangeOf(st.k, st.from, st.to); const to = new Date(+new Date(b) - 86400000); return {from: lcl(new Date(a)), to: lcl(to), iso: [a, b]}; }
const statusTag = (s, map) => `<span class="tag ${map[s][1]}">${map[s][0]}</span>`;

/* =================== التحويلات =================== */
let trWh = '';
const TRS = () => ({sent: [L('في الطريق', 'In transit'), 'demo'], received: [L('تم الاستلام', 'Received'), ''], cancelled: [L('ملغي', 'Cancelled'), 'off']});
async function pageTransfers(){
  const [tr, items] = await Promise.all([sb.from('stock_transfers').select('*').order('sent_at', {ascending: false}).limit(150), loadItemsLite()]);
  if (tr.error) return $('#content').innerHTML = `<div class="card">${esc(tr.error.message)}</div>`;
  const rows = tr.data || [];
  const ids = rows.map(r => r.id);
  const {data: ls} = ids.length ? await sb.from('transfer_lines').select('*').in('transfer_id', ids) : {data: []};
  const itemsBy = Object.fromEntries(items.map(i => [i.id, i]));
  const mine = id => REF.branches.some(b => b.id === id);
  const can = has('transfers.send');
  $('#content').innerHTML = `<div class="bar"><h1>🔁 ${L('التحويلات بين الفروع', 'Branch transfers')}</h1>${exportBtns('trx')}<button class="btn g" id="trPin">🔐 ${L('رقمي السري', 'My PIN')}</button>${has('issue.agree') ? `<button class="btn g" id="trAg">📜 ${L('الخامات المتفق عليها', 'Agreed materials')}</button>` : ''}${me.role === 'owner' ? `<button class="btn g" id="trPol">⚙️</button>` : ''}${can ? `<button class="btn" id="trNew">+ ${L('تحويل جديد', 'New transfer')}</button>` : ''}</div>
    <p style="color:var(--mu);margin-top:0">${L('المخزون بيتخصم من المرسِل فورًا، ومبيدخلش مخزن المستلم إلا لما يأكّد الاستلام. لو المستلم استلم أقل بيكتب ملاحظة.', 'Stock leaves the sender immediately and enters the receiver only after confirmation.')}</p>
    <div class="card tw"><table><thead><tr><th>#</th><th>${L('من', 'From')}</th><th>${L('إلى', 'To')}</th><th>${t('date')}</th><th>${L('البنود', 'Items')}</th><th>${L('الحالة', 'Status')}</th><th></th></tr></thead><tbody>
    ${rows.map(r => `<tr><td>${esc(r.transfer_no)}</td><td>${esc(r.from_name || '')}</td><td>${esc(r.to_name || '')}</td><td>${df(r.sent_at)}</td>
      <td>${new Set((ls || []).filter(l => l.transfer_id === r.id).map(l => l.item_id)).size}</td><td>${statusTag(r.status, TRS())}</td>
      <td><button class="btn s g" data-d="${r.id}">${t('details')}</button></td></tr>`).join('') || `<tr><td colspan="7">${t('no_data')}</td></tr>`}</tbody></table></div>`;
  bindExport('trx', () => ({name: 'transfers', title: L('التحويلات', 'Transfers'), head: ['#', L('من', 'From'), L('إلى', 'To'), t('date'), L('الصنف', 'Item'), L('المرسل', 'Sent'), L('المستلم', 'Received'), L('الحالة', 'Status')],
    rows: rows.flatMap(r => agg(ls || [], r.id).map(a => [r.transfer_no, r.from_name, r.to_name, df(r.sent_at), nm(itemsBy[a.item_id]), a.sent, a.recv, TRS()[r.status][0]]))}));
  const agg = (all, id) => { const m = {}; all.filter(l => l.transfer_id === id).forEach(l => { const a = m[l.item_id] = m[l.item_id] || {item_id: l.item_id, sent: 0, recv: 0}; a.sent += Number(l.qty_sent); a.recv += Number(l.qty_received); }); return Object.values(m); };
  document.querySelectorAll('[data-d]').forEach(b => b.onclick = () => trDetails(rows.find(r => r.id === b.dataset.d), agg(ls || [], b.dataset.d), itemsBy, mine));
  TRITEMS = items; $('#trPin').onclick = () => pinSetup();
  if ($('#trAg')) $('#trAg').onclick = () => agreementsEditor(items); if ($('#trPol')) $('#trPol').onclick = issuePolicyModal;
  if (can) $('#trNew').onclick = () => trForm(items);
}
let TRITEMS = [];
function trDetails(r, lines, itemsBy, mine){
  const canRecv = r.status === 'sent' && has('transfers.receive') && mine(r.to_branch_id);
  const canCancel = r.status === 'sent' && ((has('transfers.send') && mine(r.branch_id)) || canRecv);
  const bu = id => unitNm((itemsBy[id] || {}).base_unit_id);
  const o = openModal(`<h3>${esc(r.transfer_no)} ${statusTag(r.status, TRS())}</h3>
    <div style="color:var(--mu)">${esc(r.from_name || '')} ← → ${esc(r.to_name || '')}<br>${df(r.sent_at)} · ${esc(r.sent_by_name || '')}</div>${r.notes ? `<p>${esc(r.notes)}</p>` : ''}
    <table><thead><tr><th>${L('الصنف', 'Item')}</th><th>${L('المرسل', 'Sent')}</th><th>${L('المستلم', 'Received')}</th></tr></thead><tbody>
    ${lines.map(l => `<tr><td>${esc(iNm(itemsBy[l.item_id]))}</td><td>${nq(l.sent)} ${esc(bu(l.item_id))}</td><td>${canRecv ? `<input type="number" step="any" min="0" max="${l.sent}" value="${l.sent}" data-rc="${l.item_id}" style="width:100px">` : (r.status === 'received' ? nq(l.recv) : '—')}</td></tr>`).join('')}</tbody></table>
    ${r.receive_note ? `<p>📝 ${esc(r.receive_note)}</p>` : ''}${r.cancel_reason ? `<p>❌ ${esc(r.cancel_reason)}</p>` : ''}
    ${canRecv ? `<div class="fl" style="margin-top:8px"><label>${L('ملاحظة (إجباري لو المستلم أقل)', 'Note (required if less than sent)')}</label><input id="rcN"></div>` : ''}
    <div class="bar" style="margin-top:10px">${canRecv ? `<button class="btn" id="rcOk">✅ ${L('تأكيد الاستلام', 'Confirm receipt')}</button>` : ''}${canCancel ? `<button class="btn g" id="rcNo">↩️ ${L('إلغاء / رفض (يرجع للمرسل)', 'Cancel / reject (returns to sender)')}</button>` : ''}<button class="btn g" id="rcP">🖨️ ${L('طباعة إذن الصرف', 'Print slip')}</button><button class="btn g" id="rcX">${t('cancel')}</button></div>`);
  o.querySelector('#rcP').onclick = () => issueSlipPrint(r.id);
  o.querySelector('#rcX').onclick = () => o.remove();
  if (canRecv) o.querySelector('#rcOk').onclick = async () => {
    const recv = [...o.querySelectorAll('[data-rc]')].map(i => ({item_id: i.dataset.rc, qty: Number(i.value) || 0}));
    const note = o.querySelector('#rcN').value.trim() || null;
    const res = await issueReceiveSigned(r.id, recv, note);
    if (res) { toast(L('تم الاستلام والإمضاء', 'Received & signed')); o.remove(); pageTransfers(); }
  };
  if (canCancel) o.querySelector('#rcNo').onclick = async () => {
    const why = prompt(L('سبب الإلغاء؟', 'Reason?')); if (why === null) return;
    const {error} = await orpc('transfer_cancel', {p_id: r.id, p_reason: why}, L('تم الإلغاء ورجع المخزون للمرسل', 'Cancelled, stock returned'));
    if (!error) { o.remove(); pageTransfers(); }
  };
}
async function trForm(items){
  const {data: tg, error} = await sb.rpc('transfer_targets');
  if (error) return toast(oErr(error.message), true);
  const myWh = REF.warehouses.filter(w => w.is_active && myBrs().some(b => b.id === w.branch_id));
  if (!myWh.length) return toast(L('مفيش مخزن متاح ليك', 'No warehouse available'), true);
  if (!myWh.some(w => w.id === trWh)) trWh = myWh[0].id;
  let stock = {}; let rows = [{item: '', qty: '', unit: ''}];
  const o = openModal(`<h3>🔁 ${L('تحويل جديد', 'New transfer')}</h3>
    <div class="fl"><label>${L('من مخزن', 'From warehouse')}</label><select id="tF">${myWh.map(w => `<option value="${w.id}" ${w.id === trWh ? 'selected' : ''}>${esc(brName(w.branch_id))} / ${esc(nm(w))}</option>`).join('')}</select></div>
    <div class="fl"><label>${L('إلى مخزن', 'To warehouse')}</label><select id="tT"></select></div>
    <div id="tRows"></div><div class="bar"><button class="btn g s" id="tAdd">+ ${L('صنف', 'Item')}</button></div>
    <div class="fl"><label>🎯 ${L('الغرض: هيتعمل بالخامات دي إيه؟ *', 'Purpose: what will be made with these? *')}</label><input id="tP" maxlength="200"></div>
    <div class="fl"><label>${t('notes')}</label><input id="tN"></div>
    <div class="bar"><button class="btn" id="tS">${L('إرسال التحويل', 'Send transfer')}</button><button class="btn g" id="tX">${t('cancel')}</button></div>`);
  const drawTo = () => { const f = o.querySelector('#tF').value; o.querySelector('#tT').innerHTML = tg.filter(x => x.warehouse_id !== f).map(x => `<option value="${x.warehouse_id}">${esc(lang === 'ar' ? x.branch_ar : (x.branch_en || x.branch_ar))} / ${esc(lang === 'ar' ? x.name_ar : (x.name_en || x.name_ar))}</option>`).join(''); };
  const loadStock = async () => { trWh = o.querySelector('#tF').value; const {data} = await sb.from('inventory_lots').select('item_id,qty_remaining').eq('warehouse_id', trWh).gt('qty_remaining', 0);
    stock = {}; (data || []).forEach(l => stock[l.item_id] = (stock[l.item_id] || 0) + Number(l.qty_remaining)); rows = [{item: '', qty: '', unit: ''}]; drawRows(); };
  const drawRows = () => {
    const avail = items.filter(i => i.is_active && stock[i.id] > 0);
    o.querySelector('#tRows').innerHTML = rows.map((r, ix) => { const it = items.find(i => i.id === r.item);
      return `<div class="bar" style="margin-bottom:6px"><select data-i="${ix}" style="flex:2;min-width:150px"><option value="">${L('اختار الصنف', 'Choose item')}</option>${avail.map(i => `<option value="${i.id}" ${i.id === r.item ? 'selected' : ''}>${esc(iNm(i))} — ${nq(stock[i.id])} ${esc(unitNm(i.base_unit_id))}</option>`).join('')}</select>
      <input data-q="${ix}" type="number" step="any" min="0" placeholder="${t('qty')}" value="${esc(r.qty)}" style="flex:1;min-width:80px">
      <select data-u="${ix}" style="flex:1;min-width:90px">${it ? unitsFor(it).map(u => `<option value="${u.id}" ${(r.unit || it.base_unit_id) === u.id ? 'selected' : ''}>${esc(nm(u))}</option>`).join('') : ''}</select>
      <button class="btn g s" data-r="${ix}">✕</button></div>`; }).join('');
    o.querySelectorAll('[data-i]').forEach(e => e.onchange = () => { const r = rows[e.dataset.i]; r.item = e.value; const it = items.find(i => i.id === e.value); r.unit = it ? it.base_unit_id : ''; drawRows(); });
    o.querySelectorAll('[data-q]').forEach(e => e.oninput = () => rows[e.dataset.q].qty = e.value);
    o.querySelectorAll('[data-u]').forEach(e => e.onchange = () => rows[e.dataset.u].unit = e.value);
    o.querySelectorAll('[data-r]').forEach(e => e.onclick = () => { rows.splice(e.dataset.r, 1); if (!rows.length) rows = [{item: '', qty: '', unit: ''}]; drawRows(); });
  };
  drawTo(); await loadStock();
  o.querySelector('#tF').onchange = () => { drawTo(); loadStock(); };
  o.querySelector('#tAdd').onclick = () => { rows.push({item: '', qty: '', unit: ''}); drawRows(); };
  o.querySelector('#tX').onclick = () => o.remove();
  o.querySelector('#tS').onclick = async () => {
    const lines = rows.filter(r => r.item && Number(r.qty) > 0).map(r => ({item_id: r.item, qty: Number(r.qty), unit_id: r.unit || items.find(i => i.id === r.item).base_unit_id}));
    if (!lines.length) return toast(L('ضيف صنف وكمية', 'Add an item and quantity'), true);
    if (!o.querySelector('#tT').value) return toast(L('اختار المخزن المستلم', 'Choose destination'), true);
    const b = o.querySelector('#tS'); b.disabled = true;
    const purpose = o.querySelector('#tP').value.trim();
    if (purpose.length < 3) { b.disabled = false; return toast(L('اكتب الغرض (هيتعمل بالخامات إيه)', 'Enter the purpose'), true); }
    const res = await issueSendSigned({from: trWh, to: o.querySelector('#tT').value, lines, notes: o.querySelector('#tN').value.trim() || null, purpose});
    if (!res) b.disabled = false; else { toast(L('تم الصرف والإمضاء: ابعت للمستلم يمضي', 'Issued & signed')); o.remove(); pageTransfers(); if (res.id && confirm(L('تطبع إذن الصرف؟', 'Print the slip?'))) issueSlipPrint(res.id); }
  };
}

/* =================== الإنتاج =================== */
let prBranch = '', prDate = lcl(new Date()), prTab = 'day'; const prPer = {k: 'week', from: '', to: ''};
const PRS = () => ({planned: [L('مخطط', 'Planned'), 'demo'], done: [L('تم', 'Done'), ''], cancelled: [L('ملغي', 'Cancelled'), 'off']});
async function pageProduction(){
  const brs = myBrs(); if (!brs.length) return $('#content').innerHTML = `<div class="card">${t('no_branch')}</div>`;
  if (!brs.some(b => b.id === prBranch)) prBranch = brs[0].id;
  $('#content').innerHTML = `<div class="bar"><h1>👨‍🍳 ${L('الإنتاج', 'Production')}</h1>
    ${brs.length > 1 ? `<select id="prB" style="max-width:200px">${brs.map(b => `<option value="${b.id}" ${b.id === prBranch ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}</select>` : ''}</div>
    <div class="tabs"><button class="${prTab === 'day' ? 'on' : ''}" data-t="day">📅 ${L('خطة وإنتاج اليوم', 'Daily plan')}</button><button class="${prTab === 'rep' ? 'on' : ''}" data-t="rep">📊 ${L('تقرير', 'Report')}</button></div><div id="prBody"></div>`;
  if ($('#prB')) $('#prB').onchange = e => { prBranch = e.target.value; pageProduction(); };
  document.querySelectorAll('.tabs [data-t]').forEach(b => b.onclick = () => { prTab = b.dataset.t; pageProduction(); });
  prTab === 'day' ? prDay() : prReport();
}
async function prDay(){
  const [{data, error}, {data: rc}] = await Promise.all([sb.from('production_batches').select('*').eq('branch_id', prBranch).eq('plan_date', prDate).order('created_at'), sb.from('recipes').select('id,code,name_ar,name_en,emoji,servings,is_active').order('name_ar')]);
  if (error) return $('#prBody').innerHTML = `<div class="card">${esc(error.message)}</div>`;
  const rb = Object.fromEntries((rc || []).map(r => [r.id, r])); const can = has('production.manage');
  $('#prBody').innerHTML = `<div class="bar"><input type="date" id="prD" value="${prDate}" style="max-width:170px">${can ? `<button class="btn" id="prNew">+ ${L('خطة إنتاج', 'Plan production')}</button>` : ''}</div>
    <p style="color:var(--mu);margin-top:0">${L('الخامات بتتخصم من المخزون عند البيع. هنا بتسجّل المخطط والمنتج فعلًا، والهالك (لو فيه) بيتخصم من المخزون مع السبب.', 'Ingredients are deducted when selling. Here you record planned/produced; waste (if any) is deducted with a reason.')}</p>
    <div class="card tw"><table><thead><tr><th>#</th><th>${L('الوجبة', 'Meal')}</th><th>${L('المخطط', 'Planned')}</th><th>${L('المنتج', 'Produced')}</th><th>${L('الهالك', 'Waste')}</th><th>${L('الحالة', 'Status')}</th><th></th></tr></thead><tbody>
    ${(data || []).map(b => `<tr><td>${esc(b.batch_no)}</td><td>${esc(iNm(rb[b.recipe_id]))}</td><td>${b.planned_qty}</td><td>${b.produced_qty ?? '—'}</td><td>${b.wasted_qty || 0}${b.waste_reason ? ` <small style="color:var(--mu)">(${esc(b.waste_reason)})</small>` : ''}</td><td>${statusTag(b.status, PRS())}</td>
      <td>${can && b.status === 'planned' ? `<button class="btn s" data-c="${b.id}">✅ ${L('تسجيل الإنتاج', 'Complete')}</button> <button class="btn s g" data-x="${b.id}">✕</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="7">${t('no_data')}</td></tr>`}</tbody></table></div>`;
  $('#prD').onchange = e => { prDate = e.target.value || lcl(new Date()); prDay(); };
  if (can) {
    $('#prNew').onclick = () => {
      const o = openModal(`<h3>${L('خطة إنتاج', 'Plan production')}</h3><div class="fl"><label>${L('الوجبة', 'Meal')}</label><select id="pM">${(rc || []).filter(r => r.is_active).map(r => `<option value="${r.id}">${esc(iNm(r))}</option>`).join('')}</select></div>
        <div class="fl"><label>${L('عدد الوجبات المخطط', 'Planned portions')}</label><input id="pQ" type="number" min="1" step="1" value="10"></div>
        <div class="fl"><label>${t('notes')}</label><input id="pN"></div><div class="bar"><button class="btn" id="pS">${t('save')}</button><button class="btn g" id="pX">${t('cancel')}</button></div>`);
      o.querySelector('#pX').onclick = () => o.remove();
      o.querySelector('#pS').onclick = async () => { const {error} = await orpc('prod_plan', {p_branch: prBranch, p_recipe: o.querySelector('#pM').value, p_date: prDate, p_qty: parseInt(o.querySelector('#pQ').value, 10), p_notes: o.querySelector('#pN').value.trim() || null}); if (!error) { o.remove(); prDay(); } };
    };
    document.querySelectorAll('#prBody [data-c]').forEach(b => b.onclick = () => {
      const bt = data.find(x => x.id === b.dataset.c);
      const o = openModal(`<h3>✅ ${esc(bt.batch_no)} — ${esc(iNm(rb[bt.recipe_id]))}</h3><div class="fl"><label>${L('المنتج فعلًا', 'Produced')}</label><input id="cP" type="number" min="0" step="1" value="${bt.planned_qty}"></div>
        <div class="fl"><label>${L('منهم هالك', 'Of which wasted')}</label><input id="cW" type="number" min="0" step="1" value="0"></div>
        <div class="fl" id="cRw" style="display:none"><label>${L('سبب الهالك *', 'Waste reason *')}</label><input id="cR"></div>
        <div class="bar"><button class="btn" id="cS">${t('save')}</button><button class="btn g" id="cX">${t('cancel')}</button></div>`);
      o.querySelector('#cW').oninput = e => o.querySelector('#cRw').style.display = Number(e.target.value) > 0 ? '' : 'none';
      o.querySelector('#cX').onclick = () => o.remove();
      o.querySelector('#cS').onclick = async () => { const {error} = await orpc('prod_complete', {p_id: bt.id, p_produced: parseInt(o.querySelector('#cP').value, 10), p_wasted: parseInt(o.querySelector('#cW').value, 10) || 0, p_reason: o.querySelector('#cR').value.trim() || null}); if (!error) { o.remove(); prDay(); } };
    });
    document.querySelectorAll('#prBody [data-x]').forEach(b => b.onclick = async () => { if (!confirm(t('confirm_archive'))) return; const {error} = await orpc('prod_cancel', {p_id: b.dataset.x}); if (!error) prDay(); });
  }
}
async function prReport(){
  const d = perDates(prPer);
  const {data, error} = await sb.rpc('production_report', {p_branch: prBranch, p_from: d.from, p_to: d.to});
  if (error) return $('#prBody').innerHTML = `<div class="card">${esc(oErr(error.message))}</div>`;
  const rows = data || []; const showCost = rows.some(r => r.waste_cost !== null && r.waste_cost !== undefined);
  $('#prBody').innerHTML = `<div class="bar">${periodSel(prPer, 'pp')}${exportBtns('prx')}</div>
    <div class="card tw"><table><thead><tr><th>${t('date')}</th><th>${L('الوجبة', 'Meal')}</th><th>${L('المخطط', 'Planned')}</th><th>${L('المنتج', 'Produced')}</th><th>${L('المباع', 'Sold')}</th><th>${L('الهالك', 'Waste')}</th><th>${L('المتبقي', 'Leftover')}</th>${showCost ? `<th>${L('تكلفة الهالك', 'Waste cost')}</th>` : ''}</tr></thead><tbody>
    ${rows.map(r => `<tr><td>${dOnly(r.date)}</td><td>${esc(mname(r))}</td><td>${r.planned}</td><td>${r.produced}</td><td>${r.sold}</td><td>${r.wasted}</td><td style="color:${r.leftover < 0 ? 'var(--bad)' : 'inherit'}">${r.leftover}</td>${showCost ? `<td>${money(r.waste_cost)}</td>` : ''}</tr>`).join('') || `<tr><td colspan="8">${t('no_data')}</td></tr>`}</tbody></table></div>
    <p style="color:var(--mu)">${L('المتبقي = المنتج − المباع − الهالك. لو سالب يبقى بعت أكتر من اللي سجّلته إنتاج.', 'Leftover = produced − sold − waste. Negative means sold more than recorded production.')}</p>`;
  bindPer(prPer, 'pp', prReport);
  bindExport('prx', () => ({name: 'production', title: L('تقرير الإنتاج', 'Production report'), head: [t('date'), L('الوجبة', 'Meal'), L('المخطط', 'Planned'), L('المنتج', 'Produced'), L('المباع', 'Sold'), L('الهالك', 'Waste'), L('المتبقي', 'Leftover')],
    rows: rows.map(r => [r.date, mname(r), r.planned, r.produced, r.sold, r.wasted, r.leftover])}));
}

/* =================== المصروفات =================== */
let exBranch = '__all'; const exPer = {k: 'month', from: '', to: ''};
async function pageExpenses(){
  const d = perDates(exPer); const brs = myBrs();
  const [cats, ex, sm, pf] = await Promise.all([sb.from('expense_categories').select('*').order('name_ar'),
    sb.from('expenses').select('*').gte('expense_date', d.from).lte('expense_date', d.to).order('expense_date', {ascending: false}).order('created_at', {ascending: false}),
    sb.rpc('expenses_summary', {p_branch: exBranch === '__all' || exBranch === '__gen' ? null : exBranch, p_from: d.from, p_to: d.to}),
    has('sales.report') ? sb.rpc('profit_summary', {p_branch: exBranch === '__all' || exBranch === '__gen' ? null : exBranch, p_from: d.iso[0], p_to: d.iso[1]}) : Promise.resolve({data: null})]);
  if (ex.error) return $('#content').innerHTML = `<div class="card">${esc(ex.error.message)}</div>`;
  const catBy = Object.fromEntries((cats.data || []).map(c => [c.id, c]));
  const rows = (ex.data || []).filter(e => exBranch === '__all' || (exBranch === '__gen' ? !e.branch_id : e.branch_id === exBranch));
  const sum = sm.data || {total: 0, by_category: []}; const p = pf.data;
  const bn = id => id ? brName(id) || '—' : L('عام', 'General'); const can = has('expenses.manage');
  const tile = (l, v, c) => `<div class="card stat"><b style="font-size:20px;${c ? 'color:' + c : ''}">${v}</b><span>${l}</span></div>`;
  $('#content').innerHTML = `<div class="bar"><h1>💸 ${L('المصروفات', 'Expenses')}</h1>${exportBtns('exx')}${can ? `<button class="btn" id="exNew">+ ${L('مصروف', 'Expense')}</button>` : ''}</div>
    <div class="bar"><select id="exB" style="max-width:200px"><option value="__all">${L('كل الفروع', 'All branches')}</option>${brs.map(b => `<option value="${b.id}" ${exBranch === b.id ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}${has('expenses.general') ? `<option value="__gen" ${exBranch === '__gen' ? 'selected' : ''}>${L('مصروفات عامة', 'General')}</option>` : ''}</select>${periodSel(exPer, 'ep')}</div>
    <div class="grid">${p ? tile(L('صافي المبيعات', 'Net sales'), money(p.revenue)) + tile(L('تكلفة الخامات', 'Ingredient cost'), money(p.cogs)) + tile(L('مجمل الربح', 'Gross profit'), money(p.gross_profit)) : ''}
      ${tile(L('المصروفات', 'Expenses'), money(sum.total), 'var(--bad)')}${p && p.waste_cost > 0 ? tile(L('هالك إنتاج', 'Production waste'), money(p.waste_cost)) : ''}
      ${p && p.net_profit !== null ? tile(L('صافي الربح', 'Net profit'), money(p.net_profit), p.net_profit < 0 ? 'var(--bad)' : 'var(--ok)') : ''}</div>
    ${(sum.by_category || []).length ? `<div class="card" style="margin-bottom:12px"><b>${L('حسب النوع', 'By category')}</b>${sum.by_category.map(c => `<div class="kv"><span>${esc(mname(c))}</span><b>${money(c.total)}</b></div>`).join('')}</div>` : ''}
    <div class="card tw"><table><thead><tr><th>#</th><th>${t('date')}</th><th>${L('الفرع', 'Branch')}</th><th>${L('النوع', 'Category')}</th><th>${L('المستفيد', 'Payee')}</th><th>${L('المبلغ', 'Amount')}</th><th>${L('الدفع', 'Method')}</th><th>${t('notes')}</th><th></th></tr></thead><tbody>
    ${rows.map(e => `<tr style="${e.status === 'void' ? 'opacity:.5;text-decoration:line-through' : ''}"><td>${esc(e.expense_no)}</td><td>${dOnly(e.expense_date)}</td><td>${esc(bn(e.branch_id))}</td><td>${esc(mname(catBy[e.category_id] || {}))}</td><td>${esc(e.payee || '')}</td><td><b>${money(e.amount)}</b></td>
      <td>${L({cash: 'كاش', card: 'كارت', transfer: 'تحويل'}[e.method], e.method)}</td><td>${esc(e.notes || '')}${e.status === 'void' ? ` <span class="tag off">${L('ملغي', 'Void')}: ${esc(e.void_reason || '')}</span>` : ''}</td>
      <td>${can && e.status === 'active' ? `<button class="btn s g" data-v="${e.id}">${L('إلغاء', 'Void')}</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="9">${t('no_data')}</td></tr>`}</tbody></table></div>`;
  $('#exB').onchange = e => { exBranch = e.target.value; pageExpenses(); };
  bindPer(exPer, 'ep', pageExpenses);
  bindExport('exx', () => ({name: 'expenses', title: L('المصروفات', 'Expenses'), head: ['#', t('date'), L('الفرع', 'Branch'), L('النوع', 'Category'), L('المستفيد', 'Payee'), L('المبلغ', 'Amount'), L('الدفع', 'Method'), t('notes'), L('الحالة', 'Status')],
    rows: rows.map(e => [e.expense_no, e.expense_date, bn(e.branch_id), mname(catBy[e.category_id] || {}), e.payee || '', Number(e.amount), e.method, e.notes || '', e.status === 'void' ? L('ملغي', 'Void') : ''])}));
  document.querySelectorAll('[data-v]').forEach(b => b.onclick = async () => { const why = prompt(L('سبب الإلغاء؟', 'Reason?')); if (why === null) return; const {error} = await orpc('expense_void', {p_id: b.dataset.v, p_reason: why}); if (!error) pageExpenses(); });
  if (can) $('#exNew').onclick = () => {
    const o = openModal(`<h3>${L('مصروف جديد', 'New expense')}</h3>
      <div class="fl"><label>${L('الفرع', 'Branch')}</label><select id="eB">${brs.map(b => `<option value="${b.id}" ${exBranch === b.id ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}${has('expenses.general') ? `<option value="" ${exBranch === '__gen' ? 'selected' : ''}>${L('مصروف عام (مش لفرع)', 'General (no branch)')}</option>` : ''}</select></div>
      <div class="fl"><label>${L('النوع', 'Category')}</label><select id="eC">${(cats.data || []).filter(c => c.is_active).map(c => `<option value="${c.id}">${esc(nm(c))}</option>`).join('')}</select></div>
      <div class="fl"><label>${L('المبلغ', 'Amount')} *</label><input id="eA" type="number" min="0" step="any"></div>
      <div class="fl"><label>${t('date')}</label><input id="eD" type="date" value="${lcl(new Date())}"></div>
      <div class="fl"><label>${L('المستفيد / المورد', 'Payee')}</label><input id="eP"></div>
      <div class="fl"><label>${L('طريقة الدفع', 'Method')}</label><select id="eM"><option value="cash">${L('كاش', 'Cash')}</option><option value="card">${L('كارت', 'Card')}</option><option value="transfer">${L('تحويل', 'Transfer')}</option></select></div>
      <div class="fl"><label>${t('notes')}</label><input id="eN"></div><div class="bar"><button class="btn" id="eS">${t('save')}</button><button class="btn g" id="eX">${t('cancel')}</button></div>`);
    o.querySelector('#eX').onclick = () => o.remove();
    o.querySelector('#eS').onclick = async () => { const a = Number(o.querySelector('#eA').value); if (!(a > 0)) return toast(L('اكتب المبلغ', 'Enter amount'), true);
      const {error} = await orpc('expense_add', {p_branch: o.querySelector('#eB').value || null, p_category: o.querySelector('#eC').value, p_amount: a, p_date: o.querySelector('#eD').value, p_payee: o.querySelector('#eP').value.trim() || null, p_method: o.querySelector('#eM').value, p_notes: o.querySelector('#eN').value.trim() || null});
      if (!error) { o.remove(); pageExpenses(); } };
  };
}

/* =================== الكومبو =================== */
async function pageCombos(){
  const [cb, ci, rc] = await Promise.all([sb.from('combos').select('*').order('name_ar'), sb.from('combo_items').select('*').order('sort_order'), sb.from('recipes').select('id,code,name_ar,name_en,emoji,selling_price,is_active').order('name_ar')]);
  if (cb.error) return $('#content').innerHTML = `<div class="card">${esc(cb.error.message)}</div>`;
  const recs = rc.data || [], rb = Object.fromEntries(recs.map(r => [r.id, r])); const can = has('combos.manage');
  $('#content').innerHTML = `<div class="bar"><h1>🎁 ${L('الكومبو', 'Combos')}</h1>${can ? `<button class="btn" id="cbNew">+ ${L('كومبو جديد', 'New combo')}</button>` : ''}</div>
    <p style="color:var(--mu);margin-top:0">${L('الكومبو = أكتر من وجبة بسعر واحد. بيظهر في شاشة الكاشير، والمخزون بيتخصم من مكونات كل وجبة جواه.', 'A combo bundles meals at one price. It appears in the POS and deducts stock per meal.')}</p>
    <div class="card tw"><table><thead><tr><th>${t('code')}</th><th>${t('name')}</th><th>${L('المحتويات', 'Contents')}</th><th>${L('السعر', 'Price')}</th><th>${L('مجموع الأسعار العادية', 'Regular total')}</th><th>${t('is_active')}</th><th></th></tr></thead><tbody>
    ${(cb.data || []).map(c => { const its = (ci.data || []).filter(i => i.combo_id === c.id); const reg = its.reduce((s, i) => s + num((rb[i.recipe_id] || {}).selling_price) * i.qty, 0);
      return `<tr><td>${esc(c.code)}</td><td>${esc(c.emoji || '')} ${esc(nm(c))}${demoTag(c)}</td><td>${its.map(i => `${esc(nm(rb[i.recipe_id]))} × ${i.qty}`).join(' + ')}</td><td><b>${money(c.price)}</b></td><td>${money(reg)}</td>
      <td><span class="tag ${c.is_active ? '' : 'off'}">${c.is_active ? '✓' : '✗'}</span></td><td>${can ? `<button class="btn s g" data-e="${c.id}">${t('edit')}</button>` : ''}</td></tr>`; }).join('') || `<tr><td colspan="7">${t('no_data')}</td></tr>`}</tbody></table></div>`;
  if (!can) return;
  const form = c => {
    let its = c ? (ci.data || []).filter(i => i.combo_id === c.id).map(i => ({recipe: i.recipe_id, qty: i.qty})) : [{recipe: '', qty: 1}];
    const o = openModal(`<h3>${c ? t('edit') : L('كومبو جديد', 'New combo')}</h3>
      <div class="fl"><label>${t('name_ar')} *</label><input id="bA" value="${esc(c ? c.name_ar : '')}"></div><div class="fl"><label>${t('name_en')}</label><input id="bE" value="${esc(c ? c.name_en || '' : '')}"></div>
      <div class="fl"><label>Emoji</label><input id="bM" value="${esc(c ? c.emoji || '' : '🎁')}" style="max-width:100px"></div>
      <div id="bRows"></div><div class="bar"><button class="btn g s" id="bAdd">+ ${L('وجبة', 'Meal')}</button><span id="bReg" style="color:var(--mu)"></span></div>
      <div class="fl"><label>${L('سعر الكومبو *', 'Combo price *')}</label><input id="bP" type="number" step="any" min="0" value="${c ? c.price : ''}"></div>
      <label><input type="checkbox" id="bAct" ${!c || c.is_active ? 'checked' : ''}> ${t('is_active')}</label>
      <div class="bar" style="margin-top:10px"><button class="btn" id="bS">${t('save')}</button><button class="btn g" id="bX">${t('cancel')}</button></div>`);
    const draw = () => {
      o.querySelector('#bRows').innerHTML = its.map((r, ix) => `<div class="bar" style="margin-bottom:6px"><select data-r="${ix}" style="flex:3"><option value="">${L('اختار الوجبة', 'Choose meal')}</option>${recs.filter(x => x.is_active || x.id === r.recipe).map(x => `<option value="${x.id}" ${x.id === r.recipe ? 'selected' : ''}>${esc(iNm(x))}</option>`).join('')}</select>
        <input data-q="${ix}" type="number" min="1" max="99" step="1" value="${r.qty}" style="flex:1;max-width:80px"><button class="btn g s" data-d="${ix}">✕</button></div>`).join('');
      const reg = its.reduce((s, r) => s + num((rb[r.recipe] || {}).selling_price) * (Number(r.qty) || 0), 0); o.querySelector('#bReg').textContent = L('مجموع الأسعار العادية: ', 'Regular total: ') + money(reg);
      o.querySelectorAll('[data-r]').forEach(e => e.onchange = () => its[e.dataset.r].recipe = e.value);
      o.querySelectorAll('[data-q]').forEach(e => e.oninput = () => { its[e.dataset.q].qty = parseInt(e.value, 10) || 1; });
      o.querySelectorAll('[data-d]').forEach(e => e.onclick = () => { its.splice(e.dataset.d, 1); if (!its.length) its = [{recipe: '', qty: 1}]; draw(); });
    };
    draw();
    o.querySelector('#bAdd').onclick = () => { its.push({recipe: '', qty: 1}); draw(); };
    o.querySelector('#bX').onclick = () => o.remove();
    o.querySelector('#bS').onclick = async () => {
      const items = its.filter(r => r.recipe).map(r => ({recipe_id: r.recipe, qty: r.qty}));
      const {error} = await orpc('combo_save', {p_id: c ? c.id : null, p_name_ar: o.querySelector('#bA').value, p_name_en: o.querySelector('#bE').value, p_emoji: o.querySelector('#bM').value, p_price: Number(o.querySelector('#bP').value), p_active: o.querySelector('#bAct').checked, p_items: items});
      if (!error) { o.remove(); pageCombos(); }
    };
  };
  $('#cbNew').onclick = () => form(null);
  document.querySelectorAll('[data-e]').forEach(b => b.onclick = () => form((cb.data || []).find(x => x.id === b.dataset.e)));
}
