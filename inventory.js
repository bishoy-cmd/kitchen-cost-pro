/* Kitchen Cost Pro - المرحلة 3: المخزون والمشتريات (يُحمَّل بعد recipes.js وقبل app.js) */

const II18N = {
ar:{
 inventory:'المخزون', purchases:'المشتريات', warehouse:'المخزن',
 tab_balances:'الأرصدة', tab_move:'حركة جديدة', tab_count:'الجرد', tab_history:'سجل الحركات', tab_alerts:'التنبيهات',
 tab_orders:'أوامر الشراء', tab_prices:'مقارنة الأسعار',
 qty_on_hand:'الرصيد', avg_cost:'متوسط التكلفة', stock_value:'القيمة', status:'الحالة', next_expiry:'أقرب انتهاء',
 st_out:'نفد', st_low:'منخفض', st_expired:'فيه دفعة منتهية', st_soon:'قارب الانتهاء', st_ok:'متوفر',
 show_all_items:'عرض كل الأصناف', total_value:'إجمالي قيمة المخزون',
 mv_issue:'صرف', mv_waste:'هدر', mv_damage:'تالف', mv_adjust_in:'تسوية بالزيادة', mv_adjust_out:'تسوية بالنقص', mv_supplier_return:'مرتجع للمورد',
 ty_receipt:'استلام', ty_issue:'صرف', ty_waste:'هدر', ty_damage:'تالف', ty_adjust_in:'تسوية (+)', ty_adjust_out:'تسوية (−)',
 ty_count_in:'جرد (+)', ty_count_out:'جرد (−)', ty_supplier_return:'مرتجع مورد', ty_reversal:'عكس حركة',
 move_hint:'الصرف بيخصم من الدفعة الأقرب انتهاءً (FEFO) ولا يأخذ من دفعات منتهية. الهدر والتالف والتسوية والمرتجع لازم يكون لها سبب. الرصيد لا يمكن أن يصير سالبًا.',
 reason:'السبب / ملاحظات', unit_cost_base:'تكلفة الوحدة الأساسية', expiry_date:'تاريخ الانتهاء', lot_no:'رقم الدفعة', available:'المتاح', run:'تنفيذ',
 counted:'العدّ الفعلي', system_qty:'رصيد النظام', diff:'الفرق', apply_count:'اعتماد الجرد',
 count_hint:'اكتب الكمية الفعلية (بالوحدة الأساسية) للأصناف التي عددتها فقط. الأصناف اللي ما كتبتش لها رقم لن تتغير.',
 count_done:'تم اعتماد الجرد', count_confirm:'تأكيد اعتماد الجرد؟ هتتسجل حركات تسوية للفروق.',
 txn_no:'رقم الحركة', type:'النوع', reverse:'عكس', reversed:'معكوسة', filter_all:'الكل', reverse_reason:'سبب العكس (إلزامي):',
 alerts_window:'التنبيه قبل الانتهاء بـ (أيام)', alert_out:'أصناف نفدت', alert_low:'أصناف تحت الحد الأدنى',
 alert_expired:'دفعات منتهية', alert_soon:'دفعات قاربت الانتهاء', no_alerts:'لا توجد تنبيهات', days_left:'الأيام المتبقية',
 alerts_note:'تنبيهات الاستهلاك غير المعتاد وفروق الجرد المتكررة ستُضاف مع مرحلة الإنتاج والتقارير.',
 no_perm:'ليس لديك صلاحية لهذا الإجراء', no_wh:'لا يوجد مخزن متاح لحسابك. اطلب من المالك ربط حسابك بفرع.',
 inv_value_tile:'قيمة المخزون', low_tile:'أصناف تحت الحد الأدنى', exp_tile:'دفعات منتهية / قاربت الانتهاء', po_tile:'أوامر شراء معلقة',
 po:'أمر شراء', new_po:'أمر شراء جديد', po_no:'رقم الأمر', supplier:'المورد', order_date:'تاريخ الأمر', expected_date:'تاريخ التوريد المتوقع',
 po_draft:'مسودة', po_ordered:'تم الطلب', po_partial:'استلام جزئي', po_received:'تم الاستلام', po_cancelled:'ملغي',
 order_total:'إجمالي الأمر', unit_price:'سعر الوحدة', line_total:'الإجمالي', received:'المستلم', remaining:'المتبقي',
 mark_ordered:'اعتماد وإرسال للمورد', cancel_po:'إلغاء الأمر', receive:'استلام بضاعة', receive_qty:'الكمية المستلمة',
 invoice:'الفاتورة', invoice_no:'رقم فاتورة المورد', invoice_file:'صورة / ملف الفاتورة (jpg, png, webp, pdf حتى 5MB)',
 view_invoice:'عرض الفاتورة', save_invoice:'حفظ الفاتورة', add_line:'إضافة بند', all_status:'كل الحالات',
 last_price_col:'آخر سعر', min_price:'أقل سعر', max_price:'أعلى سعر', receipts:'عدد المرات', cheapest:'الأرخص',
 pick_item:'اختر صنفًا', no_prices:'لا توجد مشتريات مستلمة بعد',
 price_note:'المقارنة بالسعر لكل وحدة أساسية من واقع الاستلامات الفعلية. نسبة الناتج مسجّلة على المكوّن نفسه، فالمقارنة بالناتج الفعلي لكل مورد هتكتمل لما نسجّل الناتج لكل دفعة في مرحلة الإنتاج.',
 po_receive_note:'الأسعار والمتوسط على المكوّن بتتحدّث تلقائيًا من الاستلام فقط. الأصناف اللي بتتتبع الصلاحية لازم لها تاريخ انتهاء.',
 doc_bad:'نوع الملف غير مسموح', doc_big:'حجم الملف أكبر من 5 ميجابايت',
 err_stock:'الرصيد المتاح غير كافٍ', err_perm:'ليس لديك صلاحية', err_unit:'الوحدة غير مناسبة لهذا الصنف (راجع الوحدة الأساسية ومعامل التحويل)',
 err_reason:'السبب مطلوب', err_expiry_req:'تاريخ الانتهاء مطلوب لهذا الصنف', err_expiry_past:'تاريخ الانتهاء في الماضي',
 err_over:'لا يمكن استلام أكثر من المطلوب', err_reversed:'الحركة معكوسة بالفعل', err_used:'الكمية من هذه الحركة اتصرفت بالفعل ولا يمكن عكسها',
 err_source:'الحركة دي تُصحَّح من المستند الأصلي', err_branch:'ليس لديك صلاحية على هذا المخزن', err_draft:'يمكن تعديل المسودات فقط',
 err_closed:'أمر الشراء غير مفتوح للاستلام', err_nothing:'لا يوجد شيء للاستلام', err_lines:'أضف بندًا واحدًا على الأقل',
 err_count_exp:'الصنف بيتتبع الصلاحية: استخدم تسوية بالزيادة مع تاريخ الانتهاء', err_status:'تغيير الحالة غير مسموح'
},
en:{
 inventory:'Inventory', purchases:'Purchases', warehouse:'Warehouse',
 tab_balances:'Balances', tab_move:'New movement', tab_count:'Stock count', tab_history:'Movement log', tab_alerts:'Alerts',
 tab_orders:'Purchase orders', tab_prices:'Price comparison',
 qty_on_hand:'On hand', avg_cost:'Average cost', stock_value:'Value', status:'Status', next_expiry:'Next expiry',
 st_out:'Out of stock', st_low:'Low', st_expired:'Has expired lot', st_soon:'Expiring soon', st_ok:'In stock',
 show_all_items:'Show all items', total_value:'Total inventory value',
 mv_issue:'Issue', mv_waste:'Waste', mv_damage:'Damaged', mv_adjust_in:'Adjust (+)', mv_adjust_out:'Adjust (−)', mv_supplier_return:'Supplier return',
 ty_receipt:'Receipt', ty_issue:'Issue', ty_waste:'Waste', ty_damage:'Damaged', ty_adjust_in:'Adjust (+)', ty_adjust_out:'Adjust (−)',
 ty_count_in:'Count (+)', ty_count_out:'Count (−)', ty_supplier_return:'Supplier return', ty_reversal:'Reversal',
 move_hint:'Issues deduct from the earliest-expiring lot first (FEFO) and never from expired lots. Waste, damage, adjustments and returns need a reason. Stock cannot go negative.',
 reason:'Reason / notes', unit_cost_base:'Base unit cost', expiry_date:'Expiry date', lot_no:'Lot no.', available:'Available', run:'Submit',
 counted:'Counted', system_qty:'System qty', diff:'Difference', apply_count:'Apply count',
 count_hint:'Enter the actual quantity (in base unit) only for items you counted. Items left blank are not changed.',
 count_done:'Count applied', count_confirm:'Apply this count? Adjustment movements will be recorded for the differences.',
 txn_no:'Txn no.', type:'Type', reverse:'Reverse', reversed:'Reversed', filter_all:'All', reverse_reason:'Reason for reversal (required):',
 alerts_window:'Warn before expiry (days)', alert_out:'Out of stock', alert_low:'Below minimum stock',
 alert_expired:'Expired lots', alert_soon:'Lots expiring soon', no_alerts:'No alerts', days_left:'Days left',
 alerts_note:'Unusual-consumption and repeated count-difference alerts will come with production and reports.',
 no_perm:'You do not have permission for this action', no_wh:'No warehouse is available for your account. Ask the owner to assign you to a branch.',
 inv_value_tile:'Inventory value', low_tile:'Items below minimum', exp_tile:'Expired / expiring lots', po_tile:'Pending purchase orders',
 po:'Purchase order', new_po:'New purchase order', po_no:'PO no.', supplier:'Supplier', order_date:'Order date', expected_date:'Expected delivery',
 po_draft:'Draft', po_ordered:'Ordered', po_partial:'Partly received', po_received:'Received', po_cancelled:'Cancelled',
 order_total:'Order total', unit_price:'Unit price', line_total:'Total', received:'Received', remaining:'Remaining',
 mark_ordered:'Approve & send to supplier', cancel_po:'Cancel order', receive:'Receive goods', receive_qty:'Received qty',
 invoice:'Invoice', invoice_no:'Supplier invoice no.', invoice_file:'Invoice image / file (jpg, png, webp, pdf up to 5MB)',
 view_invoice:'View invoice', save_invoice:'Save invoice', add_line:'Add line', all_status:'All statuses',
 last_price_col:'Last price', min_price:'Lowest', max_price:'Highest', receipts:'Receipts', cheapest:'Cheapest',
 pick_item:'Choose an item', no_prices:'No received purchases yet',
 price_note:'Compared by price per base unit from actual receipts. Yield is stored on the ingredient itself, so a per-supplier yield comparison will be complete once yield is recorded per batch in the production phase.',
 po_receive_note:'Ingredient prices and averages update automatically from receipts only. Items that track expiry need an expiry date.',
 doc_bad:'File type not allowed', doc_big:'File is larger than 5 MB',
 err_stock:'Insufficient stock', err_perm:'You do not have permission', err_unit:'Unit not valid for this item (check base unit and conversion factor)',
 err_reason:'A reason is required', err_expiry_req:'Expiry date is required for this item', err_expiry_past:'Expiry date is in the past',
 err_over:'Cannot receive more than ordered', err_reversed:'Already reversed', err_used:'Stock from this movement was already used, it cannot be reversed',
 err_source:'This movement must be corrected from its source document', err_branch:'You have no access to this warehouse', err_draft:'Only drafts can be edited',
 err_closed:'Purchase order is not open for receiving', err_nothing:'Nothing to receive', err_lines:'Add at least one line',
 err_count_exp:'This item tracks expiry: use an adjustment with an expiry date', err_status:'This status change is not allowed'
}};

