/* Kitchen Cost Pro - المرحلة 1 */
const sb = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);

const I18N = {
ar:{app_name:'كيتشن كوست برو',email:'اسم المستخدم (حروف إنجليزية أو أرقام)',password:'الكود (6 أرقام أو أكتر)',full_name:'الاسم الكامل',login:'تسجيل الدخول',signup:'إنشاء حساب',logout:'خروج',
 handover:'دفتر التسليم', alerts:'التنبيهات والمتابعة', coupons:'الكوبونات والعملاء', dashboard:'لوحة التحكم',ingredients:'المكونات',categories:'التصنيفات',suppliers:'الموردون',branches:'الفروع',users:'المستخدمون والصلاحيات',audit:'سجل التدقيق',settings:'الإعدادات',
 add:'إضافة',edit:'تعديل',save:'حفظ',cancel:'إلغاء',search:'بحث...',archive:'أرشفة',restore:'استعادة',actions:'إجراءات',
 code:'الكود',name:'الاسم',name_ar:'الاسم بالعربية',name_en:'الاسم بالإنجليزية',category_id:'التصنيف',base_unit_id:'الوحدة الأساسية',purchase_unit_id:'وحدة الشراء',
 conversion_factor:'معامل التحويل (1 وحدة شراء = ؟ وحدة أساسية)',min_stock:'الحد الأدنى للمخزون',preferred_supplier_id:'المورد المفضل',track_expiry:'تتبع الصلاحية',
 storage_location:'مكان التخزين',notes:'ملاحظات',last_price:'آخر سعر شراء',avg_price:'متوسط سعر الشراء',description:'الوصف',is_active:'نشط',
 phone:'الهاتف',address:'العنوان',tax_no:'الرقم الضريبي',is_central:'مطبخ مركزي',role:'الدور',branches_assigned:'الفروع المسموحة',
 date:'التاريخ',user:'المستخدم',action:'الإجراء',table:'الجدول',record:'السجل',details:'التفاصيل',old_value:'القيمة السابقة',new_value:'القيمة الجديدة',
 language:'اللغة',default_language:'اللغة الافتراضية للتطبيق',my_language:'لغتي المفضلة',currency:'العملة',saved:'تم الحفظ',no_data:'لا توجد بيانات',
 total_branches:'عدد الفروع',total_items:'عدد المكونات',total_suppliers:'عدد الموردين',recent_activity:'آخر النشاطات',confirm_archive:'تأكيد تغيير الحالة؟',
 role_owner:'المالك',role_accounting_manager:'مدير الحسابات',role_operations_manager:'مدير العمليات',role_branch_manager:'مدير فرع',role_storekeeper:'أمين مخزن',role_chef:'شيف / مدير إنتاج',role_employee:'موظف',
 check_email:'تم إنشاء الحساب. افحص بريدك لتأكيده ثم سجّل الدخول.',coming:'',transfers:'التحويلات',production:'الإنتاج',expenses:'المصروفات',overhead:'تكاليف التشغيل',waste:'الفاقد والهدر',payables:'مستحقات الموردين',treasury:'الخزينة والبنك',finance:'المالية والضريبة',stocktake:'الجرد الفعلي',insights:'التحليل والرقابة',hr:'الموظفين والمرتبات',assets:'الأصول الثابتة',backup:'النسخ الاحتياطي',analytics:'التحليلات',orders:'طلبات الترابيزات',kitchen:'شاشة المطبخ',qrmgr:'منيو QR',catering:'الكيترينج',combos:'الكومبو',theme:'المظهر',theme_light:'فاتح',theme_dark:'غامق',theme_auto:'تلقائي (حسب الجهاز)',inactive_acc:'حسابك غير مفعّل. كلّم المالك.'},
en:{app_name:'Kitchen Cost Pro',email:'Username (letters or numbers)',password:'Code (6+ characters)',full_name:'Full name',login:'Sign in',signup:'Sign up',logout:'Sign out',
 handover:'Handover book', alerts:'Alerts & insights', coupons:'Coupons & customers', dashboard:'Dashboard',ingredients:'Ingredients',categories:'Categories',suppliers:'Suppliers',branches:'Branches',users:'Users & Permissions',audit:'Audit Log',settings:'Settings',
 add:'Add',edit:'Edit',save:'Save',cancel:'Cancel',search:'Search...',archive:'Archive',restore:'Restore',actions:'Actions',
 code:'Code',name:'Name',name_ar:'Arabic name',name_en:'English name',category_id:'Category',base_unit_id:'Base unit',purchase_unit_id:'Purchase unit',
 conversion_factor:'Conversion factor (1 purchase unit = ? base units)',min_stock:'Minimum stock',preferred_supplier_id:'Preferred supplier',track_expiry:'Track expiry',
 storage_location:'Storage location',notes:'Notes',last_price:'Last purchase price',avg_price:'Average purchase price',description:'Description',is_active:'Active',
 phone:'Phone',address:'Address',tax_no:'Tax number',is_central:'Central kitchen',role:'Role',branches_assigned:'Assigned branches',
 date:'Date',user:'User',action:'Action',table:'Table',record:'Record',details:'Details',old_value:'Previous value',new_value:'New value',
 language:'Language',default_language:'Application default language',my_language:'My preferred language',currency:'Currency',saved:'Saved',no_data:'No data',
 total_branches:'Branches',total_items:'Ingredients',total_suppliers:'Suppliers',recent_activity:'Recent activity',confirm_archive:'Confirm status change?',
 role_owner:'Owner',role_accounting_manager:'Accounting Manager',role_operations_manager:'Operations Manager',role_branch_manager:'Branch Manager',role_storekeeper:'Storekeeper',role_chef:'Chef / Production Manager',role_employee:'Employee',
 check_email:'Account created. Check your email to confirm, then sign in.',coming:'',transfers:'Transfers',production:'Production',expenses:'Expenses',overhead:'Operating costs',waste:'Waste & loss',payables:'Supplier payables',treasury:'Treasury & bank',finance:'Finance & VAT',stocktake:'Stocktake',insights:'Insights & control',hr:'Staff & payroll',assets:'Fixed assets',backup:'Backup',analytics:'Analytics',orders:'Table orders',kitchen:'Kitchen display',qrmgr:'QR menu',catering:'Catering',combos:'Combos',theme:'Appearance',theme_light:'Light',theme_dark:'Dark',theme_auto:'Auto (device)',inactive_acc:'Your account is not active. Contact the owner.'}
};
Object.assign(I18N.ar, RI18N.ar, II18N.ar, SI18N.ar); Object.assign(I18N.en, RI18N.en, II18N.en, SI18N.en);
const ROLES=['owner','accounting_manager','operations_manager','branch_manager','storekeeper','chef','employee','cashier'];

