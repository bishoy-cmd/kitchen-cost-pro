/* Kitchen Cost Pro - المرحلة 4: المبيعات (يُحمَّل بعد inventory.js وقبل app.js) */

const SI18N = {
ar:{
 pos:'الكاشير', sales:'المبيعات', menu:'قائمة الفروع', role_cashier:'كاشير',
 no_branch:'حسابك غير مرتبط بفرع. اطلب من المالك ربط حسابك بفرع.',
 pos_search:'ابحث عن وجبة...', pos_empty_menu:'مفيش وجبات في قائمة الفرع ده. المالك بيضيفها من صفحة "قائمة الفروع".',
 avail:'متاح', left_n:'باقي', sold_out:'نفد', cart:'الطلب', cart_empty:'اضغط على وجبة لإضافتها',
 subtotal:'الإجمالي', discount:'خصم', discount_reason:'سبب الخصم', total:'المطلوب', pay_method:'طريقة الدفع',
 cash:'كاش', card:'كارت', credit:'رصيد استبدال', cash_received:'المبلغ المستلم', change_due:'الباقي للعميل',
 confirm_sale:'إتمام البيع', clear_cart:'مسح الطلب', max_reached:'مفيش أكتر من كده في مخزون الفرع', sale_done:'تم البيع',
 receipt:'إيصال', print:'طباعة', whatsapp:'واتساب', new_sale:'بيع جديد', sale_no:'رقم الفاتورة', cashier:'الكاشير', time:'الوقت',
 return_exchange:'مرتجع / استبدال', today_bills:'فواتير اليوم', pick_sale:'اختر الفاتورة', find_sale:'رقم الفاتورة (مثال S-000123)',
 find:'بحث', recent_sales:'آخر الفواتير', return_qty:'كمية المرتجع', sold_qty:'المباع', already_ret:'مرتجع سابقًا',
 return_reason:'سبب المرتجع (اختار من القائمة)', restock_chk:'الوجبة لم تُحضَّر — رجّع مكوناتها للمخزن',
 restock_hint:'لو الوجبة اتحضّرت وهتترمي سيب الخانة فاضية: بتتسجل خسارة ولا يرجع شيء للمخزن.',
 refund_method:'طريقة رد المبلغ', mode_return:'مرتجع فقط', mode_exchange:'استبدال بوجبة أخرى',
 refund_value:'قيمة المرتجع', new_meals_value:'قيمة الوجبات الجديدة', customer_pays:'العميل يدفع', give_back:'رجّع للعميل', even:'بدون فرق',
 add_meal:'+ أضف وجبة بديلة', do_return:'تنفيذ المرتجع', do_exchange:'تنفيذ الاستبدال', return_done:'تم المرتجع', exchange_done:'تم الاستبدال',
 pick_lines:'حدد كمية مرتجعة واحدة على الأقل', pick_new:'اختر الوجبة البديلة', reason_needed:'اختار سبب المرتجع (ولو «سبب آخر» اكتب ملاحظة)',
 back:'رجوع', close:'إغلاق', view:'عرض', returned:'مرتجع', exchange:'استبدال', sale:'بيع', type:'النوع', amount:'المبلغ', by:'بواسطة', branch:'الفرع',
 tab_overview:'نظرة الفروع', tab_report:'تقرير المبيعات', tab_ops:'كل العمليات', tab_stock:'المخزون والوجبات', tab_menu:'قائمة الفرع', tab_bills:'فواتير اليوم',
 today:'اليوم', yesterday:'أمس', week:'آخر 7 أيام', month:'هذا الشهر', custom:'فترة محددة', from:'من', to:'إلى', all_branches:'كل الفروع', all_types:'الكل',
 sales_today:'مبيعات اليوم', invoices:'فواتير', net_today:'الصافي بعد المرتجع', refunds:'المرتجعات', meals_out:'وجبات نفدت', items_out_n:'أصناف نفدت', items_low_n:'أصناف منخفضة',
 details:'تفاصيل', share:'مشاركة', all_branches_summary:'ملخص كل الفروع', menu_of:'من', ok_label:'تمام',
 r_count:'عدد الفواتير', r_gross:'قبل الخصم', r_disc:'الخصومات', r_sales:'صافي المبيعات', r_refunds:'المرتجعات', r_net:'الصافي بعد المرتجع',
 r_cash:'كاش (صافي)', r_card:'إلكتروني: كارت وإنستا باي ومحافظ (صافي)', r_cogs:'تكلفة المبيعات', r_profit:'الربح التقريبي', by_meal:'حسب الوجبة', by_cashier:'حسب الكاشير', by_branch:'حسب الفرع',
 meal:'الوجبة', qty_sold:'المباع', qty_ret:'المرتجع', revenue:'الإيراد', export_csv:'تصدير CSV',
 meals_avail:'الوجبات المتاحة', limiting:'اللي بيحدد الكمية', low_stock_items:'الأصناف الناقصة', stock_all_ok:'مفيش نقص حاليًا',
 stock_note:'عدد الوجبات تقريبي: محسوب من المكونات المتاحة (بدون الدفعات المنتهية) وبيقل مع كل بيعة.',
 on_menu:'ظاهرة في الفرع', price:'السعر', add_all_recipes:'إضافة كل الوصفات للفرع', menu_added:'تمت الإضافة',
 menu_hint:'اختار الوجبات اللي تظهر للكاشير في كل فرع وسعرها فيه. السعر لكل فرع مستقل. تغيير السعر هنا لا يغيّر الفواتير القديمة.',
 recipe_price:'سعر الوصفة', set_price_first:'حدد سعرًا أكبر من صفر',
 drawer_cash:'كاش الدرج', drawer_card:'إلكتروني', bills_note:'الفواتير المعروضة آخر 24 ساعة. المرتجع للكاشير متاح خلال 24 ساعة من البيع.',
 wa_title:'مشاركة عبر واتساب', wa_phone:'رقم الواتساب (اختياري)', wa_open:'فتح واتساب', wa_copy:'نسخ النص', copied:'تم النسخ',
 wa_note:'الزرار بيفتح واتساب والرسالة جاهزة وإنت بتضغط إرسال. الإرسال التلقائي بدون ضغط يحتاج خدمة واتساب بيزنس المدفوعة.',
 wa_ops_title:'عمليات', wa_trunc:'... والباقي في التطبيق',
 ty_sale:'بيع', ty_sale_return:'مرتجع بيع',
 err_s_combo:'الكومبو غير متاح', err_s_stock:'المخزون لا يكفي', err_s_meal:'الوجبة غير متاحة في قائمة هذا الفرع', err_s_noing:'الوصفة بلا مكونات — راجعها قبل البيع',
 err_s_unit:'الوصفة فيها وحدة غير مناسبة — راجعها قبل البيع', err_s_cash:'المبلغ المستلم أقل من المطلوب', err_s_disc:'ليس لديك صلاحية الخصم',
 err_s_discreason:'سبب الخصم مطلوب', err_s_discbig:'الخصم أكبر من الإجمالي', err_s_window:'انتهت مهلة المرتجع (24 ساعة) — اطلب من مدير الفرع',
 err_s_retmore:'لا يمكن إرجاع أكتر من المباع', err_s_pay:'طريقة الدفع غير صحيحة', err_s_qty:'الكمية غير صحيحة', err_s_nowh:'الفرع بلا مخزن',
 err_s_notfound:'الفاتورة غير موجودة', needed:'المطلوب',
 all_cats:'الكل', hold:'تعليق الطلب', held:'معلّقة', resume:'استرجاع', held_none:'مفيش طلبات معلّقة', held_saved:'تم تعليق الطلب', held_replace:'الطلب الحالي هيتمسح. تكمل؟', exact:'بالظبط',
 close_shift:'إغلاق الوردية', counted_cash:'الكاش الموجود فعليًا في الدرج', shift_note:'ملاحظة (اختياري)', shift_blind:'عدّ الكاش اللي في الدرج وأدخل المبلغ. النظام هيقارنه بالمبيعات بعد التأكيد.',
 shift_confirm:'تأكيد إغلاق الوردية؟ لا يمكن التراجع.', expected_cash:'المتوقع', diff:'الفرق', short_:'عجز', over_:'زيادة', balanced:'مطابق', closings:'إغلاق الورديات', shift_done:'تم إغلاق الوردية',
 today_tally:'اليوم', kb_hint:'اختصارات: / للبحث · Enter عند المبلغ لإتمام البيع · F9 إتمام', by_user:'بواسطة', shift_range:'الفترة',
},
en:{
 pos:'Cashier', sales:'Sales', menu:'Branch menus', role_cashier:'Cashier',
 no_branch:'Your account is not linked to a branch. Ask the owner to link it.',
 pos_search:'Search meals...', pos_empty_menu:'This branch has no meals yet. The owner adds them from "Branch menus".',
 avail:'Available', left_n:'Left', sold_out:'Sold out', cart:'Order', cart_empty:'Tap a meal to add it',
 subtotal:'Subtotal', discount:'Discount', discount_reason:'Discount reason', total:'Total due', pay_method:'Payment method',
 cash:'Cash', card:'Card', credit:'Exchange credit', cash_received:'Cash received', change_due:'Change due',
 confirm_sale:'Complete sale', clear_cart:'Clear order', max_reached:'No more in this branch stock', sale_done:'Sale completed',
 receipt:'Receipt', print:'Print', whatsapp:'WhatsApp', new_sale:'New sale', sale_no:'Invoice no.', cashier:'Cashier', time:'Time',
 return_exchange:'Return / Exchange', today_bills:"Today's invoices", pick_sale:'Pick the invoice', find_sale:'Invoice no. (e.g. S-000123)',
 find:'Find', recent_sales:'Recent invoices', return_qty:'Return qty', sold_qty:'Sold', already_ret:'Already returned',
 return_reason:'Return reason (choose from the list)', restock_chk:'Meal was not prepared — put its ingredients back in stock',
 restock_hint:'If the meal was prepared and will be thrown away, leave this unchecked: it is recorded as a loss and nothing returns to stock.',
 refund_method:'Refund method', mode_return:'Return only', mode_exchange:'Exchange for another meal',
 refund_value:'Return value', new_meals_value:'New meals value', customer_pays:'Customer pays', give_back:'Give back to customer', even:'No difference',
 add_meal:'+ Add replacement meal', do_return:'Process return', do_exchange:'Process exchange', return_done:'Return recorded', exchange_done:'Exchange recorded',
 pick_lines:'Select at least one quantity to return', pick_new:'Choose the replacement meal', reason_needed:'Choose a return reason (add a note for "Other")',
 back:'Back', close:'Close', view:'View', returned:'Return', exchange:'Exchange', sale:'Sale', type:'Type', amount:'Amount', by:'By', branch:'Branch',
 tab_overview:'Branches overview', tab_report:'Sales report', tab_ops:'All operations', tab_stock:'Stock & meals', tab_menu:'Branch menu', tab_bills:"Today's invoices",
 today:'Today', yesterday:'Yesterday', week:'Last 7 days', month:'This month', custom:'Custom', from:'From', to:'To', all_branches:'All branches', all_types:'All',
 sales_today:"Today's sales", invoices:'invoices', net_today:'Net after returns', refunds:'Returns', meals_out:'meals sold out', items_out_n:'items out', items_low_n:'items low',
 details:'Details', share:'Share', all_branches_summary:'All branches summary', menu_of:'of', ok_label:'OK',
 r_count:'Invoices', r_gross:'Before discounts', r_disc:'Discounts', r_sales:'Net sales', r_refunds:'Returns', r_net:'Net after returns',
 r_cash:'Cash (net)', r_card:'Electronic: card, InstaPay, wallets (net)', r_cogs:'Cost of sales', r_profit:'Approx. profit', by_meal:'By meal', by_cashier:'By cashier', by_branch:'By branch',
 meal:'Meal', qty_sold:'Sold', qty_ret:'Returned', revenue:'Revenue', export_csv:'Export CSV',
 meals_avail:'Meals available', limiting:'Limited by', low_stock_items:'Items needing attention', stock_all_ok:'No shortages right now',
 stock_note:'Meal counts are approximate: computed from available ingredients (expired lots excluded) and drop with every sale.',
 on_menu:'On branch menu', price:'Price', add_all_recipes:'Add all recipes to this branch', menu_added:'Added',
 menu_hint:'Choose which meals the cashier sees in each branch and their price there. Prices are per branch. Changing a price does not change old invoices.',
 recipe_price:'Recipe price', set_price_first:'Set a price above zero',
 drawer_cash:'Cash in drawer', drawer_card:'Electronic', bills_note:'Showing the last 24 hours. Cashiers can process returns within 24 hours of the sale.',
 wa_title:'Share via WhatsApp', wa_phone:'WhatsApp number (optional)', wa_open:'Open WhatsApp', wa_copy:'Copy text', copied:'Copied',
 wa_note:'The button opens WhatsApp with the message ready; you press send. Fully automatic sending needs the paid WhatsApp Business API.',
 wa_ops_title:'Operations', wa_trunc:'... more in the app',
 ty_sale:'Sale', ty_sale_return:'Sale return',
 err_s_combo:'Combo is not available', err_s_stock:'Not enough stock', err_s_meal:'This meal is not on this branch menu', err_s_noing:'Recipe has no ingredients — fix it before selling',
 err_s_unit:'Recipe has an invalid unit — fix it before selling', err_s_cash:'Cash received is less than the amount due', err_s_disc:'You are not allowed to give discounts',
 err_s_discreason:'Discount reason is required', err_s_discbig:'Discount is larger than the total', err_s_window:'Return window (24h) has passed — ask the branch manager',
 err_s_retmore:'Cannot return more than sold', err_s_pay:'Invalid payment method', err_s_qty:'Invalid quantity', err_s_nowh:'Branch has no warehouse',
 err_s_notfound:'Invoice not found', needed:'Needed',
 all_cats:'All', hold:'Hold order', held:'Held', resume:'Resume', held_none:'No held orders', held_saved:'Order held', held_replace:'The current order will be cleared. Continue?', exact:'Exact',
 close_shift:'Close shift', counted_cash:'Cash actually in the drawer', shift_note:'Note (optional)', shift_blind:'Count the cash in the drawer and enter it. The system compares it with sales after you confirm.',
 shift_confirm:'Confirm closing the shift? This cannot be undone.', expected_cash:'Expected', diff:'Difference', short_:'Short', over_:'Over', balanced:'Balanced', closings:'Shift closings', shift_done:'Shift closed',
 today_tally:'Today', kb_hint:'Shortcuts: / search · Enter on amount to complete · F9 complete', by_user:'By', shift_range:'Period',
}};
Object.assign(II18N.ar, {ty_sale:SI18N.ar.ty_sale, ty_sale_return:SI18N.ar.ty_sale_return});
Object.assign(II18N.en, {ty_sale:SI18N.en.ty_sale, ty_sale_return:SI18N.en.ty_sale_return});

