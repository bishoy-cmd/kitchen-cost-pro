/* =================== المرحلة 10: طلبات الترابيزات + شاشة المطبخ + إدارة منيو QR =================== */
FERR.push(
  ['Order already processed', 'الطلب ده اتعالج قبل كده (حدّث الصفحة)', 'Order already processed'], ['Items not available', 'في أصناف مش متاحة دلوقتي', 'Some items are not available'],
  ['A reject reason is required', 'لازم تكتب سبب الرفض', 'A reject reason is required'], ['Order can no longer be rejected', 'مينفعش ترفض الطلب ده دلوقتي', 'Order can no longer be rejected'],
  ['Order is already past this step', 'الطلب عدّى الخطوة دي', 'Order is already past this step'], ['Some orders cannot be paid yet', 'في طلب لسه مش جاهز للتحصيل أو اتحصّل قبل كده', 'Some orders cannot be paid yet'],
  ['Orders must belong to one table', 'الطلبات لازم تكون لنفس الترابيزة', 'Orders must belong to one table'], ['Choose at least one order', 'اختار طلب واحد على الأقل', 'Choose at least one order'],
  ['Table has history, deactivate it instead', 'الترابيزة ليها طلبات سابقة، عطّلها بدل الحذف', 'Table has history, deactivate it instead'], ['Payment link must start with https:// or tel:', 'لينك الدفع لازم يبدأ بـ https:// أو tel:', 'Payment link must start with https:// or tel:'],
  ['Invalid payment value', 'قيمة وسيلة الدفع ناقصة', 'Invalid payment value'], ['Too many tables', 'عدد الترابيزات كبير', 'Too many tables'], ['Cannot go back', 'مفيش خطوة قبل كده', 'Cannot go back']);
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
const qoTitle = o => `<span>#${o.day_no} · ${L('ترابيزة', 'Table')} <b>${esc(o.table_label || o.table_number)}</b></span>`;