let lang = localStorage.getItem('lang') || 'ar';
let me = null, perms = new Set(), page = 'dashboard';
const REF = {units:[],ingredient_categories:[],suppliers:[],branches:[],warehouses:[]};

const t = k => (I18N[lang] && I18N[lang][k]) || k;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf = n => new Intl.NumberFormat(lang==='ar'?'ar-EG':'en-US',{maximumFractionDigits:2}).format(n ?? 0);
const df = d => new Intl.DateTimeFormat(lang==='ar'?'ar-EG':'en-GB',{dateStyle:'medium',timeStyle:'short'}).format(new Date(d));
const nm = r => !r ? '' : (lang==='ar' ? (r.name_ar || r.name_en) : (r.name_en || r.name_ar));
const refLabel = (tbl,id) => nm(REF[tbl].find(x => x.id === id));
const has = p => !p || (me && me.role==='owner') || perms.has(p);

function applyLang(){ document.documentElement.lang = lang; document.documentElement.dir = lang==='ar' ? 'rtl' : 'ltr'; document.title = t('app_name'); }
function toast(msg, err){
  const d = document.createElement('div'); d.className = 'toast' + (err ? ' err' : ''); d.textContent = msg;
  document.body.appendChild(d); setTimeout(() => d.remove(), 3200);
}
function openModal(html){
  const o = document.createElement('div'); o.className = 'ov'; o.innerHTML = '<div class="md">' + html + '</div>';
  o.addEventListener('click', e => { if (e.target === o) o.remove(); });
  document.body.appendChild(o); return o;
}
async function setLang(l){
  lang = l; localStorage.setItem('lang', l); applyLang();
  if (me) { await sb.rpc('set_my_lang', {l}); me.lang = l; render(); } else renderAuth();
}

