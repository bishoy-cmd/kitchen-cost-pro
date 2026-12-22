/* =================== المرحلة 10: طلبات الترابيزات + شاشة المطبخ + إدارة منيو QR =================== */
FERR.push(
  ['Delivery orders must be paid online', 'التوصيل بيتدفع أونلاين بس (مفيش كاش)', 'Delivery orders must be paid online'], ['Assign a delivery courier first', 'اختار مندوب التوصيل الأول', 'Assign a delivery courier first'], ['Courier not found', 'المندوب مش موجود أو موقوف', 'Courier not found'],
  ['Courier name is required', 'اسم المندوب مطلوب', 'Courier name is required'], ['Order is not out for delivery', 'الطلب لسه ما خرجش للتوصيل', 'Order is not out for delivery'], ['Delivery result already recorded', 'نتيجة التوصيل اتسجلت قبل كده', 'Delivery result already recorded'],
  ['A reason is required', 'لازم تكتب السبب', 'A reason is required'], ['Not a delivery order', 'ده مش طلب توصيل', 'Not a delivery order'],
  ['Order already processed', 'الطلب ده اتعالج قبل كده (حدّث الصفحة)', 'Order already processed'], ['Items not available', 'في أصناف مش متاحة دلوقتي', 'Some items are not available'],
  ['A reject reason is required', 'لازم تكتب سبب الرفض', 'A reject reason is required'], ['Order can no longer be rejected', 'مينفعش ترفض الطلب ده دلوقتي', 'Order can no longer be rejected'],
  ['Order is already past this step', 'الطلب عدّى الخطوة دي', 'Order is already past this step'], ['Some orders cannot be paid yet', 'في طلب لسه مش جاهز للتحصيل أو اتحصّل قبل كده', 'Some orders cannot be paid yet'],
  ['Orders must belong to one table', 'الطلبات لازم تكون لنفس الترابيزة', 'Orders must belong to one table'], ['Choose at least one order', 'اختار طلب واحد على الأقل', 'Choose at least one order'],
  ['Table has history, deactivate it instead', 'الترابيزة ليها طلبات سابقة، عطّلها بدل الحذف', 'Table has history, deactivate it instead'], ['Payment link must start with https:// or tel:', 'لينك الدفع لازم يبدأ بـ https:// أو tel:', 'Payment link must start with https:// or tel:'],
  ['Invalid payment value', 'قيمة وسيلة الدفع ناقصة', 'Invalid payment value'], ['Too many tables', 'عدد الترابيزات كبير', 'Too many tables'], ['Cannot go back', 'مفيش خطوة قبل كده', 'Cannot go back'], ['Payment is required before handing over the order', 'لازم الدفع الأول قبل التسليم (اضغط تحصيل)', 'Payment is required before handing over'], ['Order is paid: make a sales return first', 'الطلب مدفوع: اعمل مرتجع من المبيعات الأول', 'Order is paid: make a sales return first'], ['Invalid delivery zones', 'مناطق التوصيل غير صحيحة', 'Invalid delivery zones']);