/* ===================== شاشة طلبات الترابيزات (الكاشير) ===================== */
async function qrq(name, args) { const {data, error} = await sb.rpc(name, args); if (error) { toast(fErr(error.message), true); return {error}; } return {data}; }
async function pageOrdersDesk() {
  qrBranchPick(); qoSound = true;
  $('#content').innerHTML = `<div class="bar"><h1>🛎️ ${L('طلبات الترابيزات', 'Table orders')}</h1>${qrBrSel()}<button class="btn g s" id="qSnd">🔔</button></div><div id="qoBody"><div class="card">…</div></div>`;
  $('#qB').onchange = e => { qrBr = e.target.value; pageOrdersDesk(); };
  $('#qSnd').onclick = e => { qoSound = !qoSound; e.target.textContent = qoSound ? '🔔' : '🔕'; if (qoSound) qoBeep(1); };
  qoLoop('orders', 'qr_desk', renderDesk);
}
function renderDesk(d) {
  const S = QO_ST(), os = d.orders || [], by = id => os.filter(o => o.status === id);
  const pend = by('pending'), open = os.filter(o => ['confirmed', 'received', 'preparing', 'ready', 'served'].includes(o.status)), done = os.filter(o => ['paid', 'rejected', 'cancelled'].includes(o.status)).reverse();
  const tables = {}; open.forEach(o => (tables[o.table_id] = tables[o.table_id] || []).push(o));
  const calls = d.calls || [];
  $('#qoBody').innerHTML = `${calls.length ? `<div class="card" style="border:2px solid #e8a317;margin-bottom:12px"><b>🔔 ${L('زباين بيطلبوا', 'Customers asking')}</b>${calls.map(c => `<div class="bar" style="margin:6px 0 0"><span style="flex:1">${c.kind === 'bill' ? '🧾 ' + L('عايز الحساب', 'Wants the bill') : '🙋 ' + L('بينادي الويتر', 'Calling waiter')} — ${L('ترابيزة', 'Table')} <b>${esc(c.table_label || c.table_number)}</b> · <span data-age="${c.age_s}">${qoAge(c.age_s)}</span></span><button class="btn s g" data-cd="${c.id}">✔ ${L('تم', 'Done')}</button></div>`).join('')}</div>` : ''}
    <div class="grid" style="margin-bottom:12px">${tile(L('مستني تأكيدك', 'Awaiting you'), pend.length, pend.length ? 'var(--bad)' : '')}${tile(L('في المطبخ', 'In kitchen'), os.filter(o => ['confirmed', 'received', 'preparing'].includes(o.status)).length)}${tile(L('جاهز للتقديم', 'Ready'), by('ready').length, by('ready').length ? 'var(--ok)' : '')}${tile(L('ترابيزات مفتوحة', 'Open tables'), Object.keys(tables).length)}</div>
    <div class="kb"><div class="kcol"><h3>⏳ ${L('بانتظار التأكيد', 'Awaiting confirmation')} <span class="tag demo">${pend.length}</span></h3>${pend.map(o => `<div class="ko a"><div class="hd">${qoTitle(o)}<span class="tm" data-age="${o.age_s}">${qoAge(o.age_s)}</span></div>${qoLines(o)}${o.note ? `<div class="nt">📝 ${esc(o.note)}</div>` : ''}<div class="hd" style="margin-top:6px"><span>${L('الإجمالي', 'Total')}</span><b>${money(o.subtotal)}</b></div>
        <div class="bar" style="margin:8px 0 0"><button class="btn" style="flex:2" data-cf="${o.id}">✅ ${L('تأكيد وإرسال للمطبخ', 'Confirm & send to kitchen')}</button><button class="btn g" style="flex:1" data-rj="${o.id}">✖ ${L('رفض', 'Reject')}</button></div></div>`).join('') || `<div style="color:var(--mu);padding:14px">${L('مفيش طلبات مستنية 👌', 'Nothing waiting 👌')}</div>`}</div>
      <div class="kcol" style="grid-column:span 2"><h3>🍽️ ${L('الترابيزات المفتوحة', 'Open tables')} <span class="tag demo">${Object.keys(tables).length}</span></h3>${Object.values(tables).map(list => { const o0 = list[0], tot = list.reduce((s, o) => s + Number(o.subtotal), 0), claim = list.find(o => o.pay_claim_method);
        return `<div class="ko"><div class="hd"><span>${L('ترابيزة', 'Table')} <b>${esc(o0.table_label || o0.table_number)}</b></span><b>${money(tot)}</b></div>
          ${claim ? `<div class="tag demo" style="margin-bottom:6px;display:block">💳 ${L('الزبون بلّغ إنه دفع', 'Customer says paid')}: ${esc(payLbl(claim.pay_claim_method))}${claim.pay_claim_ref ? ' · ' + esc(claim.pay_claim_ref) : ''} — ${L('اتأكد قبل التحصيل', 'verify before settling')}</div>` : ''}
          ${list.map(o => `<div style="border-top:1px dashed var(--bd);padding:6px 0"><div class="hd"><span>#${o.day_no} <span class="tag ${o.status === 'ready' ? '' : 'demo'}">${S[o.status]}</span></span>${o.status === 'ready' ? `<button class="btn s" data-sv="${o.id}">🍽️ ${L('اتقدّم', 'Served')}</button>` : o.status === 'confirmed' || o.status === 'received' || o.status === 'preparing' ? `<button class="btn s g" data-rj="${o.id}">✖</button>` : ''}</div>${qoLines(o)}</div>`).join('')}
          <button class="btn" style="width:100%;margin-top:6px" data-st="${list.map(o => o.id).join(',')}" data-tb="${o0.table_id}">💳 ${L('تحصيل الحساب', 'Settle the bill')}</button></div>`; }).join('') || `<div style="color:var(--mu);padding:14px">${L('مفيش ترابيزات مفتوحة', 'No open tables')}</div>`}</div></div>
    <div class="card tw" style="margin-top:12px"><div class="bar" style="margin:0"><b style="flex:1">${L('آخر العمليات (90 دقيقة)', 'Recent (90 min)')}</b></div><table><tbody>${done.slice(0, 15).map(o => `<tr><td>#${o.day_no}</td><td>${L('ترابيزة', 'Table')} ${esc(o.table_label || o.table_number)}</td><td><span class="tag ${o.status === 'paid' ? '' : 'off'}">${S[o.status]}</span></td><td>${money(o.subtotal)}</td><td>${esc(o.status === 'rejected' ? (o.reject_reason || '') : o.status === 'cancelled' ? (o.reject_reason === 'customer' ? L('الزبون ألغى', 'Customer cancelled') : L('انتهت المهلة', 'Expired')) : '')}</td></tr>`).join('') || `<tr><td>${t('no_data')}</td></tr>`}</tbody></table></div>`;
  const body = $('#qoBody');
  body.querySelectorAll('[data-cf]').forEach(b => b.onclick = async () => { b.disabled = true; const x = await frpc('qr_confirm', {p_id: b.dataset.cf}, L('اتأكد وراح المطبخ ✅', 'Confirmed ✅')); if (x.error) b.disabled = false; qoNow(); });
  body.querySelectorAll('[data-rj]').forEach(b => b.onclick = () => qoReject(b.dataset.rj, [L('الصنف خلص', 'Item sold out'), L('المطبخ زحمة جدًا', 'Kitchen too busy'), L('الطلب مش واضح', 'Order unclear'), L('طلب مكرر', 'Duplicate order'), L('الترابيزة غلط', 'Wrong table')], () => { qoNow(); }));
  body.querySelectorAll('[data-sv]').forEach(b => b.onclick = async () => { await frpc('qr_advance', {p_id: b.dataset.sv, p_to: 'served'}, L('اتقدّم ✔', 'Served ✔')); qoNow(); });
  body.querySelectorAll('[data-cd]').forEach(b => b.onclick = async () => { await frpc('qr_call_done', {p_id: b.dataset.cd}, t('saved')); qoNow(); });
  body.querySelectorAll('[data-st]').forEach(b => b.onclick = () => settleModal(b.dataset.st.split(','), os));
}
function settleModal(ids, os) {
  const all = os.filter(o => o.table_id === (os.find(x => x.id === ids[0]) || {}).table_id && ['confirmed', 'received', 'preparing', 'ready', 'served'].includes(o.status));
  const claim = all.find(o => o.pay_claim_method), first = claim ? claim.pay_claim_method : 'cash', canDisc = has('sales.discount');
  const o = fModal(L('تحصيل حساب الترابيزة', 'Settle table bill'), `<div id="sOrd">${all.map(x => `<label style="display:flex;gap:8px;padding:5px 0"><input type="checkbox" data-o="${x.id}" data-v="${x.subtotal}" checked> #${x.day_no} — ${(x.lines || []).map(l => esc(lang === 'ar' ? l.name_ar : (l.name_en || l.name_ar)) + '×' + l.qty).join('، ')} <b style="margin-inline-start:auto">${money(x.subtotal)}</b></label>`).join('')}</div>
    <div class="pay" style="flex-wrap:wrap;margin:8px 0">${PAYM.map(([k, i, a, e]) => `<label style="min-width:30%"><input type="radio" name="sm" value="${k}" ${first === k ? 'checked' : ''}><span>${i} ${lang === 'ar' ? a : e}</span></label>`).join('')}</div>
    <div class="fl" id="sRw"><label>${L('رقم العملية / المرجع', 'Reference')}</label><input id="sRf" value="${esc(claim ? (claim.pay_claim_ref || '') : '')}"></div>
    <div class="fl" id="sCw"><label>${L('المبلغ المستلم (كاش)', 'Cash received')}</label><input id="sCs" type="number" min="0" step="any"><small id="sCh"></small></div>
    ${canDisc ? `<div class="fl"><label>${L('خصم', 'Discount')}</label><input id="sDs" type="number" min="0" step="any" value="0"></div><div class="fl"><label>${L('سبب الخصم', 'Discount reason')}</label><input id="sDr"></div>` : ''}
    <div class="kv"><span>${L('الإجمالي المطلوب', 'Total due')}</span><b id="sTt"></b></div>`, async m => {
    const sel = [...m.querySelectorAll('[data-o]')].filter(c => c.checked).map(c => c.dataset.o); if (!sel.length) { toast(L('اختار طلب', 'Choose an order'), true); return false; }
    const meth = m.querySelector('[name=sm]:checked').value, disc = canDisc ? Number(fv(m, 'sDs') || 0) : 0;
    const x = await frpc('qr_settle', {p_ids: sel, p_method: meth, p_ref: ['instapay', 'wallet', 'fawry'].includes(meth) ? fv(m, 'sRf') : null, p_cash: meth === 'cash' && fv(m, 'sCs') ? Number(fv(m, 'sCs')) : null, p_discount: disc, p_reason: canDisc ? fv(m, 'sDr') : null}, L('تم التحصيل وتسجيل الفاتورة ✅', 'Settled ✅'));
    if (x.error) return false; qoNow(); return true; }, L('تحصيل', 'Settle'));
  const calc = () => { const sub = [...o.querySelectorAll('[data-o]')].filter(c => c.checked).reduce((s, c) => s + Number(c.dataset.v), 0), disc = o.querySelector('#sDs') ? Number(fv(o, 'sDs') || 0) : 0, tot = Math.max(0, sub - disc), m = o.querySelector('[name=sm]:checked').value;
    o.querySelector('#sTt').textContent = money(tot); o.querySelector('#sRw').style.display = ['instapay', 'wallet', 'fawry'].includes(m) ? '' : 'none'; o.querySelector('#sCw').style.display = m === 'cash' ? '' : 'none';
    const c = Number(fv(o, 'sCs') || 0); o.querySelector('#sCh').textContent = m === 'cash' && c ? L('الباقي للزبون: ', 'Change: ') + money(Math.max(0, c - tot)) : ''; };
  o.addEventListener('input', calc); o.addEventListener('change', calc); calc();
}

/* ===================== شاشة المطبخ ===================== */
async function pageKitchen() {
  qrBranchPick(); qoSound = true;
  $('#content').innerHTML = `<div class="bar"><h1>👨‍🍳 ${L('شاشة المطبخ', 'Kitchen display')}</h1>${qrBrSel()}<button class="btn g s" id="kSnd">🔔</button><button class="btn g s" id="kBig">🔍 ${L('خط كبير', 'Large')}</button><button class="btn g s" id="kOff">🚫 ${L('أصناف نفدت', 'Sold out')}</button><button class="btn g s" id="kFs">⛶</button></div><div id="qoBody" class="${qoBig ? 'big' : ''}"><div class="card">…</div></div>`;
  $('#qB').onchange = e => { qrBr = e.target.value; pageKitchen(); };
  $('#kSnd').onclick = e => { qoSound = !qoSound; e.target.textContent = qoSound ? '🔔' : '🔕'; if (qoSound) qoBeep(1); };
  $('#kBig').onclick = () => { qoBig = !qoBig; $('#qoBody').classList.toggle('big', qoBig); };
  $('#kFs').onclick = () => { const el = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen(); };
  $('#kOff').onclick = () => offModal();
  qoLoop('kitchen', 'qr_kitchen', renderKitchen);
}
function renderKitchen(d) {
  const S = QO_ST(), os = d.orders || [], by = s => os.filter(o => o.status === s);
  const sinceConf = o => o.age_s - (o.confirmed_at ? (Date.parse(o.confirmed_at) - Date.parse(o.created_at)) / 1000 : 0);
  const next = {confirmed: ['received', L('✅ استلمت', '✅ Received')], received: ['preparing', L('🔥 ابدأ التحضير', '🔥 Start')], preparing: ['ready', L('✔ تم الإنجاز', '✔ Done')], ready: ['served', L('🍽️ اتقدّم', '🍽️ Served')]};
  const card = o => { const a = sinceConf(o); return `<div class="ko g" data-ageclass="${a}"><div class="hd">${qoTitle(o)}<span class="tm" data-age="${a}">${qoAge(a)}</span></div>${qoLines(o)}${o.note ? `<div class="nt">📝 ${esc(o.note)}</div>` : ''}
    <div class="bar" style="margin:8px 0 0">${next[o.status] ? `<button class="btn" style="flex:3" data-adv="${o.id}" data-to="${next[o.status][0]}">${next[o.status][1]}</button>` : ''}${['confirmed', 'received', 'preparing'].includes(o.status) ? `<button class="btn g s" data-rj="${o.id}" title="${L('رفض', 'Reject')}">✖</button>` : ''}${o.status !== 'confirmed' ? `<button class="btn g s" data-bk="${o.id}" title="${L('رجوع خطوة', 'Back')}">↩</button>` : ''}</div></div>`; };
  const col = (s, ic) => `<div class="kcol"><h3>${ic} ${S[s]} <span class="tag demo">${by(s).length}</span></h3>${by(s).map(card).join('') || `<div style="color:var(--mu);padding:10px">—</div>`}</div>`;
  const prep = {}; os.filter(o => ['confirmed', 'received', 'preparing'].includes(o.status)).forEach(o => (o.lines || []).forEach(l => { const k = lang === 'ar' ? l.name_ar : (l.name_en || l.name_ar); prep[k] = (prep[k] || 0) + l.qty; }));
  const recent = os.filter(o => ['served', 'paid', 'rejected'].includes(o.status));
  $('#qoBody').innerHTML = `${Object.keys(prep).length ? `<div class="card" style="margin-bottom:12px"><b>📋 ${L('ملخص التحضير (كل الطلبات الجارية)', 'Prep summary (all active orders)')}</b><div class="pillw" style="margin-top:6px">${Object.entries(prep).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<span class="tag demo" style="font-size:14px;padding:5px 12px">${esc(k)} × <b>${v}</b></span>`).join('')}</div></div>` : ''}
    ${(d.off || []).length ? `<div class="card" style="margin-bottom:12px;border:1px solid var(--bad)">🚫 ${L('نفدت (مخفية عن الزباين): ', 'Sold out (hidden from customers): ')}${(d.off || []).map(x => `<span class="tag off">${esc(lang === 'ar' ? x.name_ar : (x.name_en || x.name_ar))}</span>`).join(' ')}</div>` : ''}
    <div class="kb" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">${col('confirmed', '🆕')}${col('received', '👀')}${col('preparing', '🔥')}${col('ready', '✅')}</div>
    ${recent.length ? `<div class="card" style="margin-top:12px"><b>${L('آخر 20 دقيقة', 'Last 20 min')}</b><div class="pillw">${recent.map(o => `<span class="tag ${o.status === 'rejected' ? 'off' : ''}">#${o.day_no} · ${esc(o.table_label || o.table_number)} · ${S[o.status]}${o.status === 'rejected' ? ': ' + esc(o.reject_reason || '') : ''}</span>`).join('')}</div></div>` : ''}`;
  const body = $('#qoBody');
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
  const tabs = [['tables', '🪑', L('الترابيزات و QR', 'Tables & QR')], ['menu', '🍽️', L('المنيو والأسعار', 'Menu & prices')], ['set', '⚙️', L('الإعدادات والدفع', 'Settings & payments')], ['mon', '📈', L('المراقبة', 'Monitoring')]];
  $('#content').innerHTML = `<div class="bar"><h1>📱 ${L('منيو QR', 'QR menu')}</h1>${qrBrSel()}</div>${tabsHtml(tabs, qrTab)}<div id="qBody"><div class="card">…</div></div>`;
  $('#qB').onchange = e => { qrBr = e.target.value; pageQR(); };
  document.querySelectorAll('[data-ft]').forEach(b => b.onclick = () => { qrTab = b.dataset.ft; pageQR(); });
  const body = $('#qBody');
  if (qrTab === 'tables') {
    const tb = await fget('qr_tables_list', {p_branch: qrBr}); if (!tb) return;
    body.innerHTML = `<div class="card"><div class="bar" style="margin:0"><span style="flex:1">${L('كل ترابيزة ليها كود سري خاص بيها في الـQR. لو QR اتسرّب غيّر الكود وطبعه من جديد.', 'Each table has its own secret code. If a QR leaks, regenerate its code and reprint.')}</span><input id="qN" type="number" min="1" max="100" value="5" style="max-width:80px"><button class="btn" id="qAdd">+ ${L('إضافة ترابيزات', 'Add tables')}</button>${tb.length ? `<button class="btn g" id="qPr">🖨️ ${L('طباعة كل الـQR', 'Print all QR')}</button>` : ''}</div></div>
      <div class="card tw" style="margin-top:12px"><table><thead><tr><th>#</th><th>${L('الاسم (اختياري)', 'Label')}</th><th>${L('الحالة', 'Status')}</th><th>${L('طلبات', 'Orders')}</th><th></th></tr></thead><tbody>${tb.map(x => `<tr><td><b>${x.number}</b></td><td>${esc(x.label || '')}</td><td>${x.is_active ? `<span class="tag">${L('شغّالة', 'Active')}</span>` : `<span class="tag off">${L('معطّلة', 'Disabled')}</span>`}${x.open ? ` <span class="tag demo">${x.open} ${L('مفتوح', 'open')}</span>` : ''}</td><td>${x.orders}</td>
        <td style="white-space:nowrap"><button class="btn s" data-q="${x.id}">QR</button> <button class="btn s g" data-e="${x.id}">✎</button> <button class="btn s g" data-rg="${x.id}" title="${L('تغيير الكود', 'New code')}">🔄</button> <button class="btn s g" data-d="${x.id}">🗑</button></td></tr>`).join('') || `<tr><td colspan="5">${L('لسه مفيش ترابيزات. ضيف أول مجموعة.', 'No tables yet. Add some.')}</td></tr>`}</tbody></table></div>`;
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
      <div class="fl"><label>${L('رسالة الترحيب (عربي)', 'Welcome (Arabic)')}</label><input id="sWa" maxlength="300" value="${esc(s.welcome_ar || '')}"></div><div class="fl"><label>${L('رسالة الترحيب (إنجليزي)', 'Welcome (English)')}</label><input id="sWe" maxlength="300" value="${esc(s.welcome_en || '')}"></div></div>
      <h3 style="margin:14px 0 6px">${L('وسائل الدفع اللي بتظهر للزبون', 'Payment methods shown to customers')}</h3><div id="sPay">${pay.map(row).join('')}</div><button class="btn g" id="sAdd">+ ${L('إضافة وسيلة دفع', 'Add method')}</button>
      <p style="color:var(--mu)">${L('لينك إنستا باي: افتح تطبيق إنستا باي ← اعمل «رابط دفع / Payment link» أو انسخ لينك حسابك. المحفظة: اكتب الرقم أو tel:رقمك. لينكات https بس هي اللي بتتفتح بزر، والباقي بيتنسخ. الدفع مش بيتأكد تلقائيًا؛ الكاشير هو اللي بيأكده.', 'Paste your InstaPay payment link or wallet number. Only https links become buttons; others are copyable. Payment is never auto-confirmed — the cashier confirms it.')}</p>
      <button class="btn" id="sSv">💾 ${t('save')}</button>`;
    let list = pay.map(p => ({...p}));
    const readRows = () => [...body.querySelectorAll('[data-pr]')].map(r => Object.fromEntries([...r.querySelectorAll('[data-k]')].map(e => [e.dataset.k, e.value])));
    $('#sAdd').onclick = () => { list = readRows(); list.push({kind: 'instapay', label: '', value: '', note: ''}); $('#sPay').innerHTML = list.map(row).join(''); wireDel(); };
    const wireDel = () => body.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { list = readRows(); list.splice(Number(b.dataset.del), 1); $('#sPay').innerHTML = list.map(row).join(''); wireDel(); }); wireDel();
    $('#sSv').onclick = async () => { const r = await frpc('qr_settings_save', {p: {enabled: $('#sE').checked, accept_orders: $('#sA').checked, max_pending: Number($('#sM').value || 3), welcome_ar: $('#sWa').value, welcome_en: $('#sWe').value, payments: readRows().filter(p => p.value.trim())}}); if (!r.error) pageQR(); };
  } else {
    const d = perDates(qrPer); const m = await fget('qr_monitor', {p_branch: qrBr, p_from: d.from, p_to: d.to}); if (!m) return;
    const k = m.kpi || {}, n = m.now || {}, sec = v => v == null ? '—' : qoAge(v), bad = 'var(--bad)';
    body.innerHTML = `<div class="bar">${periodSel(qrPer, 'qp')}${exportBtns('qmx')}</div>
      <div class="grid">${tile(L('مستني تأكيد الآن', 'Pending now'), nf(n.pending), n.pending ? bad : '')}${tile(L('أقدم طلب مستني', 'Oldest pending'), sec(n.oldest_pending_s), n.oldest_pending_s > 180 ? bad : '')}${tile(L('في المطبخ الآن', 'In kitchen now'), nf(n.kitchen))}${tile(L('نداءات مفتوحة', 'Open calls'), nf(n.open_calls), n.open_calls ? bad : '')}</div><div style="height:12px"></div>
      <div class="grid">${tile(L('طلبات الفترة', 'Orders'), nf(k.orders))}${tile(L('اتدفعت', 'Paid'), nf(k.paid))}${tile(L('قيمة المدفوع', 'Paid value'), money(k.value))}${tile(L('متوسط الطلب', 'Avg order'), money(k.avg_value))}${tile(L('مرفوضة', 'Rejected'), nf(k.rejected), k.rejected ? bad : '')}${tile(L('ملغية', 'Cancelled'), nf(k.cancelled))}
        ${tile(L('متوسط زمن التأكيد', 'Avg confirm time'), sec(k.avg_confirm_s), k.avg_confirm_s > 120 ? bad : '')}${tile(L('متوسط زمن التحضير', 'Avg prep time'), sec(k.avg_prep_s))}${tile(L('من الطلب للتقديم', 'Order → served'), sec(k.avg_total_s))}</div><div style="height:12px"></div>
      ${typeof anLine === 'function' ? `<div class="grid">${anHBars(L('الطلبات حسب الترابيزة', 'Orders by table'), (m.by_table || []).slice(0, 10).map(x => ({l: L('ترابيزة ', 'Table ') + x.table, v: fNum(x.orders)})), {count: 1})}${anHBars(L('نشاط الموظفين (عمليات)', 'Staff actions'), (m.by_staff || []).map(x => ({l: x.name, v: fNum(x.actions)})), {count: 1})}</div>${anHBars(L('الطلبات حسب الساعة', 'Orders by hour'), (m.by_hour || []).map(x => ({l: x.hour + ':00', v: fNum(x.orders)})), {count: 1})}${(m.reasons || []).length ? anDonut(L('أسباب الرفض', 'Reject reasons'), (m.reasons || []).map(x => ({l: x.reason, v: fNum(x.count)})), {count: 1}) : ''}` : ''}
      <div class="card tw"><b>${L('أكتر الأصناف طلبًا من الـQR', 'Top items via QR')}</b><table><tbody>${(m.top_items || []).map(x => `<tr><td>${esc(x.name)}</td><td>${x.qty}</td></tr>`).join('') || `<tr><td>${t('no_data')}</td></tr>`}</tbody></table></div>`;
    bindPer(qrPer, 'qp', pageQR); if (typeof anTipInit === 'function') anTipInit();
    bindExport('qmx', () => ({name: 'qr-monitor', title: L('مراقبة طلبات QR', 'QR orders monitoring') + ' ' + d.from + ' → ' + d.to, head: [L('البند', 'Item'), L('القيمة', 'Value')], rows: [[L('طلبات', 'Orders'), k.orders], [L('مدفوعة', 'Paid'), k.paid], [L('مرفوضة', 'Rejected'), k.rejected], [L('قيمة المدفوع', 'Paid value'), fNum(k.value)], [L('متوسط زمن التأكيد (ث)', 'Avg confirm (s)'), k.avg_confirm_s || 0], [L('متوسط زمن التحضير (ث)', 'Avg prep (s)'), k.avg_prep_s || 0], ...(m.reasons || []).map(x => [L('رفض: ', 'Rejected: ') + x.reason, x.count])]}));
  }
}
function qrShow(x) {
  const url = qrLink(x.code), o = openModal(`<h3>${L('ترابيزة', 'Table')} ${x.number}${x.label ? ' — ' + esc(x.label) : ''}</h3><div style="text-align:center"><div class="qrbox">${QR.svg(url, {margin: 2})}</div><p style="direction:ltr;word-break:break-all;font-size:12px;color:var(--mu)">${esc(url)}</p></div>
    <div class="bar"><button class="btn g" id="qC">${L('نسخ اللينك', 'Copy link')}</button><button class="btn g" id="qO">${L('فتح المنيو', 'Open menu')}</button><button class="btn" id="qP">🖨️ ${L('طباعة', 'Print')}</button><button class="btn g" id="qX">${t('cancel')}</button></div>`);
  o.querySelector('#qX').onclick = () => o.remove(); o.querySelector('#qO').onclick = () => window.open(url, '_blank', 'noopener');
  o.querySelector('#qC').onclick = async () => { try { await navigator.clipboard.writeText(url); toast(L('اتنسخ', 'Copied')); } catch (e) { toast(url); } };
  o.querySelector('#qP').onclick = () => qrPrint([x]);
}
function qrPrint(list) {
  const br = nm(myBrs().find(b => b.id === qrBr) || {}) || '', w = window.open('', '_blank'); if (!w) return toast(L('اسمح بالنوافذ المنبثقة للطباعة', 'Allow popups to print'), true);
  w.document.write(`<!doctype html><html dir="rtl"><head><meta charset="utf-8"><title>QR</title><style>body{font-family:system-ui,Tahoma,sans-serif;margin:0}.g{display:grid;grid-template-columns:repeat(2,1fr);gap:0}.c{border:1px dashed #999;padding:18px;text-align:center;page-break-inside:avoid;height:48vh;display:flex;flex-direction:column;align-items:center;justify-content:center}.c h2{margin:0;font-size:22px}.c .n{font-size:64px;font-weight:800;line-height:1}.c svg{width:230px;height:230px;margin:10px 0}.c p{margin:2px;font-size:15px}.c small{font-size:9px;color:#777;direction:ltr;word-break:break-all}@media print{.c{height:48vh}}</style></head><body><div class="g">${list.map(x => `<div class="c"><h2>${esc(br)}</h2><div class="n">${x.number}</div>${x.label ? `<p>${esc(x.label)}</p>` : ''}${QR.svg(qrLink(x.code), {margin: 1})}<p><b>امسح الكود واطلب من موبايلك</b></p><p>Scan to view the menu & order</p><small>${esc(qrLink(x.code))}</small></div>`).join('')}</div><script>setTimeout(()=>print(),400)<\/script></body></html>`); w.document.close();
}