const MOVES = ['issue','waste','damage','adjust_in','adjust_out','supplier_return'];
const PO_STATUS = ['draft','ordered','partial','received','cancelled'];
let invTab = 'balances', invWh = null, expDays = 7;
try { const v = parseInt(localStorage.getItem('expDays'), 10); if (v > 0) expDays = v; } catch (e) {}
let poView = null, poTab = 'orders', poStatusFilter = 'all', priceItem = null;

/* ---------- مساعدات ---------- */
const dstr = d => d ? new Intl.DateTimeFormat(lang==='ar'?'ar-EG':'en-GB', {dateStyle:'medium'}).format(new Date(String(d).length === 10 ? d + 'T00:00:00' : d)) : '—';
const today0 = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
const daysLeft = d => Math.round((new Date(d + 'T00:00:00') - today0()) / 86400000);
const whName = id => nm(REF.warehouses.find(w => w.id === id));
const unitOf = id => REF.units.find(u => u.id === id);
const unitOpts = sel => REF.units.map(u => `<option value="${u.id}" ${u.id===sel?'selected':''}>${esc(nm(u))}</option>`).join('');
const ERRMAP = [['Insufficient stock','err_stock'],['Not allowed','err_perm'],['Invalid unit conversion','err_unit'],['reason','err_reason'],
  ['Expiry date is required','err_expiry_req'],['Expiry date is in the past','err_expiry_past'],['Cannot receive more','err_over'],
  ['Already reversed','err_reversed'],['already used','err_used'],['source document','err_source'],['No access','err_branch'],
  ['Only draft','err_draft'],['not open for receiving','err_closed'],['Nothing to receive','err_nothing'],['at least one line','err_lines'],
  ['tracks expiry','err_count_exp'],['status change is not allowed','err_status']];
