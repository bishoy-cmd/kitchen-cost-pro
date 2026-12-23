/* المرحلة 14 | إمضاء PIN + إذن صرف المطبخ المركزي + دفتر التسليم + كوبونات وولاء + تنبيهات ذكية */
OERR.push(
  ['PIN must be 4 to 6 digits', 'الرقم السري لازم 4 إلى 6 أرقام', 'PIN must be 4 to 6 digits'],
  ['Transfers must be signed with your PIN', 'التحويل لازم يتمضي بالرقم السري من شاشة التحويلات', 'Transfers must be signed with your PIN'],
  ['Discount exceeds the allowed promotion', 'الخصم أكبر من العرض المسموح', 'Discount exceeds the allowed promotion'],
  ['Not enough loyalty points', 'نقاط العميل مش كفاية', 'Not enough loyalty points'],
  ['Invalid period', 'الفترة غير صحيحة', 'Invalid period'], ['Invalid list', 'القائمة غير صحيحة', 'Invalid list'],
  ['Nothing to save', 'اكتب أي ملاحظة الأول', 'Nothing to save']
);
const COUPON_ERR = {COUPON_INVALID: ['الكود غير صحيح', 'Invalid code'], COUPON_EXPIRED: ['الكوبون منتهي أو لسه ما بدأش', 'Coupon expired'], COUPON_BRANCH: ['الكوبون مش لهذا الفرع', 'Not for this branch'],
  COUPON_MIN: ['الفاتورة أقل من الحد الأدنى للكوبون', 'Below minimum total'], COUPON_USED_UP: ['الكوبون خلّص عدد استخداماته', 'Coupon used up'],
  COUPON_PHONE: ['الكوبون ده محتاج رقم موبايل الزبون', 'Customer phone required'], COUPON_CUSTOMER: ['الزبون ده استخدم الكوبون قبل كده', 'Customer already used it']};
const cpErr = c => { const x = COUPON_ERR[c]; return x ? (lang === 'ar' ? x[0] : x[1]) : String(c); };
const P14 = (m, a) => sb.rpc(m, a || {}).then(r => { if (r.error) { toast(oErr(r.error.message), true); return null; } return r.data; });
const dayStr = d => lcl(d || new Date());

/* ---------- الرقم السري (PIN) ---------- */
function askPin(title){
  return new Promise(res => {
    const o = openModal(`<h3>🔐 ${title || L('اكتب رقمك السري للإمضاء', 'Enter your PIN to sign')}</h3>
      <div class="fl"><input id="pnV" type="password" inputmode="numeric" maxlength="6" autocomplete="off" style="font-size:24px;text-align:center;letter-spacing:8px"></div>
      <div class="bar"><button class="btn" id="pnOk">✅ ${L('إمضاء', 'Sign')}</button><button class="btn g" id="pnX">${t('cancel')}</button></div>`);
    let done = false; const fin = v => { if (done) return; done = true; o.remove(); res(v); };
    const inp = o.querySelector('#pnV'); inp.focus();
    o.querySelector('#pnOk').onclick = () => /^\d{4,6}$/.test(inp.value) ? fin(inp.value) : toast(L('الرقم السري 4 إلى 6 أرقام', 'PIN is 4-6 digits'), true);
    inp.onkeydown = e => { if (e.key === 'Enter') o.querySelector('#pnOk').click(); };
    o.querySelector('#pnX').onclick = () => fin(null);
    new MutationObserver(() => { if (!document.body.contains(o)) fin(null); }).observe(document.body, {childList: true});
  });
}
async function pinSetup(){
  const has0 = await sb.rpc('pin_status'); const exists = !!has0.data;
  return new Promise(res => {
    const o = openModal(`<h3>🔐 ${exists ? L('تغيير الرقم السري', 'Change PIN') : L('إنشاء رقمك السري', 'Create your PIN')}</h3>
      <p style="color:var(--mu);font-size:13px">${L('رقم من 4 إلى 6 أرقام. هو إمضاءك على الاستلام والتسليم، متقولوش لحد.', '4-6 digits. It is your signature - never share it.')}</p>
      ${exists ? `<div class="fl"><label>${L('الرقم الحالي', 'Current PIN')}</label><input id="pO" type="password" inputmode="numeric" maxlength="6"></div>` : ''}
      <div class="fl"><label>${L('الرقم الجديد', 'New PIN')}</label><input id="pN" type="password" inputmode="numeric" maxlength="6"></div>
      <div class="fl"><label>${L('كرره', 'Repeat')}</label><input id="pR" type="password" inputmode="numeric" maxlength="6"></div>
      <div class="bar"><button class="btn" id="pS">${t('save')}</button><button class="btn g" id="pX">${t('cancel')}</button></div>`);
    let done = false; const fin = v => { if (!done) { done = true; o.remove(); res(v); } };
    o.querySelector('#pX').onclick = () => fin(false);
    o.querySelector('#pS').onclick = async () => {
      const n = o.querySelector('#pN').value;
      if (!/^\d{4,6}$/.test(n)) return toast(L('الرقم السري 4 إلى 6 أرقام', 'PIN is 4-6 digits'), true);
      if (n !== o.querySelector('#pR').value) return toast(L('الرقمين مش متطابقين', 'PINs do not match'), true);
      const {data, error} = await sb.rpc('pin_set', {p_pin: n, p_old: exists ? o.querySelector('#pO').value : null});
      if (error) return toast(oErr(error.message), true);
      if (data && data.ok === false) return toast(pinMsg(data.error), true);
      toast(L('تم حفظ رقمك السري', 'PIN saved')); fin(true);
    };
  });
}
const pinMsg = e => ({PIN_WRONG: L('الرقم السري غلط', 'Wrong PIN'), PIN_LOCKED: L('اتقفل مؤقتًا بسبب محاولات غلط، جرّب بعد 10 دقايق', 'Locked for 10 minutes'),
  PIN_NOT_SET: L('لازم تعمل رقم سري الأول', 'Set a PIN first'), SAME_PERSON: L('المستلم لازم يكون شخص غير اللي صرف', 'The receiver must be a different person than the sender')}[e] || String(e));