/* ---------- أدوات مساعدة ---------- */
const RET_REASONS = [['changed_mind', 'العميل غيّر رأيه', 'Customer changed mind'], ['wrong_order', 'خطأ في تسجيل الطلب', 'Order entry mistake'], ['wrong_item', 'الوجبة غير المطلوبة', 'Wrong item served'], ['quality', 'شكوى من الجودة / الطعم', 'Quality / taste complaint'],
  ['cold_late', 'الأكل برد أو اتأخر', 'Cold or late'], ['missing', 'ناقص صنف أو إضافة', 'Missing item / extra'], ['damaged', 'تالف / وقع', 'Damaged / dropped'], ['duplicate', 'فاتورة مكررة', 'Duplicate sale'], ['other', 'سبب آخر', 'Other']];
const SALE_COLS = 'pay_ref,id,sale_no,branch_id,subtotal,discount,discount_reason,total,credit_applied,paid,payment_method,cash_received,exchange_return_id,cashier_name,created_at';
const RET_COLS = 'id,return_no,sale_id,sale_no,branch_id,refund_amount,credit_used,cash_out,method,reason,restock,exchange_sale_id,user_name,created_at';
const LINE_COLS = 'id,sale_id,recipe_id,name_ar,name_en,qty,returned_qty,unit_price,line_net,combo_id,combo_name';
const lnLabel = l => (l.combo_name ? '🎁 ' + l.combo_name + ' · ' : '') + mname(l);
const linesOf = o => Object.entries(o).map(([id, qty]) => id.startsWith('c:') ? {combo_id: id.slice(2), qty} : {recipe_id: id, qty});
const SERR = [['Not enough stock of','err_s_stock'],['Combo is not available','err_s_combo'],['Meal is not available','err_s_meal'],['has no ingredients','err_s_noing'],
  ['invalid unit conversion','err_s_unit'],['Cash received is less','err_s_cash'],['Not allowed to give discounts','err_s_disc'],
  ['discount reason','err_s_discreason'],['Discount is larger','err_s_discbig'],['Return window','err_s_window'],
  ['Cannot return more','err_s_retmore'],['Invalid payment','err_s_pay'],['Invalid quantity','err_s_qty'],
  ['no warehouse','err_s_nowh'],['Sale not found','err_s_notfound'],['Sale line not found','err_s_notfound']];
function sErr(msg){
  const e = SERR.find(([k]) => String(msg).includes(k));
  if (!e) return rpcErr(msg);
  let x = t(e[1]);
  const m = String(msg).match(/stock of (.+?) \(available ([\d.]+), needed ([\d.]+)\)/);
  if (m) { const p = m[1].split('|'); const label = lang === 'ar' ? (p[1] || p[0]) : (p[2] || p[1] || p[0]);
    x += ` — ${label}: ${t('available')} ${nq(Number(m[2]))} · ${t('needed')} ${nq(Number(m[3]))}`; }
  return x;
}
async function srpc(name, args, okKey){
  const {data, error} = await sb.rpc(name, args);
  if (error) { toast(sErr(error.message), true); return {error}; }
  if (okKey !== null) toast(t(okKey || 'saved'));
  return {data};
}
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random()*16|0; return (c==='x'?r:(r&3|8)).toString(16); }));
const brName = id => nm(REF.branches.find(b => b.id === id));
const tmOnly = d => new Intl.DateTimeFormat(lang==='ar'?'ar-EG':'en-GB', {hour:'2-digit', minute:'2-digit'}).format(new Date(d));
const mname = r => lang === 'ar' ? (r.name_ar || r.name_en) : (r.name_en || r.name_ar);
const num = v => Number(v) || 0;
const r2 = v => Math.round(num(v) * 100) / 100;
function rangeOf(k, from, to){
  const d = new Date(); d.setHours(0,0,0,0); const day = 86400000; let a, b;
  if (k === 'today') { a = d; b = new Date(+d + day); }
  else if (k === 'yesterday') { a = new Date(+d - day); b = d; }
  else if (k === 'week') { a = new Date(+d - 6*day); b = new Date(+d + day); }
  else if (k === 'month') { a = new Date(d.getFullYear(), d.getMonth(), 1); b = new Date(+d + day); }
  else { a = new Date((from || '2000-01-01') + 'T00:00:00'); b = new Date(+new Date((to || from || '2000-01-01') + 'T00:00:00') + day); }
  return [a.toISOString(), b.toISOString()];
}
const ST = document.createElement('style');
ST.textContent = `
.pos{display:grid;grid-template-columns:1fr 360px;gap:14px;align-items:start}
.pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:10px}
.pm{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:8px;cursor:pointer;text-align:center;font-size:14px;position:relative}
.pm:hover{border-color:var(--prt)} .pm.out{opacity:.45;cursor:not-allowed}
.pm .pimg{height:78px;border-radius:10px;background:var(--c2);display:flex;align-items:center;justify-content:center;overflow:hidden;margin-bottom:6px}
.pm .pimg img{width:100%;height:100%;object-fit:cover} .pm .pn{font-weight:600;min-height:38px} .pm b{color:var(--prt)}
.pm .bd{position:absolute;top:6px;inset-inline-start:6px;font-size:11px;background:var(--okb);color:var(--okt);border-radius:999px;padding:1px 7px}
.pm .bd.w{background:var(--wb);color:var(--wt)} .pm .bd.z{background:var(--bb);color:var(--bt)}
.cartp{position:sticky;top:64px}
.cl{display:flex;align-items:center;gap:6px;padding:6px 0;border-bottom:1px solid var(--bd)}
.cl .nm{flex:1;min-width:0} .cl .q{display:flex;align-items:center;gap:4px}
.cl .q button{width:28px;height:28px;border-radius:8px;border:1px solid var(--bd);background:var(--card);cursor:pointer}
.big{font-size:22px;font-weight:700;color:var(--prt)}
.row2{display:flex;justify-content:space-between;gap:8px;margin:6px 0}
.pay{display:flex;gap:8px;margin:8px 0}.pay label{flex:1;border:1px solid var(--bd);border-radius:10px;padding:8px;text-align:center;cursor:pointer}
.pay input{display:none}.pay input:checked+span{font-weight:700;color:var(--prt)} .pay label:has(input:checked){border-color:var(--prt);background:var(--sel)}
.rc{font-family:Cairo,system-ui,sans-serif;max-width:340px;margin:auto}.rc h3{text-align:center;margin:4px 0}
.rc .ln{display:flex;justify-content:space-between;gap:8px;padding:3px 0;border-bottom:1px dashed var(--bd)}
.warnbox{background:var(--wb2);border:1px solid var(--wbd);border-radius:10px;padding:8px 10px;font-size:13px;color:var(--wt);margin:8px 0}
.stat.sm b{font-size:20px}
.chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.chip{border:1px solid var(--bd);background:var(--card);border-radius:999px;padding:5px 12px;cursor:pointer;font-size:13px}.chip.on{background:var(--pri);color:#fff;border-color:var(--prt)}
.quick{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.quick button{flex:1;min-width:56px;padding:7px 4px;border:1px solid var(--bd);background:var(--c3);border-radius:8px;cursor:pointer;font-weight:600}.quick button:hover{border-color:var(--prt)}
.tag.red{background:var(--bb);color:var(--bt)}.tag.org{background:var(--wb);color:var(--wt)}.tag.blue{background:var(--ib);color:var(--it)}
@media(max-width:900px){.pos{grid-template-columns:1fr}.cartp{position:static}}
@media print{body *{visibility:hidden}#rcpt,#rcpt *{visibility:visible}#rcpt{position:absolute;inset:0 auto auto 0;width:80mm}.ov{background:none}}
`;
document.head.appendChild(ST);

/* ---------- واتساب (مجاني: رابط wa.me برسالة جاهزة) ---------- */
function waPhone(p){ let d = String(p || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('0')) d = '20' + d.slice(1); return d; }
function waModal(text, withPhone = true){
  if (text.length > 1800) text = text.slice(0, 1800).replace(/\n[^\n]*$/, '') + '\n' + t('wa_trunc');
  const o = openModal(`<h3>💬 ${t('wa_title')}</h3>
    ${withPhone ? `<div class="fl"><label>${t('wa_phone')}</label><input id="wa_ph" dir="ltr" inputmode="tel" placeholder="01xxxxxxxxx"></div>` : ''}
    <div class="fl"><textarea id="wa_tx" rows="12" style="font-size:13px">${esc(text)}</textarea></div>
    <p style="color:var(--mu);font-size:12px">${t('wa_note')}</p>
    <div class="bar"><button class="btn" id="wa_go">${t('wa_open')}</button><button class="btn g" id="wa_cp">${t('wa_copy')}</button><button class="btn g" id="wa_x">${t('close')}</button></div>`);
  o.querySelector('#wa_x').onclick = () => o.remove();
  o.querySelector('#wa_go').onclick = () => {
    const ph = withPhone ? waPhone(o.querySelector('#wa_ph').value) : '';
    window.open(`https://wa.me/${ph}?text=${encodeURIComponent(o.querySelector('#wa_tx').value)}`, '_blank', 'noopener');
  };
  o.querySelector('#wa_cp').onclick = async () => {
    try { await navigator.clipboard.writeText(o.querySelector('#wa_tx').value); toast(t('copied')); }
    catch (e) { o.querySelector('#wa_tx').select(); document.execCommand && document.execCommand('copy'); toast(t('copied')); }
  };
  return o;
}
const PAYM = [['cash', '💵', 'كاش', 'Cash'], ['card', '💳', 'كارت / فيزا', 'Card'], ['instapay', '⚡', 'إنستا باي', 'InstaPay'], ['wallet', '📱', 'محفظة إلكترونية', 'E-wallet'], ['fawry', '🟡', 'فوري', 'Fawry']];
const payLbl = m => { const p = PAYM.find(x => x[0] === m); return p ? (lang === 'ar' ? p[2] : p[3]) : t(m === 'credit' ? 'credit' : m); };
const isElec = m => ['card', 'instapay', 'wallet', 'fawry'].includes(m);
function receiptText(s, lines){
  const L = [`🧾 ${t('app_name')}`, `${brName(s.branch_id)} · ${t('sale_no')}: ${s.sale_no}`, df(s.created_at), ''];
  lines.forEach(l => L.push(`• ${lnLabel(l)} × ${l.qty} = ${money(l.line_net)}`));
  L.push('');
  if (num(s.discount) > 0) L.push(`${t('discount')}: -${money(s.discount)}`);
  L.push(`${t('total')}: ${money(s.total)}`);
  if (num(s.credit_applied) > 0) L.push(`${t('credit')}: -${money(s.credit_applied)}`);
  L.push(`${t('pay_method')}: ${payLbl(s.payment_method)}${num(s.paid) > 0 ? ' · ' + money(s.paid) : ''}${s.pay_ref ? ' · #' + s.pay_ref : ''}`);
  return L.join('\n');
}

/* ---------- الكاشير ---------- */
let posShift = null, shiftOk = true, posBranch = null, cart = {}, posMenu = [], posKey = null, posQ = '', posDisc = '', posReason = '', posMethod = 'cash', posRef = '', posCash = '', posCat = '';
let posPromo = {code: '', cdisc: 0, phone: '', name: '', pts: 0, pval: 0, subAt: -1, info: ''};
const promoReset = () => { posPromo = {code: '', cdisc: 0, phone: '', name: '', pts: 0, pval: 0, subAt: -1, info: ''}; };
const promoDisc = sub => posPromo.subAt === sub ? Math.min(posPromo.cdisc + posPromo.pval, sub) : 0;
let posKit = (() => { try { return localStorage.getItem('kcp_poskit') === '1'; } catch (e) { return false; } })(), posType = 'pickup', posInfo = {table: '', name: '', phone: '', addr: ''};
const heldKey = () => 'kcp_held_' + posBranch;
const heldGet = () => { try { return JSON.parse(localStorage.getItem(heldKey()) || '[]'); } catch (e) { return []; } };
const heldSet = a => { try { localStorage.setItem(heldKey(), JSON.stringify(a)); } catch (e) {} };

