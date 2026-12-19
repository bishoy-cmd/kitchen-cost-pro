/* المرحلة 7 | مستحقات الموردين + الخزينة والبنك + الأرباح والخسائر + قفل الشهور + الضريبة */
const FERR = [
  ['A note is required for adjustments', 'اكتب ملاحظة للتسوية', 'A note is required'], ['A reason is required', 'اكتب السبب', 'A reason is required'],
  ['Insufficient balance in this account', 'الرصيد في الحساب ده مش كفاية', 'Insufficient balance in this account'],
  ['Amount exceeds the outstanding balance', 'المبلغ أكبر من المتبقي على المورد', 'Amount exceeds the outstanding balance'],
  ['Cheque number is required', 'اكتب رقم الشيك / المرجع', 'Enter the cheque number / reference'], ['Choose two different accounts', 'اختار حسابين مختلفين', 'Choose two different accounts'],
  ['Due date is before the invoice date', 'تاريخ الاستحقاق قبل تاريخ الفاتورة', 'Due date is before invoice date'],
  ['Invalid amount', 'المبلغ غير صحيح', 'Invalid amount'], ['Invalid date', 'التاريخ غير صحيح', 'Invalid date'], ['Invalid value', 'قيمة غير صحيحة', 'Invalid value'],
  ['Invalid period', 'الفترة غير صحيحة (أقصى فترة سنة)', 'Invalid period (max 1 year)'], ['Invalid range', 'نطاق غير صحيح', 'Invalid range'],
  ['Invoice total is less than what was already paid', 'إجمالي الفاتورة أقل من المدفوع بالفعل', 'Invoice total is less than already paid'],
  ['Month is already closed', 'الشهر مقفول بالفعل', 'Month is already closed'], ['Month is not closed', 'الشهر ده مش مقفول', 'Month is not closed'],
  ['Only the owner can reopen', 'المالك بس يقدر يفتح شهر مقفول', 'Only the owner can reopen a closed month'],
  ['Period is closed', 'الشهر ده مقفول، مفيش تعديل فيه', 'This month is closed'], ['The month has not ended yet', 'الشهر ماخلصش لسه', 'The month has not ended yet'],
  ['Nothing to pay', 'مفيش مستحقات تتسدد', 'Nothing to pay'], ['Receive goods before recording the invoice', 'استلم البضاعة الأول وبعدين سجّل الفاتورة', 'Receive the goods first'],
  ['Already voided', 'اتلغى قبل كده', 'Already voided'], ['Already reversed', 'اتلغت قبل كده', 'Already reversed'],
  ['Treasury movements cannot be edited', 'حركات الخزينة مبتتعدلش، اعمل حركة عكسية', 'Treasury movements cannot be edited; use a reversal'],
  ['must be cancelled from its source document', 'الحركة دي بتتلغى من المستند الأصلي (مصروف/دفعة/تحويل)', 'Cancel it from its source document'],
  ['must be corrected from its source document', 'الحركة دي بتتصحح من المستند الأصلي', 'Correct it from its source document'],
  ['Name is required', 'الاسم مطلوب', 'Name is required'], ['Invalid account type', 'نوع الحساب غير صحيح', 'Invalid account type'],
  ['No access', 'مفيش صلاحية', 'No access'], ['Not allowed', 'مش مسموح', 'Not allowed'],
  ['Enter at least one counted quantity', 'اكتب كمية واحدة على الأقل', 'Enter at least one counted quantity'], ['Invalid counted quantity', 'كمية غير صحيحة', 'Invalid counted quantity'],
  ['There is an open stocktake', 'فيه جرد مفتوح للمخزن ده', 'There is an open stocktake for this warehouse'],
  ['no longer editable', 'الجرد ده اترسل ومبقاش يتعدل', 'This stocktake is no longer editable'], ['not waiting for approval', 'الجرد ده مش مستني اعتماد', 'Not waiting for approval'],
  ['approver must be a different person', 'لازم حد غير اللي عدّ يعتمد الجرد', 'The approver must be a different person'],
  ['Attendance can only be edited', 'الحضور بيتعدل لآخر 7 أيام بس', 'Attendance can only be edited for the last 7 days'],
  ['Payroll for this month is final', 'مرتبات الشهر ده اتقفلت', 'Payroll for this month is final'], ['Invalid attendance status', 'حالة حضور غير صحيحة', 'Invalid status'],
  ['Salvage value cannot exceed', 'قيمة الخردة أكبر من التكلفة', 'Salvage cannot exceed the cost'], ['Invalid useful life', 'العمر الافتراضي غير صحيح', 'Invalid useful life'],
  ['Asset is already disposed', 'الأصل ده اتباع قبل كده', 'Asset already disposed'], ['Unknown table', 'جدول غير معروف', 'Unknown table']];
function fErr(msg){ msg = String(msg || ''); const f = FERR.find(([k]) => msg.includes(k)); return f ? (lang === 'ar' ? f[1] : f[2]) : (typeof cErr === 'function' ? cErr(msg) : msg); }
async function frpc(name, args, ok){
  const {data, error} = await sb.rpc(name, args);
  if (error) { toast(fErr(error.message), true); return {error}; }
  toast(ok || t('saved')); return {data};
}
async function fget(name, args){ const {data, error} = await sb.rpc(name, args || {}); if (error) { toast(fErr(error.message), true); return null; } return data; }
const tabsHtml = (tabs, cur) => `<div class="tabs">${tabs.map(([k, i, l]) => `<button class="${cur === k ? 'on' : ''}" data-ft="${k}">${i} ${l}</button>`).join('')}</div>`;
const tile = (l, v, c) => `<div class="card stat"><b style="font-size:20px;${c ? 'color:' + c : ''}">${v}</b><span>${l}</span></div>`;
const fNum = (v, d) => { const n = Number(v); return isFinite(n) ? n : (d || 0); };
const accTypeNm = ty => ({cash: L('خزينة / عهدة', 'Cash'), bank: L('بنك', 'Bank'), wallet: L('محفظة / فودافون كاش', 'Wallet')}[ty] || ty);
const fMonthStart = () => { const d = new Date(); return lcl(new Date(d.getFullYear(), d.getMonth(), 1)); };
const fMonths = n => { const o = [], d = new Date(); for (let i = 0; i < n; i++) o.push(lcl(new Date(d.getFullYear(), d.getMonth() - i, 1))); return o; };
const fModal = (title, body, onSave, okLbl) => {
  const o = openModal(`<h3>${title}</h3>${body}<div class="bar"><button class="btn" id="fS">${okLbl || t('save')}</button><button class="btn g" id="fX">${t('cancel')}</button></div>`);
  o.querySelector('#fX').onclick = () => o.remove();
  o.querySelector('#fS').onclick = async () => { const ok = await onSave(o); if (ok) o.remove(); };
  return o;
};
const fv = (o, id) => o.querySelector('#' + id).value;