function rpcErr(msg){
  const e = ERRMAP.find(([k]) => String(msg).includes(k));
  if (!e) return msg;
  const m = String(msg).match(/available ([\d.]+), requested ([\d.]+)/);
  return t(e[1]) + (m ? ` — ${t('available')}: ${nq(Number(m[1]))} · ${t('qty')}: ${nq(Number(m[2]))}` : '');
}
async function rpc(name, args, okKey){
  const {data, error} = await sb.rpc(name, args);
  if (error) { toast(rpcErr(error.message), true); return {error}; }
  toast(t(okKey || 'saved')); return {data};
}
function statusChip(s){ const c = {draft:'', ordered:'demo', partial:'demo', received:'', cancelled:'off'}[s]; return `<span class="tag ${c}">${t('po_'+s)}</span>`; }

/* ---------- المخزون ---------- */
async function pageInventory(){
  const whs = REF.warehouses.filter(w => w.is_active);
  if (!whs.length) return $('#content').innerHTML = `<div class="card">${t('no_wh')}</div>`;
  if (!whs.some(w => w.id === invWh)) invWh = whs[0].id;
  $('#content').innerHTML = `<div class="bar"><h1>${t('inventory')}</h1>
    <select id="wh" style="max-width:280px">${whs.map(w => `<option value="${w.id}" ${w.id===invWh?'selected':''}>${esc(nm(w))}</option>`).join('')}</select></div>
    <div class="tabs" id="tabs">${['balances','move','count','history','alerts'].map(k => `<button class="${invTab===k?'on':''}" data-t="${k}">${t('tab_'+k)}</button>`).join('')}</div>
    <div id="tabc"></div>`;
  $('#wh').onchange = e => { invWh = e.target.value; pageInventory(); };
  document.querySelectorAll('#tabs [data-t]').forEach(b => b.onclick = () => { invTab = b.dataset.t; pageInventory(); });
  await ({balances:tabBalances, move:tabMove, count:tabCount, history:tabHistory, alerts:tabAlerts}[invTab])();
}
async function invLoad(activeOnly = true){
  let q = sb.from('items').select('*').order('code'); if (activeOnly) q = q.eq('is_active', true);
  const [ri, rb] = await Promise.all([q, sb.from('inventory_balances').select('*').eq('warehouse_id', invWh)]);
  const items = ri.data || [];
  const bmap = Object.fromEntries((rb.data || []).map(b => [b.item_id, b]));
  return {items, bmap, error: ri.error || rb.error};
}
const baseName = it => nm(unitOf(it.base_unit_id));
function itemStatus(it, b){
  const qty = Number(b?.qty) || 0, min = Number(it.min_stock) || 0, out = [];
  if (b?.next_expiry) { const d = daysLeft(b.next_expiry); if (d < 0) out.push('expired'); else if (d <= expDays) out.push('soon'); }
  if (qty <= 0 && min > 0) out.push('out'); else if (min > 0 && qty <= min) out.push('low');
  return out;
}

async function tabBalances(){
  const {items, bmap, error} = await invLoad();
  if (error) return $('#tabc').innerHTML = `<div class="card">${esc(error.message)}</div>`;
  const total = Object.values(bmap).reduce((s, b) => s + (Number(b.value) || 0), 0);
  $('#tabc').innerHTML = `<div class="bar"><div class="card stat" style="min-width:220px"><b>${money(total)}</b><span>${t('total_value')}</span></div>
    <input id="q" placeholder="${t('search')}" style="max-width:220px">
    <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="all"> ${t('show_all_items')}</label></div>
    <div class="card tw"><table><thead><tr><th>${t('name')}</th><th>${t('qty_on_hand')}</th><th>${t('avg_cost')}</th><th>${t('stock_value')}</th>
    <th>${t('min_stock')}</th><th>${t('next_expiry')}</th><th>${t('status')}</th></tr></thead><tbody id="tb"></tbody></table></div>`;
  const draw = () => {
    const q = $('#q').value.trim().toLowerCase(), all = $('#all').checked;
    const rows = items.filter(it => (all || bmap[it.id] || Number(it.min_stock) > 0) && (!q || (nm(it) + it.code).toLowerCase().includes(q)));
    $('#tb').innerHTML = rows.map(it => {
      const b = bmap[it.id], st = itemStatus(it, b);
      const chips = st.map(s => `<span class="tag ${s==='soon'?'demo':'off'}">${t('st_'+s)}</span>`).join(' ') || (b && Number(b.qty) > 0 ? `<span class="tag">${t('st_ok')}</span>` : '—');
      return `<tr><td>${thumb(it)} ${esc(nm(it))}${demoTag(it)}</td><td><b>${nq(b?.qty || 0)}</b> ${esc(baseName(it))}</td>
        <td>${b ? money(b.avg_cost) : '—'}</td><td>${b ? money(b.value) : '—'}</td><td>${nq(it.min_stock)}</td>
        <td>${b?.next_expiry ? dstr(b.next_expiry) : '—'}</td><td>${chips}</td></tr>`;
    }).join('') || `<tr><td colspan="7">${t('no_data')}</td></tr>`;
  };
  $('#q').oninput = draw; $('#all').onchange = draw; draw();
}