/* ---------- المظهر (فاتح / غامق / تلقائي) ---------- */
const themeMode = () => { try { return localStorage.getItem('theme') || 'auto'; } catch (e) { return 'auto'; } };
function applyTheme(){
  const m = themeMode(); const dark = m === 'dark' || (m === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'; if (typeof applyAccent === 'function') applyAccent();
  const tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = dark ? '#08111f' : '#0f766e';
}
const ACCENTS = {
  violet:{n:'بنفسجي (شكل فودكس)',e:'Violet',l:['#5b3df5','#4b2fd6','#5b3df5','#ffffff'],d:['#7c5cff','#5b3df5','#c4b5fd','#14122a']},
  teal:{n:'أخضر مزرق',e:'Teal',l:['#0f766e','#115e59','#0f766e','#0b3b38'],d:['#0d9488','#0f766e','#2dd4bf','#08111f']},
  indigo:{n:'نيلي',e:'Indigo',l:['#4f46e5','#4338ca','#4f46e5','#1e1b4b'],d:['#6366f1','#4f46e5','#a5b4fc','#0f1020']},
  emerald:{n:'زمردي',e:'Emerald',l:['#059669','#047857','#059669','#064e3b'],d:['#10b981','#059669','#6ee7b7','#06190f']},
  rose:{n:'وردي',e:'Rose',l:['#e11d48','#be123c','#e11d48','#4c0519'],d:['#f43f5e','#e11d48','#fda4af','#1a0a10']},
  amber:{n:'برتقالي',e:'Amber',l:['#d97706','#b45309','#b45309','#451a03'],d:['#f59e0b','#d97706','#fcd34d','#1a1006']},
  slate:{n:'رمادي أنيق',e:'Slate',l:['#334155','#1e293b','#334155','#0f172a'],d:['#64748b','#475569','#cbd5e1','#0a0f1a']}
};
const accentKey = () => { try { return localStorage.getItem('accent') || 'violet'; } catch (e) { return 'teal'; } };
function applyAccent(){
  const a = ACCENTS[accentKey()] || ACCENTS.violet, dark = document.documentElement.dataset.theme === 'dark', v = dark ? a.d : a.l, st = document.documentElement.style;
    document.documentElement.dataset.sl = v[3].toLowerCase() === '#ffffff' ? '1' : '0';
  st.setProperty('--pri', v[0]); st.setProperty('--pri2', v[1]); st.setProperty('--prt', v[2]); st.setProperty('--side', v[3]);
}
function setAccent(k){ try { localStorage.setItem('accent', k); } catch (e) {} applyAccent(); const tc = document.querySelector('meta[name=theme-color]'); if (tc && !(document.documentElement.dataset.theme === 'dark')) tc.content = (ACCENTS[k] || ACCENTS.violet).l[0]; }
function setTheme(m){ try { localStorage.setItem('theme', m); } catch (e) {} applyTheme(); paintThemeBtn(); }
const paintThemeBtn = () => { const b = $('#thBtn'); if (b) b.textContent = {light:'☀️', dark:'🌙', auto:'🌓'}[themeMode()]; };
function cycleTheme(){ setTheme({light:'dark', dark:'auto', auto:'light'}[themeMode()]); }
if (window.matchMedia) { const mq = matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', () => { if (themeMode() === 'auto') applyTheme(); }); }
applyTheme();

/* ---------- الدخول ---------- */
function langBtn(){ return `<button class="btn g s" onclick="setLang('${lang==='ar'?'en':'ar'}')">${lang==='ar'?'English':'العربية'}</button>`; }

const userVal = () => ($('#a_email').value || '').trim().toLowerCase();
const toEmail = () => userVal() + '@kitchen-cost.app';
function okUser(){
  if (!/^[a-z0-9._-]{3,30}$/.test(userVal())) { toast(lang==='ar' ? 'اسم المستخدم: 3 إلى 30 حرف إنجليزي أو أرقام فقط' : 'Username: 3-30 letters or numbers only', true); return false; }
  if (($('#a_pass').value || '').length < 6) { toast(lang==='ar' ? 'الكود لازم يكون 6 على الأقل' : 'Code must be at least 6 characters', true); return false; }
  return true;
}
function renderAuth(){
  applyLang();
  $('#app').innerHTML = `<div class="auth"><div class="card">
    <div class="bar"><h1>${t('app_name')}</h1>${langBtn()}</div>
    ${CONFIG.ALLOW_SIGNUP === false ? '' : `<div class="fl"><label>${t('full_name')}</label><input id="a_name"></div>`}
    <div class="fl"><label>${t('email')}</label><input id="a_email" type="text" autocomplete="username" autocapitalize="off" autocorrect="off" dir="ltr"></div>
    <div class="fl"><label>${t('password')}</label><input id="a_pass" type="password" autocomplete="current-password"></div>
    <div class="bar"><button class="btn" id="a_in">${t('login')}</button>${CONFIG.ALLOW_SIGNUP === false ? '' : `<button class="btn g" id="a_up">${t('signup')}</button>`}</div>
  </div></div>`;
  $('#a_in').onclick = async () => {
    if (!okUser()) return;
    const {error} = await sb.auth.signInWithPassword({email:toEmail(), password:$('#a_pass').value});
    if (error) return toast(error.message, true);
    boot();
  };
  if ($('#a_up')) $('#a_up').onclick = async () => {
    if (!okUser()) return;
    const {data,error} = await sb.auth.signUp({email:toEmail(), password:$('#a_pass').value, options:{data:{full_name:$('#a_name').value.trim()}}});
    if (error) return toast(error.message, true);
    if (data.session) boot(); else toast(t('check_email'));
  };
}

/* ---------- التحميل الأولي ---------- */
async function loadRefs(){
  for (const k of Object.keys(REF)) {
    const {data} = await sb.from(k).select('*').order(k==='units'?'code':'name_ar');
    REF[k] = data || [];
    if (k === 'units') { const o = ['kg','g','l','ml','piece','box','carton','pack','bottle']; const ix = u => o.includes(u.code) ? o.indexOf(u.code) : 99; REF.units.sort((x,y) => ix(x) - ix(y)); }
  }
}
function offlineBoot(){
  let sn = null; try { sn = JSON.parse(localStorage.getItem('kcp_boot') || 'null'); } catch (e) {}
  if (!sn || !sn.me) return false;
  me = sn.me; lang = me.lang || lang; applyLang(); perms = new Set(sn.perms || []); Object.keys(REF).forEach(k => { REF[k] = (sn.REF || {})[k] || []; });
  page = has('sales.pos') ? 'pos' : page; render(); toast(lang === 'ar' ? '📴 شغّال بدون إنترنت: البيع بس متاح وبيتحفظ على الجهاز' : '📴 Offline mode: selling only, saved on this device'); return true;
}
async function boot(){
  applyLang();
  if (!navigator.onLine && offlineBoot()) return;
  let session = null; try { ({data:{session}} = await sb.auth.getSession()); } catch (e) { if (offlineBoot()) return; }
  if (!session) return renderAuth();
  let p, error; try { ({data:p,error} = await sb.from('profiles').select('*').eq('id', session.user.id).maybeSingle()); } catch (e) { error = {message:'fetch'}; }
  if (error && /fetch|network|load failed/i.test(error.message || '') && offlineBoot()) return;
  if (error || !p) { toast(error ? error.message : 'Profile not found', true); await sb.auth.signOut(); return renderAuth(); }
  if (!p.is_active) { await sb.auth.signOut(); renderAuth(); toast(t('inactive_acc'), true); return; }
  me = p; lang = p.lang || lang; localStorage.setItem('lang', lang); applyLang();
  const mp = await sb.rpc('my_perms');
  if (!mp.error && Array.isArray(mp.data)) perms = new Set(mp.data);
  else { const {data:rp} = await sb.from('role_permissions').select('permission').eq('role', p.role); perms = new Set((rp || []).map(x => x.permission)); }
  await loadRefs();
  await loadOvh();
  try { localStorage.setItem('kcp_boot', JSON.stringify({me, perms: [...perms], REF})); } catch (e) {}
  render();
  checkBackupReminder();
}

/* ---------- الهيكل ---------- */
const NAV = [
  {k:'dashboard',i:'▦',perm:'page.dashboard'},{k:'pos',i:'🛒',perm:'sales.pos'},{k:'sales',i:'💰',perm:'page.sales'},{k:'menu',i:'📋',perm:'sales.menu'},{k:'combos',i:'🎁',perm:'page.combos'},
  {k:'items',l:'ingredients',i:'🧂',perm:'page.items'},{k:'categories',i:'🏷️',perm:'page.categories'},{k:'suppliers',i:'🚚',perm:'page.suppliers'},{k:'recipes',i:'🍲',perm:'page.recipes'},
  {k:'inventory',i:'📦',perm:'page.inventory'},{k:'purchases',i:'🧾',perm:'page.purchases'},{k:'transfers',i:'🔁',perm:'page.transfers'},{k:'production',i:'👨‍🍳',perm:'page.production'},{k:'expenses',i:'💸',perm:'page.expenses'},{k:'overhead',i:'🏢',perm:'page.overhead'},{k:'waste',i:'🗑️',perm:'page.waste'},{k:'stocktake',i:'📋',perm:'page.stocktake'},{k:'insights',i:'🔎',perm:'page.insights'},{k:'payables',i:'🧾',perm:'page.payables'},{k:'treasury',i:'🏦',perm:'page.treasury'},{k:'finance',i:'📈',perm:'page.finance'},{k:'hr',i:'👥',perm:'page.hr'},{k:'assets',i:'🏗️',perm:'page.assets'},{k:'backup',i:'💾',perm:'page.backup'},{k:'catering',i:'🍽️',perm:'page.catering'},{k:'orders',i:'🛎️',perm:'page.orders'},{k:'kitchen',i:'👩‍🍳',perm:'page.kitchen'},{k:'qrmgr',i:'📱',perm:'qr.manage'},{k:'analytics',i:'📊',perm:'page.analytics'},
  {k:'handover',i:'📝',perm:'page.handover'},{k:'alerts',i:'🔔',perm:'page.alerts'},{k:'coupons',i:'🎟️',perm:'page.coupons'},
  {k:'branches',i:'🏬',perm:'page.branches'},{k:'users',i:'👥',owner:true},{k:'audit',i:'📜',perm:'audit.view'},{k:'settings',i:'⚙️',perm:'settings.manage'}
];
const NAV_GROUPS = [
  ['g_main', '🏠', 'الرئيسية', 'Home', ['dashboard', 'handover', 'alerts']],
  ['g_sales', '🛒', 'المبيعات والطلبات', 'Sales & orders', ['pos', 'orders', 'kitchen', 'sales', 'coupons', 'catering', 'qrmgr']],
  ['g_menu', '🍽️', 'المنيو والتكلفة', 'Menu & costing', ['menu', 'combos', 'recipes', 'items', 'categories']],
  ['g_stock', '📦', 'المخزون والمشتريات', 'Stock & purchasing', ['inventory', 'purchases', 'suppliers', 'transfers', 'production', 'waste', 'stocktake']],
  ['g_fin', '💼', 'المالية', 'Finance', ['expenses', 'overhead', 'payables', 'treasury', 'finance', 'assets']],
  ['g_rep', '📊', 'التقارير', 'Reports', ['analytics', 'insights']],
  ['g_team', '👥', 'الفريق والإدارة', 'Team & admin', ['hr', 'users', 'branches', 'audit', 'backup', 'settings']]
];
const grpOpen = () => { try { return JSON.parse(localStorage.getItem('kcp_grp') || '{}'); } catch (e) { return {}; } };
function navHtml(items){
  const open = grpOpen(), seen = new Set(), q = (window.navQ || '').trim().toLowerCase();
  const btn = n => `<button class="nav ${page===n.k?'on':''}" data-p="${n.k}"><span>${n.i}</span>${t(n.l||n.k)}</button>`;
  let h = `<input class="navq" id="navQ" placeholder="🔍 ${lang === 'ar' ? 'دوّر في القائمة' : 'Search menu'}" value="${esc(window.navQ || '')}">`;
  NAV_GROUPS.forEach(([gk, ic, ar, en, keys]) => {
    const its = keys.map(k => items.find(n => n.k === k)).filter(Boolean); its.forEach(n => seen.add(n.k));
    const vis = q ? its.filter(n => t(n.l||n.k).toLowerCase().includes(q)) : its; if (!vis.length) return;
    const isOpen = q ? true : (open[gk] !== undefined ? open[gk] : (gk === 'g_main' || its.some(n => n.k === page)));
    h += `<div class="ng ${isOpen ? 'open' : ''}"><button class="nh" data-g="${gk}"><span>${ic}</span>${lang === 'ar' ? ar : en}<i>▾</i></button><div class="nb">${vis.map(btn).join('')}</div></div>`;
  });
  const rest = items.filter(n => !seen.has(n.k) && (!q || t(n.l||n.k).toLowerCase().includes(q)));
  if (rest.length) h += `<div class="ng open"><button class="nh" data-g="g_x"><span>🧩</span>${lang === 'ar' ? 'أخرى' : 'Other'}<i>▾</i></button><div class="nb">${rest.map(btn).join('')}</div></div>`;
  return h;
}
function render(){
  const items = NAV.filter(n => (!n.owner || me.role==='owner') && has(n.perm));
  if (!items.some(n => n.k === page)) page = ((has('page.kitchen') && !has('sales.pos') && items.find(n => n.k === 'kitchen')) || items[0]).k;
  $('#app').innerHTML = `<div class="shell">
    <aside class="side" id="side"><h2>${t('app_name')}</h2>
      ${navHtml(items)}
    </aside>
    <div class="main">
      <div class="top"><button class="btn g s" id="menuBtn">☰</button><span class="sp"></span>
        <span>${esc(me.full_name)} · ${t('role_'+me.role)}</span><button class="btn g s" id="thBtn" title="${t('theme')}"></button>${langBtn()}<button class="btn g s" id="out">${t('logout')}</button></div>
      <div class="content" id="content"></div>
    </div></div>`;
  const bindNav = () => { document.querySelectorAll('.nav').forEach(b => b.onclick = () => { page = b.dataset.p; recipeView = null; poView = null; stView = null; catView = null; catEd = null; window.navQ = ''; render(); });
    document.querySelectorAll('.nh').forEach(b => b.onclick = () => { const g = b.parentElement, o = !g.classList.contains('open'); g.classList.toggle('open', o); const m = grpOpen(); m[b.dataset.g] = o; try { localStorage.setItem('kcp_grp', JSON.stringify(m)); } catch (e) {} }); };
  bindNav();
  const nq = $('#navQ'); if (nq) nq.oninput = e => { window.navQ = e.target.value; const p = e.target.selectionStart; $('#side').innerHTML = `<h2>${t('app_name')}</h2>` + navHtml(items); bindNav(); const n2 = $('#navQ'); n2.oninput = nq.oninput; n2.focus(); n2.setSelectionRange(p, p); };
  $('#menuBtn').onclick = () => $('#side').classList.toggle('open');
  paintThemeBtn(); $('#thBtn').onclick = cycleTheme; if (typeof qoBadgeStart === 'function') qoBadgeStart(); if (typeof hoBadge === 'function') { hoBadge(); clearInterval(hoTimer); hoTimer = setInterval(hoBadge, 90000); }
  $('#out').onclick = async () => { await sb.auth.signOut(); me = null; renderAuth(); };
  route();
}
function route(){
  if (MODULES[page]) return renderCrud(page);
  ({dashboard:pageDashboard, pos:pagePOS, sales:pageSales, menu:pageMenu, recipes:pageRecipes, inventory:pageInventory, purchases:pagePurchases, transfers:pageTransfers, production:pageProduction, expenses:pageExpenses, overhead:pageOverhead, waste:pageWaste, stocktake:pageStocktake, insights:pageInsights, payables:pagePayables, treasury:pageTreasury, finance:pageFinance, hr:pageHR, assets:pageAssets, backup:pageBackup, catering:pageCatering, analytics:pageAnalytics, orders:pageOrdersDesk, kitchen:pageKitchen, qrmgr:pageQR, combos:pageCombos, users:pageUsers, audit:pageAudit, handover:pageHandover, alerts:pageAlerts, coupons:pageCoupons, settings:pageSettings}[page] || pageDashboard)();
}

/* ---------- وحدات CRUD العامة ---------- */
const MODULES = {
  items:{table:'items',title:'ingredients',perm:'items.manage',cols:['thumb','code','name','category_id','base_unit_id','last_price','yield_pct','usable_cost','min_stock','is_active'],
    fields:[{k:'code',type:'text',req:1},{k:'name_ar',type:'text',req:1},{k:'name_en',type:'text'},
      {k:'category_id',type:'ref',ref:'ingredient_categories'},{k:'base_unit_id',type:'ref',ref:'units',req:1},{k:'purchase_unit_id',type:'ref',ref:'units'},
      {k:'conversion_factor',type:'number',def:1},{k:'min_stock',type:'number',def:0},{k:'preferred_supplier_id',type:'ref',ref:'suppliers'},
      {k:'storage_location',type:'text'},{k:'track_expiry',type:'check'},{k:'yield_pct',type:'number',def:100},{k:'emoji',type:'text'},{k:'image_url',type:'image'},
      {k:'last_price',type:'number',perm:'items.price',def:0},{k:'avg_price',type:'number',perm:'items.price',def:0},
      {k:'description',type:'area'},{k:'notes',type:'area'},{k:'is_active',type:'check',def:true}]},
  categories:{table:'ingredient_categories',title:'categories',perm:'items.manage',cols:['name','is_active'],
    fields:[{k:'name_ar',type:'text',req:1},{k:'name_en',type:'text'},{k:'is_active',type:'check',def:true}]},
  suppliers:{table:'suppliers',title:'suppliers',perm:'suppliers.manage',cols:['name','phone','email','is_active'],
    fields:[{k:'name_ar',type:'text',req:1},{k:'name_en',type:'text'},{k:'phone',type:'text'},{k:'email',type:'text'},
      {k:'address',type:'text'},{k:'tax_no',type:'text'},{k:'notes',type:'area'},{k:'is_active',type:'check',def:true}]},
  branches:{table:'branches',title:'branches',perm:'branches.manage',cols:['code','name','address','is_central','is_active'],
    fields:[{k:'code',type:'text',req:1},{k:'name_ar',type:'text',req:1},{k:'name_en',type:'text'},{k:'address',type:'text'},
      {k:'is_central',type:'check'},{k:'is_active',type:'check',def:true}]}
};
const REFTABLE = {category_id:'ingredient_categories',base_unit_id:'units',purchase_unit_id:'units',preferred_supplier_id:'suppliers'};

function cell(m, r, c){
  if (c === 'thumb') return thumb(r);
  if (c === 'usable_cost') return nf((Number(r.last_price)||0) / ((Number(r.yield_pct)||100)/100));
  if (c === 'yield_pct') return nf(r.yield_pct) + '%';
  if (c === 'name') return esc(nm(r)) + demoTag(r);
  if (REFTABLE[c]) return esc(refLabel(REFTABLE[c], r[c]));
  const f = m.fields.find(x => x.k === c) || {};
  if (f.type === 'check') return `<span class="tag ${r[c]?'':'off'}">${r[c] ? '✓' : '✗'}</span>`;
  if (f.type === 'number') return nf(r[c]);
  return esc(r[c]);
}
async function renderCrud(key){
  const m = MODULES[key], can = has(m.perm);
  const {data,error} = await sb.from(m.table).select('*').order('created_at',{ascending:false});
  if (error) return $('#content').innerHTML = `<div class="card">${esc(error.message)}</div>`;
  const rows = data || [];
  $('#content').innerHTML = `<div class="bar"><h1>${t(m.title)}</h1><input id="q" placeholder="${t('search')}" style="max-width:220px">
    ${exportBtns('crx')}${can ? `<button class="btn" id="add">+ ${t('add')}</button>` : ''}</div>
    <div class="card tw"><table><thead><tr>${m.cols.map(c => `<th>${t(c)}</th>`).join('')}${can?`<th>${t('actions')}</th>`:''}</tr></thead><tbody id="tb"></tbody></table></div>`;
  const draw = () => {
    const q = $('#q').value.trim().toLowerCase();
    const list = rows.filter(r => !q || JSON.stringify(r).toLowerCase().includes(q));
    $('#tb').innerHTML = list.length ? list.map(r => `<tr>${m.cols.map(c => `<td>${cell(m,r,c)}</td>`).join('')}
      ${can?`<td><button class="btn s g" data-e="${r.id}">${t('edit')}</button> <button class="btn s g" data-a="${r.id}">${r.is_active?t('archive'):t('restore')}</button></td>`:''}</tr>`).join('')
      : `<tr><td colspan="99">${t('no_data')}</td></tr>`;
    document.querySelectorAll('[data-e]').forEach(b => b.onclick = () => form(m, key, rows.find(x => x.id === b.dataset.e)));
    document.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
      if (!confirm(t('confirm_archive'))) return;
      const r = rows.find(x => x.id === b.dataset.a);
      const {error} = await sb.from(m.table).update({is_active: !r.is_active}).eq('id', r.id);
      if (error) return toast(error.message, true);
      await loadRefs(); renderCrud(key);
    });
  };
  $('#q').oninput = draw; draw();
  bindExport('crx', () => { const cols = m.cols.filter(c => c !== 'thumb'); const q = $('#q').value.trim().toLowerCase(); const list = rows.filter(r => !q || JSON.stringify(r).toLowerCase().includes(q));
    const plain = (r, c) => { if (c === 'name') return nm(r); if (c === 'usable_cost') return Math.round((Number(r.last_price)||0) / ((Number(r.yield_pct)||100)/100) * 100) / 100; if (REFTABLE[c]) return refLabel(REFTABLE[c], r[c]); const f = m.fields.find(x => x.k === c) || {};
      if (f.type === 'check') return r[c] ? '✓' : '✗'; if (f.type === 'number' || c === 'yield_pct') return r[c] === null ? '' : Number(r[c]); return r[c] ?? ''; };
    return {name: key, title: t(m.title), head: cols.map(c => t(c)), rows: list.map(r => cols.map(c => plain(r, c)))}; });
  if (can) $('#add').onclick = () => form(m, key, null);
}
function fieldHtml(f, v){
  const id = 'f_' + f.k; let inp;
  if (f.type === 'ref') inp = `<select id="${id}"><option value=""></option>${REF[f.ref].map(r => `<option value="${r.id}" ${r.id===v?'selected':''}>${esc(nm(r))}</option>`).join('')}</select>`;
  else if (f.type === 'check') inp = `<input type="checkbox" id="${id}" ${v?'checked':''}>`;
  else if (f.type === 'image') inp = (v ? `<div style="margin-bottom:6px"><img src="${esc(v)}" class="th" style="width:64px;height:64px"></div>` : '') + `<input type="file" id="${id}" accept="image/png,image/jpeg,image/webp">`;
  else if (f.type === 'area') inp = `<textarea id="${id}" rows="2">${esc(v)}</textarea>`;
  else inp = `<input id="${id}" type="${f.type==='number'?'number':'text'}" step="any" value="${esc(v)}">`;
  return `<div class="fl"><label>${t(f.k)}${f.req?' *':''}</label>${inp}</div>`;
}
function form(m, key, rec, after){
  const fields = m.fields.filter(f => has(f.perm));
  const o = openModal(`<h3>${rec ? t('edit') : t('add')}</h3>${fields.map(f => fieldHtml(f, rec ? rec[f.k] : f.def)).join('')}
    <div class="bar"><button class="btn" id="sv">${t('save')}</button><button class="btn g" id="cn">${t('cancel')}</button></div>`);
  o.querySelector('#cn').onclick = () => o.remove();
  o.querySelector('#sv').onclick = async () => {
    const body = {};
    for (const f of fields) {
      const el = o.querySelector('#f_' + f.k);
      if (f.type === 'image') { const file = el.files && el.files[0]; if (file) { const url = await uploadImage(file); if (!url) return; body[f.k] = url; } continue; }
      let v = f.type === 'check' ? el.checked : el.value.trim();
      if (f.type === 'number') v = v === '' ? null : Number(v);
      if (v === '') v = null;
      if (f.req && (v === null || v === '')) return toast(t(f.k) + ' *', true);
      body[f.k] = v;
    }
    const q = rec ? sb.from(m.table).update(body).eq('id', rec.id) : sb.from(m.table).insert(body);
    const {error} = await q;
    if (error) return toast(error.message, true);
    o.remove(); toast(t('saved')); await loadRefs(); if (after) after(); else renderCrud(key);
  };
}