/* =================== مستحقات الموردين =================== */
let payTab = 'sum', paySup = '';
async function pagePayables(){
  const can = has('payables.manage');
  const tabs = [['sum', '📊', L('الموردين (أعمار الديون)', 'Suppliers (aging)')], ['open', '🧾', L('فواتير مستحقة', 'Open invoices')], ['pays', '💵', L('الدفعات', 'Payments')], ['stm', '📒', L('كشف حساب مورد', 'Statement')]];
  $('#content').innerHTML = `<div class="bar"><h1>🚚 ${L('مستحقات الموردين', 'Supplier payables')}</h1>${can ? `<button class="btn g" id="pInv">🧾 ${L('تسجيل فاتورة مورد', 'Record invoice')}</button><button class="btn" id="pPay">+ ${L('سداد لمورد', 'Pay supplier')}</button>` : ''}</div>${tabsHtml(tabs, payTab)}<div id="pBody"></div>`;
  document.querySelectorAll('[data-ft]').forEach(b => b.onclick = () => { payTab = b.dataset.ft; pagePayables(); });
  const sups = REF.suppliers;
  const supSel = (id, withAll) => `<select id="${id}">${withAll ? `<option value="">${L('كل الموردين', 'All suppliers')}</option>` : ''}${sups.map(s => `<option value="${s.id}" ${paySup === s.id ? 'selected' : ''}>${esc(nm(s))}</option>`).join('')}</select>`;
  const body = $('#pBody');
  if (can) { $('#pPay').onclick = () => payModal(sups, pagePayables); $('#pInv').onclick = () => invModal(sups, pagePayables); }
  if (payTab === 'sum') {
    const d = await fget('payables_summary'); if (!d) return;
    const tot = k => d.reduce((s, r) => s + fNum(r[k]), 0);
    body.innerHTML = `<div class="grid">${tile(L('إجمالي المستحق', 'Total payable'), money(tot('balance')), 'var(--bad)')}${tile(L('غير مستحق بعد', 'Not due'), money(tot('not_due')))}${tile(L('متأخر 1-30 يوم', '1-30 days late'), money(tot('d1_30')))}${tile(L('متأخر +30 يوم', '30+ days late'), money(tot('d31_60') + tot('d61_90') + tot('d90p')), 'var(--bad)')}</div>
      <div class="card tw"><table><thead><tr><th>${L('المورد', 'Supplier')}</th><th>${L('مدة السداد', 'Terms')}</th><th>${L('المستحق', 'Balance')}</th><th>${L('غير مستحق', 'Not due')}</th><th>1-30</th><th>31-60</th><th>61-90</th><th>+90</th><th></th></tr></thead><tbody>
      ${d.map(r => `<tr><td><b>${esc(lang === 'ar' ? r.name_ar : (r.name_en || r.name_ar))}</b>${r.over_limit ? ` <span class="tag off">${L('تجاوز حد الائتمان', 'Over credit limit')}</span>` : ''}</td><td>${r.terms_days || 0} ${L('يوم', 'd')}${fNum(r.credit_limit) ? `<div style="color:var(--mu);font-size:12px">${L('حد', 'Limit')} ${money(r.credit_limit)}</div>` : ''}</td>
      <td><b>${money(r.balance)}</b></td><td>${money(r.not_due)}</td><td>${money(r.d1_30)}</td><td>${money(r.d31_60)}</td><td>${money(r.d61_90)}</td><td>${money(r.d90p)}</td>
      <td style="white-space:nowrap">${can ? `<button class="btn s g" data-tm="${r.supplier_id}">⚙️</button> ` : ''}<button class="btn s g" data-st="${r.supplier_id}">📒</button></td></tr>`).join('') || `<tr><td colspan="9">${t('no_data')}</td></tr>`}</tbody></table></div>`;
    body.insertAdjacentHTML('afterbegin', exportBtns('pas'));
    bindExport('pas', () => ({name: 'payables', title: L('مستحقات الموردين', 'Supplier payables'), head: [L('المورد', 'Supplier'), L('المستحق', 'Balance'), L('غير مستحق', 'Not due'), '1-30', '31-60', '61-90', '+90'], rows: d.map(r => [nm(r), fNum(r.balance), fNum(r.not_due), fNum(r.d1_30), fNum(r.d31_60), fNum(r.d61_90), fNum(r.d90p)])}));
    document.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { paySup = b.dataset.st; payTab = 'stm'; pagePayables(); });
    document.querySelectorAll('[data-tm]').forEach(b => b.onclick = () => { const r = d.find(x => x.supplier_id === b.dataset.tm);
      fModal(L('شروط الدفع: ', 'Payment terms: ') + esc(nm(r)), `<div class="fl"><label>${L('مدة السداد بالأيام (0 = نقدي)', 'Credit days (0 = cash)')}</label><input id="tD" type="number" min="0" max="365" value="${r.terms_days || 0}"></div>
        <div class="fl"><label>${L('حد الائتمان (0 = بدون حد)', 'Credit limit (0 = none)')}</label><input id="tL" type="number" min="0" step="any" value="${r.credit_limit || 0}"></div>`,
        async o => { const {error} = await frpc('supplier_terms_set', {p_supplier: r.supplier_id, p_terms: Number(fv(o, 'tD')) || 0, p_limit: Number(fv(o, 'tL')) || 0}); if (!error) pagePayables(); return !error; }); });
  } else if (payTab === 'open') {
    const d = await fget('payables_open', {p_supplier: paySup || null}); if (!d) return;
    body.innerHTML = `<div class="bar">${supSel('pS', true)}${exportBtns('pox')}</div><div class="card tw"><table><thead><tr><th>${L('أمر الشراء', 'PO')}</th><th>${L('المورد', 'Supplier')}</th><th>${L('فاتورة', 'Invoice')}</th><th>${L('التاريخ', 'Date')}</th><th>${L('الاستحقاق', 'Due')}</th><th>${L('الإجمالي', 'Total')}</th><th>${L('المدفوع', 'Paid')}</th><th>${L('المتبقي', 'Left')}</th></tr></thead><tbody>
      ${d.map(r => `<tr><td>${esc(r.po_no)}</td><td>${esc(lang === 'ar' ? r.supplier_ar : (r.supplier_en || r.supplier_ar))}</td><td>${esc(r.invoice_no || '—')}</td><td>${r.invoice_date ? dOnly(r.invoice_date) : '—'}</td>
      <td>${r.due_date ? dOnly(r.due_date) : '—'}${r.days_overdue > 0 ? ` <span class="tag off">${L('متأخر', 'Late')} ${r.days_overdue} ${L('يوم', 'd')}</span>` : ''}</td><td>${money(r.total)}</td><td>${money(r.paid)}</td><td><b>${money(r.outstanding)}</b></td></tr>`).join('') || `<tr><td colspan="8">${L('مفيش فواتير مستحقة', 'No open invoices')}</td></tr>`}</tbody></table></div>`;
    $('#pS').onchange = e => { paySup = e.target.value; pagePayables(); };
    bindExport('pox', () => ({name: 'open-invoices', title: L('فواتير مستحقة', 'Open invoices'), head: ['PO', L('المورد', 'Supplier'), L('فاتورة', 'Invoice'), L('الاستحقاق', 'Due'), L('الإجمالي', 'Total'), L('المدفوع', 'Paid'), L('المتبقي', 'Left')], rows: d.map(r => [r.po_no, r.supplier_ar, r.invoice_no || '', r.due_date || '', fNum(r.total), fNum(r.paid), fNum(r.outstanding)])}));
  } else if (payTab === 'pays') {
    const d = await fget('supplier_payments_list', {p_supplier: paySup || null, p_from: null, p_to: null}); if (!d) return;
    body.innerHTML = `<div class="bar">${supSel('pS', true)}</div><div class="card tw"><table><thead><tr><th>#</th><th>${t('date')}</th><th>${L('المورد', 'Supplier')}</th><th>${L('المبلغ', 'Amount')}</th><th>${L('الطريقة', 'Method')}</th><th>${L('مرجع', 'Ref')}</th><th>${L('بواسطة', 'By')}</th><th></th></tr></thead><tbody>
      ${d.map(r => `<tr style="${r.status === 'void' ? 'opacity:.5;text-decoration:line-through' : ''}"><td>${esc(r.pay_no)}</td><td>${dOnly(r.date)}</td><td>${esc(lang === 'ar' ? r.supplier_ar : (r.supplier_en || r.supplier_ar))}</td><td><b>${money(r.amount)}</b></td><td>${esc({cash: L('كاش', 'Cash'), transfer: L('تحويل', 'Transfer'), cheque: L('شيك', 'Cheque'), card: L('كارت', 'Card')}[r.method] || r.method)}</td><td>${esc(r.reference || '')}</td><td>${esc(r.user_name || '')}</td>
      <td>${can && r.status === 'active' ? `<button class="btn s g" data-v="${r.id}">${L('إلغاء', 'Void')}</button>` : r.status === 'void' ? `<span class="tag off">${esc(r.void_reason || '')}</span>` : ''}</td></tr>`).join('') || `<tr><td colspan="8">${t('no_data')}</td></tr>`}</tbody></table></div>`;
    $('#pS').onchange = e => { paySup = e.target.value; pagePayables(); };
    document.querySelectorAll('[data-v]').forEach(b => b.onclick = async () => { const why = prompt(L('سبب الإلغاء؟', 'Reason?')); if (why === null) return; const {error} = await frpc('supplier_pay_void', {p_id: b.dataset.v, p_reason: why}); if (!error) pagePayables(); });
  } else {
    if (!paySup && sups[0]) paySup = sups[0].id;
    const d = await fget('supplier_statement', {p_supplier: paySup, p_from: fMonths(3)[2], p_to: lcl(new Date())}); if (!d) return;
    const rows = d.rows || [];
    body.innerHTML = `<div class="bar">${supSel('pS', false)}${exportBtns('pst')}</div><p style="color:var(--mu)">${L('آخر 3 شهور. الرصيد = مدين (فواتير) − دائن (مدفوعات).', 'Last 3 months. Balance = invoices − payments.')} ${L('رصيد افتتاحي', 'Opening')}: <b>${money(d.opening)}</b></p>
      <div class="card tw"><table><thead><tr><th>${t('date')}</th><th>${L('المرجع', 'Ref')}</th><th>${L('البيان', 'Note')}</th><th>${L('فاتورة', 'Invoice')}</th><th>${L('دفعة', 'Payment')}</th><th>${L('الرصيد', 'Balance')}</th></tr></thead><tbody>
      ${rows.map(r => `<tr><td>${dOnly(r.date)}</td><td>${esc(r.ref)}</td><td>${esc(r.note || '')}</td><td>${fNum(r.debit) ? money(r.debit) : ''}</td><td>${fNum(r.credit) ? money(r.credit) : ''}</td><td><b>${money(r.balance)}</b></td></tr>`).join('') || `<tr><td colspan="6">${t('no_data')}</td></tr>`}</tbody></table></div>`;
    $('#pS').onchange = e => { paySup = e.target.value; pagePayables(); };
    bindExport('pst', () => ({name: 'supplier-statement', title: L('كشف حساب مورد', 'Supplier statement'), head: [t('date'), L('المرجع', 'Ref'), L('البيان', 'Note'), L('فاتورة', 'Invoice'), L('دفعة', 'Payment'), L('الرصيد', 'Balance')], rows: rows.map(r => [r.date, r.ref, r.note || '', fNum(r.debit), fNum(r.credit), fNum(r.balance)])}));
  }
}
async function accOptions(){ const a = await fget('cash_accounts_pick'); return a || []; }
async function payModal(sups, reload){
  const accs = await accOptions();
  fModal(L('سداد لمورد', 'Pay supplier'), `<div class="fl"><label>${L('المورد', 'Supplier')}</label><select id="mS">${sups.map(s => `<option value="${s.id}" ${paySup === s.id ? 'selected' : ''}>${esc(nm(s))}</option>`).join('')}</select></div>
    <div class="fl"><label>${L('المبلغ', 'Amount')} *</label><input id="mA" type="number" min="0" step="any"></div>
    <div class="fl"><label>${t('date')}</label><input id="mD" type="date" value="${lcl(new Date())}"></div>
    <div class="fl"><label>${L('طريقة الدفع', 'Method')}</label><select id="mM"><option value="cash">${L('كاش', 'Cash')}</option><option value="transfer">${L('تحويل بنكي', 'Bank transfer')}</option><option value="cheque">${L('شيك', 'Cheque')}</option><option value="card">${L('كارت', 'Card')}</option></select></div>
    <div class="fl"><label>${L('رقم الشيك / مرجع التحويل', 'Cheque no. / reference')}</label><input id="mR"></div>
    <div class="fl"><label>${L('يخرج من حساب (اختياري)', 'Paid from account (optional)')}</label><select id="mC"><option value="">— ${L('بدون تسجيل في الخزينة', 'Do not post to treasury')} —</option>${accs.map(a => `<option value="${a.id}">${esc(lang === 'ar' ? a.name_ar : (a.name_en || a.name_ar))}</option>`).join('')}</select></div>
    <p style="color:var(--mu);font-size:13px">${L('السداد بيتوزّع تلقائيًا على أقدم فاتورة استحقاقًا.', 'The payment is allocated to the oldest due invoice first.')}</p>`,
    async o => { const a = Number(fv(o, 'mA')); if (!(a > 0)) { toast(L('اكتب المبلغ', 'Enter amount'), true); return false; }
      const {error} = await frpc('supplier_pay', {p: {supplier_id: fv(o, 'mS'), amount: a, date: fv(o, 'mD'), method: fv(o, 'mM'), reference: fv(o, 'mR') || null, account_id: fv(o, 'mC') || null}}); if (!error) reload(); return !error; });
}
async function invModal(sups, reload){
  const {data} = await sb.from('purchase_orders').select('id,po_no,supplier_id,status,invoice_no,invoice_date,due_date,vat_amount,invoice_total').in('status', ['received', 'partially_received']).order('created_at', {ascending: false}).limit(60);
  const pos = data || [];
  if (!pos.length) return toast(L('مفيش أوامر شراء مستلمة', 'No received purchase orders'), true);
  const o = fModal(L('تسجيل فاتورة مورد', 'Record supplier invoice'), `<div class="fl"><label>${L('أمر الشراء', 'Purchase order')}</label><select id="iP">${pos.map(p => `<option value="${p.id}">${esc(p.po_no)} — ${esc(nm(sups.find(s => s.id === p.supplier_id) || {}))}${p.invoice_no ? ' ✓' : ''}</option>`).join('')}</select></div>
    <div class="fl"><label>${L('رقم فاتورة المورد', 'Supplier invoice no.')}</label><input id="iN"></div>
    <div class="fl"><label>${L('تاريخ الفاتورة', 'Invoice date')}</label><input id="iD" type="date" value="${lcl(new Date())}"></div>
    <div class="fl"><label>${L('تاريخ الاستحقاق (فاضي = حسب مدة المورد)', 'Due date (empty = supplier terms)')}</label><input id="iU" type="date"></div>
    <div class="fl"><label>${L('ضريبة القيمة المضافة في الفاتورة (إن وُجدت)', 'VAT on the invoice (if any)')}</label><input id="iV" type="number" min="0" step="any" value="0"></div>`,
    async o => { const {error} = await frpc('po_finance_set', {p_po: fv(o, 'iP'), p_invoice_no: fv(o, 'iN') || null, p_invoice_date: fv(o, 'iD') || null, p_due_date: fv(o, 'iU') || null, p_vat: Number(fv(o, 'iV')) || 0, p_total: null}); if (!error) reload(); return !error; });
  const fill = () => { const p = pos.find(x => x.id === fv(o, 'iP')); if (p && p.invoice_no) { o.querySelector('#iN').value = p.invoice_no; o.querySelector('#iV').value = p.vat_amount || 0; if (p.invoice_date) o.querySelector('#iD').value = p.invoice_date; if (p.due_date) o.querySelector('#iU').value = p.due_date; } };
  o.querySelector('#iP').onchange = fill; fill();
}