let qoNow = () => {}, qrBr = '', qrTab = 'tables', qrPer = {k: 'week', from: '', to: ''}, qoTimer = null, qoSeen = null, qoSig = '', qoFetched = 0, qoData = null, qoSound = true, qoBig = false, qoRecent = false;
(() => { const s = document.createElement('style'); s.textContent = `
.kb{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;align-items:start}
.kcol{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:10px;min-height:120px}.kcol>h3{margin:0 0 8px;font-size:15px;display:flex;justify-content:space-between;align-items:center}
.ko{border:2px solid var(--bd);border-radius:12px;padding:10px;margin-bottom:10px;background:var(--bg)}.ko.g{border-color:var(--ok)}.ko.a{border-color:#e8a317}.ko.r{border-color:var(--bad);animation:qop 1.4s infinite}
@keyframes qop{50%{box-shadow:0 0 0 4px #e5484d33}}
.ko .hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-weight:700}.ko .ln{display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px dashed var(--bd)}
.ko .ln b{font-size:1.05em}.ko .nt{color:#b45309;font-size:.9em;font-weight:600}.ko .tm{font-variant-numeric:tabular-nums;font-weight:700}
.big .ko{font-size:18px}.big .ko .btn{font-size:18px;padding:14px}
.qrbox{background:#fff;padding:8px;border-radius:12px;display:inline-block;width:220px}.qrbox svg{width:100%;height:auto;display:block}
.pillw{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.pillw button{border:1px solid var(--bd);background:var(--card);color:var(--tx);border-radius:99px;padding:5px 12px;cursor:pointer;font-size:13px}`; document.head.appendChild(s); })();
const QO_ST = () => ({pending: L('بانتظار التأكيد', 'Awaiting confirmation'), confirmed: L('جديد', 'New'), received: L('تم الاستلام', 'Received'), preparing: L('بيتحضّر', 'Preparing'), ready: L('جاهز', 'Ready'), served: L('اتقدّم', 'Served'), paid: L('اتدفع', 'Paid'), rejected: L('مرفوض', 'Rejected'), cancelled: L('ملغي', 'Cancelled')});
const qoAge = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' : '') + String(m).padStart(h ? 2 : 1, '0') + ':' + String(x).padStart(2, '0'); };
function qoBeep(n) { if (!qoSound) return; try { const c = new (window.AudioContext || window.webkitAudioContext)(); [0, .22].slice(0, n || 2).forEach(d => { const o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = d ? 1040 : 780; g.gain.value = .18; o.start(c.currentTime + d); o.stop(c.currentTime + d + .16); }); } catch (e) {} }
function qrBranchPick() { if (!qrBr || !myBrs().some(b => b.id === qrBr)) qrBr = (myBrs()[0] || {}).id || ''; return qrBr; }
const qrBrSel = () => `<select id="qB" style="max-width:200px">${myBrs().map(b => `<option value="${b.id}" ${qrBr === b.id ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}</select>`;
const qrLink = code => new URL('menu.html?t=' + code, location.href).href;
function qoStop() { clearInterval(qoTimer); qoTimer = null; }
function qoReject(id, quick, after) {
  const o = fModal(L('سبب الرفض', 'Reject reason'), `<div class="pillw">${quick.map(q => `<button type="button" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div><div class="fl"><input id="rjR" placeholder="${L('اكتب السبب (هيظهر للزبون)', 'Reason (shown to the customer)')}"></div>`, async m => {
    const r = fv(m, 'rjR').trim(); if (r.length < 2) { toast(L('اكتب السبب', 'Enter a reason'), true); return false; }
    const x = await frpc('qr_reject', {p_id: id, p_reason: r}, L('تم الرفض', 'Rejected')); if (x.error) return false; after && after(); return true; }, L('رفض الطلب', 'Reject'));
  o.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { o.querySelector('#rjR').value = b.dataset.q; });
}
/* حلقة التحديث: بتشتغل طول ما الصفحة مفتوحة وبتوقف لوحدها لما تغيّر الصفحة */
function qoLoop(pageKey, fn, render) {
  qoStop(); qoSeen = null; qoSig = '';
  const tick = async () => {
    if (page !== pageKey) return qoStop(); if (document.hidden) return;
    const {data, error} = await sb.rpc(fn, {p_branch: qrBr}); if (error) return;
    qoFetched = Date.now(); const sig = JSON.stringify(data); qoData = data;
    const pend = (data.orders || []).filter(o => o.status === (pageKey === 'orders' ? 'pending' : 'confirmed')).map(o => o.id);
    if (qoSeen && pend.some(i => !qoSeen.has(i))) { qoBeep(2); }
    if (qoSeen && pageKey === 'orders' && (data.calls || []).some(c => !qoSeen.has('c' + c.id))) qoBeep(3);
    qoSeen = new Set([...pend, ...(data.calls || []).map(c => 'c' + c.id)]);
    if (sig !== qoSig) { qoSig = sig; render(data); }
  };
  qoNow = () => { qoSig = ''; return tick(); };
  tick(); qoTimer = setInterval(tick, 3000);
  clearInterval(window.__qoClock); window.__qoClock = setInterval(() => { if (page !== pageKey) return clearInterval(window.__qoClock); document.querySelectorAll('[data-age]').forEach(e => { e.textContent = qoAge(Number(e.dataset.age) + (Date.now() - qoFetched) / 1000); }); document.querySelectorAll('[data-ageclass]').forEach(e => { const s = Number(e.dataset.ageclass) + (Date.now() - qoFetched) / 1000; e.classList.remove('g', 'a', 'r'); e.classList.add(s < 480 ? 'g' : s < 900 ? 'a' : 'r'); }); }, 1000);
}
const qoLines = (o, big) => (o.lines || []).map(l => `<div class="ln"><span>${esc(l.emoji || '')} ${esc(lang === 'ar' ? l.name_ar : (l.name_en || l.name_ar))}${l.note ? `<div class="nt">📝 ${esc(l.note)}</div>` : ''}</span><b>× ${l.qty}</b></div>`).join('');
const qoWhere = o => o.order_type === 'dine_in' ? `${L('ترابيزة', 'Table')} <b>${esc(o.table_label || o.table_number || '?')}</b>` : o.order_type === 'pickup' ? `🥡 ${L('استلام', 'Pickup')} <b>${esc(o.customer_name || '')}</b>` : `🛵 ${L('توصيل', 'Delivery')} <b>${esc(o.customer_name || '')}</b>`;
const qoTitle = o => `<span>#${o.day_no} · ${qoWhere(o)}${o.channel === 'pos' ? ` <span class="tag demo">${L('كاشير', 'POS')}</span>` : ''}</span>`;
const qoPaid = o => o.paid ? `<span class="tag">✔ ${L('مدفوع', 'Paid')}</span>` : `<span class="tag off">${L('غير مدفوع', 'Unpaid')}</span>`;
const qoCust = o => o.order_type === 'dine_in' ? '' : `<div class="nt" style="color:var(--tx)">📞 <span dir="ltr">${esc(o.customer_phone || '')}</span>${o.order_type === 'delivery' ? `<br>📍 ${esc(o.delivery_area ? o.delivery_area + ' — ' : '')}${esc(o.delivery_address || '')}` : ''}</div>`;
const qoIntent = o => o.paid ? '' : (o.pay_claim_method ? `<div class="tag demo" style="display:block;margin:4px 0">💳 ${L('الزبون بلّغ إنه دفع', 'Customer says paid')}: ${esc(payLbl(o.pay_claim_method))}${o.pay_claim_ref ? ' · ' + esc(o.pay_claim_ref) : ''} — ${L('اتأكد إن المبلغ وصل', 'verify the money arrived')}</div>` : (o.pay_intent ? `<div style="color:var(--mu);font-size:.9em">💳 ${L('طريقة الدفع المختارة', 'Chosen method')}: ${esc(payLbl(o.pay_intent))}</div>` : ''));
const qoGroup = os => { const g = {}; os.forEach(o => { const k = o.table_id || o.id; (g[k] = g[k] || []).push(o); }); return Object.values(g); };
/* ---- مناديب + طباعة ---- */
let qoCour = [], qoKitInit = false;
async function qoLoadCour() { try { const {data} = await sb.rpc('courier_list', {p_branch: qrBranchPick()}); qoCour = (data || []).filter(c => c.is_active); } catch (e) { qoCour = []; } }
/* طباعة بدون نافذة منبثقة (iframe مخفي) عشان المتصفح ما يمنعها */
function kcpPrint(html, w) {
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
  const d = f.contentWindow.document; d.open(); d.write(`<!doctype html><html dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><style>@page{margin:2mm;size:${w || 80}mm auto}body{font-family:Tahoma,Arial,sans-serif;width:${(w || 80) - 6}mm;margin:0;color:#000;font-size:13px}h1{font-size:22px;margin:2px 0;text-align:center}h2{font-size:16px;margin:2px 0;text-align:center}.c{text-align:center}.r{display:flex;justify-content:space-between;gap:6px}.q{font-size:17px;font-weight:800}.s{border-top:1px dashed #000;margin:5px 0}.n{font-weight:700}.b{font-size:20px;font-weight:800;text-align:center;border:2px solid #000;padding:2px;margin:4px 0}</style></head><body>${html}</body></html>`); d.close();
  setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {} setTimeout(() => f.remove(), 4000); }, 250);
}
function qoTicketHtml(o) {
  const ty = {dine_in: L('🍽️ أكل في المطعم', 'Dine-in'), pickup: L('🥡 استلام', 'Pickup'), delivery: L('🛵 توصيل', 'Delivery')}[o.order_type] || '';
  const br = (myBrs().find(b => b.id === qrBr) || {});
  return `<h2>${esc(nm(br) || '')}</h2><div class="b">#${o.day_no}</div><h1>${ty}</h1>${o.order_type === 'dine_in' ? `<h1>${L('ترابيزة', 'Table')} ${esc(o.table_label || o.table_number || '')}</h1>` : ''}
   <div class="c">${new Date().toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB')}</div><div class="s"></div>
   ${(o.lines || []).map(l => `<div class="r q"><span>${l.qty} × ${esc(lang === 'ar' ? l.name_ar : (l.name_en || l.name_ar))}</span></div>${l.note ? `<div class="n">⚠ ${esc(l.note)}</div>` : ''}`).join('')}
   ${o.note ? `<div class="s"></div><div class="n">📝 ${esc(o.note)}</div>` : ''}
   ${o.order_type !== 'dine_in' ? `<div class="s"></div><div>${esc(o.customer_name || '')} ${esc(o.customer_phone || '')}</div>${o.order_type === 'delivery' ? `<div>${esc(o.delivery_area || '')} ${esc(o.delivery_address || '')}</div>${o.courier_name ? `<div>🛵 ${esc(o.courier_name)}</div>` : ''}` : ''}` : ''}
   <div class="s"></div><div class="c n">${o.paid ? L('✔ مدفوع', 'PAID') : L('غير مدفوع', 'UNPAID')}</div>`;
}
const qoPrintTicket = o => kcpPrint(qoTicketHtml(o));
const qoAuto = () => { try { return localStorage.getItem('kcp_autoprint') === '1'; } catch (e) { return false; } };
const qoPrinted = () => { try { return JSON.parse(localStorage.getItem('kcp_printed') || '[]'); } catch (e) { return []; } };
function qoAutoPrint(orders, first) {
  if (!qoAuto()) return; const done = qoPrinted(); let changed = false;
  orders.filter(o => ['confirmed', 'received'].includes(o.status)).forEach(o => { if (done.includes(o.id)) return; done.push(o.id); changed = true; if (!first) qoPrintTicket(o); });
  if (changed) { try { localStorage.setItem('kcp_printed', JSON.stringify(done.slice(-300))); } catch (e) {} }
}
/* صف المندوب + نتيجة التوصيل + زرار الطباعة داخل كارت الطلب */
function qoDel(o, kit) {
  let h = '';
  if (o.order_type === 'delivery' && ['confirmed', 'received', 'preparing', 'ready', 'served'].includes(o.status) && !o.delivered_at && !o.delivery_failed) {
    h += `<div style="margin:6px 0"><label style="font-size:.85em;color:var(--mu)">🛵 ${L('المندوب', 'Courier')}</label><select data-co="${o.id}" style="width:100%"><option value="">${L('— اختار مندوب —', '— choose courier —')}</option>${qoCour.map(c => `<option value="${c.id}" ${o.courier_id === c.id ? 'selected' : ''}>${esc(c.name)}${c.open_orders ? ' (' + c.open_orders + ')' : ''}</option>`).join('')}</select>${!qoCour.length ? `<small style="color:var(--bad)">${L('ضيف مناديب من: منيو QR ← المناديب', 'Add couriers in QR menu → Couriers')}</small>` : ''}</div>`;
  }
  if (o.order_type === 'delivery' && o.status === 'served' && !o.delivered_at && !o.delivery_failed && !kit) {
    h += `<div class="bar" style="margin:6px 0 0"><button class="btn s" style="flex:2" data-dv="${o.id}">✔ ${L('اتسلّم للعميل', 'Delivered')}</button><button class="btn s g" style="flex:1" data-df="${o.id}">✖ ${L('فشل التوصيل', 'Failed')}</button></div>`;
  }
  if (o.order_type === 'delivery' && o.delivered_at) h += `<div class="nt" style="color:var(--ok)">✔ ${L('اتسلّم', 'Delivered')}${o.courier_name ? ' — ' + esc(o.courier_name) : ''}</div>`;
  if (o.delivery_failed) h += `<div class="nt" style="color:var(--bad)">✖ ${L('فشل التوصيل', 'Delivery failed')}: ${esc(o.delivery_note || '')}</div>`;
  if (o.stars) h += `<div class="nt" style="color:#b45309">${'★'.repeat(o.stars)}${'☆'.repeat(5 - o.stars)}</div>`;
  return h + `<div style="text-align:end"><button class="btn s g" data-pt="${o.id}" title="${L('طباعة تذكرة', 'Print ticket')}">🖨️</button></div>`;
}
function qoBindDel(body, os) {
  body.querySelectorAll('[data-co]').forEach(sel => sel.onchange = async () => { const x = await qrq('qr_assign_courier', {p_id: sel.dataset.co, p_courier: sel.value || null}); if (!x.error) toast(L('اتحدد المندوب ✔', 'Courier set ✔')); qoNow(); });
  body.querySelectorAll('[data-dv]').forEach(b => b.onclick = async () => { b.disabled = true; const x = await qrq('qr_delivered', {p_id: b.dataset.dv, p_ok: true}); if (!x.error) toast(L('اتسجّل التسليم ✔', 'Delivery recorded ✔')); else b.disabled = false; qoNow(); });
  body.querySelectorAll('[data-df]').forEach(b => b.onclick = async () => { const r = prompt(L('سبب فشل التوصيل؟', 'Why did the delivery fail?')); if (!r || !r.trim()) return; const x = await qrq('qr_delivered', {p_id: b.dataset.df, p_ok: false, p_note: r}); if (!x.error) toast(L('اتسجّل', 'Recorded')); qoNow(); });
  body.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { const o = (os || []).find(x => x.id === b.dataset.pt); if (o) qoPrintTicket(o); });
}