function tabMove(){
  if (!has('inventory.move')) return $('#tabc').innerHTML = `<div class="card">${t('no_perm')}</div>`;
  $('#tabc').innerHTML = `<div class="grid">${MOVES.map(m => `<button class="card btn g" style="padding:18px;font-size:16px" data-m="${m}">${t('mv_'+m)}</button>`).join('')}</div>
    <p style="color:var(--mu)">${t('move_hint')}</p>`;
  document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => moveForm(b.dataset.m));
}
async function moveForm(type){
  const {items, bmap} = await invLoad();
  const o = openModal(`<h3>${t('mv_'+type)}</h3>
    <div class="fl"><label>${t('name')} *</label><select id="m_item"><option value=""></option>${items.map(i => `<option value="${i.id}">${esc((i.emoji||'') + ' ' + nm(i))}</option>`).join('')}</select>
      <div id="m_av" style="color:var(--mu);font-size:13px;margin-top:4px"></div></div>
    <div class="fl"><label>${t('qty')} *</label><input id="m_qty" type="number" step="any" min="0"></div>
    <div class="fl"><label>${t('unit')}</label><select id="m_unit">${unitOpts(null)}</select></div>
    ${type === 'adjust_in' ? `<div class="fl"><label>${t('unit_cost_base')}</label><input id="m_cost" type="number" step="any" min="0"></div>
      <div class="fl"><label>${t('expiry_date')}</label><input id="m_exp" type="date"></div>` : ''}
    <div class="fl"><label>${t('reason')}${type !== 'issue' ? ' *' : ''}</label><textarea id="m_notes" rows="2"></textarea></div>
    <div class="bar"><button class="btn" id="m_ok">${t('run')}</button><button class="btn g" id="m_no">${t('cancel')}</button></div>`);
  o.querySelector('#m_no').onclick = () => o.remove();
  const cur = () => items.find(i => i.id === o.querySelector('#m_item').value);
  o.querySelector('#m_item').onchange = () => {
    const it = cur(); if (!it) return;
    o.querySelector('#m_unit').value = it.base_unit_id;
    o.querySelector('#m_av').textContent = `${t('available')}: ${nq(bmap[it.id]?.qty || 0)} ${baseName(it)}`;
    if (type === 'adjust_in') o.querySelector('#m_cost').value = it.avg_price || it.last_price || '';
  };
  o.querySelector('#m_ok').onclick = async () => {
    const it = cur(), qty = Number(o.querySelector('#m_qty').value), notes = o.querySelector('#m_notes').value.trim();
    if (!it || !(qty > 0)) return toast(t('name') + ' / ' + t('qty'), true);
    if (type !== 'issue' && !notes) return toast(t('err_reason'), true);
    const exp = type === 'adjust_in' ? (o.querySelector('#m_exp').value || null) : null;
    if (type === 'adjust_in' && it.track_expiry && !exp) return toast(t('err_expiry_req'), true);
    const cost = type === 'adjust_in' && o.querySelector('#m_cost').value !== '' ? Number(o.querySelector('#m_cost').value) : null;
    const {error} = await rpc('inv_move', {p_type:type, p_warehouse:invWh, p_item:it.id, p_qty:qty, p_unit:o.querySelector('#m_unit').value,
      p_notes:notes || null, p_unit_cost:cost, p_expiry:exp});
    if (!error) { o.remove(); invTab = 'balances'; pageInventory(); }
  };
}

async function tabCount(){
  if (!has('inventory.move')) return $('#tabc').innerHTML = `<div class="card">${t('no_perm')}</div>`;
  const {items, bmap} = await invLoad();
  $('#tabc').innerHTML = `<p style="color:var(--mu);margin-top:0">${t('count_hint')}</p>
    <div class="card tw"><table><thead><tr><th>${t('name')}</th><th>${t('system_qty')}</th><th>${t('counted')}</th><th>${t('diff')}</th></tr></thead><tbody>
    ${items.map(it => `<tr><td>${thumb(it)} ${esc(nm(it))}</td><td>${nq(bmap[it.id]?.qty || 0)} ${esc(baseName(it))}</td>
      <td><input type="number" step="any" min="0" data-c="${it.id}" style="width:110px"></td><td data-d="${it.id}">—</td></tr>`).join('')}
    </tbody></table></div>
    <div class="fl" style="margin-top:12px"><label>${t('notes')}</label><input id="cn"></div>
    <button class="btn" id="capply">${t('apply_count')}</button>`;
  document.querySelectorAll('[data-c]').forEach(e => e.oninput = () => {
    const sys = Number(bmap[e.dataset.c]?.qty || 0), d = document.querySelector(`[data-d="${e.dataset.c}"]`);
    d.textContent = e.value === '' ? '—' : nq(Number(e.value) - sys);
  });
  $('#capply').onclick = async () => {
    const lines = [...document.querySelectorAll('[data-c]')].filter(e => e.value !== '' && Number(e.value) >= 0)
      .map(e => ({item_id:e.dataset.c, counted:Number(e.value)}));
    if (!lines.length || !confirm(t('count_confirm'))) return;
    const {error} = await rpc('inv_count', {p_warehouse:invWh, p_lines:lines, p_notes:$('#cn').value.trim() || null}, 'count_done');
    if (!error) pageInventory();
  };
}