function askReason(flags){
  return new Promise(res => {
    const nmOf = id => { const it = TRITEMS.find(i => i.id === id); return it ? nm(it) : ''; };
    const o = openModal(`<h3>⚠️ ${L('بنود خارج الاتفاق', 'Items outside the agreement')}</h3>
      <ul>${(flags || []).map(f => `<li>${esc(nmOf(f.item_id) || f.item_id)} — ${f.type === 'over_limit' ? L('أكتر من الحد اليومي المتفق عليه', 'over the daily limit') : L('مش في قائمة المتفق عليه', 'not on the agreed list')}</li>`).join('')}</ul>
      <div class="fl"><label>${L('اكتب السبب (هيتسجّل وهيظهر للإدارة)', 'Reason (logged and shown to management)')} *</label><textarea id="rsV" rows="3"></textarea></div>
      <div class="bar"><button class="btn" id="rsOk">${L('متابعة', 'Continue')}</button><button class="btn g" id="rsX">${t('cancel')}</button></div>`);
    let done = false; const fin = v => { if (!done) { done = true; o.remove(); res(v); } };
    o.querySelector('#rsOk').onclick = () => { const v = o.querySelector('#rsV').value.trim(); v.length >= 3 ? fin(v) : toast(L('اكتب السبب', 'Enter a reason'), true); };
    o.querySelector('#rsX').onclick = () => fin(null);
  });
}
/* ينفّذ RPC ممضي بالـ PIN ويعالج كل الحالات (PIN مش موجود/غلط/سبب مطلوب) */
async function signedCall(name, build){
  let pin = null, reason = null;
  for (let n = 0; n < 8; n++) {
    if (pin === null) { pin = await askPin(); if (pin === null) return null; }
    const {data, error} = await sb.rpc(name, build(pin, reason));
    if (error) { toast(oErr(error.message), true); return null; }
    if (data && data.ok === false) {
      if (data.error === 'PIN_NOT_SET') { if (!(await pinSetup())) return null; pin = null; continue; }
      if (data.error === 'PIN_WRONG') { toast(pinMsg('PIN_WRONG'), true); pin = null; continue; }
      if (data.error === 'REASON_REQUIRED') { reason = await askReason(data.flags); if (!reason) return null; continue; }
      toast(pinMsg(data.error), true); return null;
    }
    return data || {ok: true};
  }
  return null;
}