/* =================== الخزينة والبنك =================== */
let trAcc = '';
const trPer = {k: 'month', from: '', to: ''};
async function pageTreasury(){
  const can = has('treasury.manage');
  const accs = await fget('cash_accounts_list'); if (!accs) return;
  const total = accs.filter(a => a.is_active).reduce((s, a) => s + fNum(a.balance), 0);
  $('#content').innerHTML = `<div class="bar"><h1>🏦 ${L('الخزينة والبنك', 'Treasury & bank')}</h1>${can ? `<button class="btn g" id="tAcc">+ ${L('حساب', 'Account')}</button><button class="btn g" id="tTr">🔁 ${L('تحويل بين حسابات', 'Transfer')}</button><button class="btn" id="tMv">+ ${L('حركة', 'Movement')}</button>` : ''}</div>
    <div class="grid">${tile(L('إجمالي السيولة', 'Total liquidity'), money(total), total < 0 ? 'var(--bad)' : 'var(--ok)')}${accs.map(a => `<div class="card stat" style="cursor:pointer;${trAcc === a.id ? 'outline:2px solid var(--pri)' : ''}${a.is_active ? '' : ';opacity:.5'}" data-a="${a.id}"><b style="font-size:20px">${money(a.balance)}</b><span>${a.type === 'bank' ? '🏦' : a.type === 'wallet' ? '📱' : '💵'} ${esc(lang === 'ar' ? a.name_ar : (a.name_en || a.name_ar))}</span></div>`).join('')}</div>
    <div id="tLed"></div>`;
  document.querySelectorAll('[data-a]').forEach(c => c.onclick = () => { trAcc = c.dataset.a; pageTreasury(); });
  const accNm = a => lang === 'ar' ? a.name_ar : (a.name_en || a.name_ar);
  if (can) {
    $('#tAcc').onclick = () => accModal(null, pageTreasury);
    $('#tMv').onclick = () => mvModal(accs.filter(a => a.is_active), pageTreasury);
    $('#tTr').onclick = () => fModal(L('تحويل بين حسابات', 'Transfer between accounts'), `<div class="fl"><label>${L('من', 'From')}</label><select id="xF">${accs.filter(a => a.is_active).map(a => `<option value="${a.id}">${esc(accNm(a))} (${money(a.balance)})</option>`).join('')}</select></div>
      <div class="fl"><label>${L('إلى', 'To')}</label><select id="xT">${accs.filter(a => a.is_active).map(a => `<option value="${a.id}">${esc(accNm(a))}</option>`).join('')}</select></div>
      <div class="fl"><label>${L('المبلغ', 'Amount')} *</label><input id="xA" type="number" min="0" step="any"></div><div class="fl"><label>${t('date')}</label><input id="xD" type="date" value="${lcl(new Date())}"></div><div class="fl"><label>${t('notes')}</label><input id="xN"></div>`,
      async o => { const a = Number(fv(o, 'xA')); if (!(a > 0)) { toast(L('اكتب المبلغ', 'Enter amount'), true); return false; } const {error} = await frpc('cash_transfer', {p_from: fv(o, 'xF'), p_to: fv(o, 'xT'), p_amount: a, p_date: fv(o, 'xD'), p_notes: fv(o, 'xN') || null}); if (!error) pageTreasury(); return !error; });
  }
  const acc = accs.find(a => a.id === trAcc); if (!acc) { $('#tLed').innerHTML = `<p style="color:var(--mu)">${L('اضغط على حساب لعرض كشف الحركة.', 'Tap an account to see its ledger.')}</p>`; return; }
  const d = perDates(trPer); const led = await fget('cash_ledger', {p_account: acc.id, p_from: d.from, p_to: d.to}); if (!led) return;
  const KIND = {deposit: ['إيداع', 'Deposit'], withdraw: ['سحب', 'Withdraw'], sales_deposit: ['إيراد مبيعات', 'Sales deposit'], adjust_in: ['تسوية (+)', 'Adjust +'], adjust_out: ['تسوية (−)', 'Adjust −'], transfer_in: ['تحويل وارد', 'Transfer in'], transfer_out: ['تحويل صادر', 'Transfer out'], expense: ['مصروف', 'Expense'], supplier_payment: ['سداد مورد', 'Supplier payment'], payroll: ['مرتبات', 'Payroll'], reversal: ['عكس حركة', 'Reversal']};
  $('#tLed').innerHTML = `<div class="bar"><h3 style="margin:0">${esc(accNm(acc))} — ${accTypeNm(acc.type)}</h3>${periodSel(trPer, 'tp')}${exportBtns('tlx')}${can ? `<button class="btn s g" id="tEd">✎</button><button class="btn s g" id="tRc">🔍 ${L('مطابقة بكشف الحساب', 'Reconcile')}</button>` : ''}</div>
    <p style="color:var(--mu)">${L('رصيد أول الفترة', 'Opening')}: <b>${money(led.opening)}</b> · ${L('رصيد آخر الفترة', 'Closing')}: <b>${money(led.closing)}</b></p>
    <div class="card tw"><table><thead><tr><th>#</th><th>${t('date')}</th><th>${L('النوع', 'Type')}</th><th>${L('الطرف', 'Party')}</th><th>${t('notes')}</th><th>${L('المبلغ', 'Amount')}</th><th>${L('الرصيد', 'Balance')}</th><th></th></tr></thead><tbody>
    ${(led.rows || []).map(r => `<tr style="${r.reversed ? 'opacity:.5;text-decoration:line-through' : ''}"><td>${esc(r.txn_no)}</td><td>${dOnly(r.date)}</td><td>${L(...(KIND[r.kind] || [r.kind, r.kind]))}</td><td>${esc(r.party || '')}</td><td>${esc(r.notes || '')}</td>
      <td style="color:${fNum(r.amount) < 0 ? 'var(--bad)' : 'var(--ok)'}"><b>${nf(r.amount)}</b></td><td>${nf(r.balance)}</td><td>${can && !r.reversed && r.kind !== 'reversal' && ['manual'].includes(r.ref_type) ? `<button class="btn s g" data-v="${r.id}">${L('إلغاء', 'Void')}</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="8">${t('no_data')}</td></tr>`}</tbody></table></div><div id="tRcl"></div>`;
  bindPer(trPer, 'tp', pageTreasury);
  bindExport('tlx', () => ({name: 'ledger', title: accNm(acc), head: [t('date'), L('النوع', 'Type'), L('الطرف', 'Party'), t('notes'), L('المبلغ', 'Amount'), L('الرصيد', 'Balance')], rows: (led.rows || []).map(r => [r.date, r.kind, r.party || '', r.notes || '', fNum(r.amount), fNum(r.balance)])}));
  document.querySelectorAll('#tLed [data-v]').forEach(b => b.onclick = async () => { const why = prompt(L('سبب الإلغاء؟', 'Reason?')); if (why === null) return; const {error} = await frpc('cash_txn_void', {p_id: b.dataset.v, p_reason: why}); if (!error) pageTreasury(); });
  const rl = await fget('cash_recon_list', {p_account: acc.id});
  if (rl && rl.length) $('#tRcl').innerHTML = `<div class="card" style="margin-top:12px"><b>${L('آخر مطابقات', 'Recent reconciliations')}</b>${rl.slice(0, 5).map(r => `<div class="kv"><span>${dOnly(r.as_of)} · ${esc(r.user_name || '')}${r.note ? ' · ' + esc(r.note) : ''}</span><b style="color:${fNum(r.difference) === 0 ? 'var(--ok)' : 'var(--bad)'}">${L('النظام', 'Book')} ${money(r.book_balance)} · ${L('الكشف', 'Statement')} ${money(r.statement_balance)} · ${L('الفرق', 'Diff')} ${nf(r.difference)}</b></div>`).join('')}</div>`;
  if (can) {
    $('#tEd').onclick = () => accModal(acc, pageTreasury);
    $('#tRc').onclick = () => fModal(L('مطابقة بكشف الحساب', 'Reconcile with statement'), `<p style="color:var(--mu)">${L('رصيد النظام', 'System balance')}: <b>${money(acc.balance)}</b></p><div class="fl"><label>${L('الرصيد الفعلي (كشف البنك / جرد الدرج)', 'Actual balance (bank statement / cash count)')} *</label><input id="rS" type="number" step="any"></div>
      <div class="fl"><label>${t('date')}</label><input id="rD" type="date" value="${lcl(new Date())}"></div><div class="fl"><label>${t('notes')}</label><input id="rN"></div>`,
      async o => { const s = fv(o, 'rS'); if (s === '') { toast(L('اكتب الرصيد الفعلي', 'Enter the actual balance'), true); return false; } const {data, error} = await frpc('cash_reconcile', {p_account: acc.id, p_date: fv(o, 'rD'), p_statement: Number(s), p_note: fv(o, 'rN') || null});
        if (!error) { toast(L('الفرق: ', 'Difference: ') + nf(data.difference)); pageTreasury(); } return !error; });
  }
}
function accModal(a, reload){
  const brs = myBrs();
  fModal(a ? L('تعديل حساب', 'Edit account') : L('حساب جديد', 'New account'), `<div class="fl"><label>${L('الاسم بالعربي *', 'Name (Arabic) *')}</label><input id="aA" value="${esc(a ? a.name_ar : '')}"></div><div class="fl"><label>${L('الاسم بالإنجليزي', 'Name (English)')}</label><input id="aE" value="${esc(a && a.name_en || '')}"></div>
    <div class="fl"><label>${L('النوع', 'Type')}</label><select id="aT"><option value="cash">${accTypeNm('cash')}</option><option value="bank">${accTypeNm('bank')}</option><option value="wallet">${accTypeNm('wallet')}</option></select></div>
    <div class="fl"><label>${L('الفرع (للدرج/العهدة)', 'Branch (for drawers)')}</label><select id="aB"><option value="">— ${L('عام', 'General')} —</option>${brs.map(b => `<option value="${b.id}">${esc(nm(b))}</option>`).join('')}</select></div>
    <div class="fl"><label>${L('رصيد افتتاحي', 'Opening balance')}</label><input id="aO" type="number" step="any" value="${a ? a.opening_balance : 0}"></div><div class="fl"><label>${L('تاريخ الرصيد الافتتاحي', 'Opening date')}</label><input id="aD" type="date" value="${a ? a.opening_date : lcl(new Date())}"></div>
    <label style="display:flex;gap:8px"><input type="checkbox" id="aX" ${!a || a.is_active ? 'checked' : ''}> ${L('نشط', 'Active')}</label>`,
    async o => { const {error} = await frpc('cash_account_save', {p_id: a ? a.id : null, p_name_ar: fv(o, 'aA'), p_name_en: fv(o, 'aE') || null, p_type: fv(o, 'aT'), p_branch: fv(o, 'aB') || null, p_opening: Number(fv(o, 'aO')) || 0, p_opening_date: fv(o, 'aD'), p_active: o.querySelector('#aX').checked, p_notes: null}); if (!error) reload(); return !error; });
  if (a) { const m = document.querySelector('.md'); m.querySelector('#aT').value = a.type; m.querySelector('#aB').value = a.branch_id || ''; }
}
function mvModal(accs, reload){
  fModal(L('حركة خزينة', 'Treasury movement'), `<div class="fl"><label>${L('الحساب', 'Account')}</label><select id="vA">${accs.map(a => `<option value="${a.id}" ${trAcc === a.id ? 'selected' : ''}>${esc(lang === 'ar' ? a.name_ar : (a.name_en || a.name_ar))}</option>`).join('')}</select></div>
    <div class="fl"><label>${L('النوع', 'Type')}</label><select id="vK"><option value="sales_deposit">${L('إيراد مبيعات (توريد)', 'Sales deposit')}</option><option value="deposit">${L('إيداع', 'Deposit')}</option><option value="withdraw">${L('سحب', 'Withdraw')}</option><option value="adjust_in">${L('تسوية زيادة (ملاحظة إجبارية)', 'Adjust + (note required)')}</option><option value="adjust_out">${L('تسوية نقص (ملاحظة إجبارية)', 'Adjust − (note required)')}</option></select></div>
    <div class="fl"><label>${L('المبلغ', 'Amount')} *</label><input id="vM" type="number" min="0" step="any"></div><div class="fl"><label>${t('date')}</label><input id="vD" type="date" value="${lcl(new Date())}"></div>
    <div class="fl"><label>${L('الطرف / البيان', 'Party / description')}</label><input id="vP"></div><div class="fl"><label>${t('notes')}</label><input id="vN"></div>`,
    async o => { const a = Number(fv(o, 'vM')); if (!(a > 0)) { toast(L('اكتب المبلغ', 'Enter amount'), true); return false; }
      const {error} = await frpc('cash_txn_add', {p: {account_id: fv(o, 'vA'), kind: fv(o, 'vK'), amount: a, date: fv(o, 'vD'), party: fv(o, 'vP') || null, notes: fv(o, 'vN') || null}}); if (!error) reload(); return !error; });
}

/* =================== المالية: الأرباح والخسائر + قفل الشهور + الضريبة + بيانات الشركة =================== */
let finTab = 'pnl', finBr = '';
const finPer = {k: 'month', from: '', to: ''};
async function pageFinance(){
  const tabs = [['pnl', '📈', L('الأرباح والخسائر', 'Profit & loss')], ['vat', '🧮', L('الضريبة (VAT)', 'VAT')], ['close', '🔒', L('قفل الشهور', 'Month close')], ['co', '🏢', L('بيانات الشركة', 'Company')]];
  $('#content').innerHTML = `<div class="bar"><h1>📈 ${L('المالية', 'Finance')}</h1></div>${tabsHtml(tabs, finTab)}<div id="fBody"></div>`;
  document.querySelectorAll('[data-ft]').forEach(b => b.onclick = () => { finTab = b.dataset.ft; pageFinance(); });
  const body = $('#fBody');
  if (finTab === 'pnl') {
    const d = perDates(finPer);
    const [p, ser] = await Promise.all([fget('pnl_report', {p_branch: finBr || null, p_from: d.from, p_to: d.to}), fget('pnl_series', {p_branch: finBr || null, p_months: 6})]); if (!p) return;
    const bad = 'var(--bad)', ok = 'var(--ok)';
    body.innerHTML = `<div class="bar"><select id="fB" style="max-width:200px"><option value="">${L('كل الفروع', 'All branches')}</option>${myBrs().map(b => `<option value="${b.id}" ${finBr === b.id ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}</select>${periodSel(finPer, 'fp')}${exportBtns('fpx')}</div>
      <div class="grid">${tile(L('صافي المبيعات (بدون ضريبة)', 'Net sales (ex-VAT)'), money(p.revenue))}${tile(L('تكلفة الخامات المباعة', 'COGS'), money(p.cogs))}${tile(L('مجمل الربح', 'Gross profit'), money(p.gross_profit) + ` (${pct(p.gross_margin_pct)})`, p.gross_profit < 0 ? bad : ok)}${tile(L('صافي الربح', 'Net profit'), money(p.net_profit) + ` (${pct(p.net_margin_pct)})`, p.net_profit < 0 ? bad : ok)}</div>
      <div class="card"><div class="kv"><span>${L('صافي المبيعات', 'Net sales')}</span><b>${money(p.revenue)}</b></div><div class="kv"><span>${L('− تكلفة الخامات', '− COGS')}</span><b>${money(p.cogs)}</b></div><div class="kv"><span>${L('− هدر وفاقد', '− Waste')}</span><b>${money(p.waste)}</b></div>
        ${fNum(p.catering_revenue) || fNum(p.catering_cost) ? `<div class="kv"><span>${L('+ ربح الكيترينج (إيراد ' + money(p.catering_revenue) + ' − تكلفة ' + money(p.catering_cost) + ')', '+ Catering profit (rev ' + money(p.catering_revenue) + ' − cost ' + money(p.catering_cost) + ')')}</span><b>${money(p.catering_profit)}</b></div>` : ''}
        ${(p.expenses || []).map(e => `<div class="kv"><span>− ${esc(lang === 'ar' ? e.category_ar : (e.category_en || e.category_ar))}</span><b>${money(e.amount)}</b></div>`).join('')}<div class="kv"><span>${L('− إهلاك الأصول', '− Depreciation')}</span><b>${money(p.depreciation)}</b></div>
        <div class="kv" style="border-top:1px solid var(--bd);padding-top:6px"><span><b>${L('= صافي الربح', '= Net profit')}</b></span><b style="color:${p.net_profit < 0 ? bad : ok}">${money(p.net_profit)}</b></div>
        <div class="kv"><span>${L('ضريبة مبيعات محصّلة (مش داخلة في الإيراد)', 'Output VAT collected (excluded)')}</span><b>${money(p.vat)}</b></div>
        <div class="kv"><span>${L('نقطة التعادل التقريبية للمبيعات', 'Approx. break-even sales')}</span><b>${money(p.break_even_sales)}</b></div>
        <div class="kv"><span>${L('تكاليف التشغيل: الميزانية الشهرية / الفعلي', 'Operating costs: budget / actual')}</span><b>${money(p.overhead_budget)} / ${money(p.overhead_actual)}</b></div></div>
      <div class="card tw" style="margin-top:12px"><b>${L('آخر 6 شهور', 'Last 6 months')}</b><table><thead><tr><th>${L('الشهر', 'Month')}</th><th>${L('المبيعات', 'Sales')}</th><th>${L('مجمل الربح', 'Gross')}</th><th>${L('المصروفات', 'Expenses')}</th><th>${L('الصافي', 'Net')}</th></tr></thead><tbody>
      ${(ser || []).map(r => `<tr><td>${esc(String(r.month).slice(0, 7))}</td><td>${money(r.revenue)}</td><td>${money(r.gross_profit)}</td><td>${money(r.expenses_total)}</td><td style="color:${fNum(r.net_profit) < 0 ? bad : ok}"><b>${money(r.net_profit)}</b></td></tr>`).join('')}</tbody></table></div>`;
    $('#fB').onchange = e => { finBr = e.target.value; pageFinance(); }; bindPer(finPer, 'fp', pageFinance);
    bindExport('fpx', () => ({name: 'pnl', title: L('الأرباح والخسائر', 'Profit & loss') + ' ' + d.from + ' → ' + d.to, head: [L('البند', 'Line'), L('المبلغ', 'Amount')],
      rows: [[L('صافي المبيعات', 'Net sales'), fNum(p.revenue)], [L('تكلفة الخامات', 'COGS'), fNum(p.cogs)], [L('هدر', 'Waste'), fNum(p.waste)], ...(p.expenses || []).map(e => [e.category_ar, fNum(e.amount)]), [L('إهلاك', 'Depreciation'), fNum(p.depreciation)], [L('صافي الربح', 'Net profit'), fNum(p.net_profit)]]}));
  } else if (finTab === 'vat') {
    const d = perDates(finPer);
    const [v, sl, pl, co] = await Promise.all([fget('vat_report', {p_from: d.from, p_to: d.to}), fget('vat_sales_list', {p_from: d.from, p_to: d.to}), fget('vat_purchases_list', {p_from: d.from, p_to: d.to}), sb.from('app_settings').select('value').eq('key', 'company').maybeSingle()]); if (!v) return;
    const c = (co.data && co.data.value) || {};
    body.innerHTML = `<div class="card" style="background:var(--wb);color:var(--wt);margin-bottom:12px">⚠️ ${L('الأرقام دي للمتابعة وتجهيز بيانات المحاسب. تسجيل الفواتير الإلكترونية في مصلحة الضرائب (ETA) بيتم من نظامك المعتمد وبالتوقيع الرقمي، ومش من هنا. راجع محاسبك القانوني (الخط الساخن للمصلحة 16395).', 'These figures are for tracking and your accountant. Submitting e-invoices to the Egyptian Tax Authority (ETA) is done through your authorised system with a digital signature, not here. Confirm with your accountant.')}</div>
      ${c.vat_enabled ? '' : `<div class="card" style="margin-bottom:12px">${L('الضريبة مش مفعّلة. فعّلها من تبويب «بيانات الشركة» لو نشاطك خاضع لها.', 'VAT is not enabled. Enable it under the Company tab if your activity is subject to VAT.')}</div>`}
      <div class="bar">${periodSel(finPer, 'fp')}${exportBtns('vsx')}${exportBtns('vpx')}</div>
      <div class="grid">${tile(L('مبيعات شاملة الضريبة', 'Sales incl. VAT'), money(v.sales_incl_vat))}${tile(L('مبيعات خاضعة (بدون ضريبة)', 'Taxable sales'), money(v.taxable_sales))}${tile(L('ضريبة المخرجات', 'Output VAT'), money(v.net_output_vat))}${tile(L('ضريبة المدخلات (مشتريات)', 'Input VAT'), money(v.input_vat))}${tile(L('صافي الضريبة المستحقة', 'Net VAT payable'), money(v.net_vat_payable), fNum(v.net_vat_payable) > 0 ? 'var(--bad)' : 'var(--ok)')}</div>
      ${fNum(v.catering_vat) ? `<div class="card">${L('ضريبة الكيترينج داخلة في ضريبة المخرجات: ', 'Catering VAT is included in output VAT: ')}<b>${money(v.catering_vat)}</b> (${L('إجمالي مناسبات ', 'events total ')}${money(v.catering_total)})</div>` : ''}
      <p style="color:var(--mu)">${L('ضريبة المخرجات محسوبة من أسعار شاملة الضريبة: الضريبة = الإجمالي × النسبة ÷ (100 + النسبة).', 'Output VAT is extracted from VAT-inclusive prices: VAT = total × rate ÷ (100 + rate).')}</p>
      <div class="card tw"><b>${L('فواتير المبيعات', 'Sales invoices')} (${(sl || []).length})</b><table><thead><tr><th>#</th><th>${t('date')}</th><th>${L('الإجمالي', 'Total')}</th><th>${L('الصافي', 'Net')}</th><th>VAT</th></tr></thead><tbody>${(sl || []).slice(0, 300).map(r => `<tr><td>${esc(r.sale_no)}</td><td>${df(r.date)}</td><td>${money(r.total)}</td><td>${money(r.net)}</td><td>${money(r.vat)}</td></tr>`).join('') || `<tr><td colspan="5">${t('no_data')}</td></tr>`}</tbody></table></div>
      <div class="card tw" style="margin-top:12px"><b>${L('فواتير المشتريات', 'Purchase invoices')} (${(pl || []).length})</b><table><thead><tr><th>PO</th><th>${L('المورد', 'Supplier')}</th><th>${L('فاتورة', 'Invoice')}</th><th>${t('date')}</th><th>${L('الإجمالي', 'Total')}</th><th>VAT</th></tr></thead><tbody>${(pl || []).map(r => `<tr><td>${esc(r.po_no)}</td><td>${esc(r.supplier_ar)}</td><td>${esc(r.invoice_no || '')}</td><td>${dOnly(r.date)}</td><td>${money(r.total)}</td><td>${money(r.vat)}</td></tr>`).join('') || `<tr><td colspan="6">${t('no_data')}</td></tr>`}</tbody></table></div>`;
    bindPer(finPer, 'fp', pageFinance);
    bindExport('vsx', () => ({name: 'vat-sales', title: L('فواتير المبيعات', 'Sales invoices'), head: ['#', t('date'), L('الإجمالي', 'Total'), L('الصافي', 'Net'), 'VAT', '%'], rows: (sl || []).map(r => [r.sale_no, r.date, fNum(r.total), fNum(r.net), fNum(r.vat), fNum(r.vat_rate)])}));
    bindExport('vpx', () => ({name: 'vat-purchases', title: L('فواتير المشتريات', 'Purchase invoices'), head: ['PO', L('المورد', 'Supplier'), L('فاتورة', 'Invoice'), t('date'), L('الإجمالي', 'Total'), 'VAT'], rows: (pl || []).map(r => [r.po_no, r.supplier_ar, r.invoice_no || '', r.date, fNum(r.total), fNum(r.vat)])}));
  } else if (finTab === 'close') {
    const locks = await fget('periods_list'); if (!locks) return; const can = has('period.close');
    const lockedSet = new Set(locks.map(l => String(l.period).slice(0, 7)));
    const cands = fMonths(7).slice(1).filter(m => !lockedSet.has(m.slice(0, 7)));
    body.innerHTML = `<p style="color:var(--mu)">${L('بعد قفل الشهر مفيش مصروف أو دفعة أو هدر أو مرتبات تتسجّل أو تتلغي فيه. بيتحفظ كمان لقطة من الأرباح والخسائر. المالك بس يقدر يفتح الشهر تاني (وبيتسجل السبب).', 'Once a month is closed, nothing can be recorded or voided in it. A P&L snapshot is saved. Only the owner can reopen it (with a logged reason).')}</p>
      ${can && cands.length ? `<div class="bar"><select id="cM" style="max-width:200px">${cands.map(m => `<option value="${m}">${m.slice(0, 7)}</option>`).join('')}</select><button class="btn" id="cGo">🔒 ${L('قفل الشهر', 'Close month')}</button></div>` : ''}
      <div class="card tw"><table><thead><tr><th>${L('الشهر', 'Month')}</th><th>${L('المبيعات', 'Sales')}</th><th>${L('الصافي', 'Net')}</th><th>${L('اتقفل بواسطة', 'Closed by')}</th><th>${t('notes')}</th><th></th></tr></thead><tbody>
      ${locks.map(l => `<tr><td><b>${String(l.period).slice(0, 7)}</b></td><td>${l.revenue != null ? money(l.revenue) : '—'}</td><td>${l.net_profit != null ? money(l.net_profit) : '—'}</td><td>${esc(l.locked_by_name || '')}<div style="color:var(--mu);font-size:12px">${df(l.locked_at)}</div></td><td>${esc(l.note || '')}</td><td>${me.role === 'owner' ? `<button class="btn s g" data-u="${String(l.period).slice(0, 10)}">🔓 ${L('فتح', 'Reopen')}</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="6">${L('مفيش شهور مقفولة', 'No closed months')}</td></tr>`}</tbody></table></div>`;
    if ($('#cGo')) $('#cGo').onclick = async () => { const m = $('#cM').value; const note = prompt(L('ملاحظة (اختياري)', 'Note (optional)')); if (note === null) return; if (!confirm(L('تأكيد قفل شهر ', 'Close month ') + m.slice(0, 7) + '؟')) return; const {error} = await frpc('period_lock', {p_month: m, p_note: note || null}); if (!error) pageFinance(); };
    document.querySelectorAll('[data-u]').forEach(b => b.onclick = async () => { const why = prompt(L('سبب فتح الشهر؟', 'Reason to reopen?')); if (!why) return; const {error} = await frpc('period_unlock', {p_month: b.dataset.u, p_reason: why}); if (!error) pageFinance(); });
  } else {
    const {data} = await sb.from('app_settings').select('value').eq('key', 'company').maybeSingle(); const c = (data && data.value) || {}; const can = has('settings.manage');
    const f = (id, lbl, v, ph) => `<div class="fl"><label>${lbl}</label><input id="${id}" value="${esc(v || '')}" placeholder="${ph || ''}" ${can ? '' : 'disabled'}></div>`;
    body.innerHTML = `<div class="card">${f('cA', L('اسم الشركة بالعربي', 'Company name (Arabic)'), c.name_ar)}${f('cE', L('الاسم بالإنجليزي', 'Company name (English)'), c.name_en)}${f('cL', L('الشكل القانوني', 'Legal form'), c.legal_form || 'شركة ذات مسؤولية محدودة (ذ.م.م)')}
      ${f('cT', L('رقم التسجيل الضريبي', 'Tax registration no.'), c.tax_id)}${f('cR', L('رقم السجل التجاري', 'Commercial register no.'), c.cr_no)}${f('cD', L('العنوان', 'Address'), c.address)}${f('cP', L('التليفون', 'Phone'), c.phone)}${f('cC', L('كود النشاط (ETA)', 'Activity code (ETA)'), c.eta_activity_code)}
      <hr><label style="display:flex;gap:8px;align-items:center;font-weight:700"><input type="checkbox" id="cV" ${c.vat_enabled ? 'checked' : ''} ${can ? '' : 'disabled'}> ${L('فعّل ضريبة القيمة المضافة على المبيعات', 'Enable VAT on sales')}</label>
      <div class="fl" style="margin-top:8px"><label>${L('نسبة الضريبة %', 'VAT rate %')}</label><input id="cN" type="number" min="0" max="30" step="any" value="${c.vat_rate ?? 14}" style="max-width:120px" ${can ? '' : 'disabled'}></div>
      <p style="color:var(--mu);font-size:13px">${L('أسعار المنيو تُعتبر شاملة الضريبة، والنظام بيستخرج قيمة الضريبة من السعر ومش بيزوّد عليه. المطاعم غير السياحية معفاة غالبًا إلا في حالات محددة (مولات، سلاسل، ديليفري تطبيقات، منشآت سياحية)، فاسأل محاسبك قبل التفعيل.', 'Menu prices are treated as VAT-inclusive; VAT is extracted, not added. Many non-tourist restaurants are exempt except in specific cases, so ask your accountant before enabling.')}</p>
      ${can ? `<button class="btn" id="cSv">${t('save')}</button>` : ''}</div>`;
    if (can) $('#cSv').onclick = async () => { const {error} = await frpc('company_save', {p: {name_ar: $('#cA').value, name_en: $('#cE').value, legal_form: $('#cL').value, tax_id: $('#cT').value, cr_no: $('#cR').value, address: $('#cD').value, phone: $('#cP').value, eta_activity_code: $('#cC').value, vat_enabled: $('#cV').checked, vat_rate: Number($('#cN').value) || 0}}); if (!error) pageFinance(); };
  }
}