async function tabHistory(){
  const [rt, ri] = await Promise.all([
    sb.from('inventory_transactions').select('*').eq('warehouse_id', invWh).order('created_at', {ascending:false}).limit(200),
    sb.from('items').select('*')]);
  if (rt.error) return $('#tabc').innerHTML = `<div class="card">${esc(rt.error.message)}</div>`;
  const rows = rt.data || [], imap = Object.fromEntries((ri.data || []).map(i => [i.id, i]));
  const reversed = new Set(rows.filter(r => r.reversal_of).map(r => r.reversal_of));
  const canRev = has('inventory.reverse');
  $('#tabc').innerHTML = `<div class="bar"><select id="ft" style="max-width:200px"><option value="">${t('filter_all')}</option>
    ${Object.keys(II18N.ar).filter(k => k.startsWith('ty_')).map(k => `<option value="${k.slice(3)}">${t(k)}</option>`).join('')}</select>
    <button class="btn g" id="hwa">💬 ${t('whatsapp')}</button></div>
    <div class="card tw"><table><thead><tr><th>${t('txn_no')}</th><th>${t('date')}</th><th>${t('type')}</th><th>${t('name')}</th><th>${t('qty')}</th>
    <th>${t('unit_cost_base')}</th><th>${t('line_total')}</th><th>${t('user')}</th><th>${t('notes')}</th><th></th></tr></thead><tbody id="tb"></tbody></table></div>`;
  const draw = () => {
    const f = $('#ft').value;
    $('#tb').innerHTML = rows.filter(r => !f || r.txn_type === f).map(r => {
      const it = imap[r.item_id], q = Number(r.qty_base);
      const can = canRev && r.txn_type !== 'reversal' && !reversed.has(r.id) && !['po','production','transfer','sale','sale_return'].includes(r.ref_type);
      return `<tr><td>${esc(r.txn_no)}</td><td>${df(r.created_at)}</td><td>${t('ty_'+r.txn_type)}</td><td>${esc(nm(it))}</td>
        <td style="direction:ltr;text-align:start;color:${q<0?'var(--bad)':'var(--ok)'}">${q>0?'+':''}${nq(q)} ${it?esc(baseName(it)):''}</td>
        <td>${money(r.unit_cost)}</td><td>${money(r.total_cost)}</td><td>${esc(r.user_name)}</td><td>${esc(r.notes)}</td>
        <td>${can ? `<button class="btn s g" data-rv="${r.id}">${t('reverse')}</button>` : (reversed.has(r.id) ? `<span class="tag off">${t('reversed')}</span>` : '')}</td></tr>`;
    }).join('') || `<tr><td colspan="10">${t('no_data')}</td></tr>`;
    document.querySelectorAll('[data-rv]').forEach(b => b.onclick = async () => {
      const reason = prompt(t('reverse_reason')); if (!reason || !reason.trim()) return;
      const {error} = await rpc('inv_reverse', {p_txn:b.dataset.rv, p_reason:reason.trim()});
      if (!error) pageInventory();
    });
  };
  $('#ft').onchange = draw; draw();
  $('#hwa').onclick = () => { const f = $('#ft').value; const list = rows.filter(r => !f || r.txn_type === f).slice(0, 30);
    waModal(`📦 ${t('tab_history')} — ${df(new Date())}\n\n` + list.map(r => { const it = imap[r.item_id], q = Number(r.qty_base);
      return `• ${t('ty_'+r.txn_type)} · ${nm(it)} · ${q>0?'+':''}${nq(q)} ${it?baseName(it):''}${r.notes ? ' · ' + r.notes : ''}`; }).join('\n'), false); };
}

async function tabAlerts(){
  const [{items, bmap, error}, rl] = await Promise.all([invLoad(),
    sb.from('inventory_lots').select('*').eq('warehouse_id', invWh).gt('qty_remaining', 0).order('expiry_date')]);
  if (error) return $('#tabc').innerHTML = `<div class="card">${esc(error.message)}</div>`;
  const imap = Object.fromEntries(items.map(i => [i.id, i]));
  const out = [], low = [];
  items.forEach(it => { const min = Number(it.min_stock) || 0, qty = Number(bmap[it.id]?.qty) || 0;
    if (min > 0 && qty <= 0) out.push(it); else if (min > 0 && qty <= min) low.push(it); });
  const lots = (rl.data || []).filter(l => l.expiry_date && imap[l.item_id]);
  const expired = lots.filter(l => daysLeft(l.expiry_date) < 0), soon = lots.filter(l => { const d = daysLeft(l.expiry_date); return d >= 0 && d <= expDays; });
  const itemList = (title, arr, cls) => arr.length ? `<div class="card" style="margin-bottom:12px"><h3 style="margin-top:0">${title} (${arr.length})</h3>
    ${arr.map(it => `<div class="kv"><span>${thumb(it)} ${esc(nm(it))}</span><b>${nq(bmap[it.id]?.qty || 0)} / ${nq(it.min_stock)} ${esc(baseName(it))}</b></div>`).join('')}</div>` : '';
  const lotList = (title, arr) => arr.length ? `<div class="card tw" style="margin-bottom:12px"><h3 style="margin-top:0">${title} (${arr.length})</h3><table><thead><tr>
    <th>${t('name')}</th><th>${t('lot_no')}</th><th>${t('qty')}</th><th>${t('expiry_date')}</th><th>${t('days_left')}</th></tr></thead><tbody>
    ${arr.map(l => { const it = imap[l.item_id]; return `<tr><td>${thumb(it)} ${esc(nm(it))}</td><td>${esc(l.lot_no || '—')}</td>
      <td>${nq(l.qty_remaining)} ${esc(baseName(it))}</td><td>${dstr(l.expiry_date)}</td><td>${daysLeft(l.expiry_date)}</td></tr>`; }).join('')}</tbody></table></div>` : '';
  const body = itemList(t('alert_out'), out) + itemList(t('alert_low'), low) + lotList(t('alert_expired'), expired) + lotList(t('alert_soon'), soon);
  $('#tabc').innerHTML = `<div class="bar"><label>${t('alerts_window')}</label><input id="ew" type="number" min="1" value="${expDays}" style="max-width:90px"></div>
    ${body || `<div class="card">${t('no_alerts')}</div>`}<p style="color:var(--mu);font-size:13px">${t('alerts_note')}</p>`;
  $('#ew').onchange = e => { const v = parseInt(e.target.value, 10); if (v > 0) { expDays = v; try { localStorage.setItem('expDays', String(v)); } catch (x) {} tabAlerts(); } };
}