/* ---------- إذن الصرف: إرسال/استلام/طباعة ---------- */
async function issueSendSigned(p){
  return signedCall('issue_send', (pin, reason) => ({p_from: p.from, p_to: p.to, p_lines: p.lines, p_notes: p.notes, p_purpose: p.purpose, p_pin: pin, p_reason: reason}));
}
async function issueReceiveSigned(id, recv, note){
  return signedCall('issue_receive', pin => ({p_id: id, p_received: recv, p_note: note, p_pin: pin}));
}
async function issueSlipPrint(id){
  const s = await P14('issue_slip', {p_id: id}); if (!s) return;
  const fd = d => d ? new Date(d).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB') : '—';
  const flagTxt = (s.flags || []).length ? `<div class="s"></div><div class="n">⚠ ${L('خارج الاتفاق', 'Outside agreement')}: ${esc(s.flag_reason || '')}</div>` : '';
  kcpPrint(`<h2>${L('إذن صرف خامات', 'Material issue slip')}</h2><div class="c b">${esc(s.no)}</div>
    <div>${L('من', 'From')}: <b>${esc(s.from_branch || '')} / ${esc(s.from_wh || '')}</b></div><div>${L('إلى', 'To')}: <b>${esc(s.to_branch || '')} / ${esc(s.to_wh || '')}</b></div>
    <div>${L('الغرض (هيتعمل بيها إيه)', 'Purpose')}: <b>${esc(s.purpose || '—')}</b></div><div class="s"></div>
    <table style="width:100%;border-collapse:collapse"><tr><th style="text-align:start">${L('الصنف', 'Item')}</th><th>${L('صُرف', 'Issued')}</th><th>${L('استُلم', 'Received')}</th></tr>
    ${(s.lines || []).map(l => `<tr><td>${esc(lang === 'ar' ? l.name_ar : (l.name_en || l.name_ar))}</td><td style="text-align:center">${nf(l.sent)} ${esc(l.unit || '')}</td><td style="text-align:center">${s.status === 'received' ? nf(l.recv) : '—'}</td></tr>`).join('')}</table>
    ${flagTxt}${s.receive_note ? `<div class="n">📝 ${esc(s.receive_note)}</div>` : ''}<div class="s"></div>
    <div>${L('المسلِّم', 'Issued by')}: <b>${esc(s.sent_by || '')}</b><br>${fd(s.sent_at)}<br>${L('إمضاء', 'Signature')}: ${s.sent_sig ? '✔ ' + esc(String(s.sent_sig).slice(0, 8)) : '—'}</div><div class="s"></div>
    <div>${L('المستلِم', 'Received by')}: <b>${esc(s.recv_by || L('لم يُستلم بعد', 'Not received yet'))}</b><br>${s.recv_at ? fd(s.recv_at) : ''}<br>${L('إمضاء', 'Signature')}: ${s.recv_sig ? '✔ ' + esc(String(s.recv_sig).slice(0, 8)) : '—'}</div><div class="s"></div>
    <div class="c n">${L('توقيع يدوي', 'Handwritten')}: ____________ &nbsp; ____________</div>`, 80);
}
/* قائمة الخامات المتفق عليها لمخزن مستلم */
async function agreementsEditor(items){
  const dest = (await sb.rpc('transfer_targets')).data || [];
  if (!dest.length) return toast(L('مفيش مخازن', 'No warehouses'), true);
  let rows = [], to = dest[0].warehouse_id;
  const o = openModal(`<h3>📜 ${L('الخامات المتفق عليها للمطبخ', 'Agreed materials for the kitchen')}</h3>
    <p style="color:var(--mu);font-size:13px">${L('أي صنف خارج القائمة أو فوق الحد اليومي لازم المسلِّم يكتب سبب، وبيظهر في التنبيهات.', 'Items outside the list or over the daily limit need a written reason and raise an alert.')}</p>
    <div class="fl"><label>${L('المخزن المستلم', 'Receiving warehouse')}</label><select id="agW">${dest.map(x => `<option value="${x.warehouse_id}">${esc(lang === 'ar' ? x.branch_ar : (x.branch_en || x.branch_ar))} / ${esc(lang === 'ar' ? x.name_ar : (x.name_en || x.name_ar))}</option>`).join('')}</select></div>
    <div id="agR"></div><div class="bar"><button class="btn g s" id="agA">+ ${L('صنف', 'Item')}</button></div>
    <div class="bar"><button class="btn" id="agS">${t('save')}</button><button class="btn g" id="agX">${t('cancel')}</button></div>`);
  const draw = () => {
    o.querySelector('#agR').innerHTML = rows.map((r, i) => `<div class="bar" style="margin-bottom:6px"><select data-i="${i}" style="flex:2"><option value="">${L('اختار الصنف', 'Choose item')}</option>${items.filter(x => x.is_active).map(x => `<option value="${x.id}" ${x.id === r.item_id ? 'selected' : ''}>${esc(iNm(x))}</option>`).join('')}</select>
      <input data-q="${i}" type="number" min="0" step="any" placeholder="${L('أقصى كمية/يوم (اختياري)', 'Max/day (optional)')}" value="${esc(r.max_qty_day ?? '')}" style="flex:1"><button class="btn g s" data-r="${i}">✕</button></div>`).join('') || `<p style="color:var(--mu)">${L('مفيش قائمة: أي صرف مسموح', 'No list: any issue allowed')}</p>`;
    o.querySelectorAll('[data-i]').forEach(e => e.onchange = () => rows[e.dataset.i].item_id = e.value);
    o.querySelectorAll('[data-q]').forEach(e => e.oninput = () => rows[e.dataset.q].max_qty_day = e.value === '' ? null : Number(e.value));
    o.querySelectorAll('[data-r]').forEach(e => e.onclick = () => { rows.splice(e.dataset.r, 1); draw(); });
  };
  const load = async () => { to = o.querySelector('#agW').value; const d = await P14('issue_agreements_list', {p_to: to}); rows = d || []; draw(); };
  o.querySelector('#agW').onchange = load; await load();
  o.querySelector('#agA').onclick = () => { rows.push({item_id: '', max_qty_day: null}); draw(); };
  o.querySelector('#agX').onclick = () => o.remove();
  o.querySelector('#agS').onclick = async () => {
    const lines = rows.filter(r => r.item_id).map(r => ({item_id: r.item_id, max_qty_day: r.max_qty_day}));
    const {error} = await sb.rpc('issue_agreements_save', {p_to: to, p_lines: lines});
    if (error) return toast(oErr(error.message), true); toast(t('saved')); o.remove();
  };
}
async function issuePolicyModal(){
  const p = (await sb.rpc('issue_policy_get')).data || {};
  const o = openModal(`<h3>⚙️ ${L('سياسة الإمضاء', 'Signing policy')}</h3>
    <label style="display:flex;gap:8px;margin:8px 0"><input type="checkbox" id="ipS" ${p.require_sign !== false ? 'checked' : ''}> ${L('كل تحويل لازم يتمضي بالرقم السري (من المسلِّم والمستلم)', 'Every transfer must be PIN-signed by both sides')}</label>
    <label style="display:flex;gap:8px;margin:8px 0"><input type="checkbox" id="ipP" ${p.same_person ? 'checked' : ''}> ${L('اسمح لنفس الشخص يسلّم ويستلم (مش مُفضّل)', 'Allow the same person to send and receive (not advised)')}</label>
    <div class="bar"><button class="btn" id="ipOk">${t('save')}</button><button class="btn g" id="ipX">${t('cancel')}</button></div>`);
  o.querySelector('#ipX').onclick = () => o.remove();
  o.querySelector('#ipOk').onclick = async () => { const {error} = await sb.rpc('issue_policy_save', {p: {require_sign: o.querySelector('#ipS').checked, same_person: o.querySelector('#ipP').checked}});
    if (error) return toast(oErr(error.message), true); toast(t('saved')); o.remove(); };
}