const posDelOnline = () => posKit && has('page.orders') && posType === 'delivery';
/* ================= أوفلاين: البيع يكمّل ويتحفظ على الجهاز ويترفع لما النت يرجع ================= */
const OFFQ = 'kcp_offq', OFFF = 'kcp_offfail';
const offGet = k => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } };
const offSet = (k, a) => { try { localStorage.setItem(k, JSON.stringify(a)); } catch (e) {} };
const isNetErr = m => /fetch|network|timeout|load failed|offline|abort/i.test(m || '');
let offBusy = false;
function offBadge() {
  let b = document.getElementById('offB'); const q = offGet(OFFQ).length, f = offGet(OFFF).length, off = !navigator.onLine;
  if (!off && !q && !f) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('div'); b.id = 'offB'; b.style.cssText = 'position:fixed;top:0;inset-inline:0;z-index:60;text-align:center;padding:6px 10px;font-weight:700;font-size:14px;cursor:pointer;color:#fff'; document.body.appendChild(b); b.onclick = () => { if (offGet(OFFF).length) offFailModal(); else offSync(); }; }
  b.style.background = f ? '#b91c1c' : off ? '#b45309' : '#0369a1';
  b.textContent = f ? `⚠️ ${f} ${L('فاتورة فشل تسجيلها — اضغط للمراجعة', 'sales failed to post — tap to review')}` : off ? `📴 ${L('مفيش إنترنت — البيع شغّال وبيتحفظ على الجهاز', 'No internet — selling continues and is saved on this device')}${q ? ` (${q} ${L('مستنية', 'pending')})` : ''}` : `🔄 ${L('بنرفع', 'Uploading')} ${q} ${L('فاتورة محفوظة…', 'saved sales…')}`;
}
function offFailModal() {
  const f = offGet(OFFF);
  const o = openModal(`<h3>⚠️ ${L('فواتير اتباعت للزبون بس السيستم رفض تسجيلها', 'Sales given to customers but rejected by the system')}</h3><p style="color:var(--mu)">${L('غالباً الصنف خلص من المخزون. سجّلها يدوياً بعد ما تظبط المخزون، وبعدين احذفها من هنا.', 'Usually stock ran out. Re-enter them after fixing stock, then remove them here.')}</p>
    ${f.map((e, i) => `<div class="card" style="margin:6px 0"><b>${new Date(e.ts).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB')} — ${money(e.total)}</b><div style="font-size:.9em">${esc((e.names || []).join('، '))}</div><div style="color:var(--bad);font-size:.85em">${esc(sErr(e.err))}</div><button class="btn s g" data-x="${i}">🗑 ${L('حذف', 'Remove')}</button></div>`).join('') || '—'}
    <div class="bar"><button class="btn g" id="of_c">${t('close')}</button></div>`);
  o.querySelector('#of_c').onclick = () => o.remove();
  o.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { const a = offGet(OFFF); a.splice(Number(b.dataset.x), 1); offSet(OFFF, a); o.remove(); offBadge(); if (a.length) offFailModal(); });
}
async function offSync() {
  if (offBusy || !navigator.onLine || typeof sb === 'undefined') return;
  const q = offGet(OFFQ); if (!q.length) { offBadge(); return; }
  offBusy = true; let ok = 0;
  for (const e of q) {
    const {error} = await sb.rpc('sale_create', {p_branch: e.branch, p_lines: e.lines, p_method: e.method, p_discount: e.disc, p_reason: e.reason, p_cash: e.cash, p_key: e.key, p_ref: e.ref});
    if (error) {
      if (isNetErr(error.message)) break;
      const f = offGet(OFFF); f.push({...e, err: error.message}); offSet(OFFF, f); offSet(OFFQ, offGet(OFFQ).filter(x => x.key !== e.key)); continue;
    }
    offSet(OFFQ, offGet(OFFQ).filter(x => x.key !== e.key)); ok++;
  }
  offBusy = false; offBadge();
  if (ok) toast(`✅ ${L('اترفعت', 'Uploaded')} ${ok} ${L('فاتورة كانت محفوظة على الجهاز', 'saved sales')}`);
}
window.addEventListener('online', () => { offBadge(); setTimeout(offSync, 800); });
window.addEventListener('offline', offBadge);
setInterval(() => { if (navigator.onLine && offGet(OFFQ).length) offSync(); }, 20000);
setTimeout(() => { offBadge(); offSync(); }, 1500);
async function posOfflineSave(args, total) {
  const names = args.p_lines.map(l => { const r = posMenu.find(m => m.recipe_id === (l.recipe_id || ('c:' + l.combo_id))); return (r ? mname(r) : '') + ' × ' + l.qty; });
  const q = offGet(OFFQ); q.push({key: args.p_key, branch: args.p_branch, lines: args.p_lines, method: args.p_method, disc: args.p_discount, reason: args.p_reason, cash: args.p_cash, ref: args.p_ref, ts: Date.now(), total, names});
  offSet(OFFQ, q); offBadge();
  const o = openModal(`<div class="rc" id="rcpt"><h3>${t('app_name')}</h3><div style="text-align:center;color:var(--mu)">${esc(brName(args.p_branch))}</div>
    <div class="ln"><span>${t('time')}</span><span>${new Date().toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB')}</span></div><div class="ln"><span>${t('cashier')}</span><span>${esc(me.full_name)}</span></div>
    ${names.map(n => `<div class="ln"><span>${esc(n)}</span></div>`).join('')}
    <div class="ln"><b>${t('total')}</b><b class="big">${money(total)}</b></div><div class="ln"><span>${t('pay_method')}</span><span>${payLbl(args.p_method)}</span></div>
    <div style="text-align:center;color:var(--mu);font-size:12px">${L('إيصال مؤقت — الفاتورة الرسمية بتتسجّل لما النت يرجع', 'Temporary receipt — the official invoice posts when internet returns')}</div></div>
    <div class="bar" style="margin-top:12px"><div class="tag org" style="flex:1">📴 ${L('اتحفظت على الجهاز', 'Saved on this device')}</div><button class="btn" id="rP">🖨️ ${t('print')}</button><button class="btn g" id="rN">${t('new_sale')}</button></div>`);
  o.querySelector('#rP').onclick = () => window.print(); o.querySelector('#rN').onclick = () => o.remove();
}
async function pagePOS(){
  const brs = REF.branches.filter(b => b.is_active);
  if (!brs.length) return $('#content').innerHTML = `<div class="card">${t('no_branch')}</div>`;
  if (!brs.some(b => b.id === posBranch)) { posBranch = brs[0].id; cart = {}; posKey = null; }
  const mk = 'kcp_posmenu_' + posBranch; let cached = false, data, error;
  try { ({data, error} = navigator.onLine ? await sb.rpc('pos_menu', {p_branch: posBranch}) : {error: {message: 'offline'}}); } catch (e) { error = {message: 'fetch ' + e.message}; }
  if (error) {
    let c = null; try { c = JSON.parse(localStorage.getItem(mk) || 'null'); } catch (e) {}
    if (isNetErr(error.message) && c) { posMenu = c; cached = true; } else return $('#content').innerHTML = `<div class="card">${esc(sErr(error.message))}</div>`;
  } else posMenu = data || [];
  const cbr = cached ? {error: true} : await sb.rpc('pos_combos', {p_branch: posBranch});
  if (!cbr.error) posMenu = (cbr.data || []).map(c => ({recipe_id: 'c:' + c.combo_id, code: c.code, name_ar: c.name_ar, name_en: c.name_en, emoji: c.emoji || '🎁', image_url: null, price: c.price, capacity: c.capacity, category: L('🎁 كومبو', '🎁 Combos'), isCombo: true})).concat(posMenu);
  if (!cached) { try { localStorage.setItem(mk, JSON.stringify(posMenu)); } catch (e) {} }
  const d0 = new Date(); d0.setHours(0,0,0,0);
  let tally = []; let shift = null;
  if (!cached) { try { const {data: td} = await sb.from('sales').select('total,created_at').eq('branch_id', posBranch).gte('created_at', d0.toISOString()); tally = td || []; const sh = await sb.rpc('shift_current', {p_branch: posBranch}); shift = sh.data || null; shiftOk = !sh.error; } catch (e) {} }
  posShift = shift;
  $('#content').innerHTML = `<div class="bar"><h1>🛒 ${t('pos')}</h1>
    ${brs.length > 1 ? `<select id="pb" style="max-width:220px">${brs.map(b => `<option value="${b.id}" ${b.id===posBranch?'selected':''}>${esc(nm(b))}</option>`).join('')}</select>` : `<span class="tag">${esc(nm(brs[0]))}</span>`}
    <span class="tag blue">${t('today_tally')}: ${tally.length} ${t('invoices')} · ${money(tally.reduce((a, x) => a + num(x.total), 0))}</span>
    ${cached ? `<span class="tag org">📴 ${L('نسخة المنيو المحفوظة', 'Saved menu')}</span>` : shift ? `<span class="tag">🟢 ${L('وردية مفتوحة', 'Shift open')} ${tmOnly(shift.opened_at)} · ${L('عهدة', 'float')} ${money(shift.opening_cash)}</span>` : shiftOk ? `<button class="btn" id="pOpen" style="background:#16a34a">🟢 ${L('فتح وردية', 'Open shift')}</button>` : ''}
    <button class="btn g" id="pRet">↩️ ${t('return_exchange')}</button><button class="btn g" id="pHeld">⏸️ ${t('held')} (${heldGet().length})</button><button class="btn g" id="pClose">🔒 ${t('close_shift')}</button></div>
    <div class="pos"><div><input id="pQ" placeholder="${t('pos_search')}  ( / )" value="${esc(posQ)}"><div class="chips" id="pCats"></div><div class="pgrid" id="pGrid"></div><p style="color:var(--mu);font-size:12px">${t('kb_hint')}</p></div>
    <div class="card cartp" id="cartP"></div></div>`;
  if ($('#pb')) $('#pb').onchange = e => { posBranch = e.target.value; cart = {}; posKey = null; pagePOS(); };
  $('#pRet').onclick = () => openReturn();
  $('#pHeld').onclick = openHeld;
  $('#pClose').onclick = () => openClose(posBranch);
  if ($('#pOpen')) $('#pOpen').onclick = () => openShift(posBranch);
  $('#pQ').oninput = e => { posQ = e.target.value; drawGrid(); };
  drawCats(); drawGrid(); drawCart(); bindKeys();
}
function drawCats(){
  const cats = [...new Set(posMenu.map(r => r.category).filter(Boolean))];
  if (posCat && !cats.includes(posCat)) posCat = '';
  $('#pCats').innerHTML = cats.length ? [''].concat(cats).map(c => `<button class="chip ${posCat === c ? 'on' : ''}" data-c="${esc(c)}">${c ? esc(c) : t('all_cats')}</button>`).join('') : '';
  document.querySelectorAll('#pCats [data-c]').forEach(b => b.onclick = () => { posCat = b.dataset.c; drawCats(); drawGrid(); });
}
let keysBound = false;
function bindKeys(){
  if (keysBound) return; keysBound = true;
  document.addEventListener('keydown', e => {
    if (page !== 'pos' || document.querySelector('.ov')) return;
    const typing = ['INPUT','TEXTAREA','SELECT'].includes((e.target.tagName || ''));
    if (e.key === '/' && !typing && $('#pQ')) { e.preventDefault(); $('#pQ').focus(); }
    else if (e.key === 'F9' && $('#cGo') && !$('#cGo').disabled) { e.preventDefault(); $('#cGo').click(); }
    else if (e.key === 'Enter' && e.target.id === 'cC' && $('#cGo') && !$('#cGo').disabled) { e.preventDefault(); e.target.dispatchEvent(new Event('change')); setTimeout(() => $('#cGo') && $('#cGo').click(), 50); }
    else if (e.key === 'Escape' && e.target.id === 'pQ') { posQ = ''; e.target.value = ''; drawGrid(); }
  });
}
function capOf(r){ return r.capacity === null || r.capacity === undefined ? null : Number(r.capacity); }
function drawGrid(){
  const q = posQ.trim().toLowerCase();
  const list = posMenu.filter(r => (!posCat || r.category === posCat) && (!q || (r.name_ar + ' ' + (r.name_en || '') + ' ' + r.code).toLowerCase().includes(q)));
  $('#pGrid').innerHTML = list.length ? list.map(r => {
    const c = capOf(r); const inCart = cart[r.recipe_id] || 0;
    const bd = c === null ? '' : c <= 0 ? `<span class="bd z">${t('sold_out')}</span>` : c <= 5 ? `<span class="bd w">${t('left_n')} ${nq(c - inCart)}</span>` : `<span class="bd">${t('avail')} ${nq(c - inCart)}</span>`;
    return `<button class="pm ${c !== null && c <= 0 ? 'out' : ''}" data-r="${r.recipe_id}">${bd}<div class="pimg">${r.image_url ? `<img src="${esc(r.image_url)}" alt="">` : `<span class="embig">${esc(r.emoji || '🍽️')}</span>`}</div>
      <div class="pn">${esc(mname(r))}</div><b>${money(r.price)}</b></button>`;
  }).join('') : `<div class="card" style="grid-column:1/-1">${t('pos_empty_menu')}</div>`;
  document.querySelectorAll('#pGrid [data-r]').forEach(b => b.onclick = () => addToCart(b.dataset.r, 1));
}
function addToCart(rid, d){
  const r = posMenu.find(x => x.recipe_id === rid); if (!r) return;
  const c = capOf(r); const cur = cart[rid] || 0; const n = cur + d;
  if (d > 0 && c !== null && n > c) return toast(c <= 0 ? t('sold_out') : t('max_reached'), true);
  if (n <= 0) delete cart[rid]; else cart[rid] = Math.min(n, 999);
  drawGrid(); drawCart();
}
function quickCash(total){
  const out = [total];
  for (const step of [5, 10, 50, 100, 200, 500]) { const v = Math.ceil(total / step) * step; if (v > total && !out.includes(v)) out.push(v); if (out.length >= 5) break; }
  return out;
}
const cartSub = () => Object.entries(cart).reduce((s, [id, q]) => s + num((posMenu.find(x => x.recipe_id === id) || {}).price) * q, 0);
function drawCart(){
  const ids = Object.keys(cart); const sub = cartSub();
  const canDisc = has('sales.discount');
  const canPromo = has('coupons.apply') && navigator.onLine, pd = promoDisc(sub);
  let disc = pd > 0 ? pd : (canDisc ? Math.min(Math.max(num(posDisc), 0), sub) : 0);
  const total = Math.max(sub - disc, 0);
  $('#cartP').innerHTML = `<h3 style="margin-top:0">${t('cart')}</h3>
    ${ids.length ? ids.map(id => { const r = posMenu.find(x => x.recipe_id === id); return `<div class="cl"><div class="nm">${esc(mname(r))}<div style="color:var(--mu);font-size:12px">${money(r.price)}</div></div>
      <div class="q"><button data-m="${id}">−</button><b>${cart[id]}</b><button data-p="${id}">+</button></div><b>${money(num(r.price) * cart[id])}</b></div>`; }).join('') : `<p style="color:var(--mu)">${t('cart_empty')}</p>`}
    <div class="row2"><span>${t('subtotal')}</span><b>${money(sub)}</b></div>
    ${canPromo ? `<div class="fl" style="border:1px dashed var(--bd);border-radius:10px;padding:8px"><b>🎟️ ${L('كوبون / نقاط', 'Coupon / points')}</b>
      <div class="bar" style="margin-top:6px"><input id="pmC" placeholder="${L('كود الكوبون', 'Coupon code')}" value="${esc(posPromo.code)}" style="flex:1;text-transform:uppercase"><input id="pmP" inputmode="tel" placeholder="${L('موبايل الزبون', 'Customer phone')}" value="${esc(posPromo.phone)}" style="flex:1"></div>
      <div class="bar" style="margin-top:6px"><button type="button" class="btn g s" id="pmGo">${L('تطبيق', 'Apply')}</button>${pd > 0 ? `<button type="button" class="btn g s" id="pmNo">✕ ${L('إلغاء', 'Remove')}</button>` : ''}</div>
      ${posPromo.info ? `<div style="font-size:12px;color:var(--mu);margin-top:4px">${posPromo.info}</div>` : ''}</div>` : ''}
    ${canDisc && pd <= 0 ? `<div class="fl"><label>${t('discount')}</label><input id="cD" type="number" min="0" step="any" value="${esc(posDisc)}"></div>
      ${disc > 0 && pd <= 0 ? `<div class="fl"><label>${t('discount_reason')} *</label><input id="cR" value="${esc(posReason)}"></div>` : ''}` : ''}
    <div class="row2"><span>${t('total')}</span><span class="big">${money(total)}</span></div>
    <div class="pay" style="flex-wrap:wrap">${posDelOnline() ? `<small style="display:block;width:100%;color:var(--mu)">${L('التوصيل بيتدفع أونلاين بس (بدون كاش)', 'Delivery is paid online only (no cash)')}</small>` : ''}${PAYM.filter(p => !posDelOnline() || !['cash', 'card'].includes(p[0])).map(([k, i, a, e]) => `<label style="min-width:30%"><input type="radio" name="pm" value="${k}" ${posMethod === k ? 'checked' : ''}><span>${i} ${lang === 'ar' ? a : e}</span></label>`).join('')}</div>
    ${['instapay', 'wallet', 'fawry'].includes(posMethod) ? `<div class="fl"><label>${posMethod === 'wallet' ? L('اسم المحفظة ورقم العملية (فودافون كاش / اتصالات كاش / اورنج / WE)', 'Wallet name & transaction no.') : L('رقم العملية / المرجع (اختياري)', 'Transaction / reference no. (optional)')}</label><input id="cRef" value="${esc(posRef)}" maxlength="60"></div>
      <p style="color:var(--mu);font-size:12px;margin:0 0 6px">${L('اتأكد إن المبلغ وصل على الحساب/المحفظة قبل ما تأكد البيع.', 'Confirm the money arrived before confirming the sale.')}</p>` : ''}
    ${posMethod === 'cash' ? `<div class="fl"><label>${t('cash_received')}</label><input id="cC" type="number" min="0" step="any" value="${esc(posCash)}">
      ${total > 0 ? `<div class="quick">${quickCash(total).map(v => `<button type="button" data-q="${v}">${v === total ? t('exact') : nf(v)}</button>`).join('')}</div>` : ''}
      ${num(posCash) >= total && total > 0 && posCash !== '' ? `<div class="row2"><span>${t('change_due')}</span><b>${money(num(posCash) - total)}</b></div>` : ''}</div>` : ''}
    ${has('page.orders') ? `<div class="fl" style="border-top:1px dashed var(--bd);padding-top:8px"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="kS" ${posKit ? 'checked' : ''}> 👨‍🍳 <b>${L('إرسال الطلب لشاشة المطبخ', 'Send to the kitchen screen')}</b></label></div>
      ${posKit ? `<div class="pay" style="flex-wrap:wrap">${[['dine_in', '🍽️', 'صالة', 'Dine-in'], ['pickup', '🥡', 'تيك أواي', 'Takeaway'], ['delivery', '🛵', 'توصيل', 'Delivery']].map(([k, i, a, e]) => `<label style="min-width:30%"><input type="radio" name="kt" value="${k}" ${posType === k ? 'checked' : ''}><span>${i} ${lang === 'ar' ? a : e}</span></label>`).join('')}</div>
      ${posType === 'dine_in' ? `<div class="fl"><label>${L('رقم / اسم الترابيزة', 'Table')}</label><input id="kTb" maxlength="20" value="${esc(posInfo.table)}"></div>` : `<div class="fl"><label>${L('اسم الزبون', 'Customer name')}${posType === 'delivery' ? ' *' : ''}</label><input id="kNm" maxlength="60" value="${esc(posInfo.name)}"></div><div class="fl"><label>${L('الموبايل', 'Phone')}${posType === 'delivery' ? ' *' : ''}</label><input id="kPh" maxlength="20" inputmode="tel" value="${esc(posInfo.phone)}" style="direction:ltr;text-align:start"></div>`}
      ${posType === 'delivery' ? `<div class="fl"><label>${L('العنوان', 'Address')} *</label><textarea id="kAd" rows="2" maxlength="250">${esc(posInfo.addr)}</textarea></div>` : ''}` : ''}` : ''}
    <div class="bar"><button class="btn" id="cGo" ${ids.length ? '' : 'disabled'} style="flex:1">${t('confirm_sale')}</button>
      <button class="btn g" id="cHold" ${ids.length ? '' : 'disabled'}>⏸️</button><button class="btn g" id="cClr" ${ids.length ? '' : 'disabled'}>${t('clear_cart')}</button></div>`;
  document.querySelectorAll('#cartP [data-m]').forEach(b => b.onclick = () => addToCart(b.dataset.m, -1));
  document.querySelectorAll('#cartP [data-p]').forEach(b => b.onclick = () => addToCart(b.dataset.p, 1));
  document.querySelectorAll('#cartP [name=pm]').forEach(b => b.onchange = () => { posMethod = b.value; drawCart(); });
  if ($('#kS')) $('#kS').onchange = e => { posKit = e.target.checked; try { localStorage.setItem('kcp_poskit', posKit ? '1' : '0'); } catch (x) {} drawCart(); };
  document.querySelectorAll('#cartP [name=kt]').forEach(b => b.onchange = () => { posType = b.value; drawCart(); });
  [['kTb', 'table'], ['kNm', 'name'], ['kPh', 'phone'], ['kAd', 'addr']].forEach(([id, k]) => { const e = $('#' + id); if (e) e.oninput = ev => { posInfo[k] = ev.target.value; }; });
  if ($('#pmGo')) $('#pmGo').onclick = () => promoApply(sub);
  if ($('#pmNo')) $('#pmNo').onclick = () => { promoReset(); drawCart(); };
  if ($('#cD')) $('#cD').onchange = e => { posDisc = e.target.value; drawCart(); };
  if ($('#cR')) $('#cR').oninput = e => { posReason = e.target.value; };
  if ($('#cRef')) $('#cRef').oninput = e => { posRef = e.target.value; };
  if ($('#cC')) $('#cC').onchange = e => { posCash = e.target.value; drawCart(); };
  document.querySelectorAll('#cartP [data-q]').forEach(b => b.onclick = () => { posCash = String(b.dataset.q); drawCart(); });
  $('#cHold').onclick = () => { const h = heldGet(); h.push({at: Date.now(), cart: {...cart}, disc: posDisc, reason: posReason}); heldSet(h); cart = {}; posDisc = ''; posReason = ''; posCash = ''; posKey = null; toast(t('held_saved')); pagePOS(); };
  $('#cClr').onclick = () => { promoReset(); cart = {}; posDisc = ''; posReason = ''; posCash = ''; posRef = ''; posKey = null; drawGrid(); drawCart(); };
  $('#cGo').onclick = () => checkout(total, disc);
}
async function promoApply(sub){
  const code = $('#pmC').value.trim().toUpperCase(), phone = $('#pmP').value.trim();
  if (!sub) return toast(t('cart_empty'), true);
  let cd = 0, info = [], pts = 0, pval = 0, name = posPromo.name;
  if (code) { const {data, error} = await sb.rpc('coupon_check', {p_code: code, p_branch: posBranch, p_subtotal: sub, p_phone: phone || null});
    if (error) return toast(oErr(error.message), true);
    if (!data.ok) { posPromo = {...posPromo, code, phone, cdisc: 0, subAt: -1, info: '❌ ' + cpErr(data.error)}; return drawCart(); }
    cd = num(data.discount); info.push('✅ ' + esc(data.name || code) + ': -' + money(cd)); }
  if (phone) { const {data} = await sb.rpc('loyalty_check', {p_phone: phone, p_subtotal: sub - cd});
    if (data && data.found) { name = data.name || ''; info.push('⭐ ' + esc(data.name || '') + ' — ' + data.points + ' ' + L('نقطة', 'pts'));
      if (data.enabled && num(data.max_value) > 0 && confirm(L('الزبون عنده ' + data.points + ' نقطة. تستبدلهم بخصم ' + data.max_value + ' جنيه؟', 'Redeem points for ' + data.max_value + ' EGP off?'))) {
        pval = num(data.max_value); pts = Math.round(pval / num(data.redeem_value) * num(data.redeem_points)); info.push('➖ ' + money(pval)); } }
    else if (data && data.enabled) { name = prompt(L('زبون جديد: اسمه؟ (اختياري)', 'New customer: name? (optional)')) || ''; } }
  if (!cd && !pval && !phone) return toast(L('اكتب كود أو موبايل', 'Enter a code or phone'), true);
  posPromo = {code: cd ? code : '', cdisc: cd, phone, name, pts, pval, subAt: (cd || pval) ? sub : -1, info: info.join(' · ')};
  drawCart();
}
async function checkout(total, disc){
  const lines = linesOf(cart);
  if (!lines.length) return;
  const usePromo = promoDisc(cartSub()) > 0;
  if (disc > 0 && !usePromo && !posReason.trim()) return toast(t('err_s_discreason'), true);
  if (posMethod === 'cash' && posCash !== '' && num(posCash) < total) return toast(t('err_s_cash'), true);
  if (posKit && has('page.orders') && posType === 'delivery' && (posInfo.name.trim().length < 2 || posInfo.phone.trim().length < 8 || posInfo.addr.trim().length < 5)) return toast(L('اكتب اسم وموبايل وعنوان الزبون للتوصيل', 'Enter the customer name, phone and address for delivery'), true);
  if (posDelOnline() && ['cash', 'card'].includes(posMethod)) return toast(L('التوصيل بيتدفع أونلاين بس: اختار إنستا باي أو محفظة أو فوري', 'Delivery is paid online only: choose InstaPay, wallet or Fawry'), true);
  const btn = $('#cGo'); btn.disabled = true;
  posKey = posKey || uuid();
  const sargs = {p_branch: posBranch, p_lines: lines, p_method: posMethod, p_discount: disc,
    p_reason: disc > 0 ? posReason.trim() : null, p_cash: posMethod === 'cash' && posCash !== '' ? num(posCash) : null, p_key: posKey, p_ref: ['instapay', 'wallet', 'fawry'].includes(posMethod) ? (posRef.trim() || null) : null};
  const pargs = {p_branch: posBranch, p_lines: lines, p_method: posMethod, p_discount: disc, p_coupon: posPromo.code || null, p_phone: posPromo.phone || null, p_name: posPromo.name || null, p_points: posPromo.pts || 0,
    p_cash: sargs.p_cash, p_key: posKey, p_ref: sargs.p_ref};
  let sres; try { sres = navigator.onLine ? (usePromo ? await sb.rpc('sale_create_promo', pargs) : await sb.rpc('sale_create', sargs)) : {error: {message: 'offline'}}; } catch (e) { sres = {error: {message: 'fetch ' + e.message}}; }
  let {data, error} = sres;
  if (!error && usePromo && data && data.sale_id) data = data.sale_id;
  if (!error && !usePromo && posPromo.phone && has('coupons.apply') && data) { sb.rpc('sale_post_loyalty', {p_sale: data, p_phone: posPromo.phone, p_name: posPromo.name || null, p_coupon: null, p_points_used: 0}); }
  if (error && !usePromo && isNetErr(error.message) && !(posKit && has('page.orders') && posType === 'delivery')) {
    cart = {}; posDisc = ''; posReason = ''; posCash = ''; posRef = ''; posKey = null; await posOfflineSave(sargs, total); pagePOS(); return;
  }
  if (error) {
    toast(sErr(error.message), true);
    if (!/fetch|network|timeout/i.test(error.message)) posKey = null;   // خطأ نهائي: مفتاح جديد للمحاولة القادمة
    btn.disabled = false; return;
  }
  const cash = posMethod === 'cash' ? posCash : '';
  if (posKit && has('page.orders')) { const r = await sb.rpc('qr_ticket_from_sale', {p_sale: data, p_type: posType, p_table: posInfo.table, p_name: posInfo.name, p_phone: posInfo.phone, p_address: posInfo.addr, p_note: null}); toast(r.error ? L('اتسجّلت الفاتورة بس تعذّر الإرسال للمطبخ: ', 'Sale saved but sending to kitchen failed: ') + r.error.message : '👨‍🍳 ' + L('اتبعت للمطبخ', 'Sent to the kitchen'), !!r.error); posInfo = {table: '', name: '', phone: '', addr: ''}; }
  cart = {}; posDisc = ''; posReason = ''; posCash = ''; posRef = ''; posKey = null; promoReset();
  await showReceipt(data, cash);
  pagePOS();
}
async function showReceipt(saleId, cashGiven){
  const [{data: s}, {data: ls}] = await Promise.all([
    sb.from('sales').select(SALE_COLS).eq('id', saleId).maybeSingle(), sb.from('sale_lines').select(LINE_COLS).eq('sale_id', saleId)]);
  if (!s) return toast(t('sale_done'));
  const change = s.payment_method === 'cash' && s.cash_received !== null ? num(s.cash_received) - num(s.paid) : null;
  const o = openModal(`<div class="rc" id="rcpt"><h3>${t('app_name')}</h3><div style="text-align:center;color:var(--mu)">${esc(brName(s.branch_id))}</div>
    <div class="ln"><span>${t('sale_no')}</span><b>${esc(s.sale_no)}</b></div><div class="ln"><span>${t('time')}</span><span>${df(s.created_at)}</span></div>
    <div class="ln"><span>${t('cashier')}</span><span>${esc(s.cashier_name)}</span></div>
    ${(ls || []).map(l => `<div class="ln"><span>${esc(lnLabel(l))} × ${l.qty}</span><span>${money(l.line_net)}</span></div>`).join('')}
    ${num(s.discount) > 0 ? `<div class="ln"><span>${t('discount')}</span><span>-${money(s.discount)}</span></div>` : ''}
    ${num(s.credit_applied) > 0 ? `<div class="ln"><span>${t('credit')}</span><span>-${money(s.credit_applied)}</span></div>` : ''}
    <div class="ln"><b>${t('total')}</b><b class="big">${money(s.total)}</b></div>
    <div class="ln"><span>${t('pay_method')}</span><span>${payLbl(s.payment_method)}${s.pay_ref ? ' #' + esc(s.pay_ref) : ''}</span></div>
    ${change !== null ? `<div class="ln"><span>${t('cash_received')}</span><span>${money(s.cash_received)}</span></div><div class="ln"><b>${t('change_due')}</b><b>${money(change)}</b></div>` : ''}</div>
    <div class="bar" style="margin-top:12px"><button class="btn" id="rP">🖨️ ${t('print')}</button><button class="btn g" id="rW">💬 ${t('whatsapp')}</button><button class="btn g" id="rN">${t('new_sale')}</button></div>`);
  o.querySelector('#rP').onclick = () => window.print();
  o.querySelector('#rW').onclick = () => waModal(receiptText(s, ls || []));
  o.querySelector('#rN').onclick = () => o.remove();
}

function openHeld(){
  const h = heldGet();
  const o = openModal(`<h3>⏸️ ${t('held')}</h3>${h.length ? h.map((x, i) => { const items = Object.entries(x.cart).map(([id, q]) => { const r = posMenu.find(m => m.recipe_id === id); return r ? `${mname(r)} × ${q}` : ''; }).filter(Boolean);
      const tot = Object.entries(x.cart).reduce((a, [id, q]) => a + num((posMenu.find(m => m.recipe_id === id) || {}).price) * q, 0);
      return `<div class="cl"><div class="nm"><b>${tmOnly(x.at)}</b> — ${esc(items.join('، ') || '—')}<div style="color:var(--mu);font-size:12px">${money(tot)}</div></div>
        <button class="btn s" data-rs="${i}">${t('resume')}</button><button class="btn s g" data-dl="${i}">🗑️</button></div>`; }).join('') : `<p>${t('held_none')}</p>`}
    <div class="bar" style="margin-top:10px"><button class="btn g" id="hx">${t('close')}</button></div>`);
  o.querySelector('#hx').onclick = () => o.remove();
  o.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => { const a = heldGet(); a.splice(+b.dataset.dl, 1); heldSet(a); o.remove(); pagePOS(); });
  o.querySelectorAll('[data-rs]').forEach(b => b.onclick = () => {
    if (Object.keys(cart).length && !confirm(t('held_replace'))) return;
    const a = heldGet(); const x = a.splice(+b.dataset.rs, 1)[0]; heldSet(a);
    cart = {}; Object.entries(x.cart).forEach(([id, q]) => { if (posMenu.some(m => m.recipe_id === id)) cart[id] = q; });
    posDisc = x.disc || ''; posReason = x.reason || ''; posKey = null; o.remove(); pagePOS();
  });
}

/* فتح وردية: عهدة الدرج */
function openShift(branch) {
  const o = openModal(`<h3>🟢 ${L('فتح وردية', 'Open shift')} — ${esc(brName(branch))}</h3><p style="color:var(--mu)">${L('اكتب الفلوس اللي في الدرج أول الوردية (العهدة). هتتحسب في الجرد وقت الإغلاق.', 'Enter the cash in the drawer at the start (float). It is included when you close.')}</p>
    <div class="fl"><label>${L('عهدة الدرج', 'Opening cash')}</label><input id="os_n" type="number" min="0" step="any" value="0" autofocus></div>
    <div class="bar"><button class="btn" id="os_go">${L('فتح الوردية', 'Open shift')}</button><button class="btn g" id="os_x">${t('close')}</button></div>`);
  o.querySelector('#os_x').onclick = () => o.remove();
  o.querySelector('#os_go').onclick = async () => { const v = o.querySelector('#os_n').value; if (v === '' || num(v) < 0) return toast(L('اكتب العهدة', 'Enter the float'), true);
    const {error} = await srpc('shift_open', {p_branch: branch, p_opening: num(v)}, null); if (error) return; o.remove(); toast('🟢 ' + L('الوردية اتفتحت', 'Shift opened')); pagePOS(); };
}
/* إغلاق الوردية: جرد أعمى للدرج ثم مقارنة النظام */
function openClose(branch){
  const o = openModal(`<h3>🔒 ${t('close_shift')} — ${esc(brName(branch))}</h3><p style="color:var(--mu)">${t('shift_blind')}</p>
    <div class="fl"><label>${t('counted_cash')}</label><input id="cc_n" type="number" min="0" step="any" autofocus></div>
    <div class="fl"><label>${t('shift_note')}</label><input id="cc_t"></div>
    <div class="bar"><button class="btn" id="cc_go">${t('close_shift')}</button><button class="btn g" id="cc_x">${t('close')}</button></div>`);
  o.querySelector('#cc_x').onclick = () => o.remove();
  o.querySelector('#cc_go').onclick = async () => {
    const v = o.querySelector('#cc_n').value; if (v === '' || num(v) < 0) return toast(t('counted_cash'), true);
    if (!confirm(t('shift_confirm'))) return;
    o.querySelector('#cc_go').disabled = true;
    const {data, error} = await srpc('shift_close', {p_branch: branch, p_counted: num(v), p_note: o.querySelector('#cc_t').value}, null);
    if (error) { o.querySelector('#cc_go').disabled = false; return; }
    const d = num(data.diff); const tag = d === 0 ? `<span class="tag">${t('balanced')}</span>` : d < 0 ? `<span class="tag red">${t('short_')} ${money(-d)}</span>` : `<span class="tag org">${t('over_')} ${money(d)}</span>`;
    o.innerHTML = `<div class="md"><h3>✅ ${t('shift_done')}</h3>
      ${num(data.opening_cash) ? `<div class="kv"><span>${L('عهدة أول الوردية', 'Opening float')}</span><b>${money(data.opening_cash)}</b></div>` : ''}<div class="kv"><span>${t('expected_cash')}</span><b>${money(data.expected_cash)}</b></div><div class="kv"><span>${t('counted_cash')}</span><b>${money(data.counted_cash)}</b></div>
      <div class="kv"><span>${t('diff')}</span><b>${tag}</b></div><div class="kv"><span>💳 ${L('إلكتروني (كارت / إنستا باي / محافظ)', 'Electronic (card / InstaPay / wallets)')}</span><b>${money(data.card_total)}</b></div>
      <div class="kv"><span>${t('invoices')} / ${t('returned')}</span><b>${data.sales_count} / ${data.returns_count}</b></div>
      <div class="bar" style="margin-top:10px"><button class="btn g" id="cs_p">🖨️ ${t('print')}</button><button class="btn g" id="cs_w">💬 ${t('whatsapp')}</button><button class="btn" id="cs_x">${t('close')}</button></div></div>`;
    o.querySelector('#cs_p').onclick = () => { if (typeof kcpPrint !== 'function') return window.print();
      kcpPrint(`<h2>${esc(t('app_name'))}</h2><h1>${L('تقفيل وردية', 'Shift closing')}</h1><div class="c">${esc(brName(branch))}</div><div class="c">${new Date(data.from).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB')} → ${new Date(data.to).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB')}</div><div class="s"></div>
        <div class="r"><span>${t('cashier')}</span><span>${esc(me.full_name)}</span></div>${num(data.opening_cash) ? `<div class="r"><span>${L('العهدة', 'Float')}</span><span>${money(data.opening_cash)}</span></div>` : ''}
        <div class="r"><span>${t('invoices')}</span><span>${data.sales_count}</span></div><div class="r"><span>${t('returned')}</span><span>${data.returns_count}</span></div><div class="s"></div>
        <div class="r"><span>${t('expected_cash')}</span><b>${money(data.expected_cash)}</b></div><div class="r"><span>${t('counted_cash')}</span><b>${money(data.counted_cash)}</b></div><div class="r"><span>${t('diff')}</span><b>${money(data.diff)}</b></div><div class="s"></div>
        <div class="r"><span>💳 ${L('إلكتروني', 'Electronic')}</span><b>${money(data.card_total)}</b></div><div class="s"></div><div class="c">${L('توقيع الكاشير', 'Cashier signature')}: ________</div>`); };
    o.querySelector('#cs_x').onclick = () => { o.remove(); route(); };
    o.querySelector('#cs_w').onclick = () => waModal(`🔒 ${t('shift_done')} — ${brName(branch)}\n${df(data.to)}\n${t('invoices')}: ${data.sales_count} · ${t('returned')}: ${data.returns_count}\n${t('expected_cash')}: ${money(data.expected_cash)}\n${t('counted_cash')}: ${money(data.counted_cash)}\n${t('diff')}: ${money(data.diff)}\n💳 ${t('card')}: ${money(data.card_total)}`, false);
  };
}

/* ---------- المرتجع والاستبدال ---------- */
async function openReturn(preSaleId){
  const branch = posBranch || (REF.branches.find(b => b.is_active) || {}).id;
  const o = openModal(`<div id="rt"></div>`);
  const box = o.querySelector('#rt');
  async function listStep(){
    const d0 = new Date(); d0.setHours(0,0,0,0);
    const {data} = await sb.from('sales').select(SALE_COLS).eq('branch_id', branch).order('created_at', {ascending:false}).limit(40);
    box.innerHTML = `<h3>↩️ ${t('return_exchange')}</h3>
      <div class="fl"><label>${t('find_sale')}</label><div class="bar" style="margin:0"><input id="fq" dir="ltr" style="flex:1"><button class="btn" id="fgo">${t('find')}</button></div></div>
      <p style="color:var(--mu)">${t('recent_sales')}</p>
      <div class="tw" style="max-height:340px"><table><tbody>${(data || []).map(s => `<tr><td><b>${esc(s.sale_no)}</b></td><td>${tmOnly(s.created_at)}</td><td>${money(s.total)}</td>
        <td>${payLbl(s.payment_method)}</td><td><button class="btn s" data-s="${s.id}">${t('pick_sale')}</button></td></tr>`).join('') || `<tr><td>${t('no_data')}</td></tr>`}</tbody></table></div>
      <div class="bar" style="margin-top:10px"><button class="btn g" id="rx">${t('close')}</button></div>`;
    box.querySelector('#rx').onclick = () => o.remove();
    box.querySelectorAll('[data-s]').forEach(b => b.onclick = () => saleStep(b.dataset.s));
    box.querySelector('#fgo').onclick = async () => {
      const v = box.querySelector('#fq').value.trim().toUpperCase(); if (!v) return;
      const {data: f} = await sb.from('sales').select(SALE_COLS).eq('sale_no', v).maybeSingle();
      if (!f) return toast(t('err_s_notfound'), true);
      saleStep(f.id);
    };
  }
  async function saleStep(saleId){
    const [{data: s}, {data: ls}] = await Promise.all([sb.from('sales').select(SALE_COLS).eq('id', saleId).maybeSingle(), sb.from('sale_lines').select(LINE_COLS).eq('sale_id', saleId)]);
    if (!s) return toast(t('err_s_notfound'), true);
    const sel = {}; let mode = 'return'; const nw = {}; let method = isElec(s.payment_method) ? s.payment_method : 'cash'; let restock = false, reason = '', cashIn = '', rch = '', rnote = '';
    const setR = () => { const x = RET_REASONS.find(r => r[0] === rch); reason = !x ? '' : (x[0] === 'other' && !rnote.trim() ? '' : (lang === 'ar' ? x[1] : x[2]) + (rnote.trim() ? ' — ' + rnote.trim() : '')); };
    const menuNow = posMenu.length && posBranch === s.branch_id ? posMenu : ((await sb.rpc('pos_menu', {p_branch: s.branch_id})).data || []);
    const refundOf = () => (ls || []).reduce((sum, l) => { const q = sel[l.id] || 0; if (!q) return sum;
      return sum + r2(l.line_net * (l.returned_qty + q) / l.qty) - r2(l.line_net * l.returned_qty / l.qty); }, 0);
    const newTotal = () => Object.entries(nw).reduce((a, [id, q]) => a + num((menuNow.find(x => x.recipe_id === id) || {}).price) * q, 0);
    function draw(){
      const ref = r2(refundOf()), nt = mode === 'exchange' ? r2(newTotal()) : 0, diff = r2(nt - ref);
      box.innerHTML = `<h3>${esc(s.sale_no)} · ${df(s.created_at)}</h3>
        <div class="tabs"><button data-md="return" class="${mode==='return'?'on':''}">${t('mode_return')}</button><button data-md="exchange" class="${mode==='exchange'?'on':''}">${t('mode_exchange')}</button></div>
        <div class="tw"><table><thead><tr><th>${t('meal')}</th><th>${t('sold_qty')}</th><th>${t('already_ret')}</th><th>${t('return_qty')}</th></tr></thead><tbody>
        ${(ls || []).map(l => { const mx = l.qty - l.returned_qty; return `<tr><td>${esc(lnLabel(l))}</td><td>${l.qty}</td><td>${l.returned_qty}</td>
          <td>${mx > 0 ? `<input type="number" min="0" max="${mx}" step="1" data-l="${l.id}" value="${sel[l.id] || 0}" style="width:80px">` : '—'}</td></tr>`; }).join('')}</tbody></table></div>
        <div class="fl" style="margin-top:8px"><label>${t('return_reason')}</label><select id="rr"><option value="">— ${L('اختار السبب', 'Choose a reason')} —</option>${RET_REASONS.map(r => `<option value="${r[0]}" ${rch === r[0] ? 'selected' : ''}>${lang === 'ar' ? r[1] : r[2]}</option>`).join('')}</select></div>
        <div class="fl"><label>${L('ملاحظات (اختياري' + (rch === 'other' ? ' — مطلوبة مع «أخرى»' : '') + ')', 'Notes (optional' + (rch === 'other' ? ' — required for "Other"' : '') + ')')}</label><input id="rn" value="${esc(rnote)}"></div>
        <label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" id="rs" ${restock?'checked':''}> ${t('restock_chk')}</label>
        <div class="warnbox">${t('restock_hint')}</div>
        ${mode === 'exchange' ? `<div class="fl"><label>${t('pick_new')}</label><select id="nsel"><option value="">—</option>${menuNow.filter(m => capOf(m) === null || capOf(m) > 0).map(m => `<option value="${m.recipe_id}">${esc(mname(m))} — ${money(m.price)}</option>`).join('')}</select></div>
          ${Object.entries(nw).map(([id, q]) => { const m = menuNow.find(x => x.recipe_id === id); return `<div class="cl"><div class="nm">${esc(mname(m))}</div><div class="q"><button data-nm="${id}">−</button><b>${q}</b><button data-np="${id}">+</button></div><b>${money(num(m.price) * q)}</b></div>`; }).join('')}` : ''}
        <div class="row2"><span>${t('refund_value')}</span><b>${money(ref)}</b></div>
        ${mode === 'exchange' ? `<div class="row2"><span>${t('new_meals_value')}</span><b>${money(nt)}</b></div>
          <div class="row2"><span>${diff > 0 ? t('customer_pays') : diff < 0 ? t('give_back') : t('even')}</span><span class="big">${money(Math.abs(diff))}</span></div>` : ''}
        ${(mode === 'return' || diff !== 0) ? `<div class="fl"><label>${mode === 'return' || diff < 0 ? t('refund_method') : t('pay_method')}</label><select id="rm">${PAYM.map(([k]) => `<option value="${k}" ${method === k ? 'selected' : ''}>${payLbl(k)}</option>`).join('')}</select></div>` : ''}
        ${mode === 'exchange' && diff > 0 && method === 'cash' ? `<div class="fl"><label>${t('cash_received')}</label><input id="rcash" type="number" step="any" value="${esc(cashIn)}"></div>` : ''}
        <div class="bar"><button class="btn" id="rgo">${mode === 'exchange' ? t('do_exchange') : t('do_return')}</button><button class="btn g" id="rbk">${t('back')}</button></div>`;
      box.querySelectorAll('[data-md]').forEach(b => b.onclick = () => { mode = b.dataset.md; draw(); });
      box.querySelectorAll('[data-l]').forEach(i => i.onchange = () => { const l = ls.find(x => x.id === i.dataset.l); sel[l.id] = Math.max(0, Math.min(l.qty - l.returned_qty, parseInt(i.value || '0', 10) || 0)); draw(); });
      box.querySelector('#rr').onchange = e => { rch = e.target.value; setR(); draw(); };
      box.querySelector('#rn').oninput = e => { rnote = e.target.value; setR(); };
      box.querySelector('#rs').onchange = e => { restock = e.target.checked; };
      if (box.querySelector('#rm')) box.querySelector('#rm').onchange = e => { method = e.target.value; draw(); };
      if (box.querySelector('#rcash')) box.querySelector('#rcash').oninput = e => { cashIn = e.target.value; };
      if (box.querySelector('#nsel')) box.querySelector('#nsel').onchange = e => { if (e.target.value) { nw[e.target.value] = (nw[e.target.value] || 0) + 1; draw(); } };
      box.querySelectorAll('[data-nm]').forEach(b => b.onclick = () => { nw[b.dataset.nm]--; if (nw[b.dataset.nm] <= 0) delete nw[b.dataset.nm]; draw(); });
      box.querySelectorAll('[data-np]').forEach(b => b.onclick = () => { nw[b.dataset.np]++; draw(); });
      box.querySelector('#rbk').onclick = listStep;
      box.querySelector('#rgo').onclick = go;
    }
    async function go(){
      const rl = Object.entries(sel).filter(([, q]) => q > 0).map(([sale_line_id, qty]) => ({sale_line_id, qty}));
      if (!rl.length) return toast(t('pick_lines'), true);
      if (!reason.trim()) return toast(t('reason_needed'), true);
      const btn = box.querySelector('#rgo'); btn.disabled = true;
      if (mode === 'return') {
        const {data, error} = await srpc('sale_return', {p_sale: s.id, p_lines: rl, p_reason: reason.trim(), p_restock: restock, p_method: method}, null);
        if (error) { btn.disabled = false; return; }
        const ref = r2(refundOf());
        box.innerHTML = `<h3>✅ ${t('return_done')}</h3><div class="row2"><span>${t('give_back')}</span><span class="big">${money(ref)}</span></div><div class="row2"><span>${t('refund_method')}</span><b>${payLbl(method)}</b></div>
          <div class="bar"><button class="btn g" id="wx">💬 ${t('whatsapp')}</button><button class="btn" id="rx">${t('close')}</button></div>`;
        box.querySelector('#rx').onclick = () => { o.remove(); route(); };
        box.querySelector('#wx').onclick = () => waModal(`↩️ ${t('return_done')}\n${t('sale_no')}: ${s.sale_no}\n${t('give_back')}: ${money(ref)}\n${t('reason')}: ${reason.trim()}`);
        return;
      }
      const nl = linesOf(nw);
      if (!nl.length) { btn.disabled = false; return toast(t('pick_new'), true); }
      const diff = r2(r2(newTotal()) - r2(refundOf()));
      if (diff > 0 && method === 'cash' && cashIn !== '' && num(cashIn) < diff) { btn.disabled = false; return toast(t('err_s_cash'), true); }
      const {data, error} = await srpc('sale_exchange', {p_sale: s.id, p_return_lines: rl, p_reason: reason.trim(), p_restock: restock, p_new_lines: nl,
        p_method: method, p_cash: diff > 0 && method === 'cash' && cashIn !== '' ? num(cashIn) : null, p_key: uuid()}, null);
      if (error) { btn.disabled = false; return; }
      toast(t('exchange_done')); o.remove();
      if (diff < 0) toast(`${t('give_back')}: ${money(-diff)}`);
      await showReceipt(data.sale_id); route();
    }
    draw();
  }
  if (preSaleId) saleStep(preSaleId); else listStep();
}

/* ---------- المبيعات (للمالك والمدراء) + فواتير الكاشير ---------- */
let saleTab = null, repBranch = '', repRange = 'today', repFrom = '', repTo = '', opsType = '', stockBranch = null, menuBranch = null, stockOnlyLow = false;
async function pageSales(){
  if (!has('sales.report')) return pageBills();
  const tabs = ['overview','report','ops','stock'].concat(has('sales.menu') ? ['menu'] : []);
  if (!tabs.includes(saleTab)) saleTab = tabs[0];
  $('#content').innerHTML = `<div class="bar"><h1>💰 ${t('sales')}</h1></div>
    <div class="tabs" id="stabs">${tabs.map(k => `<button class="${saleTab===k?'on':''}" data-t="${k}">${t('tab_'+k)}</button>`).join('')}</div><div id="tabc"></div>`;
  document.querySelectorAll('#stabs [data-t]').forEach(b => b.onclick = () => { saleTab = b.dataset.t; pageSales(); });
  await ({overview:tabOverview, report:tabReport, ops:tabOps, stock:tabStock, menu:tabMenu}[saleTab])();
}
const rpcSafe = async (n, a) => { const r = await sb.rpc(n, a); if (r.error) { toast(sErr(r.error.message), true); return null; } return r.data; };

async function tabOverview(){
  const d = await rpcSafe('branches_overview', {}); if (!d) return;
  const tot = d.reduce((a, b) => ({n: a.n + b.sales_count, s: a.s + num(b.sales_total), r: a.r + num(b.refunds)}), {n:0, s:0, r:0});
  const txt = b => `🏬 ${mname(b)}\n${t('sales_today')}: ${money(b.sales_total)} (${b.sales_count} ${t('invoices')})\n${t('refunds')}: ${money(b.refunds)}\n${t('net_today')}: ${money(num(b.sales_total) - num(b.refunds))}\n💵 ${t('cash')}: ${money(b.cash)} · 💳 ${t('card')}: ${money(b.card)}\n🍽️ ${t('meals_out')}: ${b.menu_out}/${b.menu_total}\n📦 ${t('items_out_n')}: ${b.items_out} · ${t('items_low_n')}: ${b.items_low}`;
  $('#tabc').innerHTML = `<div class="grid"><div class="card stat"><b>${money(tot.s - tot.r)}</b><span>${t('net_today')} — ${t('all_branches')}</span></div>
      <div class="card stat"><b>${nf(tot.n)}</b><span>${t('invoices')} ${t('today')}</span></div>
      <div class="card stat"><b>${money(tot.r)}</b><span>${t('refunds')}</span></div></div>
    <div class="bar"><button class="btn g" id="allwa">💬 ${t('all_branches_summary')}</button></div>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">${d.map((b, i) => `<div class="card"><h3 style="margin-top:0">🏬 ${esc(mname(b))}</h3>
      <div class="kv"><span>${t('sales_today')}</span><b>${money(b.sales_total)} · ${b.sales_count} ${t('invoices')}</b></div>
      <div class="kv"><span>${t('refunds')}</span><b>${money(b.refunds)}</b></div>
      <div class="kv"><span>${t('net_today')}</span><b>${money(num(b.sales_total) - num(b.refunds))}</b></div>
      <div class="kv"><span>💵 ${t('cash')} / 💳 ${t('card')}</span><b>${money(b.cash)} / ${money(b.card)}</b></div>
      <div class="kv"><span>${t('meals_out')}</span><b><span class="tag ${b.menu_out ? 'red' : ''}">${b.menu_out} / ${b.menu_total}</span></b></div>
      <div class="kv"><span>${t('items_out_n')} / ${t('items_low_n')}</span><b><span class="tag ${b.items_out ? 'red' : ''}">${b.items_out}</span> <span class="tag ${b.items_low ? 'org' : ''}">${b.items_low}</span></b></div>
      <div class="bar" style="margin-top:10px"><button class="btn s" data-d="${b.branch_id}">${t('details')}</button><button class="btn s g" data-w="${i}">💬 ${t('whatsapp')}</button></div></div>`).join('') || `<div class="card">${t('no_data')}</div>`}</div>`;
  $('#allwa').onclick = () => waModal(`📊 ${t('all_branches_summary')} — ${df(new Date())}\n\n` + d.map(txt).join('\n\n'), false);
  document.querySelectorAll('[data-w]').forEach(b => b.onclick = () => waModal(txt(d[b.dataset.w]) , false));
  document.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { repBranch = b.dataset.d; stockBranch = b.dataset.d; saleTab = 'report'; pageSales(); });
}

function periodBar(){
  return `<div class="bar"><select id="fb" style="max-width:200px"><option value="">${t('all_branches')}</option>${REF.branches.filter(b => b.is_active).map(b => `<option value="${b.id}" ${b.id===repBranch?'selected':''}>${esc(nm(b))}</option>`).join('')}</select>
    <select id="fr" style="max-width:170px">${['today','yesterday','week','month','custom'].map(k => `<option value="${k}" ${k===repRange?'selected':''}>${t(k)}</option>`).join('')}</select>
    ${repRange === 'custom' ? `<input type="date" id="ff" value="${repFrom}" style="max-width:150px"><input type="date" id="ft2" value="${repTo}" style="max-width:150px">` : ''}</div>`;
}
function bindPeriod(reload){
  $('#fb').onchange = e => { repBranch = e.target.value; reload(); };
  $('#fr').onchange = e => { repRange = e.target.value; reload(); };
  if ($('#ff')) { $('#ff').onchange = e => { repFrom = e.target.value; reload(); }; $('#ft2').onchange = e => { repTo = e.target.value; reload(); }; }
}
async function tabReport(){
  $('#tabc').innerHTML = periodBar() + '<div id="rep"></div>'; bindPeriod(tabReport);
  const [a, b] = rangeOf(repRange, repFrom, repTo);
  const d = await rpcSafe('sales_report', {p_branch: repBranch || null, p_from: a, p_to: b}); if (!d) return;
  const showProfit = has('items.price');
  const net = num(d.sales_total) - num(d.refunds), cash = num(d.cash_in) - num(d.cash_out), card = num(d.card_in) - num(d.card_out);
  const st = (v, l) => `<div class="card stat sm"><b>${v}</b><span>${l}</span></div>`;
  const label = `${repBranch ? brName(repBranch) : t('all_branches')} · ${t(repRange)}`;
  const text = `📊 ${t('tab_report')} — ${label}\n${t('r_count')}: ${d.sales_count}\n${t('r_sales')}: ${money(d.sales_total)}\n${t('r_refunds')}: ${money(d.refunds)} (${d.returns_count})\n${t('r_net')}: ${money(net)}\n💵 ${t('cash')}: ${money(cash)} · 💳 ${L('إلكتروني', 'Electronic')}: ${money(card)}\n\n` +
    (d.by_meal || []).slice(0, 15).map(m => `• ${mname(m)}: ${m.qty - m.returned} ${t('qty_sold')} · ${money(m.revenue)}`).join('\n');
  $('#rep').innerHTML = `<div class="grid">${st(nf(d.sales_count), t('r_count'))}${st(money(d.gross), t('r_gross'))}${st(money(d.discounts), t('r_disc'))}${st(money(d.sales_total), t('r_sales'))}
    ${st(money(d.refunds) + ' (' + d.returns_count + ')', t('r_refunds'))}${st(money(net), t('r_net'))}${st(money(cash), t('r_cash'))}${Object.entries(d.by_method || {}).filter(([k]) => k !== 'cash' && num(d.by_method[k]) !== 0).map(([k, v]) => st(money(v), payLbl(k))).join('')}
    ${showProfit ? st(money(d.cogs), t('r_cogs')) + st(money(net - num(d.cogs)), t('r_profit')) : ''}</div>
    <div class="bar"><button class="btn g" id="rwa">💬 ${t('whatsapp')}</button>${exportBtns('rpx')}<button class="btn g" id="rpr">🖨️ ${t('print')}</button></div>
    <div class="card tw"><h3 style="margin-top:0">${t('by_meal')}</h3><table><thead><tr><th>${t('meal')}</th><th>${t('qty_sold')}</th><th>${t('qty_ret')}</th><th>${t('revenue')}</th></tr></thead><tbody>
      ${(d.by_meal || []).map(m => `<tr><td>${esc(mname(m))}</td><td>${nq(m.qty)}</td><td>${nq(m.returned)}</td><td>${money(m.revenue)}</td></tr>`).join('') || `<tr><td colspan="4">${t('no_data')}</td></tr>`}</tbody></table></div>
    <div class="card tw" style="margin-top:12px"><h3 style="margin-top:0">${t('by_cashier')}</h3><table><thead><tr><th>${t('cashier')}</th><th>${t('r_count')}</th><th>${t('r_sales')}</th></tr></thead><tbody>
      ${(d.by_cashier || []).map(c => `<tr><td>${esc(c.name)}</td><td>${c.count}</td><td>${money(c.total)}</td></tr>`).join('') || `<tr><td colspan="3">${t('no_data')}</td></tr>`}</tbody></table></div>
    <div class="card tw" style="margin-top:12px"><h3 style="margin-top:0">🔒 ${t('closings')}</h3><table><thead><tr><th>${t('branch')}</th><th>${t('time')}</th><th>${t('by_user')}</th><th>${t('expected_cash')}</th><th>${t('counted_cash')}</th><th>${t('diff')}</th></tr></thead><tbody>
      ${(d.closings || []).map(c => `<tr><td>${esc(brName(c.branch_id))}</td><td>${df(c.at)}</td><td>${esc(c.user_name)}</td><td>${money(c.expected_cash)}</td><td>${money(c.counted_cash)}</td><td><span class="tag ${num(c.diff) < 0 ? 'red' : num(c.diff) > 0 ? 'org' : ''}">${num(c.diff) === 0 ? t('balanced') : money(c.diff)}</span></td></tr>`).join('') || `<tr><td colspan="6">${t('no_data')}</td></tr>`}</tbody></table></div>
    ${!repBranch ? `<div class="card tw" style="margin-top:12px"><h3 style="margin-top:0">${t('by_branch')}</h3><table><thead><tr><th>${t('branch')}</th><th>${t('r_count')}</th><th>${t('r_sales')}</th><th>${t('r_refunds')}</th></tr></thead><tbody>
      ${(d.by_branch || []).map(c => `<tr><td>${esc(mname(c))}</td><td>${c.sales_count}</td><td>${money(c.sales_total)}</td><td>${money(c.refunds)}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
  $('#rwa').onclick = () => waModal(text, false);
  $('#rpr').onclick = () => window.print();
  bindExport('rpx', () => ({name: 'sales-report', title: t('tab_report') + ' — ' + label, head: [t('meal'), t('qty_sold'), t('qty_ret'), t('revenue')],
    rows: (d.by_meal || []).map(m => [mname(m), Number(m.qty), Number(m.returned), Number(m.revenue)])}));
}

async function tabOps(){
  $('#tabc').innerHTML = periodBar() + `<div class="bar"><select id="fy" style="max-width:170px"><option value="">${t('all_types')}</option><option value="sale" ${opsType==='sale'?'selected':''}>${t('sale')}</option><option value="return" ${opsType==='return'?'selected':''}>${t('returned')}</option></select>
    <button class="btn g" id="owa">💬 ${t('whatsapp')}</button>${exportBtns('opx')}</div><div class="card tw" id="ol"></div>`;
  bindPeriod(tabOps); $('#fy').onchange = e => { opsType = e.target.value; tabOps(); };
  const [a, b] = rangeOf(repRange, repFrom, repTo);
  let q1 = sb.from('sales').select(SALE_COLS).gte('created_at', a).lt('created_at', b).order('created_at', {ascending:false}).limit(300);
  let q2 = sb.from('sale_returns').select(RET_COLS).gte('created_at', a).lt('created_at', b).order('created_at', {ascending:false}).limit(300);
  if (repBranch) { q1 = q1.eq('branch_id', repBranch); q2 = q2.eq('branch_id', repBranch); }
  const [{data: s}, {data: r}] = await Promise.all([q1, q2]);
  let ops = [];
  if (opsType !== 'return') (s || []).forEach(x => ops.push({k:'s', at:x.created_at, no:x.sale_no, br:x.branch_id, by:x.cashier_name, amt:x.total, m:x.payment_method, ex:!!x.exchange_return_id, row:x}));
  if (opsType !== 'sale') (r || []).forEach(x => ops.push({k:'r', at:x.created_at, no:x.return_no, br:x.branch_id, by:x.user_name, amt:-num(x.refund_amount), m:x.method, ex:!!x.exchange_sale_id, row:x, why:x.reason}));
  ops.sort((p, q) => new Date(q.at) - new Date(p.at));
  const kind = o => o.k === 's' ? (o.ex ? t('exchange') : t('sale')) : (o.ex ? t('exchange') + ' (' + t('returned') + ')' : t('returned'));
  $('#ol').innerHTML = `<table><thead><tr><th>${t('type')}</th><th>#</th><th>${t('time')}</th><th>${t('branch')}</th><th>${t('by')}</th><th>${t('amount')}</th><th>${t('pay_method')}</th><th></th></tr></thead><tbody>
    ${ops.map((o, i) => `<tr><td><span class="tag ${o.k === 's' ? '' : 'org'}">${kind(o)}</span></td><td>${esc(o.no)}</td><td>${df(o.at)}</td><td>${esc(brName(o.br))}</td><td>${esc(o.by)}</td>
      <td>${money(o.amt)}</td><td>${payLbl(o.m)}</td><td><button class="btn s g" data-o="${i}">${t('view')}</button></td></tr>`).join('') || `<tr><td colspan="8">${t('no_data')}</td></tr>`}</tbody></table>`;
  const line = o => `${o.k === 's' ? '🟢' : '🟠'} ${kind(o)} ${o.no} · ${tmOnly(o.at)} · ${brName(o.br)} · ${money(Math.abs(o.amt))} · ${payLbl(o.m)}${o.why ? ' · ' + o.why : ''}`;
  bindExport('opx', () => ({name: 'operations', title: t('tab_ops'), head: [t('type'), '#', t('time'), t('branch'), t('by'), t('amount'), t('pay_method')], rows: ops.map(o => [kind(o), o.no, df(o.at), brName(o.br), o.by || '', Number(o.amt), payLbl(o.m)])}));
  $('#owa').onclick = () => waModal(`📋 ${t('tab_ops')} — ${repBranch ? brName(repBranch) : t('all_branches')} · ${t(repRange)}\n\n` + ops.slice(0, 40).map(line).join('\n'), false);
  document.querySelectorAll('[data-o]').forEach(b => b.onclick = async () => {
    const o = ops[b.dataset.o];
    if (o.k === 's') { const {data: ls} = await sb.from('sale_lines').select(LINE_COLS).eq('sale_id', o.row.id);
      const m = openModal(`<div class="rc"><h3>${esc(o.no)}</h3>${(ls || []).map(l => `<div class="ln"><span>${esc(lnLabel(l))} × ${l.qty}${l.returned_qty ? ` (${t('returned')} ${l.returned_qty})` : ''}</span><span>${money(l.line_net)}</span></div>`).join('')}
        ${num(o.row.discount) > 0 ? `<div class="ln"><span>${t('discount')}</span><span>-${money(o.row.discount)}</span></div>${o.row.discount_reason ? `<div style="color:var(--mu)">${esc(o.row.discount_reason)}</div>` : ''}` : ''}
        <div class="ln"><b>${t('total')}</b><b>${money(o.row.total)}</b></div></div>
        <div class="bar" style="margin-top:10px"><button class="btn g" id="mw">💬 ${t('whatsapp')}</button><button class="btn g" id="mx">${t('close')}</button></div>`);
      m.querySelector('#mx').onclick = () => m.remove(); m.querySelector('#mw').onclick = () => waModal(receiptText(o.row, ls || []));
    } else {
      const {data: rl} = await sb.from('return_lines').select('*').eq('return_id', o.row.id);
      const m = openModal(`<h3>${esc(o.no)} ← ${esc(o.row.sale_no)}</h3><div class="kv"><span>${t('refund_value')}</span><b>${money(o.row.refund_amount)}</b></div>
        <div class="kv"><span>${t('return_reason')}</span><b>${esc(o.row.reason)}</b></div><div class="kv"><span>${t('restock_chk')}</span><b>${o.row.restock ? '✓' : '✗'}</b></div>
        <div class="kv"><span>${t('give_back')}</span><b>${money(o.row.cash_out)}</b></div>
        <div class="bar" style="margin-top:10px"><button class="btn g" id="mw">💬 ${t('whatsapp')}</button><button class="btn g" id="mx">${t('close')}</button></div>`);
      m.querySelector('#mx').onclick = () => m.remove();
      m.querySelector('#mw').onclick = () => waModal(`↩️ ${o.no} (${o.row.sale_no})\n${t('refund_value')}: ${money(o.row.refund_amount)}\n${o.row.reason}`);
    }
  });
}

const sortedWh = bid => REF.warehouses.filter(w => w.branch_id === bid && w.is_active).sort((x, y) => String(x.created_at).localeCompare(String(y.created_at)) || String(x.id).localeCompare(String(y.id)))[0];
async function tabStock(){
  const brs = REF.branches.filter(b => b.is_active);
  if (!brs.some(b => b.id === stockBranch)) stockBranch = (brs[0] || {}).id;
  $('#tabc').innerHTML = `<div class="bar"><select id="sb" style="max-width:220px">${brs.map(b => `<option value="${b.id}" ${b.id===stockBranch?'selected':''}>${esc(nm(b))}</option>`).join('')}</select>
    <label><input type="checkbox" id="lo" ${stockOnlyLow?'checked':''}> ${t('low_stock_items')}</label><button class="btn g" id="swa">💬 ${t('whatsapp')}</button></div>
    <p style="color:var(--mu)">${t('stock_note')}</p><div id="sbody"></div>`;
  $('#sb').onchange = e => { stockBranch = e.target.value; tabStock(); }; $('#lo').onchange = e => { stockOnlyLow = e.target.checked; tabStock(); };
  const wh = sortedWh(stockBranch);
  const [menu, ri, bal, it] = await Promise.all([rpcSafe('pos_menu', {p_branch: stockBranch}), sb.from('recipe_ingredients').select('recipe_id,item_id'),
    wh ? sb.from('inventory_balances').select('*').eq('warehouse_id', wh.id) : {data: []}, sb.from('items').select('*').eq('is_active', true).order('code')]);
  const m = menu || []; const bm = Object.fromEntries(((bal.data) || []).map(x => [x.item_id, x]));
  const usedRecipes = new Set(m.map(x => x.recipe_id)); const used = new Set((ri.data || []).filter(x => usedRecipes.has(x.recipe_id)).map(x => x.item_id));
  const items = (it.data || []).map(i => { const q = num((bm[i.id] || {}).qty); return {...i, q, st: q <= 0 ? 'out' : (num(i.min_stock) > 0 && q <= num(i.min_stock) ? 'low' : 'ok'), used: used.has(i.id)}; });
  const bad = items.filter(i => i.st === 'low' || (i.st === 'out' && (i.used || num(i.min_stock) > 0)));
  const unit = i => nm(unitOf(i.base_unit_id));
  $('#sbody').innerHTML = `<div class="card tw"><h3 style="margin-top:0">${t('meals_avail')}</h3><table><thead><tr><th>${t('meal')}</th><th>${t('avail')}</th><th>${t('limiting')}</th></tr></thead><tbody>
    ${m.map(r => { const c = capOf(r); return `<tr><td>${esc(mname(r))}</td><td><span class="tag ${c !== null && c <= 0 ? 'red' : c !== null && c <= 5 ? 'org' : ''}">${c === null ? '—' : nq(c)}</span></td><td>${esc(lang === 'ar' ? (r.limiting_ar || '') : (r.limiting_en || r.limiting_ar || ''))}</td></tr>`; }).join('') || `<tr><td colspan="3">${t('pos_empty_menu')}</td></tr>`}</tbody></table></div>
    <div class="card tw" style="margin-top:12px"><h3 style="margin-top:0">${stockOnlyLow ? t('low_stock_items') : t('tab_stock')}</h3><table><thead><tr><th>${t('name')}</th><th>${t('qty_on_hand')}</th><th>${t('min_stock')}</th><th>${t('status')}</th></tr></thead><tbody>
    ${(stockOnlyLow ? bad : items).map(i => `<tr><td>${esc(nm(i))}</td><td>${nq(i.q)} ${esc(unit(i))}</td><td>${nq(i.min_stock)}</td><td><span class="tag ${i.st === 'out' ? 'red' : i.st === 'low' ? 'org' : ''}">${i.st === 'out' ? t('st_out') : i.st === 'low' ? t('st_low') : t('st_ok')}</span></td></tr>`).join('') || `<tr><td colspan="4">${stockOnlyLow ? t('stock_all_ok') : t('no_data')}</td></tr>`}</tbody></table></div>`;
  $('#swa').onclick = () => waModal(`📦 ${brName(stockBranch)} — ${df(new Date())}\n\n🍽️ ${t('meals_avail')}\n` + m.map(r => `• ${mname(r)}: ${capOf(r) === null ? '—' : capOf(r) <= 0 ? t('sold_out') : nq(capOf(r))}`).join('\n') +
    `\n\n⚠️ ${t('low_stock_items')}\n` + (bad.length ? bad.map(i => `• ${nm(i)}: ${i.st === 'out' ? t('st_out') : nq(i.q) + ' ' + unit(i) + ' (' + t('st_low') + ')'}`).join('\n') : t('stock_all_ok')), false);
}

async function tabMenu(){
  const brs = REF.branches.filter(b => b.is_active);
  if (!brs.some(b => b.id === menuBranch)) menuBranch = (brs[0] || {}).id;
  $('#tabc').innerHTML = `<div class="bar"><select id="mb" style="max-width:220px">${brs.map(b => `<option value="${b.id}" ${b.id===menuBranch?'selected':''}>${esc(nm(b))}</option>`).join('')}</select>
    <button class="btn" id="mall">${t('add_all_recipes')}</button></div><p style="color:var(--mu)">${t('menu_hint')}</p><div class="card tw" id="mt"></div>`;
  $('#mb').onchange = e => { menuBranch = e.target.value; tabMenu(); };
  $('#mall').onclick = async () => { const {data, error} = await srpc('menu_add_all', {p_branch: menuBranch}, null); if (!error) { toast(`${t('menu_added')}: ${data}`); tabMenu(); } };
  const [{data: rc}, {data: bm}] = await Promise.all([sb.from('recipes').select('id,code,name_ar,name_en,selling_price,emoji,image_url,is_active,is_demo').eq('is_active', true).order('code'), sb.from('branch_menu').select('*').eq('branch_id', menuBranch)]);
  const mm = Object.fromEntries((bm || []).map(x => [x.recipe_id, x]));
  $('#mt').innerHTML = `<table><thead><tr><th></th><th>${t('meal')}</th><th>${t('recipe_price')}</th><th>${t('price')}</th><th>${t('on_menu')}</th></tr></thead><tbody>
    ${(rc || []).map(r => { const x = mm[r.id]; return `<tr><td>${thumb(r)}</td><td>${esc(mname(r))}${demoTag(r)}</td><td>${money(r.selling_price)}</td>
      <td><input type="number" min="0" step="any" data-pr="${r.id}" value="${x ? x.price : r.selling_price}" style="width:110px"></td>
      <td><input type="checkbox" data-on="${r.id}" ${x && x.is_active ? 'checked' : ''}></td></tr>`; }).join('') || `<tr><td colspan="5">${t('no_data')}</td></tr>`}</tbody></table>`;
  const save = async rid => {
    const price = num(document.querySelector(`[data-pr="${rid}"]`).value), on = document.querySelector(`[data-on="${rid}"]`).checked;
    if (on && price <= 0) { document.querySelector(`[data-on="${rid}"]`).checked = false; return toast(t('set_price_first'), true); }
    await srpc('menu_set', {p_branch: menuBranch, p_recipe: rid, p_price: price, p_active: on});
  };
  document.querySelectorAll('[data-pr]').forEach(i => i.onchange = () => save(i.dataset.pr));
  document.querySelectorAll('[data-on]').forEach(i => i.onchange = () => save(i.dataset.on));
}
async function pageMenu(){ saleTab = 'menu'; return pageSales(); }

/* فواتير اليوم لمن ليس لديه صلاحية التقارير (الكاشير) */
async function pageBills(){
  const brs = REF.branches.filter(b => b.is_active);
  if (!brs.length) return $('#content').innerHTML = `<div class="card">${t('no_branch')}</div>`;
  const d0 = new Date(); d0.setHours(0,0,0,0);
  const [{data: s}, {data: r}] = await Promise.all([sb.from('sales').select(SALE_COLS).gte('created_at', d0.toISOString()).order('created_at', {ascending:false}).limit(200),
    sb.from('sale_returns').select(RET_COLS).gte('created_at', d0.toISOString()).order('created_at', {ascending:false}).limit(200)]);
  const cash = (s || []).filter(x => x.payment_method === 'cash').reduce((a, x) => a + num(x.paid), 0) - (r || []).filter(x => x.method === 'cash').reduce((a, x) => a + num(x.cash_out), 0);
  const card = (s || []).filter(x => x.payment_method === 'card').reduce((a, x) => a + num(x.paid), 0) - (r || []).filter(x => x.method === 'card').reduce((a, x) => a + num(x.cash_out), 0);
  $('#content').innerHTML = `<div class="bar"><h1>🧾 ${t('today_bills')}</h1><button class="btn g" id="bRet">↩️ ${t('return_exchange')}</button><button class="btn g" id="bClose">🔒 ${t('close_shift')}</button></div>
    <div class="grid"><div class="card stat"><b>${money(cash)}</b><span>${t('drawer_cash')}</span></div><div class="card stat"><b>${money(card)}</b><span>${t('drawer_card')}</span></div>
    <div class="card stat"><b>${(s || []).length}</b><span>${t('invoices')}</span></div></div>
    <div class="card tw"><table><thead><tr><th>${t('type')}</th><th>#</th><th>${t('time')}</th><th>${t('amount')}</th><th>${t('pay_method')}</th><th></th></tr></thead><tbody>
    ${[...(s || []).map(x => ({k:'s', at:x.created_at, x})), ...(r || []).map(x => ({k:'r', at:x.created_at, x}))].sort((a, b) => new Date(b.at) - new Date(a.at)).map(o => o.k === 's'
      ? `<tr><td><span class="tag">${o.x.exchange_return_id ? t('exchange') : t('sale')}</span></td><td>${esc(o.x.sale_no)}</td><td>${tmOnly(o.at)}</td><td>${money(o.x.total)}</td><td>${payLbl(o.x.payment_method)}</td>
         <td><button class="btn s g" data-v="${o.x.id}">${t('view')}</button> <button class="btn s g" data-r="${o.x.id}">↩️</button></td></tr>`
      : `<tr><td><span class="tag org">${t('returned')}</span></td><td>${esc(o.x.return_no)}</td><td>${tmOnly(o.at)}</td><td>-${money(o.x.refund_amount)}</td><td>${payLbl(o.x.method)}</td><td></td></tr>`).join('') || `<tr><td colspan="6">${t('no_data')}</td></tr>`}</tbody></table></div>
    <p style="color:var(--mu)">${t('bills_note')}</p>`;
  $('#bRet').onclick = () => { posBranch = posBranch || brs[0].id; openReturn(); };
  $('#bClose').onclick = () => openClose(posBranch || brs[0].id);
  document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => showReceipt(b.dataset.v));
  document.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const x = (s || []).find(y => y.id === b.dataset.r); posBranch = x.branch_id; openReturn(x.id); });
}

/* بطاقات لوحة التحكم للمبيعات */
async function salesDashTiles(){
  if (!has('sales.report')) return '';
  const {data} = await sb.rpc('branches_overview', {}); if (!data) return '';
  const tot = data.reduce((a, b) => ({s: a.s + num(b.sales_total) - num(b.refunds), n: a.n + b.sales_count, o: a.o + b.menu_out}), {s:0, n:0, o:0});
  return `<div class="grid"><div class="card stat"><b>${money(tot.s)}</b><span>${t('net_today')}</span></div><div class="card stat"><b>${nf(tot.n)}</b><span>${t('invoices')} ${t('today')}</span></div>
    <div class="card stat"><b>${nf(tot.o)}</b><span>${t('meals_out')}</span></div></div>`;
}