/* بطاقات لوحة التحكم */
async function invDashTiles(){
  const whs = REF.warehouses.filter(w => w.is_active);
  if (!whs.length) return '';
  const [rb, ri, rl, rp] = await Promise.all([
    sb.from('inventory_balances').select('*'), sb.from('items').select('*').eq('is_active', true),
    sb.from('inventory_lots').select('*').gt('qty_remaining', 0), sb.from('purchase_orders').select('*')]);
  const bal = rb.data || [], items = ri.data || [], lots = rl.data || [];
  const bmap = {}; bal.forEach(b => bmap[b.warehouse_id + '|' + b.item_id] = b);
  const value = bal.reduce((s, b) => s + (Number(b.value) || 0), 0);
  let low = 0; whs.forEach(w => items.forEach(it => { const min = Number(it.min_stock) || 0; if (min > 0 && (Number(bmap[w.id + '|' + it.id]?.qty) || 0) <= min) low++; }));
  const exp = lots.filter(l => l.expiry_date && daysLeft(l.expiry_date) <= expDays).length;
  const pend = (rp.data || []).filter(p => p.status === 'ordered' || p.status === 'partial').length;
  const tile = (v, l) => `<div class="card stat"><b>${v}</b><span>${l}</span></div>`;
  return `<div class="grid">${tile(money(value), t('inv_value_tile'))}${tile(nf(low), t('low_tile'))}${tile(nf(exp), t('exp_tile'))}${tile(nf(pend), t('po_tile'))}</div>`;
}

/* ---------- المشتريات ---------- */
async function pagePurchases(){
  const [rp, rl, ri] = await Promise.all([
    sb.from('purchase_orders').select('*').order('created_at', {ascending:false}),
    sb.from('purchase_order_lines').select('*').order('sort_order'),
    sb.from('items').select('*')]);
  const err = rp.error || rl.error || ri.error;
  if (err) return $('#content').innerHTML = `<div class="card">${esc(err.message)}</div>`;
  const ctx = {pos: rp.data || [], lines: rl.data || [], items: ri.data || []};
  ctx.imap = Object.fromEntries(ctx.items.map(i => [i.id, i]));
  if (poView) { const po = ctx.pos.find(p => p.id === poView); if (po) return poDetails(po, ctx); poView = null; }
  $('#content').innerHTML = `<div class="bar"><h1>${t('purchases')}</h1>${has('purchases.manage') ? `<button class="btn" id="npo">+ ${t('new_po')}</button>` : ''}</div>
    <div class="tabs" id="tabs">${['orders','prices'].map(k => `<button class="${poTab===k?'on':''}" data-t="${k}">${t('tab_'+k)}</button>`).join('')}</div><div id="tabc"></div>`;
  document.querySelectorAll('#tabs [data-t]').forEach(b => b.onclick = () => { poTab = b.dataset.t; pagePurchases(); });
  if (has('purchases.manage')) $('#npo').onclick = () => poEditor(null, [], ctx);
  if (poTab === 'prices') return tabPrices(ctx);
  const total = p => ctx.lines.filter(l => l.po_id === p.id).reduce((s, l) => s + Number(l.qty) * Number(l.unit_price), 0);
  $('#tabc').innerHTML = `<div class="bar"><select id="fs" style="max-width:200px"><option value="all">${t('all_status')}</option>
    ${PO_STATUS.map(s => `<option value="${s}" ${poStatusFilter===s?'selected':''}>${t('po_'+s)}</option>`).join('')}</select></div>
    <div class="card tw"><table><thead><tr><th>${t('po_no')}</th><th>${t('supplier')}</th><th>${t('warehouse')}</th><th>${t('order_date')}</th>
    <th>${t('order_total')}</th><th>${t('status')}</th></tr></thead><tbody id="tb"></tbody></table></div>`;
  const draw = () => {
    const rows = ctx.pos.filter(p => poStatusFilter === 'all' || p.status === poStatusFilter);
    $('#tb').innerHTML = rows.map(p => `<tr style="cursor:pointer" data-po="${p.id}"><td><b>${esc(p.po_no)}</b></td>
      <td>${esc(nm(REF.suppliers.find(s => s.id === p.supplier_id)))}</td><td>${esc(whName(p.warehouse_id))}</td><td>${dstr(p.order_date)}</td>
      <td>${money(total(p))}</td><td>${statusChip(p.status)}</td></tr>`).join('') || `<tr><td colspan="6">${t('no_data')}</td></tr>`;
    document.querySelectorAll('[data-po]').forEach(r => r.onclick = () => { poView = r.dataset.po; pagePurchases(); });
  };
  $('#fs').onchange = e => { poStatusFilter = e.target.value; draw(); }; draw();
}