/* ===================== شاشة طلبات الترابيزات (الكاشير) ===================== */
async function qrq(name, args) { const {data, error} = await sb.rpc(name, args); if (error) { toast(fErr(error.message), true); return {error}; } return {data}; }
async function pageOrdersDesk() {
  qrBranchPick(); qoSound = true; await qoLoadCour();
  $('#content').innerHTML = `<div class="bar"><h1>🛎️ ${L('طلبات الترابيزات', 'Table orders')}</h1>${qrBrSel()}<button class="btn g s" id="qSnd">🔔</button></div><div id="qoBody"><div class="card">…</div></div>`;
  $('#qB').onchange = e => { qrBr = e.target.value; pageOrdersDesk(); };
  $('#qSnd').onclick = e => { qoSound = !qoSound; e.target.textContent = qoSound ? '🔔' : '🔕'; if (qoSound) qoBeep(1); };
  qoLoop('orders', 'qr_desk', renderDesk);
}
function renderDesk(d) {
  const S = QO_ST(), os = d.orders || [], by = id => os.filter(o => o.status === id);
  const pend = by('pending'), open = os.filter(o => ['confirmed', 'received', 'preparing', 'ready'].includes(o.status) || (o.status === 'served' && (!o.paid || (o.order_type === 'delivery' && !o.delivered_at && !o.delivery_failed)))), done = os.filter(o => !pend.includes(o) && !open.includes(o)).reverse();
  const groups = qoGroup(open), calls = d.calls || [], unpaid = open.filter(o => !o.paid).length;
  $('#qoBody').innerHTML = `${calls.length ? `<div class="card" style="border:2px solid #e8a317;margin-bottom:12px"><b>🔔 ${L('زباين بيطلبوا', 'Customers asking')}</b>${calls.map(c => `<div class="bar" style="margin:6px 0 0"><span style="flex:1">🙋 ${L('بينادي الويتر', 'Calling waiter')} — ${L('ترابيزة', 'Table')} <b>${esc(c.table_label || c.table_number)}</b> · <span data-age="${c.age_s}">${qoAge(c.age_s)}</span></span><button class="btn s g" data-cd="${c.id}">✔ ${L('تم', 'Done')}</button></div>`).join('')}</div>` : ''}
    <div class="grid" style="margin-bottom:12px">${tile(L('مستني تأكيدك', 'Awaiting you'), pend.length, pend.length ? 'var(--bad)' : '')}${tile(L('في المطبخ', 'In kitchen'), os.filter(o => ['confirmed', 'received', 'preparing'].includes(o.status)).length)}${tile(L('جاهز للتسليم', 'Ready'), by('ready').length, by('ready').length ? 'var(--ok)' : '')}${tile(L('مستني دفع', 'Unpaid'), unpaid, unpaid ? 'var(--bad)' : '')}</div>
    <div class="kb"><div class="kcol"><h3>⏳ ${L('بانتظار التأكيد', 'Awaiting confirmation')} <span class="tag demo">${pend.length}</span></h3>${pend.map(o => `<div class="ko a"><div class="hd">${qoTitle(o)}<span class="tm" data-age="${o.age_s}">${qoAge(o.age_s)}</span></div>${qoCust(o)}${qoLines(o)}${o.note ? `<div class="nt">📝 ${esc(o.note)}</div>` : ''}${qoIntent(o)}
        ${Number(o.delivery_fee) > 0 ? `<div class="hd" style="margin-top:6px"><span>${L('رسوم التوصيل', 'Delivery fee')}</span><b>${money(o.delivery_fee)}</b></div>` : ''}<div class="hd" style="margin-top:6px"><span>${L('الإجمالي', 'Total')}</span><b>${money(o.total)}</b></div>
        <div class="bar" style="margin:8px 0 0"><button class="btn" style="flex:2" data-cf="${o.id}">✅ ${L('تأكيد → المطبخ', 'Confirm → kitchen')}</button><button class="btn g" style="flex:1" data-cfp="${o.id}" title="${L('تأكيد + تحصيل فوري', 'Confirm + collect now')}">💳</button><button class="btn g" style="flex:1" data-rj="${o.id}">✖</button></div></div>`).join('') || `<div style="color:var(--mu);padding:14px">${L('مفيش طلبات مستنية 👌', 'Nothing waiting 👌')}</div>`}</div>
      <div class="kcol" style="grid-column:span 2"><h3>🍽️ ${L('الطلبات الجارية', 'Active orders')} <span class="tag demo">${groups.length}</span></h3>${groups.map(list => { const tot = list.reduce((x, o) => x + Number(o.total), 0), un = list.filter(o => !o.paid), unTot = un.reduce((x, o) => x + Number(o.total), 0), o0 = list[0];
        return `<div class="ko ${un.length ? 'a' : 'g'}"><div class="hd">${qoTitle(o0)}<b>${money(tot)}</b></div>${qoCust(o0)}
          ${list.map(o => `<div style="border-top:1px dashed var(--bd);padding:6px 0"><div class="hd"><span>#${o.day_no} <span class="tag ${o.status === 'ready' ? '' : 'demo'}">${S[o.status]}</span> ${qoPaid(o)}</span>${o.status === 'ready' ? `<button class="btn s" data-sv="${o.id}" ${o.paid && (o.order_type !== 'delivery' || o.courier_id) ? '' : 'disabled title="' + (o.paid ? L('اختار المندوب الأول', 'Choose a courier first') : L('لازم الدفع الأول', 'Payment first')) + '"'}>${o.order_type === 'delivery' ? '🛵 ' + L('خرج للتوصيل', 'Out for delivery') : o.order_type === 'pickup' ? '🥡 ' + L('اتسلّم', 'Handed over') : '🍽️ ' + L('اتقدّم', 'Served')}</button>` : ['confirmed', 'received', 'preparing'].includes(o.status) ? `<button class="btn s g" data-rj="${o.id}">✖</button>` : ''}</div>${qoLines(o)}${qoIntent(o)}${qoDel(o)}${Number(o.delivery_fee) > 0 ? `<div class="nt" style="color:var(--tx)">🛵 ${L('رسوم توصيل', 'Delivery fee')}: ${money(o.delivery_fee)}</div>` : ''}</div>`).join('')}
          ${un.length ? `<button class="btn" style="width:100%;margin-top:6px" data-st="${un.map(o => o.id).join(',')}">💳 ${L('تحصيل', 'Collect')} ${money(unTot)}</button>` : ''}</div>`; }).join('') || `<div style="color:var(--mu);padding:14px">${L('مفيش طلبات جارية', 'No active orders')}</div>`}</div></div>
    <div class="card tw" style="margin-top:12px"><div class="bar" style="margin:0"><b style="flex:1">${L('آخر العمليات (90 دقيقة)', 'Recent (90 min)')}</b></div><table><tbody>${done.slice(0, 15).map(o => `<tr><td>#${o.day_no}</td><td>${qoWhere(o)}</td><td><span class="tag ${['rejected', 'cancelled'].includes(o.status) ? 'off' : ''}">${S[o.status]}</span></td><td>${money(o.total)}</td><td>${esc(o.status === 'rejected' ? (o.reject_reason || '') : o.status === 'cancelled' ? (o.reject_reason === 'customer' ? L('الزبون ألغى', 'Customer cancelled') : L('انتهت المهلة', 'Expired')) : '')}</td></tr>`).join('') || `<tr><td>${t('no_data')}</td></tr>`}</tbody></table></div>`;
  const body = $('#qoBody');
  body.querySelectorAll('[data-cf]').forEach(b => b.onclick = async () => { b.disabled = true; const x = await frpc('qr_confirm', {p_id: b.dataset.cf}, L('اتأكد وراح المطبخ ✅', 'Confirmed ✅')); if (x.error) b.disabled = false; qoNow(); });
  body.querySelectorAll('[data-cfp]').forEach(b => b.onclick = async () => { b.disabled = true; const x = await frpc('qr_confirm', {p_id: b.dataset.cfp}, L('اتأكد وراح المطبخ ✅', 'Confirmed ✅')); if (x.error) { b.disabled = false; return; } await qoNow(); settleModal([b.dataset.cfp], (qoData || {}).orders || []); });
  body.querySelectorAll('[data-rj]').forEach(b => b.onclick = () => qoReject(b.dataset.rj, [L('الصنف خلص', 'Item sold out'), L('المطبخ زحمة جدًا', 'Kitchen too busy'), L('الطلب مش واضح', 'Order unclear'), L('طلب مكرر', 'Duplicate order'), L('بيانات الزبون ناقصة', 'Customer details missing')], () => { qoNow(); }));
  qoBindDel(body, os);
  body.querySelectorAll('[data-sv]').forEach(b => b.onclick = async () => { const x = await qrq('qr_advance', {p_id: b.dataset.sv, p_to: 'served'}); if (!x.error) toast(L('اتسلّم ✔', 'Done ✔')); qoNow(); });
  body.querySelectorAll('[data-cd]').forEach(b => b.onclick = async () => { await frpc('qr_call_done', {p_id: b.dataset.cd}, t('saved')); qoNow(); });
  body.querySelectorAll('[data-st]').forEach(b => b.onclick = () => settleModal(b.dataset.st.split(','), os));
}
function settleModal(ids, os) {
  const first0 = os.find(x => x.id === ids[0]) || {}, all = os.filter(o => (first0.table_id ? o.table_id === first0.table_id : o.id === first0.id) && !o.paid && ['pending', 'confirmed', 'received', 'preparing', 'ready', 'served'].includes(o.status));
  const claim = all.find(o => o.pay_claim_method), hasDel = all.some(o => o.order_type === 'delivery'), PM = PAYM.filter(p => !hasDel || !['cash', 'card'].includes(p[0])), first = (m => PM.some(p => p[0] === m) ? m : PM[0][0])(claim ? claim.pay_claim_method : ((all.find(o => o.pay_intent) || {}).pay_intent || 'cash')), canDisc = has('sales.discount');
  const o = fModal(L('تحصيل حساب الترابيزة', 'Settle table bill'), `<div id="sOrd">${all.map(x => `<label style="display:flex;gap:8px;padding:5px 0"><input type="checkbox" data-o="${x.id}" data-v="${x.subtotal}" checked> #${x.day_no} — ${(x.lines || []).map(l => esc(lang === 'ar' ? l.name_ar : (l.name_en || l.name_ar)) + '×' + l.qty).join('، ')} <b style="margin-inline-start:auto">${money(x.subtotal)}</b></label>${Number(x.delivery_fee) > 0 ? `<small style="display:block;color:var(--mu)">+ ${L('رسوم توصيل', 'delivery fee')} ${money(x.delivery_fee)} (${L('بتتحصّل مع الطلب ومش بتدخل في تقرير المبيعات', 'collected with the order, not in sales reports')})</small>` : ''}`).join('')}</div>
    <div class="pay" style="flex-wrap:wrap;margin:8px 0">${hasDel ? `<small style="display:block;width:100%;color:var(--mu)">${L('التوصيل بيتدفع أونلاين بس (بدون كاش)', 'Delivery is paid online only (no cash)')}</small>` : ''}${PM.map(([k, i, a, e]) => `<label style="min-width:30%"><input type="radio" name="sm" value="${k}" ${first === k ? 'checked' : ''}><span>${i} ${lang === 'ar' ? a : e}</span></label>`).join('')}</div>
    <div class="fl" id="sRw"><label>${L('رقم العملية / المرجع', 'Reference')}</label><input id="sRf" value="${esc(claim ? (claim.pay_claim_ref || '') : '')}"></div>
    <div class="fl" id="sCw"><label>${L('المبلغ المستلم (كاش)', 'Cash received')}</label><input id="sCs" type="number" min="0" step="any"><small id="sCh"></small></div>
    ${canDisc ? `<div class="fl"><label>${L('خصم', 'Discount')}</label><input id="sDs" type="number" min="0" step="any" value="0"></div><div class="fl"><label>${L('سبب الخصم', 'Discount reason')}</label><input id="sDr"></div>` : ''}
    <div class="kv"><span>${L('الإجمالي المطلوب', 'Total due')}</span><b id="sTt"></b></div>`, async m => {
    const sel = [...m.querySelectorAll('[data-o]')].filter(c => c.checked).map(c => c.dataset.o); if (!sel.length) { toast(L('اختار طلب', 'Choose an order'), true); return false; }
    const meth = m.querySelector('[name=sm]:checked').value, disc = canDisc ? Number(fv(m, 'sDs') || 0) : 0;
    const x = await frpc('qr_settle', {p_ids: sel, p_method: meth, p_ref: ['instapay', 'wallet', 'fawry'].includes(meth) ? fv(m, 'sRf') : null, p_cash: meth === 'cash' && fv(m, 'sCs') ? Number(fv(m, 'sCs')) : null, p_discount: disc, p_reason: canDisc ? fv(m, 'sDr') : null}, L('تم التحصيل وتسجيل الفاتورة ✅', 'Settled ✅'));
    if (x.error) return false; qoNow(); if (x.data && typeof showReceipt === 'function') setTimeout(() => showReceipt(x.data), 200); return true; }, L('تحصيل', 'Settle'));
  const calc = () => { const sub = [...o.querySelectorAll('[data-o]')].filter(c => c.checked).reduce((s, c) => s + Number(c.dataset.v), 0), disc = o.querySelector('#sDs') ? Number(fv(o, 'sDs') || 0) : 0, tot = Math.max(0, sub - disc), m = o.querySelector('[name=sm]:checked').value;
    o.querySelector('#sTt').textContent = money(tot); o.querySelector('#sRw').style.display = ['instapay', 'wallet', 'fawry'].includes(m) ? '' : 'none'; o.querySelector('#sCw').style.display = m === 'cash' ? '' : 'none';
    const c = Number(fv(o, 'sCs') || 0); o.querySelector('#sCh').textContent = m === 'cash' && c ? L('الباقي للزبون: ', 'Change: ') + money(Math.max(0, c - tot)) : ''; };
  o.addEventListener('input', calc); o.addEventListener('change', calc); calc();
}

/* ===================== شاشة المطبخ ===================== */
async function pageKitchen() {
  qrBranchPick(); qoSound = true; qoKitInit = false; await qoLoadCour();
  $('#content').innerHTML = `<div class="bar"><h1>👨‍🍳 ${L('شاشة المطبخ', 'Kitchen display')}</h1>${qrBrSel()}<button class="btn g s" id="kSnd">🔔</button><button class="btn g s" id="kBig">🔍 ${L('خط كبير', 'Large')}</button><button class="btn g s" id="kOff">🚫 ${L('أصناف نفدت', 'Sold out')}</button><button class="btn g s" id="kFs">⛶</button><button class="btn g s" id="kAp">🖨️ ${L('طباعة تلقائية', 'Auto-print')}: ${qoAuto() ? L('شغّالة', 'ON') : L('مقفولة', 'OFF')}</button></div><div id="qoBody" class="${qoBig ? 'big' : ''}"><div class="card">…</div></div>`;
  $('#qB').onchange = e => { qrBr = e.target.value; pageKitchen(); };
  $('#kSnd').onclick = e => { qoSound = !qoSound; e.target.textContent = qoSound ? '🔔' : '🔕'; if (qoSound) qoBeep(1); };
  $('#kBig').onclick = () => { qoBig = !qoBig; $('#qoBody').classList.toggle('big', qoBig); };
  $('#kFs').onclick = () => { const el = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen(); };
  $('#kOff').onclick = () => offModal();
  $('#kAp').onclick = () => { try { localStorage.setItem('kcp_autoprint', qoAuto() ? '0' : '1'); } catch (e) {} if (qoAuto()) toast(L('الطباعة التلقائية شغّالة على الجهاز ده: أي طلب جديد هيتطبع. (لطباعة بدون نافذة: شغّل كروم بخاصية kiosk-printing)', 'Auto-print is ON for this device. New orders will print.')); pageKitchen(); };
  qoLoop('kitchen', 'qr_kitchen', renderKitchen);
}
function renderKitchen(d) {
  const S = QO_ST(), os = d.orders || [], by = s => os.filter(o => o.status === s);
  const sinceConf = o => o.age_s - (o.confirmed_at ? (Date.parse(o.confirmed_at) - Date.parse(o.created_at)) / 1000 : 0);
  const next = {confirmed: ['received', L('✅ استلمت', '✅ Received')], received: ['preparing', L('🔥 ابدأ التحضير', '🔥 Start')], preparing: ['ready', L('✔ تم الإنجاز', '✔ Done')], ready: ['served', L('🍽️ اتقدّم', '🍽️ Served')]};
  const card = o => { const a = sinceConf(o); return `<div class="ko g" data-ageclass="${a}"><div class="hd">${qoTitle(o)}<span class="tm" data-age="${a}">${qoAge(a)}</span></div><div style="margin-bottom:4px">${qoPaid(o)}</div>${qoLines(o)}${o.note ? `<div class="nt">📝 ${esc(o.note)}</div>` : ''}${qoDel(o, true)}
    <div class="bar" style="margin:8px 0 0">${next[o.status] ? `<button class="btn" style="flex:3" data-adv="${o.id}" data-to="${next[o.status][0]}" ${o.status === 'ready' && !(o.paid && (o.order_type !== 'delivery' || o.courier_id)) ? 'disabled title="' + (o.paid ? L('اختار المندوب الأول', 'Choose a courier first') : L('لازم الدفع الأول (من الكاشير)', 'Payment first (cashier)')) + '"' : ''}>${o.status === 'ready' ? (o.order_type === 'delivery' ? '🛵 ' + L('خرج للتوصيل', 'Out for delivery') : o.order_type === 'pickup' ? '🥡 ' + L('اتسلّم', 'Handed over') : next[o.status][1]) : next[o.status][1]}</button>` : ''}${['confirmed', 'received', 'preparing'].includes(o.status) ? `<button class="btn g s" data-rj="${o.id}" title="${L('رفض', 'Reject')}">✖</button>` : ''}${o.status !== 'confirmed' ? `<button class="btn g s" data-bk="${o.id}" title="${L('رجوع خطوة', 'Back')}">↩</button>` : ''}</div></div>`; };
  const col = (s, ic) => `<div class="kcol"><h3>${ic} ${S[s]} <span class="tag demo">${by(s).length}</span></h3>${by(s).map(card).join('') || `<div style="color:var(--mu);padding:10px">—</div>`}</div>`;
  const prep = {}; os.filter(o => ['confirmed', 'received', 'preparing'].includes(o.status)).forEach(o => (o.lines || []).forEach(l => { const k = lang === 'ar' ? l.name_ar : (l.name_en || l.name_ar); prep[k] = (prep[k] || 0) + l.qty; }));
  const recent = os.filter(o => ['served', 'rejected'].includes(o.status));
  $('#qoBody').innerHTML = `${Object.keys(prep).length ? `<div class="card" style="margin-bottom:12px"><b>📋 ${L('ملخص التحضير (كل الطلبات الجارية)', 'Prep summary (all active orders)')}</b><div class="pillw" style="margin-top:6px">${Object.entries(prep).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<span class="tag demo" style="font-size:14px;padding:5px 12px">${esc(k)} × <b>${v}</b></span>`).join('')}</div></div>` : ''}
    ${(d.off || []).length ? `<div class="card" style="margin-bottom:12px;border:1px solid var(--bad)">🚫 ${L('نفدت (مخفية عن الزباين): ', 'Sold out (hidden from customers): ')}${(d.off || []).map(x => `<span class="tag off">${esc(lang === 'ar' ? x.name_ar : (x.name_en || x.name_ar))}</span>`).join(' ')}</div>` : ''}
    <div class="kb" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">${col('confirmed', '🆕')}${col('received', '👀')}${col('preparing', '🔥')}${col('ready', '✅')}</div>
    ${recent.length ? `<div class="card" style="margin-top:12px"><b>${L('آخر 20 دقيقة', 'Last 20 min')}</b><div class="pillw">${recent.map(o => `<span class="tag ${o.status === 'rejected' ? 'off' : ''}">#${o.day_no} · ${esc(o.table_label || o.table_number)} · ${S[o.status]}${o.status === 'rejected' ? ': ' + esc(o.reject_reason || '') : ''}</span>`).join('')}</div></div>` : ''}`;
  const body = $('#qoBody');
  qoBindDel(body, os); qoAutoPrint(os, !qoKitInit); qoKitInit = true;
  body.querySelectorAll('[data-adv]').forEach(b => b.onclick = async () => { b.disabled = true; const x = await qrq('qr_advance', {p_id: b.dataset.adv, p_to: b.dataset.to}); if (x.error) b.disabled = false; qoNow(); });
  body.querySelectorAll('[data-bk]').forEach(b => b.onclick = async () => { await qrq('qr_advance', {p_id: b.dataset.bk, p_to: 'back'}); qoNow(); });
  body.querySelectorAll('[data-rj]').forEach(b => b.onclick = () => qoReject(b.dataset.rj, [L('نفاد صنف', 'Item sold out'), L('عطل في الجهاز', 'Equipment issue'), L('زحمة شديدة — اعتذار', 'Too busy — apology'), L('الطلب مش واضح', 'Order unclear')], () => { qoNow(); }));
}
function offModal() {
  const d = qoData || {}, off = new Set((d.off || []).map(x => x.recipe_id));
  const o = openModal(`<h3>🚫 ${L('أصناف نفدت', 'Sold-out items')}</h3><p style="color:var(--mu);margin-top:0">${L('اضغط على الصنف يختفي من منيو الزباين فورًا، وتاني ضغطة يرجع.', 'Tap an item to hide it from customers instantly; tap again to restore.')}</p><input id="oQ" placeholder="${t('search')}" style="margin-bottom:8px"><div id="oL" style="max-height:55vh;overflow:auto"></div><div class="bar"><button class="btn g" id="oX">${t('close') || 'OK'}</button></div>`);
  const draw = () => { const q = fv(o, 'oQ').trim().toLowerCase(); o.querySelector('#oL').innerHTML = (d.menu || []).filter(x => !q || (x.name_ar + ' ' + (x.name_en || '')).toLowerCase().includes(q)).map(x => `<button class="btn ${off.has(x.recipe_id) ? '' : 'g'} s" style="margin:3px;${off.has(x.recipe_id) ? 'background:var(--bad)' : ''}" data-r="${x.recipe_id}">${esc(x.emoji || '')} ${esc(lang === 'ar' ? x.name_ar : (x.name_en || x.name_ar))}${off.has(x.recipe_id) ? ' 🚫' : ''}</button>`).join('');
    o.querySelectorAll('[data-r]').forEach(b => b.onclick = async () => { const id = b.dataset.r, turnOff = !off.has(id); const x = await qrq('qr_item_off', {p_branch: qrBr, p_recipe: id, p_off: turnOff, p_reason: null}); if (x.error) return; turnOff ? off.add(id) : off.delete(id); qoNow(); draw(); }); };
  o.querySelector('#oQ').oninput = draw; o.querySelector('#oX').onclick = () => o.remove(); draw();
}