/* ---------- الصفحات الخاصة ---------- */
async function count(tbl){ const {count:c} = await sb.from(tbl).select('*',{count:'exact',head:true}); return c || 0; }
let dashPer = 'today';
async function pageDashboard(){
  clearInterval(window.__dashT);
  const rich = has('page.analytics') && has('sales.report');
  const [b,i,s,rc] = await Promise.all([count('branches'), count('items'), count('suppliers'), count('recipes')]);
  let act = '', invTiles = '', salesTiles = '';
  try { invTiles = await invDashTiles(); } catch (e) {}
  if (!rich) { try { salesTiles = await salesDashTiles(); } catch (e) {} }
  if (has('audit.view')) {
    const {data} = await sb.from('audit_logs').select('*').order('created_at',{ascending:false}).limit(8);
    act = `<div class="card tw"><h3>${t('recent_activity')}</h3><table><tbody>${(data||[]).map(a =>
      `<tr><td>${df(a.created_at)}</td><td>${esc(a.user_name)}</td><td>${esc(a.action)}</td><td>${esc(a.table_name)}</td></tr>`).join('')}</tbody></table></div>`;
  }
  let live = '';
  if (rich) {
    const dd = n => { const x = new Date(); x.setDate(x.getDate() - n); return lcl(x); };
    const now = new Date(), mDays = now.getDate();
    const len = dashPer === 'today' ? 1 : dashPer === 'week' ? 7 : mDays;
    const cur = {p_from: dd(len - 1), p_to: dd(0)}, prv = {p_from: dd(2 * len - 1), p_to: dd(len)};
    const [rc1, rp1, ri1] = await Promise.all([sb.rpc('an_sales', cur), sb.rpc('an_sales', prv), sb.rpc('an_items', cur)]);
    const c = rc1.data, p = rp1.data, it = (ri1.data || {}).items || [];
    if (c) {
      const k = c.kpi || {}, pk = (p && p.kpi) || {}, rt = c.returns || {};
      const delta = (a, b2, inv) => { a = Number(a) || 0; b2 = Number(b2) || 0; if (!b2) return a ? `<small style="color:var(--ok)">▲ ${L('جديد', 'new')}</small>` : ''; const d = (a - b2) / b2 * 100, good = inv ? d <= 0 : d >= 0; return `<small style="color:var(${good ? '--ok' : '--bad'});font-weight:600">${d >= 0 ? '▲' : '▼'} ${Math.abs(d).toFixed(0)}%</small>`; };
      const kt = (go, ic, lab, val, dl) => `<div class="card stat" ${go ? `data-go="${go}" style="cursor:pointer;transition:transform .12s" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform=''"` : ''}><b style="font-size:20px">${val}</b><span>${ic} ${lab}</span>${dl || ''}</div>`;
      const chips = [['today', L('اليوم', 'Today')], ['week', L('7 أيام', '7 days')], ['month', L('الشهر ده', 'This month')]].map(([k2, l]) => `<button class="btn s ${dashPer === k2 ? '' : 'g'}" data-dp="${k2}">${l}</button>`).join('');
      const trend = dashPer === 'today' ? Array.from({length: 24}, (_, h) => ({l: h + ':00', v: Number(((c.by_hour || []).find(x => x.hour === h) || {}).total) || 0})).filter((x, h) => h <= now.getHours()) : (c.by_day || []).map(x => ({l: x.day, v: Number(x.total) || 0, x: x.invoices + ' ' + L('فاتورة', 'invoices')}));
      const AP = m => ({cash: L('كاش', 'Cash'), card: L('فيزا', 'Card'), instapay: L('إنستا باي', 'InstaPay'), wallet: L('محفظة', 'Wallet'), fawry: L('فوري', 'Fawry'), credit: L('رصيد', 'Credit')}[m] || m);
      const q = [['pos', 'sales.pos', '🛒', L('كاشير', 'POS')], ['purchases', 'page.purchases', '🧾', L('مشتريات', 'Purchases')], ['production', 'page.production', '👨‍🍳', L('إنتاج', 'Production')], ['expenses', 'page.expenses', '💸', L('مصروف', 'Expense')], ['catering', 'page.catering', '🍽️', L('كيترينج', 'Catering')], ['analytics', 'page.analytics', '📊', L('التحليلات', 'Analytics')]].filter(x => has(x[1]));
      live = `<div class="card" style="margin-bottom:12px;display:flex;gap:10px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:200px"><b style="font-size:16px">${L('أهلاً', 'Hi')} ${esc((me && (me.full_name || me.name)) || '')} 👋</b><div style="color:var(--mu);font-size:12.5px">${new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', {weekday: 'long', day: 'numeric', month: 'long'})} · ${L('بيتحدّث تلقائيًا كل دقيقة', 'auto-refresh every minute')} · <span id="dashTs">${new Date().toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-GB', {hour: '2-digit', minute: '2-digit'})}</span></div></div>${chips}<button class="btn s g" id="dashR" title="${L('تحديث', 'Refresh')}">🔄</button></div>
        <div class="grid">${kt('analytics', '💰', L('المبيعات', 'Sales'), money(k.total), delta(k.total, pk.total))}${kt('analytics', '🧾', L('الفواتير', 'Invoices'), nf(k.invoices), delta(k.invoices, pk.invoices))}${kt('analytics', '🎫', L('متوسط الفاتورة', 'Avg ticket'), money(k.avg_ticket), delta(k.avg_ticket, pk.avg_ticket))}
        ${k.profit != null ? kt('finance', '📈', L('الربح الإجمالي', 'Gross profit'), money(k.profit), delta(k.profit, pk.profit)) : ''}${kt('sales', '↩️', L('المرتجعات', 'Returns'), nf(rt.count) + ' · ' + money(rt.amount), delta(rt.amount, ((p && p.returns) || {}).amount, true))}${kt('analytics', '🏷️', L('الخصومات', 'Discounts'), money(k.discount), delta(k.discount, pk.discount, true))}</div>
        <div style="height:12px"></div>${anLine(dashPer === 'today' ? L('المبيعات خلال اليوم (بالساعة)', 'Sales today by hour') : L('اتجاه المبيعات', 'Sales trend'), trend)}
        <div class="grid">${anDonut(L('طرق الدفع', 'Payment mix'), (c.by_method || []).map(x => ({l: AP(x.method), v: Number(x.total) || 0})))}${anHBars('🏆 ' + L('ترتيب الكاشير', 'Cashier ranking'), (c.by_cashier || []).map(x => ({l: x.name, v: Number(x.total) || 0})))}${anHBars('🍽️ ' + L('أكتر الأصناف مبيعًا', 'Top items'), it.slice().sort((x, y) => y.qty - x.qty).slice(0, 6).map(x => ({l: x.name, v: Number(x.qty) || 0})), {count: 1})}</div>
        ${q.length ? `<div class="card" style="margin-bottom:12px"><b>⚡ ${L('اختصارات سريعة', 'Quick actions')}</b><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${q.map(x => `<button class="btn g" data-go="${x[0]}">${x[2]} ${x[3]}</button>`).join('')}</div></div>` : ''}`;
    }
  }
  $('#content').innerHTML = `<div class="bar"><h1>${t('dashboard')}</h1></div>${live}${salesTiles}
    ${invTiles ? `<h3 style="margin:14px 0 6px">${L('المخزون والتنبيهات', 'Stock & alerts')}</h3>` : ''}${invTiles}
    <div class="grid"><div class="card stat"><b>${nf(b)}</b><span>${t('total_branches')}</span></div>
    <div class="card stat"><b>${nf(i)}</b><span>${t('total_items')}</span></div>
    <div class="card stat"><b>${nf(s)}</b><span>${t('total_suppliers')}</span></div>
    <div class="card stat"><b>${nf(rc)}</b><span>${t('total_recipes')}</span></div></div>${act}`;
  document.querySelectorAll('[data-dp]').forEach(x => x.onclick = () => { dashPer = x.dataset.dp; pageDashboard(); });
  document.querySelectorAll('[data-go]').forEach(x => x.onclick = () => { const n = document.querySelector(`.nav[data-p="${x.dataset.go}"]`); if (n) n.click(); });
  const rb = document.getElementById('dashR'); if (rb) rb.onclick = () => pageDashboard();
  if (typeof anTipInit === 'function') anTipInit();
  window.__dashT = setInterval(() => { if (page !== 'dashboard') return clearInterval(window.__dashT); if (!document.querySelector('.modal,.overlay')) pageDashboard(); }, 60000);
}
async function pageAudit(){
  const {data,error} = await sb.from('audit_logs').select('*').order('created_at',{ascending:false}).limit(200);
  if (error) return $('#content').innerHTML = `<div class="card">${esc(error.message)}</div>`;
  const rows = data || [];
  $('#content').innerHTML = `<div class="bar"><h1>${t('audit')}</h1></div><div class="card tw"><table><thead><tr>
    <th>${t('date')}</th><th>${t('user')}</th><th>${t('action')}</th><th>${t('table')}</th><th>${t('details')}</th></tr></thead><tbody>
    ${rows.map((a,i) => `<tr><td>${df(a.created_at)}</td><td>${esc(a.user_name)}</td><td>${esc(a.action)}</td><td>${esc(a.table_name)}</td>
      <td><button class="btn s g" data-d="${i}">${t('details')}</button></td></tr>`).join('') || `<tr><td colspan="5">${t('no_data')}</td></tr>`}</tbody></table></div>`;
  document.querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
    const a = rows[b.dataset.d];
    openModal(`<h3>${esc(a.table_name)} · ${esc(a.action)}</h3><p>${t('old_value')}</p><pre>${esc(JSON.stringify(a.old_value,null,2))}</pre>
      <p>${t('new_value')}</p><pre>${esc(JSON.stringify(a.new_value,null,2))}</pre>`);
  });
}
async function dbUsage(){
  const box = $('#dbu'); if (!box) return;
  const {data:d, error} = await sb.rpc('db_usage');
  if (error || !d) { box.innerHTML = `<b>💾 ${lang === 'ar' ? 'حجم قاعدة البيانات' : 'Database size'}</b><p style="color:var(--mu)">${lang === 'ar' ? 'شغّل ملف المرحلة 12 في Supabase عشان تظهر الشاشة دي.' : 'Run the phase 12 SQL to enable this panel.'}</p>`; return; }
  const MB = 1048576, LIM = {db: 500 * MB, st: 1024 * MB}, mb = v => (v / MB).toFixed(v < 10 * MB ? 2 : 1) + ' MB';
  const bar = (label, v, lim) => { if (v == null) return ''; const p = Math.min(100, v * 100 / lim), col = p > 90 ? 'var(--bad)' : p > 70 ? '#e8a317' : 'var(--ok)';
    return `<div style="margin:10px 0"><div style="display:flex;justify-content:space-between"><b>${label}</b><span>${mb(v)} / ${mb(lim)} (${p.toFixed(1)}%)</span></div><div style="background:var(--c2);border-radius:99px;height:12px;margin-top:4px"><div style="width:${p}%;background:${col};height:12px;border-radius:99px"></div></div></div>`; };
  const p = d.db_bytes * 100 / LIM.db;
  box.innerHTML = `<b>💾 ${lang === 'ar' ? 'حجم قاعدة البيانات (الباقة المجانية)' : 'Database size (free plan)'}</b>
    ${bar(lang === 'ar' ? 'قاعدة البيانات' : 'Database', d.db_bytes, LIM.db)}${bar(lang === 'ar' ? 'ملفات وصور' : 'File storage', d.storage_bytes, LIM.st)}
    ${p > 70 ? `<div class="tag off" style="display:block;margin:6px 0;padding:8px">⚠️ ${lang === 'ar' ? 'المساحة قربت تخلص. خد نسخة احتياطية وأرشف البيانات القديمة أو رقّي الباقة.' : 'Space is running low. Back up and archive old data, or upgrade.'}</div>` : `<div style="color:var(--mu);font-size:13px">${lang === 'ar' ? 'المساحة كويسة.' : 'Plenty of space.'}</div>`}
    <div style="color:var(--mu);font-size:13px;margin:6px 0">${lang === 'ar' ? 'الفواتير' : 'Sales'}: ${d.sales_total} · ${lang === 'ar' ? 'طلبات QR' : 'QR orders'}: ${d.orders_total}</div>
    <div class="tw"><table><thead><tr><th>${lang === 'ar' ? 'الجدول' : 'Table'}</th><th>${lang === 'ar' ? 'الحجم' : 'Size'}</th><th>${lang === 'ar' ? 'عدد الصفوف' : 'Rows'}</th></tr></thead><tbody>${(d.tables || []).slice(0, 10).map(x => `<tr><td dir="ltr">${esc(x.name)}</td><td>${mb(x.bytes)}</td><td>${nf(x.rows)}</td></tr>`).join('')}</tbody></table></div>
    <small style="color:var(--mu)">${lang === 'ar' ? 'حدود الباقة المجانية تقريبية (500 ميجا قاعدة / 1 جيجا ملفات) وممكن تتغيّر؛ راجع Supabase للتأكيد.' : 'Free-plan limits are approximate and may change; confirm in Supabase.'}</small>`;
}
async function pageSettings(){
  const {data} = await sb.from('app_settings').select('*');
  const dl = (data||[]).find(x => x.key==='default_language');
  const cur = (data||[]).find(x => x.key==='currency');
  const canSet = has('settings.manage');
  $('#content').innerHTML = `<div class="bar"><h1>${t('settings')}</h1></div><div class="card" style="max-width:480px">
    <div class="fl"><label>${t('my_language')}</label><select id="ml"><option value="ar">العربية</option><option value="en">English</option></select></div>
    <div class="fl"><label>${t('theme')}</label><select id="thm"><option value="light">${t('theme_light')}</option><option value="dark">${t('theme_dark')}</option><option value="auto">${t('theme_auto')}</option></select></div>
    <div class="fl"><label>${t('default_language')}</label><select id="dl" ${canSet?'':'disabled'}><option value="ar">العربية</option><option value="en">English</option></select></div>
    <div class="fl"><label>${t('currency')}</label><input value="${esc(cur ? cur.value : 'EGP')}" disabled></div>
    <div class="fl"><label>🎨 ${lang === 'ar' ? 'لون التطبيق' : 'Accent color'}</label><div style="display:flex;gap:10px;flex-wrap:wrap" id="acc">${Object.entries(ACCENTS).map(([k, a]) => `<button type="button" data-ac="${k}" title="${lang === 'ar' ? a.n : a.e}" style="width:38px;height:38px;border-radius:50%;border:3px solid ${accentKey() === k ? 'var(--tx)' : 'transparent'};background:${a.l[0]};cursor:pointer"></button>`).join('')}</div></div></div>
    ${canSet ? `<div id="dbu" class="card" style="max-width:720px;margin-top:14px">…</div>` : ''}`;
  document.querySelectorAll('#acc [data-ac]').forEach(b => b.onclick = () => { setAccent(b.dataset.ac); document.querySelectorAll('#acc [data-ac]').forEach(x => x.style.borderColor = x === b ? 'var(--tx)' : 'transparent'); });
  if (canSet) dbUsage();
  $('#ml').value = lang; $('#ml').onchange = e => setLang(e.target.value);
  $('#thm').value = themeMode(); $('#thm').onchange = e => setTheme(e.target.value);
  $('#dl').value = dl ? dl.value : 'ar';
  $('#dl').onchange = async e => {
    const {error} = await sb.from('app_settings').update({value:e.target.value}).eq('key','default_language');
    error ? toast(error.message, true) : toast(t('saved'));
  };
}

sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT') { me = null; renderAuth(); } });
boot();