function poDetails(po, ctx){
  const lines = ctx.lines.filter(l => l.po_id === po.id);
  const canM = has('purchases.manage'), canR = has('purchases.receive');
  const total = lines.reduce((s, l) => s + Number(l.qty) * Number(l.unit_price), 0);
  const sup = REF.suppliers.find(s => s.id === po.supplier_id);
  const open = po.status === 'ordered' || po.status === 'partial';
  const noReceipts = !lines.some(l => Number(l.received_qty) > 0);
  $('#content').innerHTML = `<div class="bar"><button class="btn g s" id="back">‹ ${t('back')}</button><h1>${esc(po.po_no)} ${statusChip(po.status)}</h1>
    ${po.status === 'draft' && canM ? `<button class="btn g s" id="pedit">${t('edit')}</button><button class="btn s" id="pord">${t('mark_ordered')}</button>` : ''}
    ${open && canR ? `<button class="btn s" id="prec">${t('receive')}</button>` : ''}
    ${(po.status === 'draft' || (po.status === 'ordered' && noReceipts)) && canM ? `<button class="btn g s" id="pcan">${t('cancel_po')}</button>` : ''}</div>
    <div class="card"><div class="kv"><span>${t('supplier')}</span><b>${esc(nm(sup))}</b></div>
      <div class="kv"><span>${t('warehouse')}</span><b>${esc(whName(po.warehouse_id))}</b></div>
      <div class="kv"><span>${t('order_date')}</span><b>${dstr(po.order_date)}</b></div>
      <div class="kv"><span>${t('expected_date')}</span><b>${dstr(po.expected_date)}</b></div>
      <div class="kv"><span>${t('order_total')}</span><b>${money(total)}</b></div>
      ${po.notes ? `<div class="kv"><span>${t('notes')}</span><b>${esc(po.notes)}</b></div>` : ''}</div>
    <div class="card tw" style="margin-top:12px"><table><thead><tr><th>${t('name')}</th><th>${t('qty')}</th><th>${t('unit_price')}</th>
      <th>${t('line_total')}</th><th>${t('received')}</th><th>${t('remaining')}</th></tr></thead><tbody>
      ${lines.map(l => { const it = ctx.imap[l.item_id], u = nm(unitOf(l.unit_id));
        return `<tr><td>${thumb(it || {})} ${esc(nm(it))}</td><td>${nq(l.qty)} ${esc(u)}</td><td>${money(l.unit_price)}</td>
        <td>${money(Number(l.qty) * Number(l.unit_price))}</td><td>${nq(l.received_qty)} ${esc(u)}</td><td>${nq(Number(l.qty) - Number(l.received_qty))} ${esc(u)}</td></tr>`; }).join('')}
      </tbody></table></div>
    <div class="card" style="margin-top:12px"><h3 style="margin-top:0">${t('invoice')}</h3>
      <div class="fl"><label>${t('invoice_no')}</label><input id="inv_no" value="${esc(po.invoice_no || '')}" ${canM || canR ? '' : 'disabled'}></div>
      ${canM || canR ? `<div class="fl"><label>${t('invoice_file')}</label><input id="inv_file" type="file" accept="image/png,image/jpeg,image/webp,application/pdf"></div>
        <button class="btn s" id="inv_save">${t('save_invoice')}</button>` : ''}
      ${po.invoice_path ? `<button class="btn s g" id="inv_view">${t('view_invoice')}</button>` : ''}</div>
    <p style="color:var(--mu);font-size:13px">${t('po_receive_note')}</p>`;
  $('#back').onclick = () => { poView = null; pagePurchases(); };
  const act = (name, args, ok) => async () => { const {error} = await rpc(name, args, ok); if (!error) pagePurchases(); };
  if ($('#pedit')) $('#pedit').onclick = () => poEditor(po, lines, ctx);
  if ($('#pord')) $('#pord').onclick = act('po_set_status', {p_po:po.id, p_status:'ordered'});
  if ($('#pcan')) $('#pcan').onclick = () => confirm(t('confirm_archive')) && act('po_set_status', {p_po:po.id, p_status:'cancelled'})();
  if ($('#prec')) $('#prec').onclick = () => poReceive(po, lines, ctx);
  if ($('#inv_save')) $('#inv_save').onclick = async () => {
    const f = $('#inv_file').files[0]; let path = null;
    if (f) {
      if (!['image/jpeg','image/png','image/webp','application/pdf'].includes(f.type)) return toast(t('doc_bad'), true);
      if (f.size > 5 * 1024 * 1024) return toast(t('doc_big'), true);
      const ext = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf'}[f.type];
      path = `po/${po.id}/${crypto.randomUUID ? crypto.randomUUID() : Date.now()}.${ext}`;
      const {error} = await sb.storage.from('docs').upload(path, f, {contentType:f.type, upsert:false});
      if (error) return toast(error.message, true);
    }
    const {error} = await rpc('po_set_invoice', {p_po:po.id, p_no:$('#inv_no').value.trim(), p_path:path});
    if (!error) pagePurchases();
  };
  if ($('#inv_view')) $('#inv_view').onclick = async () => {
    const {data, error} = await sb.storage.from('docs').createSignedUrl(po.invoice_path, 600);
    if (error) return toast(error.message, true);
    window.open(data.signedUrl, '_blank', 'noopener');
  };
}

function poReceive(po, lines, ctx){
  const pend = lines.filter(l => Number(l.qty) - Number(l.received_qty) > 0.000001);
  const o = openModal(`<h3>${t('receive')} · ${esc(po.po_no)}</h3><div class="tw"><table style="min-width:560px"><thead><tr><th>${t('name')}</th>
    <th>${t('receive_qty')}</th><th>${t('expiry_date')}</th><th>${t('lot_no')}</th></tr></thead><tbody>
    ${pend.map(l => { const it = ctx.imap[l.item_id], rem = Number(l.qty) - Number(l.received_qty);
      return `<tr data-l="${l.id}"><td>${thumb(it || {})} ${esc(nm(it))}<div style="color:var(--mu);font-size:12px">${t('remaining')}: ${nq(rem)} ${esc(nm(unitOf(l.unit_id)))}</div></td>
      <td><input class="r_qty" type="number" step="any" min="0" max="${rem}" value="${rem}" style="width:100px"></td>
      <td><input class="r_exp" type="date" ${it && it.track_expiry ? 'required' : ''}>${it && it.track_expiry ? ' *' : ''}</td>
      <td><input class="r_lot" style="width:110px"></td></tr>`; }).join('')}
    </tbody></table></div><p style="color:var(--mu);font-size:13px">${t('po_receive_note')}</p>
    <div class="bar"><button class="btn" id="r_ok">${t('receive')}</button><button class="btn g" id="r_no">${t('cancel')}</button></div>`);
  o.querySelector('.md').style.maxWidth = '720px';
  o.querySelector('#r_no').onclick = () => o.remove();
  o.querySelector('#r_ok').onclick = async () => {
    const out = [];
    for (const tr of o.querySelectorAll('tr[data-l]')) {
      const qty = Number(tr.querySelector('.r_qty').value), l = pend.find(x => x.id === tr.dataset.l), it = ctx.imap[l.item_id];
      if (!(qty > 0)) continue;
      const exp = tr.querySelector('.r_exp').value || null;
      if (it && it.track_expiry && !exp) return toast(t('err_expiry_req') + ': ' + nm(it), true);
      out.push({line_id:l.id, qty, expiry_date:exp, lot_no:tr.querySelector('.r_lot').value.trim() || null});
    }
    if (!out.length) return toast(t('err_nothing'), true);
    const {error} = await rpc('po_receive', {p_po:po.id, p_lines:out});
    if (!error) { o.remove(); pagePurchases(); }
  };
}

