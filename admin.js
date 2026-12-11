/* المرحلة 5 | المستخدمون والصلاحيات (للمالك فقط) */
const L = (a, e) => lang === 'ar' ? a : e;
const PGRP = {pages: ['الصفحات الظاهرة له', 'Visible pages'], items: ['المكونات والأطباق', 'Ingredients & dishes'], stock: ['المخزون والإنتاج', 'Stock & production'],
  sales: ['المبيعات', 'Sales'], money: ['المصروفات', 'Expenses'], system: ['النظام', 'System']};
const ASSIGN_ROLES = ['operations_manager', 'accounting_manager', 'branch_manager', 'storekeeper', 'chef', 'employee', 'cashier'];
let admTab = 'users';
const ADM = {users: [], cat: [], rp: {}};

function aErr(m){
  m = String(m || '');
  const map = [['You cannot change your own','مينفعش تغيّر صلاحياتك بنفسك'], ['You cannot deactivate yourself','مينفعش توقف حسابك'], ['Cannot change another owner','مينفعش تعدّل مالك تاني'],
    ['Unknown permission','صلاحية غير معروفة'], ['Invalid role','دور غير صالح'], ['Not allowed','غير مسموح'], ['already been registered','اسم المستخدم ده موجود قبل كده'],
    ['already registered','اسم المستخدم ده موجود قبل كده']];
  const f = map.find(([k]) => m.includes(k));
  return f && lang === 'ar' ? f[1] : m;
}
async function fnErr(error){
  try { if (error.context && error.context.json) { const j = await error.context.json(); if (j && j.error) return j.error; } } catch (e) {}
  return error.message || String(error);
}
const genCode = () => String(Math.floor(10000000 + Math.random() * 90000000));
const genUser = nm0 => { const base = String(nm0 || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8); return (base.length >= 3 ? base : 'user') + Math.floor(10 + Math.random() * 90); };

async function pageUsers(){
  if (!me || me.role !== 'owner') return;
  const [ul, ct, rp] = await Promise.all([sb.rpc('admin_list_users'), sb.from('permission_catalog').select('*').order('sort'), sb.from('role_permissions').select('*')]);
  if (ul.error || ct.error) return $('#content').innerHTML = `<div class="card"><b>${L('لازم تشغّل ملف phase5.txt في Supabase الأول', 'Run phase5.txt in Supabase first')}</b><p>${esc((ul.error || ct.error).message)}</p></div>`;
  ADM.users = ul.data || []; ADM.cat = ct.data || [];
  ADM.rp = {}; (rp.data || []).forEach(x => (ADM.rp[x.role] = ADM.rp[x.role] || new Set()).add(x.permission));
  drawUsers();
}
function drawUsers(){
  $('#content').innerHTML = `<div class="bar"><h1>${t('users')}</h1>${admTab === 'users' ? `<button class="btn" id="uNew">+ ${L('مستخدم جديد', 'New user')}</button>` : ''}</div>
    <div class="tabs"><button class="${admTab === 'users' ? 'on' : ''}" data-t="users">👥 ${L('المستخدمون', 'Users')}</button><button class="${admTab === 'roles' ? 'on' : ''}" data-t="roles">🧩 ${L('صلاحيات الأدوار', 'Role permissions')}</button></div>
    <div id="uBody"></div>`;
  document.querySelectorAll('.tabs [data-t]').forEach(b => b.onclick = () => { admTab = b.dataset.t; drawUsers(); });
  if (admTab === 'users') { drawUserList(); $('#uNew').onclick = () => userForm(null); } else drawRoleMatrix();
}
function drawUserList(){
  const bname = id => esc(nm(REF.branches.find(b => b.id === id)) || '');
  $('#uBody').innerHTML = `<p style="color:var(--mu);margin-top:0">${L('إنت (المالك) الوحيد اللي بتضيف مستخدمين وتحدد صلاحياتهم. أي حد بيسجّل بنفسه بيتقفل تلقائيًا.', 'Only you (the owner) can add users and set their permissions. Anyone who self-registers is locked automatically.')}</p>
    <div class="card tw"><table><thead><tr><th>${t('full_name')}</th><th>${L('اسم الدخول', 'Username')}</th><th>${t('role')}</th><th>${t('branches_assigned')}</th><th>${t('is_active')}</th><th>${t('actions')}</th></tr></thead><tbody>
    ${ADM.users.map(u => `<tr><td>${esc(u.full_name)}${u.id === me.id ? ' ⭐' : ''}</td><td dir="ltr">${esc(u.username)}</td><td>${t('role_' + u.role)}${Object.keys(u.overrides || {}).length ? ` <span class="tag demo" title="${L('له صلاحيات مخصصة', 'Custom permissions')}">★ ${Object.keys(u.overrides).length}</span>` : ''}</td>
      <td>${u.role === 'owner' ? L('كل الفروع', 'All branches') : (u.branches || []).map(bname).join('، ') || `<span style="color:var(--bad)">${L('بدون فرع', 'No branch')}</span>`}</td>
      <td><span class="tag ${u.is_active ? '' : 'off'}">${u.is_active ? '✓' : L('موقوف', 'Off')}</span></td>
      <td>${u.role === 'owner' ? '' : `<button class="btn s g" data-e="${u.id}">${t('edit')}</button> <button class="btn s g" data-a="${u.id}">${u.is_active ? L('إيقاف', 'Disable') : L('تفعيل', 'Enable')}</button> <button class="btn s g" data-k="${u.id}">🔑 ${L('كود جديد', 'New code')}</button>`}</td></tr>`).join('')}
    </tbody></table></div>`;
  document.querySelectorAll('#uBody [data-e]').forEach(b => b.onclick = () => userForm(ADM.users.find(u => u.id === b.dataset.e)));
  document.querySelectorAll('#uBody [data-a]').forEach(b => b.onclick = async () => {
    const u = ADM.users.find(x => x.id === b.dataset.a);
    if (!confirm(u.is_active ? L('إيقاف دخول ' + u.full_name + '؟', 'Disable ' + u.full_name + '?') : L('تفعيل ' + u.full_name + '؟', 'Enable ' + u.full_name + '?'))) return;
    const {error} = await sb.rpc('admin_set_active', {p_user: u.id, p_active: !u.is_active});
    if (error) return toast(aErr(error.message), true);
    toast(t('saved')); pageUsers();
  });
  document.querySelectorAll('#uBody [data-k]').forEach(b => b.onclick = () => resetCode(ADM.users.find(u => u.id === b.dataset.k)));
}