/* ===================== إدارة منيو QR ===================== */
async function pageQR() {
  qoStop(); qrBranchPick();
  const tabs = [['tables', '🪑', L('الترابيزات و QR', 'Tables & QR')], ['menu', '🍽️', L('المنيو والأسعار', 'Menu & prices')], ['set', '⚙️', L('الإعدادات والدفع', 'Settings & payments')], ['cour', '🛵', L('المناديب', 'Couriers')], ['rate', '⭐', L('التقييمات', 'Ratings')], ['mon', '📈', L('المراقبة', 'Monitoring')]];
  $('#content').innerHTML = `<div class="bar"><h1>📱 ${L('منيو QR', 'QR menu')}</h1>${qrBrSel()}</div>${tabsHtml(tabs, qrTab)}<div id="qBody"><div class="card">…</div></div>`;
  $('#qB').onchange = e => { qrBr = e.target.value; pageQR(); };
  document.querySelectorAll('[data-ft]').forEach(b => b.onclick = () => { qrTab = b.dataset.ft; pageQR(); });
  const body = $('#qBody');
  if (qrTab === 'tables') {
    const tb = await fget('qr_tables_list', {p_branch: qrBr}); if (!tb) return;
    body.innerHTML = `<div class="card" style="margin-bottom:12px"><div class="bar" style="margin:0"><span style="flex:1">🔗 <b>${L('لينك الفرع (استلام / توصيل / أكل في المطعم)', 'Branch link (pickup / delivery / dine-in)')}</b><br><small style="color:var(--mu)">${L('ده اللي تحطه على فيسبوك وواتساب وإنستجرام وعلى باب المحل. الزبون يختار يستلم أو يطلب توصيل أو ياكل في المطعم.', 'Share this on social media, WhatsApp and your door. Customers choose pickup, delivery or dine-in.')}</small></span><button class="btn" id="qBl">QR ${L('لينك الفرع', 'branch link')}</button></div></div><div class="card"><div class="bar" style="margin:0"><span style="flex:1">${L('كل ترابيزة ليها كود سري خاص بيها في الـQR. لو QR اتسرّب غيّر الكود وطبعه من جديد.', 'Each table has its own secret code. If a QR leaks, regenerate its code and reprint.')}</span><input id="qN" type="number" min="1" max="100" value="5" style="max-width:80px"><button class="btn" id="qAdd">+ ${L('إضافة ترابيزات', 'Add tables')}</button>${tb.length ? `<button class="btn g" id="qPr">🖨️ ${L('طباعة كل الـQR', 'Print all QR')}</button>` : ''}</div></div>
      <div class="card tw" style="margin-top:12px"><table><thead><tr><th>#</th><th>${L('الاسم (اختياري)', 'Label')}</th><th>${L('الحالة', 'Status')}</th><th>${L('طلبات', 'Orders')}</th><th></th></tr></thead><tbody>${tb.map(x => `<tr><td><b>${x.number}</b></td><td>${esc(x.label || '')}</td><td>${x.is_active ? `<span class="tag">${L('شغّالة', 'Active')}</span>` : `<span class="tag off">${L('معطّلة', 'Disabled')}</span>`}${x.open ? ` <span class="tag demo">${x.open} ${L('مفتوح', 'open')}</span>` : ''}</td><td>${x.orders}</td>
        <td style="white-space:nowrap"><button class="btn s" data-q="${x.id}">QR</button> <button class="btn s g" data-e="${x.id}">✎</button> <button class="btn s g" data-rg="${x.id}" title="${L('تغيير الكود', 'New code')}">🔄</button> <button class="btn s g" data-d="${x.id}">🗑</button></td></tr>`).join('') || `<tr><td colspan="5">${L('لسه مفيش ترابيزات. ضيف أول مجموعة.', 'No tables yet. Add some.')}</td></tr>`}</tbody></table></div>`;
    $('#qBl').onclick = async () => { const r = await fget('qr_branch_link', {p_branch: qrBr, p_regen: false}); if (r) qrShow({code: r, title: L('لينك الفرع', 'Branch link'), branch: true}); };
    $('#qAdd').onclick = async () => { const n = Number($('#qN').value); const x = await frpc('qr_tables_add', {p_branch: qrBr, p_count: n}, L('اتضافت', 'Added')); if (!x.error) pageQR(); };
    if ($('#qPr')) $('#qPr').onclick = () => qrPrint(tb.filter(x => x.is_active));
    body.querySelectorAll('[data-q]').forEach(b => b.onclick = () => qrShow(tb.find(x => x.id === b.dataset.q)));
    body.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { const x = tb.find(z => z.id === b.dataset.e); fModal(L('بيانات الترابيزة', 'Table') + ' ' + x.number, `<div class="fl"><label>${L('الاسم (مثلاً: VIP / تراس)', 'Label (e.g. VIP / Terrace)')}</label><input id="tL" value="${esc(x.label || '')}" maxlength="40"></div><label class="fl" style="display:flex;gap:8px"><input type="checkbox" id="tA" ${x.is_active ? 'checked' : ''}> ${L('شغّالة (تستقبل طلبات)', 'Active (accepts orders)')}</label>`, async m => { const r = await frpc('qr_table_update', {p_id: x.id, p_label: fv(m, 'tL'), p_active: m.querySelector('#tA').checked}); if (r.error) return false; pageQR(); return true; }); });
    body.querySelectorAll('[data-rg]').forEach(b => b.onclick = async () => { if (!confirm(L('الكود القديم هيبطّل يشتغل فورًا، ولازم تطبع QR جديد. متأكد؟', 'The old code stops working immediately; reprint the QR. Continue?'))) return; const r = await frpc('qr_table_regen', {p_id: b.dataset.rg}, L('اتغيّر الكود', 'Code changed')); if (!r.error) pageQR(); });
    body.querySelectorAll('[data-d]').forEach(b => b.onclick = async () => { if (!confirm(L('حذف الترابيزة؟', 'Delete this table?'))) return; const r = await frpc('qr_table_delete', {p_id: b.dataset.d}, L('اتحذفت', 'Deleted')); if (!r.error) pageQR(); });
  } else if (qrTab === 'menu') {
    const mn = await fget('qr_menu_admin', {p_branch: qrBr}); if (!mn) return;
    body.innerHTML = `<div class="card">${L('عدّل السعر هنا وهيظهر للزباين وللكاشير فورًا (لنفس الفرع). «يظهر في QR» بيخفي/يظهر الصنف عن الزباين بس من غير ما يأثر على الكاشير. الوصف والسعرات والحساسية بتظهر للزبون.', 'Edit prices here — they apply instantly for customers and the cashier (this branch). “Show on QR” hides/shows an item for customers only.')}</div>
      <div class="card tw" style="margin-top:12px"><table><thead><tr><th>${L('الصنف', 'Item')}</th><th>${L('السعر', 'Price')}</th><th>${L('يظهر في QR', 'On QR')}</th><th></th></tr></thead><tbody>${mn.map(x => `<tr><td>${esc(x.emoji || '')} <b>${esc(nm(x))}</b><div style="color:var(--mu);font-size:12px">${esc(x.category || '')}${x.desc_ar || x.desc_en ? ' · ✎' : ''}</div></td>
        <td><input type="number" min="0" step="any" value="${x.price}" data-pr="${x.recipe_id}" style="max-width:100px"> <button class="btn s g" data-sp="${x.recipe_id}">${t('save')}</button></td>
        <td><label><input type="checkbox" data-sh="${x.recipe_id}" ${x.off ? '' : 'checked'}> ${x.off ? L('مخفي', 'Hidden') : L('ظاهر', 'Visible')}</label></td><td><button class="btn s g" data-mt="${x.recipe_id}">📝 ${L('وصف وسعرات', 'Details')}</button></td></tr>`).join('') || `<tr><td colspan="4">${t('no_data')}</td></tr>`}</tbody></table></div>`;
    body.querySelectorAll('[data-sp]').forEach(b => b.onclick = async () => { const id = b.dataset.sp, v = Number(body.querySelector(`[data-pr="${id}"]`).value), x = mn.find(z => z.recipe_id === id); const r = await frpc('menu_set', {p_branch: qrBr, p_recipe: id, p_price: v, p_active: x.active}, L('اتحدّث السعر ✔', 'Price updated ✔')); if (!r.error) x.price = v; });
    body.querySelectorAll('[data-sh]').forEach(c => c.onchange = async () => { const r = await qrq('qr_item_off', {p_branch: qrBr, p_recipe: c.dataset.sh, p_off: !c.checked, p_reason: null}); if (!r.error) pageQR(); else c.checked = !c.checked; });
    body.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => { const x = mn.find(z => z.recipe_id === b.dataset.mt), bg = x.badges || [];
      fModal(esc(nm(x)), `<div class="fl"><label>${L('وصف (عربي)', 'Description (Arabic)')}</label><textarea id="mA" rows="2" maxlength="300">${esc(x.desc_ar || '')}</textarea></div><div class="fl"><label>${L('وصف (إنجليزي)', 'Description (English)')}</label><textarea id="mE" rows="2" maxlength="300">${esc(x.desc_en || '')}</textarea></div>
        <div class="fl"><label>${L('السعرات الحرارية', 'Calories')}</label><input id="mC" type="number" min="0" value="${x.calories == null ? '' : x.calories}"></div><div class="fl"><label>${L('الحساسية (عربي)', 'Allergens (Arabic)')}</label><input id="mLa" value="${esc(x.allergens_ar || '')}" placeholder="جلوتين، ألبان…"></div><div class="fl"><label>${L('الحساسية (إنجليزي)', 'Allergens (English)')}</label><input id="mLe" value="${esc(x.allergens_en || '')}" placeholder="gluten, dairy…"></div>
        <div class="pillw">${[['new', '🆕'], ['spicy', '🌶️'], ['vegan', '🌱'], ['popular', '🔥'], ['chef', '👨‍🍳']].map(([k, i]) => `<label><input type="checkbox" data-b="${k}" ${bg.includes(k) ? 'checked' : ''}> ${i} ${k}</label>`).join('')}</div>`, async m => {
        const r = await frpc('qr_meta_save', {p_recipe: x.recipe_id, p_desc_ar: fv(m, 'mA'), p_desc_en: fv(m, 'mE'), p_cal: fv(m, 'mC') === '' ? null : Number(fv(m, 'mC')), p_all_ar: fv(m, 'mLa'), p_all_en: fv(m, 'mLe'), p_badges: [...m.querySelectorAll('[data-b]')].filter(c => c.checked).map(c => c.dataset.b)}); if (r.error) return false; pageQR(); return true; }); });
  } else if (qrTab === 'set') {
    const s = await fget('qr_settings_get'); if (!s) return; const pay = s.payments || [];
    const KINDS = [['instapay', '⚡ ' + L('إنستا باي', 'InstaPay')], ['wallet', '📱 ' + L('محفظة إلكترونية', 'E-wallet')], ['fawry', '🟡 ' + L('فوري', 'Fawry')], ['card', '💳 ' + L('بطاقة', 'Card')], ['transfer', '🏦 ' + L('تحويل بنكي', 'Bank transfer')], ['other', L('أخرى', 'Other')]];
    const row = (p, i) => `<div class="card" style="margin-bottom:8px" data-pr="${i}"><div class="grid"><div class="fl"><label>${L('النوع', 'Type')}</label><select data-k="kind">${KINDS.map(([k, l]) => `<option value="${k}" ${p.kind === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div class="fl"><label>${L('الاسم اللي يظهر للزبون', 'Display name')}</label><input data-k="label" maxlength="40" value="${esc(p.label || '')}"></div></div>
      <div class="fl"><label>${L('اللينك أو الرقم', 'Link or number')}</label><input data-k="value" maxlength="200" value="${esc(p.value || '')}" placeholder="https://ipn.eg/S/yourname  |  tel:01001234567  |  01001234567" style="direction:ltr"></div><div class="fl"><label>${L('ملاحظة (اختياري)', 'Note (optional)')}</label><input data-k="note" maxlength="120" value="${esc(p.note || '')}"></div><button class="btn s g" data-del="${i}">🗑 ${L('حذف', 'Remove')}</button></div>`;
    body.innerHTML = `<div class="card"><label class="fl" style="display:flex;gap:8px"><input type="checkbox" id="sE" ${s.enabled !== false ? 'checked' : ''}> ${L('منيو QR شغّال', 'QR menu enabled')}</label><label class="fl" style="display:flex;gap:8px"><input type="checkbox" id="sA" ${s.accept_orders !== false ? 'checked' : ''}> ${L('استقبال طلبات من الزباين (لو قفلته يشوفوا المنيو بس)', 'Accept customer orders (off = view-only menu)')}</label>
      <div class="fl"><label>${L('أقصى عدد طلبات مستنية للترابيزة الواحدة (حماية من الإزعاج)', 'Max pending orders per table (spam protection)')}</label><input id="sM" type="number" min="1" max="10" value="${s.max_pending || 3}" style="max-width:100px"></div>
      <div class="fl"><label>${L('أنواع الطلب المتاحة من لينك الفرع', 'Order types available via the branch link')}</label><div class="pillw"><label><input type="checkbox" id="sTp" ${s.pickup !== false ? 'checked' : ''}> 🥡 ${L('استلام', 'Pickup')}</label><label><input type="checkbox" id="sTd" ${s.delivery !== false ? 'checked' : ''}> 🛵 ${L('توصيل', 'Delivery')}</label><label><input type="checkbox" id="sTi" ${s.dine_in !== false ? 'checked' : ''}> 🍽️ ${L('أكل في المطعم', 'Dine-in')}</label></div></div>
      <label class="fl" style="display:flex;gap:8px"><input type="checkbox" id="sRp" ${s.require_pay !== false ? 'checked' : ''}> ${L('منع تسليم/تقديم الطلب قبل الدفع (التوصيل بالكاش عند الاستلام مستثنى)', 'Block handing over before payment (cash-on-delivery excepted)')}</label>
      <h3 style="margin:10px 0 4px">🛵 ${L('التوصيل', 'Delivery')}</h3><div class="grid"><div class="fl"><label>${L('رسوم توصيل ثابتة (لو مفيش مناطق)', 'Flat delivery fee (if no zones)')}</label><input id="sDf" type="number" min="0" step="any" value="${s.delivery_fee || 0}"></div><div class="fl"><label>${L('أقل قيمة طلب للتوصيل', 'Minimum order for delivery')}</label><input id="sDm" type="number" min="0" step="any" value="${s.delivery_min || 0}"></div></div>
      <div class="fl"><label>${L('مناطق التوصيل ورسومها (اكتب كل منطقة في سطر: الاسم | الرسوم)', 'Delivery zones & fees (one per line: name | fee)')}</label><textarea id="sDz" rows="4" placeholder="المعادي | 25&#10;مدينة نصر | 40">${esc((s.delivery_zones || []).map(z => z.name + ' | ' + z.fee).join('\n'))}</textarea></div>
      <div class="fl"><label>${L('ملاحظة للزبون عن الاستلام (مثلاً: الاستلام من الفرع الرئيسي)', 'Pickup note')}</label><input id="sPn" maxlength="150" value="${esc(s.pickup_note || '')}"></div><div class="fl"><label>${L('ملاحظة للزبون عن التوصيل (مثلاً: التوصيل خلال 45 دقيقة)', 'Delivery note')}</label><input id="sDn" maxlength="150" value="${esc(s.delivery_note || '')}"></div>
      <div class="fl"><label>${L('رسالة الترحيب (عربي)', 'Welcome (Arabic)')}</label><input id="sWa" maxlength="300" value="${esc(s.welcome_ar || '')}"></div><div class="fl"><label>${L('رسالة الترحيب (إنجليزي)', 'Welcome (English)')}</label><input id="sWe" maxlength="300" value="${esc(s.welcome_en || '')}"></div></div>
      <h3 style="margin:14px 0 6px">${L('وسائل الدفع اللي بتظهر للزبون', 'Payment methods shown to customers')}</h3><div id="sPay">${pay.map(row).join('')}</div><button class="btn g" id="sAdd">+ ${L('إضافة وسيلة دفع', 'Add method')}</button>
      <p style="color:var(--mu)">${L('لينك إنستا باي: افتح تطبيق إنستا باي ← اعمل «رابط دفع / Payment link» أو انسخ لينك حسابك. المحفظة: اكتب الرقم أو tel:رقمك. لينكات https بس هي اللي بتتفتح بزر، والباقي بيتنسخ. الدفع مش بيتأكد تلقائيًا؛ الكاشير هو اللي بيأكده.', 'Paste your InstaPay payment link or wallet number. Only https links become buttons; others are copyable. Payment is never auto-confirmed — the cashier confirms it.')}</p>
      <button class="btn" id="sSv">💾 ${t('save')}</button>`;
    let list = pay.map(p => ({...p}));
    const readRows = () => [...body.querySelectorAll('[data-pr]')].map(r => Object.fromEntries([...r.querySelectorAll('[data-k]')].map(e => [e.dataset.k, e.value])));
    $('#sAdd').onclick = () => { list = readRows(); list.push({kind: 'instapay', label: '', value: '', note: ''}); $('#sPay').innerHTML = list.map(row).join(''); wireDel(); };
    const wireDel = () => body.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { list = readRows(); list.splice(Number(b.dataset.del), 1); $('#sPay').innerHTML = list.map(row).join(''); wireDel(); }); wireDel();
    $('#sSv').onclick = async () => { const r = await frpc('qr_settings_save', {p: {enabled: $('#sE').checked, accept_orders: $('#sA').checked, max_pending: Number($('#sM').value || 3), welcome_ar: $('#sWa').value, welcome_en: $('#sWe').value, pickup: $('#sTp').checked, delivery: $('#sTd').checked, dine_in: $('#sTi').checked, require_pay: $('#sRp').checked, delivery_fee: Number($('#sDf').value || 0), delivery_min: Number($('#sDm').value || 0), pickup_note: $('#sPn').value, delivery_note: $('#sDn').value, delivery_zones: $('#sDz').value.split('\n').map(l => l.split('|')).filter(a => a[0].trim()).map(a => ({name: a[0].trim(), fee: Number((a[1] || '0').trim()) || 0})), payments: readRows().filter(p => p.value.trim())}}); if (!r.error) pageQR(); };
  } else if (qrTab === 'cour') {
    const cs = await fget('courier_list', {p_branch: qrBr}); if (!cs) return;
    body.innerHTML = `<div class="card"><div class="bar" style="margin:0"><b style="flex:1">🛵 ${L('مناديب التوصيل', 'Delivery couriers')}</b><button class="btn" id="cAdd">＋ ${L('مندوب جديد', 'New courier')}</button></div>
      <p style="color:var(--mu);margin:6px 0">${L('الكاشير بيختار المندوب لكل طلب توصيل، والعميل بيشوف اسمه ورقمه. التوصيل بيتدفع أونلاين قبل الخروج، فمفيش كاش بيتحصّل مع المندوب.', 'The cashier assigns a courier to each delivery order and the customer sees the name and phone. Delivery is paid online, so couriers never collect cash.')}</p>
      <div class="tw"><table><thead><tr><th>${L('الاسم', 'Name')}</th><th>${L('الموبايل', 'Phone')}</th><th>${L('الحالة', 'Status')}</th><th>${L('طلبات جارية', 'Open')}</th><th></th></tr></thead><tbody>${cs.map(c => `<tr><td><b>${esc(c.name)}</b></td><td dir="ltr">${esc(c.phone || '')}</td><td>${c.is_active ? `<span class="tag">${L('شغّال', 'Active')}</span>` : `<span class="tag off">${L('موقوف', 'Off')}</span>`}</td><td>${c.open_orders}</td><td><button class="btn s g" data-ce="${c.id}">✎</button></td></tr>`).join('') || `<tr><td colspan="5">${L('لسه مفيش مناديب', 'No couriers yet')}</td></tr>`}</tbody></table></div></div>`;
    const edit = c => fModal(c ? L('تعديل مندوب', 'Edit courier') : L('مندوب جديد', 'New courier'), `<div class="fl"><label>${L('الاسم', 'Name')}</label><input id="cn" value="${esc(c ? c.name : '')}"></div><div class="fl"><label>${L('الموبايل', 'Phone')}</label><input id="cp" dir="ltr" value="${esc(c ? (c.phone || '') : '')}"></div><label style="display:flex;gap:8px"><input type="checkbox" id="ca" ${!c || c.is_active ? 'checked' : ''}> ${L('شغّال', 'Active')}</label>`,
      async m => { const x = await frpc('courier_save', {p_id: c ? c.id : null, p_branch: qrBr, p_name: fv(m, 'cn'), p_phone: fv(m, 'cp'), p_active: m.querySelector('#ca').checked}); if (x.error) return false; pageQR(); return true; });
    $('#cAdd').onclick = () => edit(null);
    body.querySelectorAll('[data-ce]').forEach(b => b.onclick = () => edit(cs.find(c => c.id === b.dataset.ce)));
  } else if (qrTab === 'rate') {
    const d = perDates(qrPer); const r = await fget('qr_ratings', {p_branch: qrBr, p_from: d.from, p_to: d.to}); if (!r) return;
    const TY = {dine_in: L('🍽️ في المطعم', '🍽️ Dine-in'), pickup: L('🥡 استلام', '🥡 Pickup'), delivery: L('🛵 توصيل', '🛵 Delivery')}, star = n => n == null ? '—' : '★'.repeat(n) + '☆'.repeat(5 - n), dist = r.dist || {};
    body.innerHTML = `<div class="bar">${periodSel(qrPer, 'qp')}</div>
      <div class="grid">${tile(L('متوسط التقييم', 'Average'), r.avg == null ? '—' : r.avg + ' ★', r.avg != null && r.avg < 3.5 ? 'var(--bad)' : '')}${tile(L('عدد التقييمات', 'Ratings'), nf(r.count))}${tile(L('تقييمات ضعيفة (1-2)', 'Low (1-2★)'), nf(r.low_count), r.low_count ? 'var(--bad)' : '')}${tile(L('متوسط زمن التوصيل (د)', 'Avg delivery (min)'), r.avg_delivery_min == null ? '—' : r.avg_delivery_min)}${tile(L('توصيل فشل', 'Failed deliveries'), nf(r.failed_deliveries), r.failed_deliveries ? 'var(--bad)' : '')}</div>
      <div class="card" style="margin:12px 0"><b>${L('توزيع النجوم', 'Distribution')}</b>${[5, 4, 3, 2, 1].map(n => { const c = Number(dist[n] || 0), pc = r.count ? Math.round(c * 100 / r.count) : 0; return `<div style="display:flex;align-items:center;gap:8px;margin:4px 0"><span style="width:34px">${n} ★</span><div style="flex:1;background:var(--c2);border-radius:99px;height:10px"><div style="width:${pc}%;background:${n <= 2 ? 'var(--bad)' : '#f59e0b'};height:10px;border-radius:99px"></div></div><span style="width:70px;text-align:end">${c} (${pc}%)</span></div>`; }).join('')}</div>
      <div class="grid">${(r.by_type || []).map(x => tile(TY[x.type] || x.type, x.avg + ' ★ · ' + x.count)).join('')}</div>
      ${(r.by_courier || []).length ? `<div class="card tw" style="margin:12px 0"><b>🛵 ${L('أداء المناديب', 'Courier performance')}</b><table><thead><tr><th>${L('المندوب', 'Courier')}</th><th>${L('توصيلات', 'Deliveries')}</th><th>${L('تقييمات', 'Ratings')}</th><th>${L('المتوسط', 'Avg')}</th></tr></thead><tbody>${r.by_courier.map(x => `<tr><td>${esc(x.name)}</td><td>${x.deliveries}</td><td>${x.count}</td><td>${x.avg == null ? '—' : x.avg + ' ★'}</td></tr>`).join('')}</tbody></table></div>` : ''}
      <div class="card tw"><b>${L('آخر التعليقات', 'Latest feedback')}</b><table><thead><tr><th>#</th><th>${L('النوع', 'Type')}</th><th>${L('التقييم', 'Stars')}</th><th>${L('المندوب', 'Courier')}</th><th>${L('التعليق', 'Comment')}</th><th>${L('العميل', 'Customer')}</th></tr></thead><tbody>${(r.latest || []).map(x => `<tr style="${x.stars <= 2 ? 'background:var(--bb)' : ''}"><td>${esc(x.order_no)}</td><td>${TY[x.type] || ''}</td><td style="color:#b45309">${star(x.stars)}</td><td>${esc(x.courier || '')} ${x.courier_stars ? star(x.courier_stars) : ''}</td><td style="white-space:normal;min-width:180px">${esc(x.comment || '')}</td><td>${esc(x.customer || '')} <span dir="ltr">${esc(x.phone || '')}</span></td></tr>`).join('') || `<tr><td colspan="6">${t('no_data')}</td></tr>`}</tbody></table></div>`;
    bindPer(qrPer, 'qp', pageQR);
  } else {
    const d = perDates(qrPer); const m = await fget('qr_monitor', {p_branch: qrBr, p_from: d.from, p_to: d.to}); if (!m) return;
    const k = m.kpi || {}, n = m.now || {}, sec = v => v == null ? '—' : qoAge(v), bad = 'var(--bad)';
    body.innerHTML = `<div class="bar">${periodSel(qrPer, 'qp')}${exportBtns('qmx')}</div>
      <div class="grid">${tile(L('مستني تأكيد الآن', 'Pending now'), nf(n.pending), n.pending ? bad : '')}${tile(L('أقدم طلب مستني', 'Oldest pending'), sec(n.oldest_pending_s), n.oldest_pending_s > 180 ? bad : '')}${tile(L('في المطبخ الآن', 'In kitchen now'), nf(n.kitchen))}${tile(L('طلبات غير مدفوعة', 'Unpaid orders'), nf(n.unpaid), n.unpaid ? bad : '')}${tile(L('نداءات مفتوحة', 'Open calls'), nf(n.open_calls), n.open_calls ? bad : '')}</div><div style="height:12px"></div>
      <div class="grid">${tile(L('طلبات الفترة', 'Orders'), nf(k.orders))}${tile(L('اتدفعت', 'Paid'), nf(k.paid))}${tile(L('قيمة المدفوع', 'Paid value'), money(k.value))}${tile(L('متوسط الطلب', 'Avg order'), money(k.avg_value))}${tile(L('مرفوضة', 'Rejected'), nf(k.rejected), k.rejected ? bad : '')}${tile(L('ملغية', 'Cancelled'), nf(k.cancelled))}
        ${tile(L('متوسط زمن التأكيد', 'Avg confirm time'), sec(k.avg_confirm_s), k.avg_confirm_s > 120 ? bad : '')}${tile(L('متوسط زمن التحضير', 'Avg prep time'), sec(k.avg_prep_s))}${tile(L('من الطلب للتقديم', 'Order → served'), sec(k.avg_total_s))}</div><div style="height:12px"></div>
      ${typeof anLine === 'function' ? `<div class="grid">${anHBars(L('الطلبات حسب الترابيزة', 'Orders by table'), (m.by_table || []).slice(0, 10).map(x => ({l: L('ترابيزة ', 'Table ') + x.table, v: fNum(x.orders)})), {count: 1})}${anHBars(L('نشاط الموظفين (عمليات)', 'Staff actions'), (m.by_staff || []).map(x => ({l: x.name, v: fNum(x.actions)})), {count: 1})}</div>${anHBars(L('الطلبات حسب الساعة', 'Orders by hour'), (m.by_hour || []).map(x => ({l: x.hour + ':00', v: fNum(x.orders)})), {count: 1})}${(m.reasons || []).length ? anDonut(L('أسباب الرفض', 'Reject reasons'), (m.reasons || []).map(x => ({l: x.reason, v: fNum(x.count)})), {count: 1}) : ''}` : ''}
      <div class="card tw"><b>${L('أكتر الأصناف طلبًا من الـQR', 'Top items via QR')}</b><table><tbody>${(m.top_items || []).map(x => `<tr><td>${esc(x.name)}</td><td>${x.qty}</td></tr>`).join('') || `<tr><td>${t('no_data')}</td></tr>`}</tbody></table></div>`;
    bindPer(qrPer, 'qp', pageQR); if (typeof anTipInit === 'function') anTipInit();
    bindExport('qmx', () => ({name: 'qr-monitor', title: L('مراقبة طلبات QR', 'QR orders monitoring') + ' ' + d.from + ' → ' + d.to, head: [L('البند', 'Item'), L('القيمة', 'Value')], rows: [[L('طلبات', 'Orders'), k.orders], [L('مدفوعة', 'Paid'), k.paid], [L('مرفوضة', 'Rejected'), k.rejected], [L('قيمة المدفوع', 'Paid value'), fNum(k.value)], [L('متوسط زمن التأكيد (ث)', 'Avg confirm (s)'), k.avg_confirm_s || 0], [L('متوسط زمن التحضير (ث)', 'Avg prep (s)'), k.avg_prep_s || 0], ...(m.reasons || []).map(x => [L('رفض: ', 'Rejected: ') + x.reason, x.count])]}));
  }
}
function qrShow(x) {
  const url = qrLink(x.code), o = openModal(`<h3>${x.title ? esc(x.title) : L('ترابيزة', 'Table') + ' ' + x.number}${x.label ? ' — ' + esc(x.label) : ''}</h3><div style="text-align:center"><div class="qrbox">${QR.svg(url, {margin: 2})}</div><p style="direction:ltr;word-break:break-all;font-size:12px;color:var(--mu)">${esc(url)}</p></div>
    <div class="bar"><button class="btn g" id="qC">${L('نسخ اللينك', 'Copy link')}</button><button class="btn g" id="qO">${L('فتح المنيو', 'Open menu')}</button><button class="btn" id="qP">🖨️ ${L('طباعة', 'Print')}</button><button class="btn g" id="qX">${t('cancel')}</button></div>`);
  o.querySelector('#qX').onclick = () => o.remove(); o.querySelector('#qO').onclick = () => window.open(url, '_blank', 'noopener');
  o.querySelector('#qC').onclick = async () => { try { await navigator.clipboard.writeText(url); toast(L('اتنسخ', 'Copied')); } catch (e) { toast(url); } };
  o.querySelector('#qP').onclick = () => qrPrint([x]);
}
function qrPrint(list) {
  const br = nm(myBrs().find(b => b.id === qrBr) || {}) || '', w = window.open('', '_blank'); if (!w) return toast(L('اسمح بالنوافذ المنبثقة للطباعة', 'Allow popups to print'), true);
  w.document.write(`<!doctype html><html dir="rtl"><head><meta charset="utf-8"><title>QR</title><style>body{font-family:system-ui,Tahoma,sans-serif;margin:0}.g{display:grid;grid-template-columns:repeat(2,1fr);gap:0}.c{border:1px dashed #999;padding:18px;text-align:center;page-break-inside:avoid;height:48vh;display:flex;flex-direction:column;align-items:center;justify-content:center}.c h2{margin:0;font-size:22px}.c .n{font-size:64px;font-weight:800;line-height:1}.c svg{width:230px;height:230px;margin:10px 0}.c p{margin:2px;font-size:15px}.c small{font-size:9px;color:#777;direction:ltr;word-break:break-all}@media print{.c{height:48vh}}</style></head><body><div class="g">${list.map(x => `<div class="c"><h2>${esc(br)}</h2><div class="n">${x.branch ? '🥡🛵🍽️' : x.number}</div>${x.label ? `<p>${esc(x.label)}</p>` : ''}${QR.svg(qrLink(x.code), {margin: 1})}<p><b>${x.branch ? 'اطلب استلام أو توصيل أو أكل في المطعم' : 'امسح الكود واطلب من موبايلك'}</b></p><p>Scan to view the menu &amp; order</p><small>${esc(qrLink(x.code))}</small></div>`).join('')}</div><script>setTimeout(()=>print(),400)<\/script></body></html>`); w.document.close();
}