function poEditor(po, lines, ctx){
  const items = ctx.items.filter(i => i.is_active);
  const sups = REF.suppliers.filter(s => s.is_active), whs = REF.warehouses.filter(w => w.is_active);
  const o = openModal(`<h3>${po ? t('edit') + ' · ' + esc(po.po_no) : t('new_po')}</h3>
    <div class="fl"><label>${t('supplier')} *</label><select id="p_sup"><option value=""></option>${sups.map(s => `<option value="${s.id}" ${po && po.supplier_id===s.id?'selected':''}>${esc(nm(s))}</option>`).join('')}</select></div>
    <div class="fl"><label>${t('warehouse')} *</label><select id="p_wh">${whs.map(w => `<option value="${w.id}" ${(po ? po.warehouse_id : invWh)===w.id?'selected':''}>${esc(nm(w))}</option>`).join('')}</select></div>
    <div class="fl"><label>${t('expected_date')}</label><input id="p_exp" type="date" value="${po && po.expected_date ? po.expected_date : ''}"></div>
    <div class="fl"><label>${t('notes')}</label><textarea id="p_notes" rows="2">${esc(po ? po.notes : '')}</textarea></div>
    <div class="tw"><table style="min-width:560px"><thead><tr><th>${t('name')}</th><th>${t('qty')}</th><th>${t('unit')}</th><th>${t('unit_price')}</th><th></th></tr></thead><tbody id="p_lines"></tbody></table></div>
    <button class="btn g s" id="p_add" style="margin-top:8px">+ ${t('add_line')}</button>
    <div class="bar" style="margin-top:12px"><button class="btn" id="p_save">${t('save')}</button><button class="btn g" id="p_no">${t('cancel')}</button></div>`);
  o.querySelector('.md').style.maxWidth = '760px';
  const tb = o.querySelector('#p_lines');
  const addRow = l => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><select class="l_item" style="min-width:150px"><option value=""></option>${items.map(i => `<option value="${i.id}" ${l && l.item_id===i.id?'selected':''}>${esc((i.emoji||'') + ' ' + nm(i))}</option>`).join('')}</select></td>
      <td><input class="l_qty" type="number" step="any" min="0" value="${l ? l.qty : ''}" style="width:90px"></td>
      <td><select class="l_unit" style="min-width:100px">${unitOpts(l ? l.unit_id : null)}</select></td>
      <td><input class="l_price" type="number" step="any" min="0" value="${l ? l.unit_price : ''}" style="width:90px"></td>
      <td><button class="btn s g l_del">✕</button></td>`;
    tr.querySelector('.l_item').onchange = e => {
      const it = ctx.imap[e.target.value]; if (!it) return;
      tr.querySelector('.l_unit').value = it.base_unit_id;
      if (tr.querySelector('.l_price').value === '') tr.querySelector('.l_price').value = it.last_price || '';
    };
    tr.querySelector('.l_del').onclick = () => tr.remove();
    tb.appendChild(tr);
  };
  (lines.length ? lines : [null]).forEach(addRow);
  o.querySelector('#p_add').onclick = () => addRow(null);
  o.querySelector('#p_no').onclick = () => o.remove();
  o.querySelector('#p_save').onclick = async () => {
    const supplier = o.querySelector('#p_sup').value, wh = o.querySelector('#p_wh').value;
    if (!supplier || !wh) return toast(t('supplier') + ' / ' + t('warehouse'), true);
    const out = [];
    for (const tr of tb.querySelectorAll('tr')) {
      const item = tr.querySelector('.l_item').value, qty = Number(tr.querySelector('.l_qty').value), price = tr.querySelector('.l_price').value;
      if (!item && !qty) continue;
      if (!item || !(qty > 0) || price === '' || Number(price) < 0) return toast(t('name') + ' / ' + t('qty') + ' / ' + t('unit_price'), true);
      out.push({item_id:item, qty, unit_id:tr.querySelector('.l_unit').value, unit_price:Number(price)});
    }
    const {data, error} = await rpc('po_save', {p_po:po ? po.id : null, p_supplier:supplier, p_warehouse:wh,
      p_expected:o.querySelector('#p_exp').value || null, p_notes:o.querySelector('#p_notes').value.trim() || null, p_lines:out});
    if (!error) { o.remove(); poView = data || (po && po.id); pagePurchases(); }
  };
}

async function tabPrices(ctx){
  const {data, error} = await sb.from('purchase_prices').select('*');
  if (error) return $('#tabc').innerHTML = `<div class="card">${esc(error.message)}</div>`;
  const rows = data || [], ids = [...new Set(rows.map(r => r.item_id))].filter(id => ctx.imap[id]);
  if (!ids.length) return $('#tabc').innerHTML = `<div class="card">${t('no_prices')}</div><p style="color:var(--mu);font-size:13px">${t('price_note')}</p>`;
  if (!ids.includes(priceItem)) priceItem = ids[0];
  const draw = () => {
    const it = ctx.imap[priceItem], by = {};
    rows.filter(r => r.item_id === priceItem).forEach(r => (by[r.supplier_id] = by[r.supplier_id] || []).push(r));
    const list = Object.entries(by).map(([sid, rs]) => {
      rs.sort((a, b) => String(b.price_date).localeCompare(String(a.price_date)));
      const ps = rs.map(r => Number(r.price_base));
      return {sid, last:ps[0], date:rs[0].price_date, min:Math.min(...ps), max:Math.max(...ps), n:rs.length};
    }).sort((a, b) => a.last - b.last);
    const y = (Number(it.yield_pct) || 100) / 100;
    $('#cmp').innerHTML = `<div class="card tw"><table><thead><tr><th>${t('supplier')}</th><th>${t('last_price_col')} / ${esc(baseName(it))}</th>
      <th>${t('usable_unit_cost')}</th><th>${t('min_price')}</th><th>${t('max_price')}</th><th>${t('receipts')}</th><th>${t('date')}</th></tr></thead><tbody>
      ${list.map((r, i) => `<tr><td>${esc(nm(REF.suppliers.find(s => s.id === r.sid)))} ${i === 0 && list.length > 1 ? `<span class="tag">${t('cheapest')}</span>` : ''}</td>
        <td><b>${money(r.last)}</b></td><td>${money(r.last / y)}</td><td>${money(r.min)}</td><td>${money(r.max)}</td><td>${r.n}</td><td>${dstr(r.date)}</td></tr>`).join('')}
      </tbody></table></div>`;
  };
  $('#tabc').innerHTML = `<div class="bar"><select id="pi" style="max-width:260px">${ids.map(id => `<option value="${id}" ${id===priceItem?'selected':''}>${esc((ctx.imap[id].emoji||'') + ' ' + nm(ctx.imap[id]))}</option>`).join('')}</select></div>
    <div id="cmp"></div><p style="color:var(--mu);font-size:13px">${t('price_note')}</p>`;
  $('#pi').onchange = e => { priceItem = e.target.value; draw(); }; draw();
}