/* ---- محرر الصلاحيات (الافتراضي من الدور + تعديلات فردية) ---- */
function permEditor(role, ov){
  const set = ADM.rp[role] || new Set();
  const groups = [...new Set(ADM.cat.map(c => c.grp))];
  return `<div class="bar" style="margin:4px 0"><b>${L('الصلاحيات', 'Permissions')}</b><span style="flex:1"></span><button type="button" class="btn s g" id="pReset">↺ ${L('رجّع الافتراضي للدور', 'Reset to role defaults')}</button></div>
    <p style="color:var(--mu);margin:0 0 6px;font-size:13px">${L('العلامات الافتراضية جاية من الدور. أي تغيير بيظهر بلون مميز (★).', 'Ticks come from the role. Changes are highlighted (★).')}</p>
    ${groups.map(g => `<div class="pg"><div class="pgt">${(PGRP[g] || [g, g])[lang === 'ar' ? 0 : 1]}</div>
      ${ADM.cat.filter(c => c.grp === g).map(c => { const on = c.permission in ov ? ov[c.permission] : set.has(c.permission); const chg = c.permission in ov;
        return `<label class="pk ${chg ? 'chg' : ''}"><input type="checkbox" data-pk="${c.permission}" ${on ? 'checked' : ''}> ${esc(lang === 'ar' ? c.label_ar : c.label_en)}${chg ? ' ★' : ''}</label>`; }).join('')}</div>`).join('')}`;
}
function userForm(u){
  const isNew = !u; let role = u ? u.role : 'cashier'; let ov = u ? {...(u.overrides || {})} : {};
  const brs = new Set(u ? u.branches : (REF.branches.length === 1 ? [REF.branches[0].id] : []));
  const o = openModal(`<h3>${isNew ? L('مستخدم جديد', 'New user') : L('تعديل المستخدم', 'Edit user')}</h3>
    <div class="fl"><label>${t('full_name')} *</label><input id="uN" value="${esc(u ? u.full_name : '')}"></div>
    <div class="fl"><label>${L('اسم الدخول (إنجليزي أو أرقام)', 'Username (letters/numbers)')} *</label><input id="uU" dir="ltr" autocapitalize="off" value="${esc(u ? u.username : '')}" ${isNew ? '' : 'disabled'}></div>
    ${isNew ? `<div class="fl"><label>${L('الكود السري (6 أرقام أو أكتر) *', 'Secret code (6+ characters) *')}</label><div class="bar" style="margin:0"><input id="uC" dir="ltr" value="${genCode()}" style="flex:1"><button type="button" class="btn g s" id="uG">🎲</button></div></div>` : ''}
    <div class="fl"><label>${t('role')}</label><select id="uR">${ASSIGN_ROLES.map(r => `<option value="${r}" ${r === role ? 'selected' : ''}>${t('role_' + r)}</option>`).join('')}</select></div>
    <div class="fl"><label>${t('branches_assigned')}</label><div>${REF.branches.map(b => `<label style="margin-inline-end:12px;display:inline-block"><input type="checkbox" data-br="${b.id}" ${brs.has(b.id) ? 'checked' : ''}> ${esc(nm(b))}</label>`).join('')}</div></div>
    <div id="uP"></div>
    <div class="bar" style="margin-top:12px"><button class="btn" id="uS">${t('save')}</button><button class="btn g" id="uX">${t('cancel')}</button></div>`);
  const drawP = () => {
    o.querySelector('#uP').innerHTML = permEditor(role, ov);
    o.querySelectorAll('[data-pk]').forEach(c => c.onchange = () => {
      const k = c.dataset.pk, base = (ADM.rp[role] || new Set()).has(k);
      if (c.checked === base) delete ov[k]; else ov[k] = c.checked;
      drawP();
    });
    o.querySelector('#pReset').onclick = () => { ov = {}; drawP(); };
  };
  drawP();
  o.querySelector('#uX').onclick = () => o.remove();
  o.querySelector('#uR').onchange = e => { role = e.target.value; ov = {}; drawP(); };
  if (isNew) { o.querySelector('#uG').onclick = () => o.querySelector('#uC').value = genCode();
    o.querySelector('#uN').onblur = () => { const x = o.querySelector('#uU'); if (!x.value) x.value = genUser(o.querySelector('#uN').value); }; }
  o.querySelector('#uS').onclick = async () => {
    const name = o.querySelector('#uN').value.trim(); if (!name) return toast(t('full_name') + ' *', true);
    const branches = [...o.querySelectorAll('[data-br]')].filter(c => c.checked).map(c => c.dataset.br);
    if (!branches.length && !confirm(L('مفيش فرع متحدد — المستخدم مش هيشوف أي بيانات. تكمّل؟', 'No branch selected — the user will see no data. Continue?'))) return;
    const btn = o.querySelector('#uS'); btn.disabled = true;
    let id = u && u.id, creds = null;
    if (isNew) {
      const username = o.querySelector('#uU').value.trim().toLowerCase(), code = o.querySelector('#uC').value;
      if (!/^[a-z0-9._-]{3,30}$/.test(username)) { btn.disabled = false; return toast(L('اسم الدخول: 3 إلى 30 حرف إنجليزي أو أرقام فقط', 'Username: 3-30 letters or numbers only'), true); }
      if (code.length < 6) { btn.disabled = false; return toast(L('الكود لازم 6 على الأقل', 'Code must be 6+ characters'), true); }
      const {data, error} = await sb.functions.invoke('admin-users', {body: {action: 'create', username, code, full_name: name}});
      if (error || !data || !data.id) { btn.disabled = false; const m = error ? await fnErr(error) : 'No response'; return fnHelp(m); }
      id = data.id; creds = {username, code};
    }
    const {error} = await sb.rpc('admin_set_access', {p_user: id, p_role: role, p_branches: branches, p_overrides: ov, p_full_name: name});
    if (error) { btn.disabled = false; return toast(aErr(error.message), true); }
    o.remove(); toast(t('saved')); if (creds) credsModal(name, creds); pageUsers();
  };
}
function fnHelp(m){
  const missing = /not found|404|Failed to send|FunctionsFetch|relay/i.test(m);
  if (missing) openModal(`<h3>⚠️ ${L('خطوة إنشاء المستخدمين لسه مش متفعّلة', 'User creation helper is not deployed yet')}</h3>
    <p>${L('لازم تعمل مرة واحدة الـ Edge Function اسمها <b>admin-users</b> من Supabase (الخطوات في ملف الشرح). بعدها زرار الحفظ هيشتغل.', 'Deploy the <b>admin-users</b> Edge Function once in Supabase (see the guide).')}</p><p dir="ltr" style="color:var(--mu)">${esc(m)}</p>`);
  else toast(aErr(m), true);
}
function credsModal(name, c){
  const url = location.origin + location.pathname.replace(/index\.html$/, '');
  const text = L(`أهلًا ${name}\nرابط التطبيق: ${url}\nاسم المستخدم: ${c.username}\nالكود: ${c.code}`, `Hi ${name}\nApp: ${url}\nUsername: ${c.username}\nCode: ${c.code}`);
  const o = openModal(`<h3>✅ ${L('تم إنشاء المستخدم', 'User created')}</h3><div class="card" dir="ltr" style="font-size:18px">${L('اسم المستخدم', 'Username')}: <b>${esc(c.username)}</b><br>${L('الكود', 'Code')}: <b>${esc(c.code)}</b></div>
    <p style="color:var(--mu)">${L('سجّل الكود دلوقتي — مش هيظهر تاني (تقدر تعمل كود جديد في أي وقت).', 'Save the code now — it will not be shown again (you can reset it anytime).')}</p>
    <div class="bar"><button class="btn" id="cW">💬 ${t('whatsapp')}</button><button class="btn g" id="cX">${L('تمام', 'Done')}</button></div>`);
  o.querySelector('#cX').onclick = () => o.remove();
  o.querySelector('#cW').onclick = () => (typeof waModal === 'function' ? waModal(text, true) : navigator.clipboard && navigator.clipboard.writeText(text));
}
function resetCode(u){
  const o = openModal(`<h3>🔑 ${L('كود جديد لـ', 'New code for')} ${esc(u.full_name)}</h3><div class="fl"><input id="rc" dir="ltr" value="${genCode()}"></div>
    <div class="bar"><button class="btn" id="rS">${t('save')}</button><button class="btn g" id="rX">${t('cancel')}</button></div>`);
  o.querySelector('#rX').onclick = () => o.remove();
  o.querySelector('#rS').onclick = async () => {
    const code = o.querySelector('#rc').value; if (code.length < 6) return toast(L('الكود لازم 6 على الأقل', 'Code must be 6+ characters'), true);
    const {data, error} = await sb.functions.invoke('admin-users', {body: {action: 'reset_code', user_id: u.id, code}});
    if (error || !data || !data.ok) return fnHelp(error ? await fnErr(error) : 'No response');
    o.remove(); credsModal(u.full_name, {username: u.username, code});
  };
}
function drawRoleMatrix(){
  const groups = [...new Set(ADM.cat.map(c => c.grp))];
  $('#uBody').innerHTML = `<p style="color:var(--mu);margin-top:0">${L('ده الافتراضي لكل دور. تغييره بيأثر على كل اللي على الدور ده (إلا اللي ليهم تخصيص فردي). المالك عنده كل الصلاحيات دايمًا.', 'Defaults per role. Changes apply to everyone on the role (except users with custom overrides). The owner always has everything.')}</p>
    <div class="card tw"><table class="mx"><thead><tr><th>${L('الصلاحية', 'Permission')}</th>${ASSIGN_ROLES.map(r => `<th>${t('role_' + r)}</th>`).join('')}</tr></thead><tbody>
    ${groups.map(g => `<tr><td colspan="${ASSIGN_ROLES.length + 1}" class="gh">${(PGRP[g] || [g, g])[lang === 'ar' ? 0 : 1]}</td></tr>` +
      ADM.cat.filter(c => c.grp === g).map(c => `<tr><td>${esc(lang === 'ar' ? c.label_ar : c.label_en)}</td>${ASSIGN_ROLES.map(r => `<td style="text-align:center"><input type="checkbox" data-r="${r}" data-p="${c.permission}" ${(ADM.rp[r] || new Set()).has(c.permission) ? 'checked' : ''}></td>`).join('')}</tr>`).join('')).join('')}
    </tbody></table></div>`;
  document.querySelectorAll('#uBody [data-r]').forEach(c => c.onchange = async () => {
    const {error} = await sb.rpc('admin_set_role_perm', {p_role: c.dataset.r, p_perm: c.dataset.p, p_allowed: c.checked});
    if (error) { c.checked = !c.checked; return toast(aErr(error.message), true); }
    const s = ADM.rp[c.dataset.r] = ADM.rp[c.dataset.r] || new Set(); c.checked ? s.add(c.dataset.p) : s.delete(c.dataset.p);
    toast(t('saved'));
  });
}