/* ---------- دفتر التسليم ---------- */
const HO_GRP = {cashier: ['💳', 'كاشير', 'Cashier'], kitchen: ['👨‍🍳', 'مطبخ', 'Kitchen'], store: ['📦', 'مخزن', 'Store'], manager: ['🧑‍💼', 'إدارة', 'Manager'], other: ['📝', 'أخرى', 'Other']};
const hoGrpOf = () => ({cashier: 'cashier', employee: 'cashier', chef: 'kitchen', storekeeper: 'store', branch_manager: 'manager', operations_manager: 'manager'}[me.role] || 'other');
let hoBr = '';
async function pageHandover(){
  if (!hoBr || !myBrs().some(b => b.id === hoBr)) hoBr = (myBrs()[0] || {}).id || '';
  $('#content').innerHTML = `<div class="bar"><h2 style="margin:0">📝 ${L('دفتر التسليم', 'Handover book')}</h2><span class="sp"></span>
    <select id="hoB">${myBrs().map(b => `<option value="${b.id}" ${b.id === hoBr ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}</select><button class="btn" id="hoNew">+ ${L('اكتب تسليم', 'New handover')}</button></div>
    <div id="hoUp"></div><div id="hoL"><div class="card">…</div></div>`;
  $('#hoB').onchange = e => { hoBr = e.target.value; pageHandover(); };
  $('#hoNew').onclick = () => hoForm();
  const [up, list] = await Promise.all([P14('handover_upcoming', {p_branch: hoBr, p_days: 5}), P14('handover_list', {p_branch: hoBr, p_days: 10})]);
  $('#hoUp').innerHTML = (up || []).length ? `<div class="card" style="border-inline-start:4px solid var(--pri)"><b>📅 ${L('قريب (5 أيام): حفلات وعزومات', 'Coming up (5 days)')}</b>
    ${up.map(e => `<div style="padding:4px 0">${e.src === 'catering' ? '🍽️' : '🎉'} <b>${esc(e.title || '')}</b> — ${esc(e.date || '')} ${esc(e.time || '')}${e.guests ? ' · ' + esc(e.guests) + ' ' + L('فرد', 'guests') : ''}${e.notes ? `<div style="color:var(--mu);font-size:12px">${esc(e.notes)}</div>` : ''}</div>`).join('')}</div>` : '';
  const rows = list || [];
  $('#hoL').innerHTML = rows.length ? rows.map(h => {
    const g = HO_GRP[h.grp] || HO_GRP.other, acked = (h.acks || []).length;
    return `<div class="card"><div class="bar"><b>${g[0]} ${esc(lang === 'ar' ? g[1] : g[2])}</b> · ${esc(h.shift_date)} ${esc(h.shift_name || '')}<span class="sp"></span>
      <small style="color:var(--mu)">✍️ ${esc(h.author_name || '')}</small>
      ${!h.mine && !h.acked_by_me ? `<button class="btn s" data-ack="${h.id}">👍 ${L('استلمت وفهمت', 'Got it')}</button>` : ''}${h.acked_by_me ? `<span class="tag">✓ ${L('قريته', 'Read')}</span>` : ''}
      <button class="btn g s" data-pr="${h.id}">🖨️</button></div>
      ${hoBlock('✅', L('اللي اتعمل', 'Done today'), h.done)}${hoBlock('⏳', L('لسه معلّق', 'Still pending'), h.pending)}${hoBlock('📌', L('تعليمات جديدة', 'New instructions'), h.instructions)}${hoBlock('💬', L('ملاحظات تانية', 'Other'), h.extra)}
      ${(h.events || []).length ? `<div>🎉 ${h.events.map(e => esc((e.title || '') + ' ' + (e.date || '') + ' ' + (e.time || ''))).join(' · ')}</div>` : ''}
      ${acked ? `<div style="color:var(--mu);font-size:12px;margin-top:6px">👀 ${(h.acks || []).map(a => esc(a.name || '')).join('، ')}</div>` : ''}</div>`; }).join('') : `<div class="card" style="color:var(--mu)">${L('مفيش تسليمات لسه', 'No handovers yet')}</div>`;
  document.querySelectorAll('[data-ack]').forEach(b => b.onclick = async () => { const {error} = await sb.rpc('handover_ack', {p_id: b.dataset.ack}); if (error) return toast(oErr(error.message), true); toast(L('تم', 'Done')); pageHandover(); hoBadge(); });
  document.querySelectorAll('[data-pr]').forEach(b => b.onclick = () => hoPrint(rows.find(x => x.id === b.dataset.pr), up || []));
}
const hoBlock = (i, l, v) => v ? `<div style="margin:6px 0"><b>${i} ${l}</b><div style="white-space:pre-wrap">${esc(v)}</div></div>` : '';
function hoForm(){
  let ev = [];
  const o = openModal(`<h3>📝 ${L('تسليم شيفت', 'Shift handover')}</h3>
    <div class="bar"><div class="fl" style="flex:1"><label>${L('القسم', 'Section')}</label><select id="hG">${Object.entries(HO_GRP).map(([k, g]) => `<option value="${k}" ${k === hoGrpOf() ? 'selected' : ''}>${g[0]} ${esc(lang === 'ar' ? g[1] : g[2])}</option>`).join('')}</select></div>
    <div class="fl" style="flex:1"><label>${L('الشيفت', 'Shift')}</label><select id="hS"><option>${L('صباحي', 'Morning')}</option><option>${L('مسائي', 'Evening')}</option><option>${L('ليلي', 'Night')}</option></select></div></div>
    <div class="fl"><label>✅ ${L('عملت إيه النهاردة؟', 'What I did today')}</label><textarea id="hD" rows="3"></textarea></div>
    <div class="fl"><label>⏳ ${L('إيه اللي لسه مخلّصش؟', 'Still pending')}</label><textarea id="hP" rows="2"></textarea></div>
    <div class="fl"><label>📌 ${L('تعليمات جديدة للي جاي', 'New instructions for the next person')}</label><textarea id="hI" rows="2"></textarea></div>
    <div class="fl"><label>💬 ${L('ملاحظات تانية', 'Other notes')}</label><textarea id="hX" rows="2"></textarea></div>
    <div><b>🎉 ${L('حفلات / عزومات جاية', 'Upcoming events')}</b><div id="hE"></div><button class="btn g s" id="hEA">+ ${L('حدث', 'Event')}</button></div>
    <div class="bar" style="margin-top:10px"><button class="btn" id="hOk">${t('save')}</button><button class="btn g" id="hX2">${t('cancel')}</button></div>`);
  const draw = () => { o.querySelector('#hE').innerHTML = ev.map((e, i) => `<div class="bar" style="margin:4px 0"><input data-k="title" data-i="${i}" placeholder="${L('اسم الحدث', 'Title')}" value="${esc(e.title)}" style="flex:2">
    <input type="date" data-k="date" data-i="${i}" value="${esc(e.date)}"><input type="time" data-k="time" data-i="${i}" value="${esc(e.time)}"><input data-k="guests" data-i="${i}" placeholder="${L('عدد', 'Guests')}" value="${esc(e.guests)}" style="width:70px"><button class="btn g s" data-d="${i}">✕</button></div>`).join('');
    o.querySelectorAll('[data-k]').forEach(x => x.oninput = () => ev[x.dataset.i][x.dataset.k] = x.value); o.querySelectorAll('[data-d]').forEach(x => x.onclick = () => { ev.splice(x.dataset.d, 1); draw(); }); };
  o.querySelector('#hEA').onclick = () => { ev.push({title: '', date: dayStr(), time: '', guests: '', type: 'event', notes: ''}); draw(); };
  o.querySelector('#hX2').onclick = () => o.remove();
  o.querySelector('#hOk').onclick = async () => {
    const v = id => o.querySelector(id).value.trim();
    const {error} = await sb.rpc('handover_save', {p_branch: hoBr, p_grp: v('#hG'), p_shift: v('#hS'), p_done: v('#hD'), p_pending: v('#hP'), p_instr: v('#hI'), p_extra: v('#hX'), p_events: ev.filter(e => e.title.trim())});
    if (error) return toast(oErr(error.message), true); toast(L('تم حفظ التسليم', 'Handover saved')); o.remove(); pageHandover();
  };
}
function hoPrint(h, up){
  const g = HO_GRP[h.grp] || HO_GRP.other, br = myBrs().find(b => b.id === hoBr) || {};
  const blk = (l, v) => v ? `<h3>${l}</h3><div style="white-space:pre-wrap">${esc(v)}</div>` : '';
  kcpPrint(`<h2>${L('تسليم شيفت', 'Shift handover')} — ${esc(nm(br))}</h2><div class="c">${g[0]} ${esc(lang === 'ar' ? g[1] : g[2])} · ${esc(h.shift_date)} ${esc(h.shift_name || '')}</div><div class="s"></div>
    ${blk('✅ ' + L('اللي اتعمل', 'Done'), h.done)}${blk('⏳ ' + L('معلّق', 'Pending'), h.pending)}${blk('📌 ' + L('تعليمات جديدة', 'Instructions'), h.instructions)}${blk('💬 ' + L('ملاحظات', 'Notes'), h.extra)}
    ${(h.events || []).length || up.length ? `<h3>🎉 ${L('أحداث قريبة', 'Upcoming')}</h3>${[...(h.events || []), ...up].map(e => `<div>• ${esc(e.title || '')} ${esc(e.date || '')} ${esc(e.time || '')} ${e.guests ? '(' + esc(e.guests) + ')' : ''}</div>`).join('')}` : ''}
    <div class="s"></div><div>${L('سلّم', 'From')}: <b>${esc(h.author_name || '')}</b> ______</div><div style="margin-top:14px">${L('استلم', 'To')}: ____________</div>`, 148);
}
let hoTimer = null;
async function hoBadge(){
  const b = document.querySelector('.nav[data-p=handover]'); if (!b || !has('page.handover')) return;
  const br = (myBrs()[0] || {}).id; if (!br) return;
  const {data} = await sb.rpc('handover_pending', {p_branch: br});
  let s = b.querySelector('.bdg'); if (!data) { if (s) s.remove(); return; }
  if (!s) { s = document.createElement('i'); s.className = 'bdg'; b.appendChild(s); } s.textContent = data;
}

/* ---------- التنبيهات الذكية + اقتراح الشراء + مقارنة الفروع ---------- */
let alTab = 'alerts', alBr = '';
async function pageAlerts(){
  if (!alBr || !myBrs().some(b => b.id === alBr)) alBr = (myBrs()[0] || {}).id || '';
  $('#content').innerHTML = `<div class="bar"><h2 style="margin:0">🔔 ${L('التنبيهات والمتابعة', 'Alerts & insights')}</h2><span class="sp"></span><select id="alB">${myBrs().map(b => `<option value="${b.id}" ${b.id === alBr ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}</select></div>
    ${tabsHtml([['alerts', '🔔', L('تنبيهات', 'Alerts')], ['buy', '🛒', L('اقتراح شراء', 'Purchase suggestions')], ['cmp', '🏬', L('مقارنة الفروع', 'Branch comparison')]], alTab)}<div id="alBody"><div class="card">…</div></div>`;
  $('#alB').onchange = e => { alBr = e.target.value; pageAlerts(); };
  document.querySelectorAll('[data-ft]').forEach(b => b.onclick = () => { alTab = b.dataset.ft; pageAlerts(); });
  const B = $('#alBody');
  if (alTab === 'alerts') {
    const d = await P14('smart_alerts', {p_branch: alBr}); const ic = {high: '🔴', med: '🟠', low: '🟡'};
    B.innerHTML = (d || []).length ? (d).map(a => `<div class="card" style="padding:10px 14px">${ic[a.sev] || '🟡'} <b>${esc(a.title)}</b><div style="color:var(--mu);font-size:13px">${esc(a.detail || '')}</div></div>`).join('') : `<div class="card">✅ ${L('كله تمام: مفيش تنبيهات', 'All clear')}</div>`;
  } else if (alTab === 'buy') {
    const d = await P14('purchase_suggestions', {p_branch: alBr, p_cover: 7}) || [];
    B.innerHTML = `<div class="card"><p style="color:var(--mu);margin-top:0">${L('بناءً على استهلاك آخر 14 يوم لتغطية 7 أيام + الحد الأدنى.', 'Based on the last 14 days, covering 7 days + minimum stock.')}</p><div class="tw"><table><thead><tr><th>${L('الصنف', 'Item')}</th><th>${L('المتاح', 'On hand')}</th><th>${L('استهلاك/يوم', 'Daily')}</th><th>${L('المطلوب', 'Need')}</th><th>${L('تكلفة تقديرية', 'Est. cost')}</th><th>${L('المورد', 'Supplier')}</th></tr></thead><tbody>
      ${d.map(x => `<tr><td>${esc(lang === 'ar' ? x.name_ar : (x.name_en || x.name_ar))}</td><td>${nf(x.on_hand)} ${esc(x.unit || '')}</td><td>${nf(x.daily)}</td><td><b>${nf(x.need)}</b></td><td>${money(x.est_cost)}</td><td>${esc(x.supplier || '—')}</td></tr>`).join('') || `<tr><td colspan="6">${L('مفيش نواقص', 'Nothing needed')}</td></tr>`}</tbody></table></div>
      <p><b>${L('الإجمالي التقديري', 'Estimated total')}: ${money(d.reduce((s, x) => s + Number(x.est_cost || 0), 0))}</b></p></div>`;
  } else {
    const to = dayStr(), fr = dayStr(new Date(Date.now() - 29 * 864e5));
    const d = await P14('branch_compare', {p_from: fr, p_to: to}) || [];
    B.innerHTML = `<div class="card"><p style="color:var(--mu);margin-top:0">${L('آخر 30 يوم', 'Last 30 days')}</p><div class="tw"><table><thead><tr><th>${L('الفرع', 'Branch')}</th><th>${L('المبيعات', 'Sales')}</th><th>${L('الفواتير', 'Invoices')}</th><th>${L('متوسط الفاتورة', 'Avg ticket')}</th><th>${L('خصومات', 'Discounts')}</th><th>${L('تكلفة %', 'Food cost %')}</th><th>${L('مرتجعات', 'Returns')}</th><th>${L('هالك %', 'Waste %')}</th><th>QR</th></tr></thead><tbody>
      ${d.map(x => `<tr><td>${esc(lang === 'ar' ? x.name_ar : (x.name_en || x.name_ar))}</td><td><b>${money(x.sales)}</b></td><td>${nf(x.invoices)}</td><td>${money(x.avg_ticket)}</td><td>${money(x.discount)}</td><td>${x.food_cost_pct == null ? '—' : nf(x.food_cost_pct) + '%'}</td><td>${money(x.returns)}</td><td>${x.waste_pct == null ? '—' : nf(x.waste_pct) + '%'}</td><td>${nf(x.qr_orders)}</td></tr>`).join('')}</tbody></table></div></div>`;
  }
}

/* ---------- الكوبونات والعملاء والولاء ---------- */
let cpTab = 'coupons';
async function pageCoupons(){
  $('#content').innerHTML = `<div class="bar"><h2 style="margin:0">🎟️ ${L('الكوبونات والعملاء', 'Coupons & customers')}</h2></div>
    ${tabsHtml([['coupons', '🎟️', L('الكوبونات', 'Coupons')], ['cust', '👥', L('العملاء', 'Customers')], ['loy', '⭐', L('نقاط الولاء', 'Loyalty')]], cpTab)}<div id="cpBody"><div class="card">…</div></div>`;
  document.querySelectorAll('[data-ft]').forEach(b => b.onclick = () => { cpTab = b.dataset.ft; pageCoupons(); });
  const B = $('#cpBody');
  if (cpTab === 'coupons') {
    const d = await P14('coupon_list') || [];
    B.innerHTML = `<div class="bar"><button class="btn" id="cpN">+ ${L('كوبون جديد', 'New coupon')}</button></div><div class="card tw"><table><thead><tr><th>${L('الكود', 'Code')}</th><th>${L('الاسم', 'Name')}</th><th>${L('الخصم', 'Discount')}</th><th>${L('الحد الأدنى', 'Min')}</th><th>${L('الصلاحية', 'Validity')}</th><th>${L('استخدام', 'Uses')}</th><th></th></tr></thead><tbody>
      ${d.map(c => `<tr><td><b>${esc(c.code)}</b></td><td>${esc(c.name || '')}</td><td>${c.kind === 'pct' ? nf(c.value) + '%' : money(c.value)}</td><td>${money(c.min_total)}</td><td>${esc(c.valid_from || '…')} → ${esc(c.valid_to || '…')}</td><td>${c.uses}${c.max_uses ? '/' + c.max_uses : ''}</td><td><span class="tag ${c.is_active ? '' : 'off'}">${c.is_active ? '✓' : '✗'}</span> <button class="btn g s" data-e="${esc(c.code)}">✏️</button></td></tr>`).join('') || `<tr><td colspan="7">${L('مفيش كوبونات', 'No coupons')}</td></tr>`}</tbody></table></div>`;
    $('#cpN').onclick = () => cpForm(null); document.querySelectorAll('[data-e]').forEach(b => b.onclick = () => cpForm(d.find(x => x.code === b.dataset.e)));
  } else if (cpTab === 'cust') {
    B.innerHTML = `<div class="bar"><input id="cuQ" placeholder="${L('بحث بالاسم أو الموبايل', 'Search name/phone')}"><button class="btn" id="cuG">${L('بحث', 'Search')}</button></div><div id="cuL"></div>`;
    const go = async () => { const d = await P14('customers_list', {p_q: $('#cuQ').value.trim() || null, p_limit: 100}) || [];
      $('#cuL').innerHTML = `<div class="card tw"><table><thead><tr><th>${L('العميل', 'Customer')}</th><th>${L('الموبايل', 'Phone')}</th><th>${L('زيارات', 'Visits')}</th><th>${L('إجمالي الإنفاق', 'Spent')}</th><th>${L('النقاط', 'Points')}</th></tr></thead><tbody>${d.map(c => `<tr><td>${esc(c.name || '')}</td><td>${esc(c.phone)}</td><td>${nf(c.visits)}</td><td>${money(c.spent)}</td><td>${nf(c.points)}</td></tr>`).join('') || `<tr><td colspan="5">${L('مفيش عملاء', 'None')}</td></tr>`}</tbody></table></div>`; };
    $('#cuG').onclick = go; go();
  } else {
    const s = await P14('loyalty_settings_get') || {};
    B.innerHTML = `<div class="card"><label style="display:flex;gap:8px"><input type="checkbox" id="lyE" ${s.enabled ? 'checked' : ''}> <b>${L('تفعيل نقاط الولاء', 'Enable loyalty points')}</b></label>
      <div class="bar" style="margin-top:10px"><div class="fl"><label>${L('نقطة لكل 10 جنيه × ', 'Points per 10 EGP')}</label><input id="lyA" type="number" min="0" value="${esc(s.points_per_10 ?? 1)}"></div>
      <div class="fl"><label>${L('كل كام نقطة', 'Points to redeem')}</label><input id="lyB" type="number" min="1" value="${esc(s.redeem_points ?? 100)}"></div>
      <div class="fl"><label>${L('تساوي كام جنيه', 'Worth (EGP)')}</label><input id="lyC" type="number" min="0" value="${esc(s.redeem_value ?? 10)}"></div>
      <div class="fl"><label>${L('أقل نقاط للاستبدال', 'Min to redeem')}</label><input id="lyD" type="number" min="0" value="${esc(s.min_redeem ?? 100)}"></div></div>
      <button class="btn" id="lyS">${t('save')}</button> <small style="color:var(--mu)">${L('الحفظ للمالك فقط', 'Owner only')}</small></div>`;
    $('#lyS').onclick = async () => { const n = id => Number($(id).value) || 0; const {error} = await sb.rpc('loyalty_settings_save', {p: {enabled: $('#lyE').checked, points_per_10: n('#lyA'), redeem_points: n('#lyB'), redeem_value: n('#lyC'), min_redeem: n('#lyD')}});
      if (error) return toast(oErr(error.message), true); toast(t('saved')); };
  }
}
function cpForm(c){
  c = c || {kind: 'pct', is_active: true, min_total: 0};
  const o = openModal(`<h3>🎟️ ${c.code ? L('تعديل كوبون', 'Edit coupon') : L('كوبون جديد', 'New coupon')}</h3>
    <div class="fl"><label>${L('الكود (إنجليزي/أرقام)', 'Code')}</label><input id="cC" value="${esc(c.code || '')}" ${c.code ? 'readonly' : ''} style="text-transform:uppercase"></div>
    <div class="fl"><label>${L('الاسم', 'Name')}</label><input id="cN" value="${esc(c.name || '')}"></div>
    <div class="bar"><div class="fl"><label>${L('النوع', 'Type')}</label><select id="cK"><option value="pct" ${c.kind === 'pct' ? 'selected' : ''}>%</option><option value="amount" ${c.kind === 'amount' ? 'selected' : ''}>${L('مبلغ ثابت', 'Fixed amount')}</option></select></div>
    <div class="fl"><label>${L('القيمة', 'Value')}</label><input id="cV" type="number" min="0" step="any" value="${esc(c.value ?? '')}"></div>
    <div class="fl"><label>${L('الحد الأدنى للفاتورة', 'Min total')}</label><input id="cM" type="number" min="0" value="${esc(c.min_total ?? 0)}"></div>
    <div class="fl"><label>${L('أقصى خصم', 'Max discount')}</label><input id="cX" type="number" min="0" value="${esc(c.max_discount ?? '')}"></div></div>
    <div class="bar"><div class="fl"><label>${L('من', 'From')}</label><input id="cF" type="date" value="${esc(c.valid_from || '')}"></div><div class="fl"><label>${L('إلى', 'To')}</label><input id="cT" type="date" value="${esc(c.valid_to || '')}"></div>
    <div class="fl"><label>${L('أقصى استخدامات', 'Max uses')}</label><input id="cU" type="number" min="1" value="${esc(c.max_uses ?? '')}"></div><div class="fl"><label>${L('لكل عميل', 'Per customer')}</label><input id="cP" type="number" min="1" value="${esc(c.per_customer ?? '')}"></div></div>
    <div class="fl"><label>${L('الفرع', 'Branch')}</label><select id="cB"><option value="">${L('كل الفروع', 'All branches')}</option>${myBrs().map(b => `<option value="${b.id}" ${b.id === c.branch_id ? 'selected' : ''}>${esc(nm(b))}</option>`).join('')}</select></div>
    <label style="display:flex;gap:8px"><input type="checkbox" id="cA" ${c.is_active ? 'checked' : ''}> ${L('مفعّل', 'Active')}</label>
    <div class="bar" style="margin-top:10px"><button class="btn" id="cOk">${t('save')}</button><button class="btn g" id="cNo">${t('cancel')}</button></div>`);
  o.querySelector('#cNo').onclick = () => o.remove();
  o.querySelector('#cOk').onclick = async () => {
    const v = id => o.querySelector(id).value.trim(), n = id => v(id) === '' ? null : Number(v(id));
    const p = {code: v('#cC').toUpperCase(), name: v('#cN') || null, kind: v('#cK'), value: n('#cV'), min_total: n('#cM') || 0, max_discount: n('#cX'), valid_from: v('#cF') || null, valid_to: v('#cT') || null,
      max_uses: n('#cU'), per_customer: n('#cP'), branch_id: v('#cB') || null, is_active: o.querySelector('#cA').checked};
    const {error} = await sb.rpc('coupon_save', {p});
    if (error) return toast(oErr(error.message), true); toast(t('saved')); o.remove(); pageCoupons();
  };
}