/* شارة تنبيه على القائمة الجانبية + صوت، بتشتغل في أي صفحة (الكاشير في الكاشير والشيف في أي شاشة) */
let qoBadgeT = null, qoBadgePrev = {};
function qoBadgeStart() {
  clearInterval(qoBadgeT); if (!(has('page.orders') || has('page.kitchen'))) return;
  const tick = async () => {
    if (!me || document.hidden) return; const brs = myBrs(); let pendN = 0, kitN = 0;
    for (const b of brs) {
      if (has('page.orders') && has('sales.pos') || has('page.orders')) { const {data} = await sb.rpc('qr_desk', {p_branch: b.id}); if (data) pendN += (data.orders || []).filter(o => o.status === 'pending').length + (data.calls || []).length; }
      if (has('page.kitchen')) { const {data} = await sb.rpc('qr_kitchen', {p_branch: b.id}); if (data) kitN += (data.orders || []).filter(o => o.status === 'confirmed').length; }
    }
    const set = (k, n) => { const el = document.querySelector(`.nav[data-p="${k}"]`); if (!el) return; let bd = el.querySelector('.nb'); if (!n) { if (bd) bd.remove(); return; } if (!bd) { bd = document.createElement('b'); bd.className = 'nb'; bd.style.cssText = 'margin-inline-start:auto;background:#e5484d;color:#fff;border-radius:99px;font-size:11px;padding:1px 7px'; el.appendChild(bd); } bd.textContent = n; };
    set('orders', pendN); set('kitchen', kitN);
    if ((pendN > (qoBadgePrev.p || 0) || kitN > (qoBadgePrev.k || 0)) && page !== 'orders' && page !== 'kitchen') qoBeep(2);
    qoBadgePrev = {p: pendN, k: kitN};
  };
  tick(); qoBadgeT = setInterval(tick, 6000);
}
